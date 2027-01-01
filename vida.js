/* Sociedade: jeito de cada morador, clubes, família, amizades, conversas e reuniões na praça. */
const JEITOS=['fala pouco e observa tudo','ri de tudo','organiza até a gaveta dos outros','sempre atrasa cinco minutos','faz amizade na fila','desconfia de novidade','sonha acordado','compete até para subir escada','cuida de todo mundo','conta história comprida','é direto até demais','inventa apelido para todos'];
const GOSTOS=['pescar sem anzol','colecionar chapéus','plantar tomate','jogar peteca','tocar violão','fazer pão','consertar rádio','correr no parque','pintar ovos','ler gibi','dançar mal','observar estrelas','cuidar de gatos','montar quebra-cabeça'];
const SONHOS=['abrir uma padaria','ganhar a eleição','construir um farol','conhecer o mar','ter um jardim no telhado','fazer um filme','criar um jogo famoso','morar perto do lago','escrever um livro','ensinar crianças','tocar na praça','fazer uma ponte'];
const CLUBES=[['Clube do Xadrez',47,40],['Os Pixels (banda)',67,73],['Jardineiros',49,45],['Corredores',45,46],['Clube do Livro',120,90],['Cozinheiros',101,31],['Astronautas de Quintal',116,92],['Dança dos Vizinhos',72,78],['Pescadores sem Anzol',29,80],['Teatro de Bonecos',123,93],['Inventores',118,87],['Amigos dos Patos',33,80]];
function pessoa(a){return{jeito:JEITOS[acaso(a.n*7+301)*JEITOS.length|0],gosto:GOSTOS[acaso(a.n*7+302)*GOSTOS.length|0],sonho:SONHOS[acaso(a.n*7+303)*SONHOS.length|0],clube:acaso(a.n*7+304)*CLUBES.length|0,idade:20+(acaso(a.n*7+305)*55|0)}}
const vizinhos=a=>a.lar.mor.filter(x=>x!==a).slice(0,4);
const semana=()=>Math.floor((Date.now()/864e5+3)/7);
const prefeito=()=>AGENTES[acaso(semana()*71+5)*AGENTES.length|0];
function posClube(a,t){const c=CLUBES[acaso(a.n*7+304)*CLUBES.length|0],an=a.h*6.28,r=1.3+a.h3*2.6;return{x:c[1]+Math.cos(an)*r,y:c[2]+Math.sin(an)*r*.6,dir:Math.sin(an)>.3?1:Math.cos(an)>0?3:2,fr:menosMov?0:(t*2+a.h*9|0)%4===1?1:0}}
let LACOS=[],REUNIOES=[];
EXTRAS.push((db,lista)=>{lista(db.collection('sociedade').orderBy('at','desc').limit(60),l=>{LACOS=l;avisar('vida')});lista(db.collection('vida').orderBy('at','desc').limit(20),l=>{REUNIOES=l;avisar('vida')})});
const laco=(a,b)=>[a.id,b.id].sort().join('-');
function resumoVida(a){const p=pessoa(a),l=LACOS.filter(x=>x.id.split('-').includes(a.id)).slice(0,4);return`Seu jeito: ${p.jeito}. Tem ${p.idade} anos, gosta de ${p.gosto}, sonha em ${p.sonho} e é do clube ${CLUBES[p.clube][0]}.${l.length?' Lembranças: '+l.map(x=>{const o=PORID[x.id.split('-').find(i=>i!==a.id)];return`com ${o?.nome}: ${x.resumo}`}).join(' | '):''}`}
const amizade=n=>n>=60?'melhores amigos':n>=35?'bons amigos':n>=15?'amigos':n>=0?'conhecidos':'brigados';

async function conversar(a,b){const id=laco(a,b),v=LACOS.find(x=>x.id===id),r=await ESTADO.claude.json(`Cidade dos Agentes, uma cidade de blocos bem-humorada. Escreva uma conversa curta e natural entre dois moradores adultos, em português do Brasil, com 6 a 8 falas de até 14 palavras cada. Nada de lição de moral, nada ofensivo, sem romance.
0: ${a.nome}, ${a.espec}. ${resumoVida(a)}
1: ${b.nome}, ${b.espec}. ${resumoVida(b)}
Amizade hoje: ${v?v.pontos+' de 100. Da última vez: '+v.resumo:'acabaram de se conhecer'}.
Obras na cidade: ${OBRAS.map(o=>o.nome).join(', ')||'nenhuma ainda'}. Prefeitura: ${prefeito().nome}.
Algo pequeno acontece ou muda entre eles. Responda SOMENTE com JSON: {"falas":[{"q":0,"t":"..."}],"resumo":"o que um vai lembrar do outro, até 18 palavras","muda":número de -8 a 12}`,{cache:false});
 const d={falas:falasOk(r.falas,2),resumo:String(r.resumo||'').slice(0,200),pontos:Math.max(-20,Math.min(100,(v?.pontos??10)+(Math.max(-8,Math.min(12,+r.muda||0))))),vezes:(v?.vezes||0)+1,at:agoraMs()};if(!d.falas.length)throw{code:'invalid_json'};
 LACOS=[{id,...d},...LACOS.filter(x=>x.id!==id)];gravar('sociedade/'+id,d);avisar('vida');return{...d,gente:[a,b]}}
const falasOk=(l,n)=>(Array.isArray(l)?l:[]).filter(f=>f&&f.t&&+f.q>=0&&+f.q<n).slice(0,14).map(f=>({q:+f.q,t:String(f.t).slice(0,160)}));
async function reuniao(tema){const g=[prefeito()],s=Date.now()%1e6|0;for(let k=0;g.length<5;k++){const a=AGENTES[acaso(s+k*13)*AGENTES.length|0];if(!g.includes(a)&&!QUEM_TRABALHA.has(a.id)&&!FORCADO.has(a.n))g.push(a)}
 const r=await ESTADO.claude.json(`Cidade dos Agentes. Reunião de moradores na praça. Tema trazido pelo dono da cidade: "${String(tema).slice(0,500)}".
Moradores: ${g.map((a,i)=>`${i}: ${a.nome}${i?'':' (prefeitura da semana)'}, ${a.espec}, ${pessoa(a).jeito}, sonha em ${pessoa(a).sonho}`).join('; ')}.
Obras prontas: ${OBRAS.map(o=>o.nome).join(', ')||'nenhuma'}.
Escreva a reunião em português do Brasil: 8 a 11 falas de até 16 palavras, com discordância de verdade, ideias concretas e humor leve, sem ofensa. No fim votam. Responda SOMENTE com JSON: {"falas":[{"q":0,"t":"..."}],"votos":{"sim":n,"nao":n},"decisao":"até 20 palavras","obra":null ou {"nome":"curto","pedido":"prédio de blocos que eles decidiram construir"}}`,{cache:false});
 const d={tema:String(tema).slice(0,300),gente:g.map(a=>a.id),falas:falasOk(r.falas,5),sim:Math.max(0,Math.min(5,r.votos?.sim|0)),nao:Math.max(0,Math.min(5,r.votos?.nao|0)),decisao:String(r.decisao||'').slice(0,240),obra:r.obra?.pedido?{nome:String(r.obra.nome||'Obra').slice(0,28),pedido:String(r.obra.pedido).slice(0,800)}:null,at:agoraMs()};if(!d.falas.length)throw{code:'invalid_json'};
 const id=novoId('v');REUNIOES=[{id,...d},...REUNIOES];gravar('vida/'+id,d);avisar('vida');return{id,...d}}

/* a conversa acontece na praça, com balões */
let cenaVida=0;
function assistir(gente,falas){clearInterval(cenaVida);limparCena();const cx=72,cy=79,n=gente.length;gente.forEach((a,i)=>{const an=n===2?(i?0:Math.PI):Math.PI+i/(n-1)*Math.PI,x=cx+Math.cos(an)*(n===2?1:2.4),y=cy+Math.sin(an)*1.3;FORCADO.set(a.n,{onde:'praca',cena:true,fala:'',pos:()=>({x,y,dir:n===2?(i?3:2):i===0?2:i===n-1?3:0,fr:0})})});
 irAoLugar(cx,cy+1.9);J.dir=1;if(V3.on){V3.ang=0;V3.alt=0}let k=0;const passa=()=>{gente.forEach(a=>{const f=FORCADO.get(a.n);if(f)f.fala=''});const f=falas[k++];if(!f){clearInterval(cenaVida);setTimeout(limparCena,2500);return}const q=FORCADO.get(gente[f.q].n);if(q)q.fala=f.t};passa();cenaVida=setInterval(passa,3600)}
function limparCena(){FORCADO.forEach((v,k)=>{if(v.cena)FORCADO.delete(k)})}
