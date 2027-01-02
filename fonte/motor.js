/* Motor: guarda tudo, conversa com o Claude e faz as tarefas de verdade, passo por passo. */
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const GUARDA={db:null,pronto:false,erro:'',mem:{}};
const ESTADO={jobs:[],avisos:[],pedidos:[],rotinas:[],telas:{},chat:[],config:{},ligado:false,pausa:'',conex:{},claude:null,mcp:null,baixar:null,ditado:null};
const ouvintes=new Set();const avisar=q=>ouvintes.forEach(f=>{try{f(q)}catch(e){console.error(e)}});
const VIVO={};/* id do agente -> {txt, app, job, k} enquanto trabalha nesta tela */

const pend={};/* uma gravação por vez em cada documento */
function gravar(caminho,dados){const limpo=JSON.parse(JSON.stringify(dados));GUARDA.mem[caminho]=limpo;if(!GUARDA.db)return Promise.resolve();
 const f=async()=>{try{await GUARDA.db.doc(caminho).set(limpo)}catch(e){if(e.code==='unavailable'){await espera(700+Math.random()*600);await GUARDA.db.doc(caminho).set(limpo)}else throw e}};
 return pend[caminho]=(pend[caminho]||Promise.resolve()).catch(()=>{}).then(f).catch(e=>{GUARDA.erro=e.code==='quota_exceeded'?'O espaço da cidade encheu. Apague entregas antigas.':'Não consegui salvar agora. O trabalho continua nesta tela.';avisar('guarda')})}
async function ler(caminho){if(!GUARDA.db)return GUARDA.mem[caminho];try{const s=await GUARDA.db.doc(caminho).get();return s.exists?s.data():undefined}catch{return GUARDA.mem[caminho]}}
async function apagar(caminho){delete GUARDA.mem[caminho];if(GUARDA.db)try{await GUARDA.db.doc(caminho).delete()}catch{}}

async function ligarServicos(){if(!window.claude?.use){GUARDA.pronto=true;avisar('guarda');return}
 const pega=n=>claude.use(n).catch(()=>null);
 pega('sample').then(x=>{ESTADO.claude=x;avisar('claude')});pega('downloads').then(x=>{ESTADO.baixar=x});pega('dictation').then(x=>{ESTADO.ditado=x;avisar('mic')});
 pega('mcp').then(async x=>{ESTADO.mcp=x;if(x)await verConexoes();avisar('conex')});
 const db=await pega('db');if(!db){GUARDA.pronto=true;GUARDA.erro='Entre na sua conta do Claude para a cidade guardar tudo.';avisar('guarda');return}
 GUARDA.db=db;const limite=setTimeout(()=>{if(!GUARDA.pronto){GUARDA.pronto=true;GUARDA.erro='Ainda não alcancei o que estava guardado. Continuo tentando.';avisar('guarda')}},10000);
 const erro=()=>{clearTimeout(limite);GUARDA.pronto=true;GUARDA.erro='Perdi a ligação com o que está guardado. Abra a cidade de novo.';avisar('guarda')};
 const lista=(q,fim)=>q.onSnapshot(s=>fim(s.docs.map(d=>({...d.data(),id:d.id})),s),erro);
 lista(db.collection('trabalhos').orderBy('criado','desc').limit(60),(l,s)=>{if(!s.metadata.fromCache){clearTimeout(limite);GUARDA.pronto=true;GUARDA.erro=''}
  ESTADO.jobs=l.map(j=>MEUS.has(j.id)?MEUS.get(j.id):JSON.parse(JSON.stringify(j)));for(const j of MEUS.values())if(!ESTADO.jobs.some(x=>x.id===j.id))ESTADO.jobs.unshift(j);avisar('jobs');girar()});
 for(const f of EXTRAS)f(db,lista,erro);
 lista(db.collection('avisos').orderBy('at','desc').limit(25),l=>{ESTADO.avisos=l;avisar('chat')});
 lista(db.collection('pedidos').orderBy('at','desc').limit(40),l=>{ESTADO.pedidos=l;avisar('pedidos')});
 lista(db.collection('rotinas').limit(40),l=>{ESTADO.rotinas=l;avisar('rotinas')});
 lista(db.collection('telas').orderBy('at','desc').limit(30),l=>{ESTADO.telas=Object.fromEntries(l.map(x=>[x.id,x]));for(const x of l){const e=QUEM_TRABALHA.get(x.id);if(e&&!VIVO[x.id])e.tela=x.passos?.at(-1)?.t}avisar('telas')});
 db.doc('config/geral').onSnapshot(s=>{ESTADO.config=s.exists?{...s.data()}:{};avisar('config')},()=>{});
 db.doc('conversa/gerente').onSnapshot(s=>{if(s.metadata.hasPendingWrites||ocupadoChat)return;ESTADO.chat=s.exists?[...(s.data().msgs||[])]:[];avisar('chat')},()=>{});
}
function textoErro(e){return({not_granted:'Você precisa permitir que a cidade use o seu Claude. Recarregue e toque em permitir.',sampling_disabled:'O Claude não está liberado nesta conta.',rate_limited:e.reason==='usage_limit'?'Seu limite de uso do Claude chegou. Os agentes esperam você tocar em continuar mais tarde.':'Muita coisa ao mesmo tempo. Espere um pouco e toque em continuar.',session_expired:'Entre de novo na sua conta do Claude.',refused:'O Claude não aceitou este pedido. Mude o texto e tente outra vez.',invalid_json:'A resposta veio bagunçada. Tente de novo.',cancelled:'Parado por você.',not_declared:'O Claude não está ligado nesta versão da cidade.'})[e?.code]||'O Claude falhou no meio do caminho. Toque em continuar.'}

/* ---------- conexões ---------- */
const STUDIO='host:Roblox_Studio';
const SERV=[
 {id:STUDIO,nome:'Roblox Studio',para:'Ler, escrever e testar scripts dentro do seu jogo'},
 {id:'Google Drive',nome:'Google Drive',para:'Ler e guardar arquivos na sua pasta'},
 {id:'Google Docs',nome:'Google Docs',para:'Ler seus documentos'},
 {id:'Google Sheets',nome:'Google Planilhas',para:'Ler suas planilhas'},
 {id:'Google Slides',nome:'Google Apresentações',para:'Ler suas apresentações'},
 {id:'Gmail',nome:'Gmail',para:'Procurar e ler e-mails quando você pedir. Não envia nada'},
 {id:'Google Calendar',nome:'Google Agenda',para:'Ver seus compromissos'},
 {id:'Metricool Social Media Management',nome:'Metricool',para:'Ver números e agenda do TikTok'},
 {id:'Claude Code Remote',nome:'Turno da nuvem',para:'Acordar o gerente na nuvem para pesquisa, GitHub, vídeo e postagem'}];
async function verConexoes(){if(!ESTADO.mcp)return;try{const r=await ESTADO.mcp.listTools();ESTADO.conex={};for(const s of r.servers||[])ESTADO.conex[s.server]={st:s.authStatus,n:(s.tools||[]).length}}catch{}avisar('conex')}
function erroConexao(e,nome){return({needs_reauth:`Entre de novo no ${nome} nas conexões do Claude.`,server_not_connected:nome==='Roblox Studio'?'O Studio não apareceu. Ele só liga no computador, com o app do Claude e o Roblox Studio abertos.':`${nome} ainda não está conectado na sua conta do Claude.`,approval_required:'Falta você permitir esta ação.',cancelled:'Você cancelou a ação.',blocked_by_policy:'Sua conta bloqueia esta ação.',not_in_manifest:'Esta ferramenta ainda não está ligada na cidade.',rate_limited:'Muitos pedidos seguidos. Espere um pouco.'})[e?.code]||(e?.message?String(e.message).slice(0,200):'Não respondeu agora.')}
async function chamar(serv,ferr,inp,op){if(!ESTADO.mcp)throw{code:'server_not_connected'};const r=await ESTADO.mcp.callTool(serv,ferr,inp,op);return r.payload??r}
async function acordarNuvem(motivo){const id=ESTADO.config.gatilho;if(!id)return{ok:false,txt:'Ficou anotado. A nuvem pega no próximo turno.'};
 try{await chamar('Claude Code Remote','fire_trigger',{trigger_id:id,text:'Chamado pela Cidade dos Agentes: '+motivo});return{ok:true,txt:'A nuvem foi acordada. O resultado aparece aqui quando ficar pronto.'}}catch(e){return{ok:false,txt:'Ficou anotado para o próximo turno da nuvem. '+erroConexao(e,'Turno da nuvem')}}}

/* ferramentas que o agente usa dentro do Roblox Studio */
const txt=(d,o={})=>({type:'string',description:d,...o}),DM=txt('Edit para editar o jogo; Client ou Server durante o teste',{enum:['Edit','Client','Server']}),SID=txt('id vindo de list_roblox_studios');
const FERR_STUDIO=[
 ['list_roblox_studios','Lista os Studios abertos e o id de cada um. Chame primeiro.',{},[]],
 ['get_studio_state','Estado do Studio: editando ou testando.',{studio_id:SID},['studio_id']],
 ['multi_edit','Cria ou edita UM script com trocas exatas. Para criar, use className e a primeira troca com old_string vazio.',{studio_id:SID,datamodel_type:DM,file_path:txt('caminho com pontos'),className:txt('Script, LocalScript ou ModuleScript, só ao criar'),edits:{type:'array',items:{type:'object',properties:{old_string:{type:'string'},new_string:{type:'string'}},required:['old_string','new_string']}}},['studio_id','datamodel_type','file_path','edits']],
 ['execute_luau','Roda Luau no Studio e devolve o valor do return, ou o erro. Serve para criar peças, telas e mapas, listar a árvore do jogo (GetDescendants) e ler um script (return script.Source).',{studio_id:SID,datamodel_type:DM,code:txt('código Luau')},['studio_id','datamodel_type','code']],
 ['get_console_output','Lê o console do Studio.',{studio_id:SID},['studio_id']]];
const studioLigado=()=>!!ESTADO.conex[STUDIO]&&ESTADO.conex[STUDIO].n>0;
/* conectores que só leem, por andar: redes sociais vê o TikTok; pesquisa e negócios leem o Drive */
const LEITURA={7:['Metricool Social Media Management',['getBrandSettings','getAnalyticsAvailableMetrics','getAnalyticsDataByMetrics','getBestTimeToPostByNetwork','getScheduledPosts']],8:['Google Drive',['search_files','read_file_content']],9:['Google Drive',['search_files','read_file_content']]};
/* qualquer agente, de qualquer andar, usa o conector que o assunto pede */
const POR_ASSUNTO=[[/tiktok|rede social|redes sociais|seguidor|visualiza|meus v[ií]deos/i,...LEITURA[7]],[/\be-?mails?\b|gmail/i,'Gmail',['search_threads','get_thread']],[/minha agenda|google agenda|compromisso|calend[aá]rio/i,'Google Calendar',['list_events','search_events']],[/planilha|google sheets/i,'Google Sheets',['get_spreadsheet','get_values']],[/meu documento|google docs/i,'Google Docs',['read_doc']],[/minha apresenta|google slides/i,'Google Slides',['read_presentation']],[/google drive|minha pasta|meu drive|planilha|meu documento|google docs|minha apresenta/i,...LEITURA[8]]];
async function ferramentas(ag,mostra,assunto=''){const fz=(serv,nome,l)=>l.map(([name,description,inputSchema])=>({name,description,inputSchema,execute:async(i,c)=>{const ps={t:serv===STUDIO?'studio':'terminal',ferramenta:name,texto:serv===STUDIO?String(i.code||(i.edits||[]).map(e=>e.new_string).join('\n')||i.file_path||name).slice(0,5000):nome+': '+name+' '+JSON.stringify(i).slice(0,800),resposta:''};mostra(`\n> ${nome}: ${name}\n${String(i.code||i.file_path||i.query||'').slice(0,1500)}\n`,ps);try{const r=await chamar(serv,name,i,{signal:c?.signal});const s=typeof r==='string'?r:JSON.stringify(r);ps.resposta=s.slice(0,3000);mostra('< '+s.slice(0,400)+'\n');return s.slice(0,24000)}catch(e){const m=erroConexao(e,nome);ps.resposta=m;mostra('< '+m+'\n');throw new Error(m)}}}));
 if(ag.diretor)return null;const r=[];if((ag.f===2||ehRoblox(assunto)||/no studio/i.test(assunto))&&studioLigado())r.push(...fz(STUDIO,'Roblox Studio',FERR_STUDIO.map(([n,d,properties,required])=>[n,d,{type:'object',properties,required}])));
 const q=new Map();if(LEITURA[ag.f])q.set(LEITURA[ag.f][0],LEITURA[ag.f][1]);for(const[re,s,l]of POR_ASSUNTO)if(re.test(assunto))q.set(s,l);
 for(const[s,nomes]of q){if(r.length>12||!(ESTADO.conex[s]?.n>0))continue;const l=(await Promise.all(nomes.map(async n=>{try{const d=await ESTADO.mcp.describeTool(s,n);return JSON.stringify(d.inputSchema).length<9000?[n,String(d.description||n).slice(0,900),d.inputSchema]:null}catch{return null}}))).filter(Boolean);r.push(...fz(s,SERV.find(x=>x.id===s)?.nome||s,l))}
 return r.length?r:null}

/* ---------- escolher gente ---------- */
const emUso=()=>new Set(ESTADO.jobs.filter(ativo).flatMap(j=>j.etapas.filter(e=>e.st!=='pronto').map(e=>e.ag)));
const ativo=j=>['fila','fazendo'].includes(j.st);
function escolher(f,r,oque,fora,fn='faz'){const uso=emUso(),p=semAcento(oque).split(/[^a-z0-9]+/).filter(x=>x.length>3);let m=null,mn=-1;
 for(const a of AGENTES.slice(f*300+r*50,f*300+r*50+50)){if(uso.has(a.id)||fora.has(a.id))continue;const e=semAcento(a.espec);let n=acaso(a.n+p.length*91+agoraMs()%997)*.5;for(const q of p)if(e.includes(q.slice(0,5)))n+=2;if(funcaoDe(a)?.id===fn)n+=6;if(n>mn){mn=n;m=a}}return m||AGENTES[f*300+r*50]}
function chamarDiretor(f,id,fora){const uso=emUso(),l=AGENTES.slice(f*300+250,f*300+300).filter(a=>a.funcao?.id===id);return l.find(a=>!uso.has(a.id)&&!fora.has(a.id))||l[0]}
function criarTrabalho({titulo,pedido,entrega,etapas,diretores,onde,origem,anexos}){const fora=new Set(),es=[];
 for(const e of etapas.slice(0,7)){const a=e.agente?PORID[e.agente]:escolher(e.f,e.r,e.oque,fora,e.fn);fora.add(a.id);es.push({ag:a.id,oque:String(e.oque).slice(0,1500),st:'fila',tipo:['testa','acaba'].includes(e.fn)&&es.some(x=>x.fn==='faz')&&!(studioLigado()&&ehRoblox(pedido+e.oque))?'melhora':'faz',...(FUNCOES.some(x=>x.id===e.fn)?{fn:e.fn}:{})})}
 const f=PORID[es.at(-1).ag].f;for(const d of(diretores||['ia','rev','seg']).filter(d=>DIRETORES.some(x=>x.id===d)).slice(0,5)){const a=chamarDiretor(f,d,fora);fora.add(a.id);es.push({ag:a.id,oque:a.funcao.nome,st:'fila',tipo:'dir'})}
 const j={id:novoId('t'),titulo:String(titulo).slice(0,120),pedido:String(pedido).slice(0,6000),entrega:String(entrega||'').slice(0,600),onde:onde==='nuvem'?'nuvem':'aqui',origem:origem||'voce',st:'fila',criado:agoraMs(),etapas:es,...(anexos?.length?{anexos}:{})};
 ESTADO.jobs.unshift(j);if(j.onde==='aqui')MEUS.set(j.id,j);gravar('trabalhos/'+j.id,semId(j));es.forEach((e,i)=>setTimeout(()=>{if(ativo(j))entrar(PORID[e.ag])},i*650));avisar('jobs');return j}
const semId=j=>{const{id,...r}=j;return r};
const salvarJob=j=>{avisar('jobs');return gravar('trabalhos/'+j.id,semId(j))};

/* ---------- gerente ---------- */
let ocupadoChat=false;
const CATALOGO=ANDARES.map(a=>`${a.n} ${a.nome}: `+a.salas.slice(0,5).map((s,i)=>`${a.n}${LETRAS[i]} ${s.nome}`).join(', ')).join('\n');
function regrasGerente(){const at=ESTADO.jobs.slice(0,12).map(j=>`- ${j.titulo} [${j.st}${ativo(j)?', etapa '+(j.etapas.filter(e=>e.st==='pronto').length+1)+' de '+j.etapas.length:''}]`).join('\n')||'nenhum';
 return`Você é o Claude, gerente da torre de 20 andares da "Cidade dos Agentes". Fale com o dono em português do Brasil, simples, curto e direto, sem emoji. Ele costuma ditar por voz: ignore frases soltas que não são pedido e entenda a intenção.
Seu trabalho: entender o que ele quer, dividir em etapas e entregar para os agentes certos. Você não faz a tarefa na conversa; cria trabalhos. Se for só conversa ou pergunta rápida, responda e não crie nada. Não peça confirmação: escolha o óbvio e diga o que escolheu. Só pergunte se sem a resposta o trabalho sairia errado.
SALAS (código e assunto):\n${CATALOGO}\nCada sala tem 50 especialistas, 10 em cada função, e um passa o papel para o outro: pesquisa (acha referências e nomes certos na estante), projeta (decide como vai ser), faz (executa), testa (abre, tenta quebrar e conserta), acaba (tira a cara de genérico). Diga a função em cada etapa. Cada andar tem a Diretoria, que confere no fim.
DIRETORES: ${DIRETORES.map(d=>d.id+'='+d.nome).join(', ')}.
ONDE: "aqui" = escrito agora pelos agentes (código, roteiro, texto, site e jogo em HTML, scripts Luau, modelo 3D em código, SVG, planos). "nuvem" = precisa de internet, GitHub, arquivo de vídeo pronto, instalar skill ou publicar: quem faz é o turno da nuvem. REGRA: se alguma etapa é pesquisar, checar fatos ou números, ver GitHub ou notícia, ou se ele pediu um vídeo, o trabalho inteiro vai para "nuvem"; agente "aqui" não tem internet e não pode fingir que pesquisou. Na nuvem dá para entregar arquivo de vídeo: nunca diga que não dá.
Roblox Studio nesta tela: ${studioLigado()?'LIGADO, qualquer agente mexe direto no jogo aberto quando o assunto é Roblox':'desligado (só liga no computador com o app do Claude e o Studio abertos); os agentes do andar 3 escrevem os scripts prontos para colar'}.
Use de 1 a 5 etapas, só as necessárias: cada etapa gasta o uso do dono. Coisa pequena: só "faz". Jogo, sistema, site, roteiro ou qualquer coisa que precisa ficar boa: pesquisa, projeta, faz, testa e, se for algo que se vê, acaba. As etapas podem ser de salas diferentes. Cada etapa deve ser específica, dizer o que produzir e o que passar adiante; a última junta a entrega completa. De 1 a 3 diretores, os que fazem sentido.
Nada de trapaça em jogo, golpe ou cópia de obra alheia: recuse com uma frase e ofereça o caminho certo.
TRABALHOS RECENTES:\n${at}
Responda SOMENTE com um JSON:
{"fala":"o que você diz ao dono","trabalhos":[{"titulo":"curto","entrega":"o que ele vai receber","onde":"aqui","etapas":[{"sala":"3a","funcao":"projeta","oque":"..."}],"diretores":["ia","rev","seg"]}],"obras":[],"bairros":[],"rotina":null}
CONSTRUÇÃO: qualquer coisa que ele queira ver de pé dentro da cidade (prédio, arranha-céu, estátua, quiosque, placa, telão) vai em "obras", no máximo 3: [{"nome":"curto","pedido":"como deve ser, com detalhes","pesquisar":true}]. "pesquisar": true é o normal: os agentes buscam fotos na internet, mostram ao dono e ele diz sim, mais ou menos ou não antes de construir. Use false só quando for coisa inventada e simples ou ele mandar construir direto. Inclua no pedido os interiores, andar por andar. Telão que passa vídeo: diga no pedido que tem tela. Os agentes constroem de verdade aqui dentro. Se ele quer isso no Roblox ou em arquivo 3D, é trabalho normal.
CIDADE MAIOR: bairro novo, prainha, parque, praça, lago, mercado ou mais terrenos vai em "bairros", no máximo 4: [{"nome":"curto","uso":"casas|praia|parque|praca|lago|mercado|terreno"}].
TELÃO: vídeo ou campanha para passar na cidade é trabalho na "nuvem", com roteirista e editores de vídeo nas etapas, e a entrega diz "arquivo de vídeo pronto, colocado no telão da cidade". Um pedido pode ter obra, bairro e trabalho ao mesmo tempo.
REDES: os agentes estão ligados ao TikTok do dono. Ler números e agenda pode ser "aqui" no andar 8; criar e publicar post vai para a "nuvem".
"rotina" só quando ele pedir algo para todo dia: {"titulo":"...","pedido":"..."}. "trabalhos" pode ser [].`}
async function falarComGerente(msg,anexos=[]){if(ocupadoChat)return;msg=msg.trim();if(!msg)return;if(!ESTADO.claude){ESTADO.chat.push({de:'voce',txt:msg,at:agoraMs()},{de:'claude',txt:'Ainda não consegui ligar no seu Claude. Abra a cidade pelo app do Claude ou em claude.ai, com a sua conta.',at:agoraMs()+1});avisar('chat');return}
 ocupadoChat=true;ESTADO.pausa='';ESTADO.ligado=true;ESTADO.chat.push({de:'voce',txt:msg,at:agoraMs(),...(anexos.length?{anexos}:{})});const esperaMsg={de:'claude',txt:'Pensando em quem chamar…',at:agoraMs()+1,pensa:true};ESTADO.chat.push(esperaMsg);avisar('chat');
 try{const hist=ESTADO.chat.filter(m=>!m.pensa).slice(-14),turnos=[{role:'user',content:regrasGerente()+'\n\nA conversa começa agora.'},...hist.map(m=>({role:m.de==='voce'?'user':'assistant',content:m.de==='voce'?m.txt+listaAnexos(m.anexos):JSON.stringify({fala:m.txt,trabalhos:[],rotina:null})}))];
  const im=await imagensDe(anexos);const r=await ESTADO.claude.json(turnos,{cache:false,...(im.length?{images:im}:{})});const feitos=[];
  for(const t of Array.isArray(r.trabalhos)?r.trabalhos.slice(0,6):[]){const et=(t.etapas||[]).map(e=>{const m=/^(1\d|20|[1-9])\s*([a-e])$/i.exec(String(e.sala||'').trim());return m&&e.oque?{f:m[1]-1,r:LETRAS.indexOf(m[2].toLowerCase()),oque:e.oque,fn:FUNCOES.some(x=>x.id===e.funcao)?e.funcao:'faz'}:null}).filter(Boolean);if(!et.length)continue;feitos.push(criarTrabalho({titulo:t.titulo||msg.slice(0,60),pedido:msg,entrega:t.entrega,etapas:et,diretores:t.diretores,onde:t.onde,anexos}))}
  for(const o of Array.isArray(r.obras)?r.obras.slice(0,3):[])if(o?.pedido)construir({nome:String(o.nome||'Obra'),pedido:String(o.pedido),pesquisar:o.pesquisar!==false,anexos});
  for(const b of Array.isArray(r.bairros)?r.bairros.slice(0,4):[])if(b?.uso)abrirBairro(b);
  let fala=String(r.fala||'Certo.');if(r.rotina?.pedido){const id=novoId('r');await gravar('rotinas/'+id,{titulo:String(r.rotina.titulo||'Rotina').slice(0,100),pedido:String(r.rotina.pedido).slice(0,2000),ativa:true,at:agoraMs()});if(!GUARDA.db)ESTADO.rotinas.push({id,...GUARDA.mem['rotinas/'+id]})}
  if(feitos.some(j=>j.onde==='nuvem')){const a=await acordarNuvem('há trabalho novo na fila');fala+='\n\n'+a.txt}
  Object.assign(esperaMsg,{txt:fala,pensa:false,jobs:feitos.map(j=>j.id)})
 }catch(e){Object.assign(esperaMsg,{txt:textoErro(e),pensa:false,erro:true})}
 ocupadoChat=false;ESTADO.chat=ESTADO.chat.slice(-40);gravar('conversa/gerente',{msgs:ESTADO.chat.map(({pensa,...m})=>m)});avisar('chat');girar()}

/* ---------- fazer as etapas ---------- */
const MEUS=new Map(),CTL=new Map(),MAX=2;let rodando=0;
const EU_SOU=(()=>{try{return sessionStorage.cid||(sessionStorage.cid=novoId('c'))}catch{return novoId('c')}})();
function girar(){if(!ESTADO.ligado||ESTADO.pausa||!ESTADO.claude)return;for(const j of[...ESTADO.jobs].reverse()){if(rodando>=MAX)break;if((j.ate||0)>agoraMs())continue;if(j.onde!=='aqui'||!ativo(j)||CTL.has(j.id))continue;rodando++;const c=new AbortController();CTL.set(j.id,c);MEUS.set(j.id,j);tocarTrabalho(j,c).catch(console.error).finally(()=>{rodando--;CTL.delete(j.id);setTimeout(girar,400)})}}
/* não fica parado: quando o limite passa, ou quando a cidade abre com trabalho no meio, os agentes voltam sozinhos */
let volta=0;function voltarSozinho(min){clearTimeout(volta);ESTADO.pausa+=` Eles voltam sozinhos às ${new Date(agoraMs()+min*6e4).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}, se a cidade ficar aberta.`;volta=setTimeout(()=>{if(!ESTADO.pausa)return;ESTADO.pausa='';avisar('pausa');girar()},window.__rapido?300:min*6e4)}
let retomou=false;ouvintes.add(q=>{if(retomou||!['jobs','claude'].includes(q)||!ESTADO.claude||!GUARDA.pronto)return;const l=ESTADO.jobs.filter(j=>j.onde==='aqui'&&ativo(j)&&agoraMs()-j.criado<2*864e5);if(!ESTADO.jobs.length)return;retomou=true;if(l.length&&!ESTADO.ligado){UI.toast(l.length===1?'Os agentes voltaram ao trabalho que estava no meio.':`Os agentes voltaram aos ${l.length} trabalhos que estavam no meio.`,'#3aa35b');ligarProducao()}});
const PAPEL=/\n?\s*\**PAPEL:\**\s*([\s\S]+)$/;
function separar(t){const m=PAPEL.exec(t);return m?{corpo:t.slice(0,m.index).trim(),papel:m[1].trim().slice(0,700)}:{corpo:t.trim(),papel:''}}
async function partes(j,ate){const l=[];for(let i=0;i<ate;i++){if(j.etapas[i].tipo!=='faz')continue;const o=await ler(`entregas/${j.id}-${i}`);if(o?.txt)l.push({i,txt:o.txt})}return l}
function pedidoEtapa(j,k,ps,tools,cab=''){const e=j.etapas[k],a=PORID[e.ag],s=salaDe(a),fu=FUNCOES.find(x=>x.id===(e.fn||'faz')),passou=j.etapas.slice(0,k).filter(x=>x.papel).map(x=>`- ${PORID[x.ag].nome} (${PORID[x.ag].espec}): ${x.papel}`).join('\n');
 const ult=!j.etapas.slice(k+1).some(x=>x.tipo==='faz');let corte=ps.map((p,i)=>{const lim=i===ps.length-1?70000:22000;return`<parte de="${PORID[j.etapas[p.i].ag].nome}">\n${p.txt.length>lim?p.txt.slice(0,lim)+'\n[cortado]':p.txt}\n</parte>`}).join('\n');
 return`Você é ${a.nome}, especialista em ${a.foco} na sala ${s.nome}, andar ${ANDARES[a.f].nome}. Trabalhe em português do Brasil.
SUA FUNÇÃO (${fu.nome}): ${fu.guia}
O QUE VOCÊ SABE: ${SABER[a.f]}
${cab}MENTE MESTRE: você é forte na sua área e também conhece o básico das outras (${ANDARES.filter(x=>x!==ANDARES[a.f]).map(x=>x.nome).join(', ')}). Se surgir um problema fora da sua área, tente resolver antes de passar adiante; se não conseguir, diga no papel o que travou.
TRABALHO: ${j.titulo}\nPEDIDO DO DONO: ${j.pedido}\nENTREGA FINAL ESPERADA: ${j.entrega||'o que o pedido descreve'}
SUA ETAPA (${k+1} de ${j.etapas.length}): ${e.oque}
${passou?'PAPÉIS QUE CHEGARAM:\n'+passou:'Você é a primeira pessoa.'}\n${corte}
${!tools?'':(a.f===2||ehRoblox(e.oque+' '+j.pedido))&&studioLigado()?'Você tem o Roblox Studio aberto como ferramenta. Leia antes de mexer, faça de verdade no jogo e confira o console. Nunca apague o que já existe sem necessidade.':'Você tem ferramentas que leem os dados reais do dono. Use antes de afirmar números; se não responderem, diga isso.'}
Nada de modelo pronto: cada detalhe sai deste pedido. Entregue o trabalho em si, completo e pronto para usar, sem introdução nem conversa. ${ult?'Você fecha a entrega: junte tudo numa versão final inteira.':'Não repita o que os outros já fizeram; faça a sua parte.'} Código sempre inteiro, dentro de um bloco com a linguagem. Não diga que testou, pesquisou ou publicou se não fez. Nada de texto com cara de IA.
Se descobriu algo que vai servir para outros trabalhos da sua sala, escreva uma linha "APRENDI: " com a lição, específica. Na última linha escreva "PAPEL: " e, em uma ou duas frases, o que você fez e o que a próxima pessoa precisa saber.`}
function pedidoDiretor(j,k,ps){const a=PORID[j.etapas[k].ag],d=a.funcao||DIRETORES[1];return`Você é ${a.nome}, da Diretoria do andar ${ANDARES[a.f].nome}. Função: ${d.nome}. ${d.guia}
O QUE O ANDAR SABE: ${SABER[a.f]}
PEDIDO DO DONO: ${j.pedido}\nENTREGA ESPERADA: ${j.entrega}
ENTREGA PARA CONFERIR:\n${ps.slice(-2).map(p=>`<parte>\n${p.txt.slice(0,110000)}\n</parte>`).join('\n')}
Você confere e aponta, não conserta: quem conserta é a equipe de melhoradores. Para cada problema que realmente atrapalha a entrega, escreva uma linha assim, no máximo 8:
FALTA: onde está, o que está errado e como deve ficar.
Se estiver bom, não escreva FALTA. Não invente problema e não elogie. Na última linha escreva "PAPEL: " e em até duas frases o que conferiu e o resultado, com sinceridade.`}
const faltas=t=>[...String(t).matchAll(/^\W*FALTA:\**\s*(.+)$/gm)].map(m=>m[1].trim()).slice(0,8);
const SALA_MELHORA=(()=>{for(const a of ANDARES)for(let r=0;r<5;r++)if(a.salas[r].nome==='Melhoradores')return[a.n-1,r];return[19,4]})();
function pedidoMelhorador(j,k,ps,cab='',maq=''){const e=j.etapas[k],a=PORID[e.ag],fu=FUNCOES.find(x=>x.id===e.fn);return`Você é ${a.nome}, ${fu?`especialista em ${a.foco}, sala ${salaDe(a).nome}. SUA FUNÇÃO (${fu.nome}): ${fu.guia}`:`da equipe de melhoradores da torre, especialista em ${a.espec}. Você pega o que os outros não conseguiram resolver e resolve, em qualquer área.`}
${cab}
O QUE O ANDAR DA ENTREGA SABE: ${SABER[PORID[j.etapas[0].ag].f]}
PEDIDO DO DONO: ${j.pedido}\nENTREGA ESPERADA: ${j.entrega}
${fu?'SUA ETAPA':'O QUE A DIRETORIA APONTOU'}:\n${e.oque}${maq?'\nO QUE A MÁQUINA CONFERIU DE VERDADE:\n'+maq:''}
ENTREGA PARA MELHORAR:\n${ps.slice(-2).map(p=>`<parte>\n${p.txt.slice(0,110000)}\n</parte>`).join('\n')}
${fu?'Conserte ou melhore com trocas, só onde muda de verdade. Se estiver tudo certo, não invente troca.':'Resolva cada ponto com trocas.'} Cada troca assim, com o trecho antigo copiado letra por letra, curto, e que apareça uma única vez:
<<<TROCA
trecho antigo
===
trecho novo
>>>
Na última linha escreva "PAPEL: " e em até duas frases o que resolveu e o que ainda falta, com sinceridade. Antes dela, se descobriu algo que serve para outros trabalhos, uma linha "APRENDI: ".`}
function aplicarTrocas(t,ps){let ok=0,nao=0;const re=/<<<TROCA\r?\n([\s\S]*?)\r?\n===\r?\n([\s\S]*?)\r?\n?>>>/g;let m;while(m=re.exec(t)){const[,a,b]=m;const p=a.trim()&&[...ps].reverse().find(p=>p.txt.split(a).length===2);if(p){p.txt=p.txt.split(a).join(b);p.mudou=true;ok++}else nao++}return{ok,nao}}

async function tocarTrabalho(j,ctl){const trava=()=>GUARDA.db.doc('travas/'+j.id).acquire({holder:EU_SOU,ttlMs:120000});let bate=0;
 if(GUARDA.db)try{const l=await trava();if(!l.acquired){MEUS.delete(j.id);await espera(20000);return}bate=setInterval(()=>trava().catch(()=>{}),60000)}catch{}
 try{await fazerEtapas(j,ctl)}finally{clearInterval(bate)}}
async function fazerEtapas(j,ctl){
 j.st='fazendo';
 for(let k=0;k<j.etapas.length;k++){const e=j.etapas[k];if(e.st==='pronto')continue;if(ctl.signal.aborted)break;const revisa=e.tipo!=='faz',a=PORID[e.ag],corpo=entrar(a);e.st='fazendo';e.ini=agoraMs();corpo.estado='pensa';const antes=j.etapas.slice(0,k).filter(x=>x.papel).map(x=>PORID[x.ag].nome+': '+x.papel).join('\n\n'),escreve={t:revisa?'confere':'codigo',arquivo:j.titulo,texto:'Lendo o pedido…',aoVivo:true};
  const v=VIVO[a.id]={txt:'',job:j.id,k,ini:e.ini,passos:[{t:'papel',titulo:'Minha tarefa',texto:e.oque+'\n\nPedido do dono: '+j.pedido.slice(0,600)},...(antes?[{t:'papel',titulo:'Papéis que chegaram',texto:antes}]:[]),escreve]};corpo.tela=escreve.t;salvarJob(j);
  const ps=await partes(j,k);let base='',ferr='';const mostra=(s,passo)=>{ferr+=s;v.txt=base+ferr;if(passo){v.passos.splice(v.passos.indexOf(escreve),0,passo);corpo.tela=passo.t}avisar('tela:'+a.id)};
  try{const tools=e.tipo==='faz'?await ferramentas(a,mostra,e.oque+' '+j.pedido):null,cab=e.tipo==='dir'?null:await pensarAntes(a,j,e,ps.at(-1)?.txt).catch(x=>(console.error(x),null)),maq=e.tipo==='melhora'?await conferirPorMaquina(ps.slice(-1)).catch(()=>''):'',tc=cab?textoCabeca(cab):'',p0=e.tipo==='dir'?pedidoDiretor(j,k,ps):e.tipo==='melhora'?pedidoMelhorador(j,k,ps,tc,maq):pedidoEtapa(j,k,ps,tools,tc);
   if(cab){const q=[];if(cab.refs.length)q.push(passoBusca(a,cab));if(cab.sk.length||cab.mem.length)q.push({t:'papel',titulo:'O que eu sei sobre isso',texto:[...cab.sk.map(s=>s.n+': '+s.t),...cab.mem.map(m=>'A sala aprendeu: '+m)].join('\n\n')});if(cab.fic)q.push({t:'codigo',arquivo:'fichas oficiais do Roblox',texto:cab.fic.slice(0,4000)});if(maq)q.push({t:'terminal',texto:'testar a entrega',resposta:maq});v.passos.splice(v.passos.indexOf(escreve),0,...q);avisar('tela:'+a.id)}
   const ax=e.tipo==='faz'?await textoAnexos(j.anexos):'',im=e.tipo==='faz'&&!tools?await imagensDe(j.anexos):[];
   const op={signal:ctl.signal,...(im.length?{images:im}:{}),onText:({text})=>{base=text;v.txt=ferr+text;escreve.texto=(tools?'':ferr)+text;corpo.tela=escreve.t;corpo.estado='digita';avisar('tela:'+a.id)}};if(tools)op.tools=tools;else op.cache=false;
   const p=(ax?ax+'\n\n'+p0:p0)+(window.SITE?.web?.(op,e,j,a,mostra)||'');
   /* se a resposta cair no meio, guarda o que veio e continua dali */
   const para=['cancelled','refused','rate_limited','session_expired','not_granted','sampling_disabled','not_declared'],pedir=async(q)=>{for(let n=0;;n++)try{return await ESTADO.claude(q,op)}catch(x){if(!x?.code||para.includes(x.code)||ctl.signal.aborted)throw x;if(!tools&&(x.text||'').length>400)return{text:x.text,truncated:true};if(tools||n>=2)throw x;escreve.texto='A resposta caiu. Tentando de novo…';avisar('tela:'+a.id);await espera((window.__rapido?50:5000)*(n+1))}};
   const resto=!tools&&!revisa&&(e.sobra||'').length>2000?e.sobra:'';let r=resto?{text:resto,truncated:true}:await pedir(p),t=r.text;
   for(let c=0;r.truncated&&c<8&&!tools;c++){const antes=t;ferr=antes;base='';r=await pedir([{role:'user',content:p},{role:'assistant',content:antes.trimEnd()},{role:'user',content:'Seu texto foi cortado. Continue exatamente do caractere onde parou, sem repetir nada e sem abrir o bloco de novo. Termine com a linha PAPEL.'}],op);t=antes+r.text}
   for(const m of t.matchAll(APRENDI))aprender(a,m[1]).catch(()=>{});t=t.replace(APRENDI,'').replace(/\n{3,}/g,'\n\n');const s=separar(t);e.papel=s.papel||(revisa?'Conferi e não deixei recado.':'Terminei a minha parte.');
   if(e.tipo==='dir'){const f=faltas(t);e.faltas=f;if(f.length)e.papel+=` Apontei ${f.length} ${f.length===1?'ponto':'pontos'} para os melhoradores.`;
    if(!j.etapas.slice(k+1).some(x=>x.st!=='pronto')&&!j.etapas.some(x=>x.tipo==='melhora'&&!x.fn)){const td=j.etapas.filter(x=>x.tipo==='dir').flatMap(x=>x.faltas||[]);if(td.length){const m=escolher(...SALA_MELHORA,td.join(' '),new Set(j.etapas.map(x=>x.ag))),c2=chamarDiretor(a.f,'rev',new Set(j.etapas.map(x=>x.ag)));j.etapas.push({ag:m.id,oque:td.map(x=>'- '+x).join('\n').slice(0,3000),st:'fila',tipo:'melhora'},{ag:c2.id,oque:'Conferir se os melhoradores resolveram',st:'fila',tipo:'dir'});entrar(m);entrar(c2)}}
    await gravar(`entregas/${j.id}-${k}`,{txt:s.corpo.slice(0,60000)||e.papel,ag:a.id,job:j.id,at:agoraMs(),tipo:'dir'})}
   else if(e.tipo==='melhora'){const q=aplicarTrocas(t,ps);e.trocas=q.ok;if(q.nao)e.papel+=` (${q.nao} troca${q.nao>1?'s':''} não encaixou)`;for(const p of ps)if(p.mudou){const o=await ler(`entregas/${j.id}-${p.i}`);await gravar(`entregas/${j.id}-${p.i}`,{...o,txt:p.txt,rev:(o.rev||0)+1})}await gravar(`entregas/${j.id}-${k}`,{txt:s.corpo.slice(0,60000)||e.papel,ag:a.id,job:j.id,at:agoraMs(),tipo:'melhora'})}
   else await gravar(`entregas/${j.id}-${k}`,{txt:(ferr&&tools?ferr.slice(0,40000)+'\n':'')+(s.corpo.slice(0,190000)),ag:a.id,job:j.id,at:agoraMs(),tipo:'faz',cortado:!!r.truncated});
   escreve.aoVivo=false;escreve.texto=s.corpo;v.passos.push({t:'papel',titulo:'Papel que eu passei',texto:e.papel});const g=v.passos.slice(-25).map(p=>({...p,texto:String(p.texto||'').slice(0,5000),resposta:p.resposta?String(p.resposta).slice(0,3000):undefined}));gravar('telas/'+a.id,{passos:g,at:agoraMs(),job:j.id});
   delete e.sobra;e.st='pronto';e.fim=agoraMs();corpo.estado='';salvarJob(j);marcarAgente(a,j,e.papel);
   const prox=j.etapas.slice(k+1).find(x=>x.st!=='pronto');if(prox){entregarPapel(a,PORID[prox.ag],e.papel);setTimeout(()=>sairDoPredio(a),14000)}else{falar(a,'Tudo pronto. Entrega na sua mesa.',9);setTimeout(()=>j.etapas.forEach(x=>sairDoPredio(PORID[x.ag])),9000)}
   setTimeout(()=>{if(VIVO[a.id]===v)delete VIVO[a.id]},60000);
  }catch(er){corpo.estado='';e.st='fila';if(er.text&&er.code!=='refused')e.sobra=((ferr&&!tools?ferr:'')+er.text).slice(0,60000);if(er.code==='cancelled'){if(j.st==='fazendo')j.st='parado'}else if(['rate_limited','session_expired','not_granted','sampling_disabled','not_declared'].includes(er.code)){ESTADO.pausa=textoErro(er);j.st='fila';if(er.code==='rate_limited')voltarSozinho(er.reason==='usage_limit'?30:1.5)}else if(er.code!=='refused'&&(e.tent=(e.tent||0)+1)<=3){j.st='fila';const ms=(window.__rapido?100:20000)*e.tent;j.ate=agoraMs()+ms;setTimeout(girar,ms+500);if(!er.code)console.error(er)}else{j.st='erro';j.erro=er.code?textoErro(er):'Um defeito da cidade parou esta etapa: '+String(er.message||er).slice(0,160);if(!er.code)console.error(er)}delete VIVO[a.id];await salvarJob(j);avisar('pausa');if(j.st!=='fila')j.etapas.forEach(x=>sairDoPredio(PORID[x.ag]));return}}
 if(ctl.signal.aborted){if(j.st==='fazendo')j.st='parado'}else{j.st='pronto';j.fim=agoraMs();avisar('pronto:'+j.id)}
 await salvarJob(j);setTimeout(()=>MEUS.delete(j.id),3000)}
async function marcarAgente(a,j,papel){const d=await ler('agentes/'+a.id)||{total:0,feitos:[]};gravar('agentes/'+a.id,{total:(d.total||0)+1,feitos:[{job:j.id,titulo:j.titulo,papel:papel.slice(0,300),at:agoraMs()},...(d.feitos||[])].slice(0,20),notas:d.notas||[]})}
function pararTrabalho(j){j.st='parado';const c=CTL.get(j.id);if(c)c.abort();else j.etapas.forEach(x=>sairDoPredio(PORID[x.ag]));salvarJob(j)}
function continuarTrabalho(j){if(!j)return;j.st='fila';j.erro='';j.etapas.forEach(e=>{if(e.st==='fazendo')e.st='fila'});if(j.onde==='aqui')MEUS.set(j.id,j);ESTADO.ligado=true;ESTADO.pausa='';salvarJob(j);j.etapas.filter(e=>e.st!=='pronto').forEach(e=>entrar(PORID[e.ag]));girar()}
function ligarProducao(){ESTADO.ligado=true;ESTADO.pausa='';avisar('pausa');girar()}
async function apagarTrabalho(j){if(CTL.has(j.id))pararTrabalho(j);MEUS.delete(j.id);ESTADO.jobs=ESTADO.jobs.filter(x=>x.id!==j.id);avisar('jobs');await apagar('trabalhos/'+j.id);for(let i=0;i<j.etapas.length;i++)await apagar(`entregas/${j.id}-${i}`)}

/* conversa com um agente */
const FALAS={};
async function falarComAgente(a,msg,ver){const h=FALAS[a.id]||(FALAS[a.id]=[]);h.push({de:'voce',txt:msg});const d=await ler('agentes/'+a.id),j=ESTADO.jobs.find(j=>ativo(j)&&j.etapas.some(e=>e.ag===a.id)),onde=ondeEsta(a);
 const p=`Você é ${a.nome}, morador da Cidade dos Agentes, casa ${a.casa+1}. Na torre você é ${a.diretor?'da Diretoria':'especialista'}: ${a.espec}, sala ${salaDe(a).nome}, andar ${ANDARES[a.f].nome}. Seus amigos: ${amigos(a).map(x=>x.nome).join(', ')}. Agora você está: ${onde==='torre'?'na torre, trabalhando':onde==='dormindo'?'em casa; o dono te acordou':onde==='casa'?'em casa':'passeando ('+onde+')'}.
${j?`Você está no trabalho "${j.titulo}". Sua etapa: ${j.etapas.find(e=>e.ag===a.id).oque}.`:'Você está sem tarefa.'}
O que você já entregou de verdade: ${(d?.feitos||[]).slice(0,5).map(f=>f.titulo+': '+f.papel).join(' | ')||'nada ainda'}. Não invente outros feitos. ${resumoVida(a)}
Converse com o dono em português do Brasil, com personalidade, no máximo 4 frases, sem emoji. Você entende a fundo de ${a.foco}: ${SABER[a.f]} Se ele pedir uma tarefa, diga para tocar em "Dar tarefa" aqui embaixo.`;
 const r=await ESTADO.claude([{role:'user',content:p},...h.slice(-10).map(m=>({role:m.de==='voce'?'user':'assistant',content:m.txt}))],{cache:false,onText:({text})=>ver(text)});h.push({de:'ag',txt:r.text});return r.text}

/* papéis e telas que vieram da nuvem ou de outro aparelho */
function sincronizarPredio(){for(const j of ESTADO.jobs){if(!ativo(j))continue;j.etapas.forEach(e=>{const a=PORID[e.ag];if(!a)return;if(e.st!=='pronto'){const novo=!QUEM_TRABALHA.has(a.id),c=novo?entrar(a,!PRIMEIRA?false:true):QUEM_TRABALHA.get(a.id);if(!CTL.has(j.id))c.estado=e.st==='fazendo'?'digita':''}else if(QUEM_TRABALHA.has(a.id)&&j.onde==='nuvem')sairDoPredio(a)})}
 const fica=new Set(ESTADO.jobs.filter(ativo).flatMap(j=>j.etapas.map(e=>e.ag)));for(const[id,e]of QUEM_TRABALHA)if(!fica.has(id)&&!VIVO[id]&&!e.saindo)sairDoPredio(e.ag);if(GUARDA.pronto)PRIMEIRA=false}
let PRIMEIRA=true;ouvintes.add(q=>{if(q==='jobs')sincronizarPredio()});
