/* Versão direta: a cidade abre aqui mesmo. Os agentes de verdade trabalham na cidade do Claude, então cada pedido vira um texto para levar até lá. Carrega por último. */
{
const{el,botao,toast,micro,janela,jan,abrirPC}=UI,CASA='https://claude.ai/artifact/XDJ2Lp7t7aTmByhkmC6bGa';
function levar(texto){const t=el('textarea',{id:'levarTxt',rows:5,'aria-label':'Pedido',value:String(texto||'')}),st=el('p',{class:'nota',role:'status'}),
 a=el('a',{class:'irClaude',href:CASA,target:'_blank',rel:'noopener'},'Copiar e abrir no Claude');
 a.addEventListener('click',()=>{const v=t.value.trim();if(!v)return;const f=()=>{t.focus();t.select();st.textContent=document.execCommand('copy')?'Copiado. Agora é só colar.':'Não consegui copiar. Selecione o texto e copie.'};navigator.clipboard?.writeText?navigator.clipboard.writeText(v).then(()=>{st.textContent='Copiado. Agora é só colar.'},f):f()});
 janela('Levar para os agentes',el('p',{},'Quem faz o trabalho são os agentes da cidade do Claude. Copie o pedido, abra e cole na conversa com o gerente.'),t,el('div',{class:'linha'},a,micro(t),botao('Voltar ao jogo',()=>jan.close())),st)}
SITE.levar=levar;

/* ninguém finge que está trabalhando: o que precisa dos agentes vai para lá */
falarComGerente=async m=>levar(m);
construir=async o=>{levar(`${o.reforma?'Reforme':'Construa'} ${o.nome}: ${o.pedido}`);return null};
procurarMais=async(o,d)=>levar(`Construa ${o.nome}: ${o.pedido}\n${d||''}`);
reuniao=async t=>{levar('Faça uma reunião na praça sobre: '+t);throw{code:'levado'}};
continuarTrabalho=j=>j&&levar(j.pedido);
const erro=textoErro;textoErro=e=>e?.code==='levado'?'':erro(e);

/* conversa de moradores feita aqui mesmo, com o que cada um é */
const um=l=>l[Math.random()*l.length|0];
conversar=async(a,b)=>{const p=pessoa(a),q=pessoa(b),v=LACOS.find(x=>x.id===laco(a,b)),ob=um(OBRAS.filter(o=>o.st==='obra'))?.nome,n=x=>x.nome.split(' ')[0];
 const meio=um([[[0,`Hoje só pensei em ${p.gosto}.`],[1,`Engraçado, eu prefiro ${q.gosto}.`],[0,'A gente pode juntar as duas coisas.']],[[0,`Sabe qual é o meu sonho? ${p.sonho}.`],[1,`Sério? O meu é ${q.sonho}.`],[0,'Então um ajuda o outro.']],[[0,ob?`Você já entrou no ${ob}?`:'Queria um prédio novo por aqui.'],[1,ob?'Ainda não. Me leva lá amanhã?':'Eu também. Bem colorido.'],[0,'Combinado!']],[[1,`Como vai o trabalho com ${a.foco.toLowerCase()}?`],[0,'Puxado, mas eu gosto.'],[1,`O meu é ${b.foco.toLowerCase()}. Também não para.`]]]);
 const falas=[[0,um([`Oi, ${n(b)}!`,`${n(b)}, que bom te ver.`,`E aí, ${n(b)}?`])],[1,um([`Oi, ${n(a)}! Tudo certo?`,'Sumiu, hein?','Estava indo para casa agora.'])],...meio,[1,um(['Vou nessa. Até mais!','Passa lá em casa depois.','Adorei a conversa.'])]].map(([q,t])=>({q,t:t.slice(0,160)}));
 const d={falas,resumo:`conversaram sobre ${um([p.gosto,q.gosto])}`,pontos:Math.min(100,(v?.pontos??10)+3),vezes:(v?.vezes||0)+1,at:Date.now()},id=laco(a,b);LACOS=[{id,...d},...LACOS.filter(x=>x.id!==id)];gravar('sociedade/'+id,d);avisar('vida');return{...d,gente:[a,b]}};

/* programa Agentes, no lugar da conversa com o gerente */
const IDEIAS=['Crie um sistema de chocar ovos para o meu jogo de Roblox, com raridades e salvamento','Faça um roteiro de 90 segundos no estilo "na minha cidade todo mundo tem…"','Construa um farol listrado com luz em cima','Monte uma página para divulgar meu jogo'];
function appAgentes(a){const t=el('textarea',{id:'msg',rows:4,placeholder:'O que os agentes devem fazer?'});
 a.append(el('h2',{},'Pedir aos agentes'),el('p',{},'Aqui você passeia, dirige, entra nos prédios e abre bairros. Para os agentes trabalharem, leve o pedido para a cidade do Claude.'),t,el('div',{class:'linha'},micro(t),botao('Levar o pedido',()=>{const v=t.value.trim();v?levar(v):t.focus()},'verde'),el('a',{class:'irClaude',href:CASA,target:'_blank',rel:'noopener'},'Abrir a cidade do Claude')),el('div',{class:'linha'},IDEIAS.map(x=>botao(x,()=>{t.value=x;t.focus()}))),el('p',{class:'nota'},'São duas cidades separadas. O que você fizer aqui fica só neste aparelho.'))}
for(const x of['gerente','navegador','redes','rotina','conexoes','skills'])document.getElementById('app-'+x)?.remove();
UI.registrar('gerente','Agentes',appAgentes,'quadro');
}
