/* Construção: os agentes erguem prédios de blocos nos terrenos da cidade, em 2D e em 3D. */
const agoraMs=()=>Date.now();
const novoId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const EXTRAS=[];/* ligações extras com o banco: f(db, lista, erro) */
const FORCADO=new Map();/* morador -> {onde, pos(a,t), fala} quando tem compromisso marcado */
let OBRAS=[],OBRAS_DB=[];const PROJETANDO=new Map();
const MATS=['liso','tijolo','madeira','pedra','janelas','vidro','telha','luz','letreiro','tela','marmore','metal','painel','grama','concreto','neon'];
const LZ=7,LA=24,LF=6;/* terreno: 7 de largura, 24 de altura, 6 de fundo */

function limparBlocos(l){if(typeof l==='string')try{l=JSON.parse(l)}catch{l=[]}if(!Array.isArray(l))return[];const n=(v,a,b)=>Math.max(a,Math.min(b,Math.round((+v||0)*20)/20));
 return l.slice(0,640).map(b=>{const x=n(b.x,0,LZ-.1),y=n(b.y,0,LA-.1),z=n(b.z,0,LF-.1);return{x,y,z,w:Math.min(n(b.w,.1,LZ),LZ-x),h:Math.min(n(b.h,.1,LA),LA-y),d:Math.min(n(b.d,.1,LF),LF-z),cor:/^#[0-9a-f]{6}$/i.test(b.cor)?b.cor:'#b5854c',mat:MATS.includes(b.mat)?b.mat:'liso',...(b.mat==='letreiro'?{txt:String(b.txt||'').slice(0,40)}:{})}}).filter(b=>b.w>0&&b.h>0&&b.d>0).sort((a,b)=>a.y-b.y||a.z-b.z)}
/* quem é pintado antes: o que está embaixo e atrás */
function ordemPintura(bl){const feito=new Set(),r=[],e=.001,vem=(a,b)=>(a.y+a.h<=b.y+e||a.z+a.d<=b.z+e)&&!(b.y+b.h<=a.y+e||b.z+b.d<=a.z+e);
 const v=(i,f)=>{if(feito.has(i)||f>200)return;feito.add(i);const b=bl[i];bl.forEach((a,k)=>{if(k!==i&&!feito.has(k)&&a.x<b.x+b.w&&b.x<a.x+a.w&&vem(a,b))v(k,f+1)});r.push(i)};bl.forEach((_,i)=>v(i,0));return r}
const PW=LZ*16,JAN='#7fb4dc';
const topoDe=bl=>bl.length?Math.max(...bl.map(b=>b.y+b.h)):0;
function escrever(g,txt,x,y,w,h,cor){let t=Math.min(h*.86,15);g.font=`700 ${t}px "Pixelify Sans",system-ui`;const m=g.measureText(txt).width;if(m>w-2)t*=(w-2)/m;g.font=`700 ${Math.max(5,t)}px "Pixelify Sans",system-ui`;g.fillStyle=cor;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x+w/2,y+h/2+.5,w);g.textAlign='left'}
const claro=c=>{const n=parseInt(c.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140};
function pintarBlocos(bl,n=bl.length,ordem=ordemPintura(bl),WB=LZ,FB=LF){const PW=WB*16,LF=FB,PH=Math.ceil(LF+topoDe(bl)+1)*16,c=tela(PW,PH),g=c.getContext('2d');
 for(const i of ordem){if(i>=n)continue;const b=bl[i],X=Math.round(b.x*16),W=Math.max(1,Math.round(b.w*16)),H=Math.max(1,Math.round(b.h*16)),D=Math.round(b.d*16),Y=PH-Math.round((LF-b.z-b.d)*16)-Math.round((b.y+b.h)*16);
  g.fillStyle=b.cor;g.fillRect(X,Y,W,H);g.fillStyle=tom(b.cor,24);g.fillRect(X,Y-D,W,D);
  for(let k=0;k<W*H/22;k++){g.fillStyle=tom(b.cor,(acaso(i*97+k)-.5)*26|0);g.fillRect(X+acaso(i*31+k*3)*W|0,Y+acaso(i*17+k*7)*H|0,1,1)}
  const esc=tom(b.cor,-34);g.fillStyle=esc;
  if(b.mat==='tijolo'||b.mat==='pedra'){const p=b.mat==='pedra'?8:4;for(let y=p-1;y<H;y+=p)g.fillRect(X,Y+y,W,1);for(let y=0,k=0;y<H;y+=p,k++)for(let x=k%2?p:p*2;x<W;x+=p*2)g.fillRect(X+x,Y+y,1,Math.min(p,H-y))}
  else if(b.mat==='madeira'){for(let y=3;y<H;y+=4)g.fillRect(X,Y+y,W,1)}
  else if(b.mat==='telha'){for(let y=2;y<D;y+=4)g.fillRect(X,Y-D+y,W,1);for(let y=3;y<H;y+=4)g.fillRect(X,Y+y,W,1)}
  else if(b.mat==='janelas'&&W>7&&H>7){const nx=Math.max(1,Math.round(W/12)),ny=Math.max(1,Math.round(H/16)),px=W/nx,py=H/ny;for(let a=0;a<nx;a++)for(let d=0;d<ny;d++){const x=X+Math.round(a*px+px/2-3.5),y=Y+Math.round(d*py+py/2-4);g.fillStyle=esc;g.fillRect(x-1,y-1,9,10);g.fillStyle=JAN;g.fillRect(x,y,7,8);g.fillStyle='#cfe8f7';g.fillRect(x+1,y+1,2,2)}}
  else if(b.mat==='vidro'){g.fillStyle=tom(b.cor,60);for(let x=3;x<W;x+=9)g.fillRect(X+x,Y+2,2,Math.max(1,H-4));g.fillStyle=esc;for(let x=8;x<W;x+=9)g.fillRect(X+x,Y,1,H)}
  else if(b.mat==='marmore'){g.fillStyle=tom(b.cor,-22);for(let k=0;k<W*H/60;k++){const a=X+acaso(i*7+k*5)*W|0,q=Y+acaso(i*3+k*11)*H|0;g.fillRect(a,q,Math.min(3,X+W-a),1)}}
  else if(b.mat==='metal'){g.fillStyle=tom(b.cor,34);g.fillRect(X,Y+Math.round(H*.25),W,1);g.fillStyle=esc;if(W>20)for(let x=12;x<W;x+=12)g.fillRect(X+x,Y,1,H)}
  else if(b.mat==='painel'){for(let y=8;y<H;y+=9)g.fillRect(X,Y+y,W,1);for(let x=10;x<W;x+=11)g.fillRect(X+x,Y,1,H);g.fillStyle='#7fe0ff';for(let y=4;y<H;y+=18)g.fillRect(X+2,Y+y,Math.max(1,W-4),1)}
  else if(b.mat==='concreto'){for(let y=15;y<H;y+=16)g.fillRect(X,Y+y,W,1)}
  else if(b.mat==='grama'){g.fillStyle=tom(b.cor,26);for(let k=0;k<W*(H+D)/16;k++)g.fillRect(X+acaso(i*5+k*3)*W|0,Y-D+acaso(i*9+k*7)*(H+D)|0,2,1)}
  else if(b.mat==='neon'){g.fillStyle=b.cor;g.fillRect(X,Y,W,H);g.fillStyle=tom(b.cor,50);g.fillRect(X+1,Y+1,Math.max(1,W-2),Math.max(1,H>>1))}
  else if(b.mat==='letreiro')escrever(g,b.txt,X,Y,W,H,claro(b.cor)?'#22252e':'#fff');
  else if(b.mat==='tela'){g.fillStyle='#0c1018';g.fillRect(X,Y,W,H)}
  else if(b.mat==='luz'){g.fillStyle='#fff6c9';g.fillRect(X+1,Y+1,Math.max(1,W-2),Math.max(1,H-2))}
  if(b.mat==='neon')continue;g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X,Y+H-1,W,1);g.fillRect(X+W-1,Y,1,H);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(X,Y,W,1)}
 return c}
function pintarLuz(c){const r=tela(c.width,c.height),g=r.getContext('2d'),d=c.getContext('2d').getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const j=a[i]===127&&a[i+1]===180&&a[i+2]===220,l=a[i]===255&&a[i+1]===246&&a[i+2]===201;if(j||l){a[i]=255;a[i+1]=224;a[i+2]=132}else a[i+3]=0}g.putImageData(d,0,0);return r}
function retratoObra(bl){const c=pintarBlocos(limparBlocos(bl));c.className='retratoObra';return c}

const loteDe=o=>TERRENOS.find(l=>l.n===o.lote);
const progresso=o=>parada(o)?0:Math.max(0,Math.min(1,(agoraMs()-o.ini)/(o.dur||1)));
const parada=o=>['projeto','pesquisa','confirma'].includes(o.st);
const quantos=o=>{const n=o.bl?.length||0,p=progresso(o);return p>=1?n:Math.floor(p*n)};
let solObras=[];
function arrumarObras(){for(const i of solObras)CID.solido[i]=0;solObras=[];FORCADO.forEach((v,k)=>{if(v.onde==='obra')FORCADO.delete(k)});
 for(const o of OBRAS){if(!o.bl){o.bl=limparBlocos(o.blocos);o.ordem=ordemPintura(o.bl)}const l=loteDe(o);if(!l)continue;
  for(const b of o.bl)if(b.y<1.2)for(let y=Math.floor(b.z+.2);y<b.z+b.d-.2;y++)for(let x=Math.floor(b.x+.2);x<b.x+b.w-.2;x++){const i=ix(l.x+x,l.y+5+y);if(!CID.solido[i]){CID.solido[i]=1;solObras.push(i)}}
  if(progresso(o)<1)(o.ag||[]).forEach((id,k)=>{const a=PORID[id];if(a)FORCADO.set(a.n,{onde:'obra',pos:(a,t)=>posObreiro(o,l,k,a,t)})})}}
/* vai buscar bloco na calçada, volta e martela */
function posObreiro(o,l,k,a,t){if(k>5){const w=(t*.9+k*9)%28,f=menosMov?0:[0,1,0,2][(t*6+k|0)%4];return{x:l.x-3+(w<14?w:28-w),y:l.y+12.5+k%2*.5,dir:w<14?2:3,fr:f,papel:k%2?'bloco':false,cap:true}}const r=posObra(o,l,k,a,t);r.cap=true;return r}
function posObra(o,l,k,a,t){if(progresso(o)>=1){queueMicrotask(arrumarObras)}const c=(t*.16+k*.21)%1,x0=l.x+.2+k*1.25,f=menosMov?0:[0,1,0,2][(t*6+k|0)%4];
 if(c<.3){const p=c/.3;return{x:x0+p*.6,y:l.y+12.6-p*1.2,dir:1,fr:f,papel:'bloco'}}if(c<.75)return{x:x0+.6,y:l.y+11.4,dir:1,fr:menosMov?0:(t*7+k|0)%2?1:2};const p=(c-.75)/.25;return{x:x0+.6-p*.6,y:l.y+11.4+p*1.2,dir:0,fr:f}}

EXTRAS.push((db,lista)=>{lista(db.collection('obras').orderBy('at','desc').limit(80),l=>{OBRAS_DB=l;const v=new Map(OBRAS.map(o=>[o.id+(o.blocos||''),o])),antes=new Set(OBRAS.map(o=>o.lote));OBRAS=l.filter(o=>o.lote).map(o=>({...o,blocos:o.blocos?.[0]==='@'?JSON.stringify(PROJETOS[o.blocos.slice(1)]||[]):o.blocos})).reverse().filter((o,i,t)=>t.findLastIndex(x=>x.lote===o.lote)===i).map(o=>{const q=v.get(o.id+(o.blocos||''));return q?Object.assign(q,o):{...o}});for(const o of OBRAS)if(o.st==='confirma'&&!AVISADAS.has(o.id+o.at+(o.dicas||[]).length)){AVISADAS.add(o.id+o.at+(o.dicas||[]).length);avisar('confirma')}arrumarObras();avisar('obras')})});
const AVISADAS=new Set();

/* ---------- desenho 2D ---------- */
function extrasCidade(it,g,t,cx,cy,x0,x1,y0,y1){
 for(const l of TERRENOS){if(l.x>x1||l.x+7<x0||l.y-20>y1||l.y+12<y0)continue;const o=OBRAS.find(o=>o.lote===l.n),X=l.x*T-cx,B=(l.y+11)*T-cy;
  if(!o){it.push({y:l.y+10.8,d:()=>{g.fillStyle='#6b4226';g.fillRect(X+45,B-22,3,20);g.fillRect(X+64,B-22,3,20);g.fillStyle='#e0a63a';g.fillRect(X+38,B-34,36,15);g.fillStyle='#4a2f1b';g.fillRect(X+43,B-30,26,2);g.fillRect(X+43,B-26,18,2)}});continue}
  const n=quantos(o);if(o.pn!==n||!o.img){o.pn=n;o.img=pintarBlocos(o.bl,n,o.ordem);o.luz=pintarLuz(o.img);o.topo=n?Math.max(...o.bl.slice(0,n).map(b=>b.y+b.h)):0}
  const fim=progresso(o)>=1;
  if(!fim&&o.st==='obra')it.push({y:l.y+11.3,d:()=>guindaste2D(g,o,X,B,t)});
  it.push({y:l.y+10.9,d:()=>{const atras=J.lugar==='cidade'&&J.x>l.x-.3&&J.x<l.x+7.3&&J.y<l.y+10.5&&J.y>l.y+10-o.topo;g.fillStyle='rgba(0,0,0,.2)';if(n)g.fillRect(X+4,B-2,PW-6,6);if(atras)g.globalAlpha=.45;g.drawImage(o.img,X,B-o.img.height);if(fim)telasDa(o,g,X,B,t);g.globalAlpha=1;
   if(!fim){const h=Math.round(Math.min(LA,(o.topo||0)+1.5)*16);g.fillStyle='#c98a2b';for(const x of[0,36,74,109])g.fillRect(X+x,B-h,2,h);for(let y=14;y<h;y+=18)g.fillRect(X,B-y,111,2);if(!menosMov)for(let i=0;i<7;i++){const k=(t*.8+i*.14)%1;g.fillStyle=`rgba(214,196,160,${.8-k*.8})`;g.fillRect(X+10+i*14+Math.sin(t*3+i)*4|0,B-4-k*16|0,3,3)}}}})}
 {const q=PRACA,X=(q.x0+3)*T-cx,Y=(q.y0+1)*T-cy;if(q.x0<x1&&q.x0+12>x0&&q.y0-4<y1&&q.y0+3>y0)it.push({y:q.y0+1.9,d:()=>{g.fillStyle='#22252e';g.fillRect(X+14,Y-6,6,22);g.fillRect(X+108,Y-6,6,22);g.fillRect(X,Y-70,128,70);pintarTelao(g,X+3,Y-67,122,64,t)}})}}
const PRACA=CID.quadras.find(q=>q.tipo==='praca');
function luzesObras(g,cx,cy){for(const o of OBRAS){const l=loteDe(o);if(l&&o.luz)g.drawImage(o.luz,l.x*T-cx,(l.y+11)*T-cy-o.luz.height)}}
/* toda tela de obra passa o mesmo canal do telão da praça */
function telasDa(o,g,X,B,t){for(const b of o.bl)if(b.mat==='tela')pintarTelao(g,Math.round(X+b.x*16)+1,Math.round(B-(LF-b.z-b.d)*16-(b.y+b.h)*16)+1,Math.round(b.w*16)-2,Math.round(b.h*16)-2,t)}
function textosCidade(){if(J.lugar!=='cidade'||V3.on)return;for(const l of TERRENOS){if(Math.hypot(l.x+3.5-J.x,l.y+11-J.y)>14)continue;const o=OBRAS.find(o=>o.lote===l.n),[x,y]=paraTela(l.x+3.5,l.y+11.1);if(x<-60||x>VW+60||y<0||y>VH+20)continue;placa(x,y,o?o.nome+(o.st==='confirma'?': é isso?':o.st==='pesquisa'?': pesquisando':o.st==='projeto'?': projeto':progresso(o)<1?': '+Math.floor(progresso(o)*100)+'%':''):'Terreno '+l.n,o?'#ffd98a':'')}
 for(const p of visiveis){const f=FORCADO.get(p.ag?.n);if(f?.fala){const[a,b]=paraTela(p.x,p.y);balao(a,b-22*CENA.zoom,f.fala)}}}
desenharTextos=(o=>t=>{o(t);textosCidade();if(J.lugar==='dentro'){if(DEN.linhas.length){const l=DEN.linhas[0],[a,b]=paraTela(l.x0+3,l.y+2.2);placa(a,b,(l.nome?l.nome+': ':l.car?'Carros feitos: ':'Caixas feitas: ')+produzidos(DEN.o).toLocaleString('pt-BR'),'#8ff0ae')}const[a,b]=paraTela(21.5,2);placa(a,b-44,'Elevador');const[c,d]=paraTela(12,DF);placa(c,d-20,'Saída','#8ff0ae')}})(desenharTextos);
desenharTextos=(o=>t=>{o(t);if(J.lugar==='cidade'&&!V3.on)for(const b of BAIRROS){const q=quadraDe(b);if(!q||Math.hypot(q.x0+7-J.x,q.y0+6-J.y)>18)continue;const[x,y]=paraTela(q.x0+7,q.y0-.6);placa(x,y,b.nome+(progresso(b)<1?': '+Math.floor(progresso(b)*100)+'%':''),'#9fe0a8')}})(desenharTextos);
function tocarExtra(x,y){for(const l of TERRENOS){const o=OBRAS.find(o=>o.lote===l.n);if(x>=l.x&&x<l.x+7&&y<l.y+11.3&&y>l.y+(o?10-(o.topo||0)-1:5))return o?{t:podeEntrar(o)?'entrar':'obra',o,p:[l.x+3.5,l.y+11.8]}:{t:'terreno',lote:l.n,p:[l.x+3.5,l.y+11.8]}}
 if(x>PRACA.x0+3&&x<PRACA.x0+11&&y>PRACA.y0-3.5&&y<PRACA.y0+1.2)return{t:'telao',p:[PRACA.x0+7,PRACA.y0+3]}}
function pertoExtra(){const l=TERRENOS.find(l=>J.x>l.x&&J.x<l.x+7&&Math.abs(J.y-l.y-11.7)<1.3);if(l){const o=OBRAS.find(o=>o.lote===l.n);return o?podeEntrar(o)?{t:'entrar',o,txt:'Entrar: '+o.nome}:{t:'obra',o,txt:o.st==='confirma'?'Ver as fotos':'Ver a obra'}:{t:'terreno',lote:l.n,txt:'Construir aqui'}}if(Math.abs(J.x-PRACA.x0-7)<4&&Math.abs(J.y-PRACA.y0-2.8)<1)return{t:'telao',txt:'Usar o telão'}}
function irAoLugar(x,y){irParaCidade();J.x=x;J.y=y}
function verObra(o){if(topoDe(o.bl||[])>13&&!V3.on){CENA.zoom=1;medir()}const l=loteDe(o);if(!l)return;irAoLugar(l.x+3.5,l.y+13);J.dir=1}

/* ---------- desenho 3D ---------- */
const TEX3={};
function texMat(m){if(TEX3[m])return TEX3[m];const c=tela(16,16),g=c.getContext('2d');for(let i=0;i<256;i++){const v=236+acaso(i*13)*18|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i%16,i/16|0,1,1)}g.fillStyle='#a9a9a9';
 if(m==='tijolo'||m==='pedra'){const p=m==='pedra'?8:4;for(let y=p-1;y<16;y+=p)g.fillRect(0,y,16,1);for(let y=0,k=0;y<16;y+=p,k++)for(let x=k%2?0:p;x<16;x+=p*2)g.fillRect(x,y,1,p)}else if(m==='madeira'||m==='telha')for(let y=3;y<16;y+=4)g.fillRect(0,y,16,1);else if(m==='janelas'){g.fillRect(3,3,10,11);g.fillStyle='#5f86a8';g.fillRect(4,4,8,9);g.fillStyle='#b5d6ea';g.fillRect(5,5,3,3)}else if(m==='marmore'){g.fillStyle='#d5d5d5';for(let i=0;i<12;i++)g.fillRect(i+1,(i*.7+3)|0,2,1)}else if(m==='metal'){g.fillStyle='#c4c4c4';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);g.fillStyle='#fff';g.fillRect(0,3,16,1)}else if(m==='painel'){g.fillRect(0,7,16,1);g.fillRect(7,0,1,16);g.fillStyle='#8fe8ff';g.fillRect(1,3,14,1)}else if(m==='vidro'){g.fillStyle='#fff';g.fillRect(3,0,2,16);g.fillRect(9,0,1,16)}
 return TEX3[m]=c}
function placa3(b,l,tex){const p=new THREE.Mesh(new THREE.PlaneGeometry(b.w,b.h),new THREE.MeshBasicMaterial({map:tex}));p.position.set(l[0]+b.x+b.w/2,b.y+b.h/2,l[1]+b.z+b.d+.02);return p}
function malhaObra(o,n){const l=loteDe(o),g=malhaBlocos(o.bl.slice(0,n),l.x,l.y+5);if(progresso(o)<1&&o.st==='obra'){g.grua=guindaste3D(o);g.add(g.grua)}return g}
function malhaBlocos(bl,ox,oz){const g3=new THREE.Group(),n=bl.length,por={};bl.forEach(b=>(por[b.mat]||(por[b.mat]=[])).push(b));const cor=new THREE.Color();
 for(const[m,bs]of Object.entries(por)){const P=[],N=[],U=[],C=[],I=[];for(const b of bs){cor.set(b.cor);const x=ox+b.x,y=b.y,z=oz+b.z,X=x+b.w,Y=y+b.h,Z=z+b.d;
   for(const[v,nn,a,c]of[[[x,y,Z,X,y,Z,X,Y,Z,x,Y,Z],[0,0,1],b.w,b.h],[[X,y,z,x,y,z,x,Y,z,X,Y,z],[0,0,-1],b.w,b.h],[[X,y,Z,X,y,z,X,Y,z,X,Y,Z],[1,0,0],b.d,b.h],[[x,y,z,x,y,Z,x,Y,Z,x,Y,z],[-1,0,0],b.d,b.h],[[x,Y,Z,X,Y,Z,X,Y,z,x,Y,z],[0,1,0],b.w,b.d]]){const k=P.length/3,jn=m==='janelas',s=nn[1]&&jn?0:1,u=jn?Math.max(1,Math.round(a/.75)):a,w=jn?Math.max(1,Math.round(c)):c;P.push(...v);for(let i=0;i<4;i++){N.push(...nn);C.push(cor.r,cor.g,cor.b)}U.push(0,0,u*s,0,u*s,w*s,0,w*s);I.push(k,k+1,k+2,k,k+2,k+3)}}
  const g=new THREE.BufferGeometry(),f=(n,a,t)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,t));f('position',P,3);f('normal',N,3);f('uv',U,2);f('color',C,3);g.setIndex(I);
  const t=tex3(texMat(m));t.wrapS=t.wrapT=THREE.RepeatWrapping;g3.add(new THREE.Mesh(g,m==='luz'||m==='neon'?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshLambertMaterial({map:t,vertexColors:true})))}
 const l=[ox,oz];for(const b of bl){if(b.mat==='letreiro'){const c=tela(Math.max(16,b.w*40|0),Math.max(12,b.h*40|0)),g=c.getContext('2d');g.fillStyle=b.cor;g.fillRect(0,0,c.width,c.height);const esc=c.height/16/1;g.scale(esc,esc);escrever(g,b.txt,0,0,c.width/esc,16,claro(b.cor)?'#22252e':'#fff');const t=tex3(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;g3.add(placa3(b,l,t))}else if(b.mat==='tela'&&TELAO.t3)g3.add(placa3(b,l,TELAO.t3))}
 return g3}
const soltar3=g=>g.traverse(o=>{o.geometry?.dispose();if(o.material){if(o.material.map!==TELAO.t3)o.material.map?.dispose();o.material.dispose()}});
function obras3D(s){const vivos=new Set();for(const o of OBRAS){if(!loteDe(o)||!o.bl)continue;vivos.add(o);const n=quantos(o);if(o.cena3===s&&o.n3===n)continue;if(o.m3&&o.cena3===s){s.remove(o.m3);soltar3(o.m3)}o.m3=malhaObra(o,n);o.n3=n;o.cena3=s;o.m3.obra=o;s.add(o.m3)}
 for(const o of OBRAS)if(o.m3?.grua&&o.cena3===s)girarGuindaste(o.m3.grua,Date.now()/1e3%1e6);
 for(const c of[...s.children])if(c.obra&&!vivos.has(c.obra)){s.remove(c);soltar3(c)}telaoVivo3()}

/* ---------- construir de verdade ---------- */
const REGRAS_OBRA=`Você projeta em blocos. Terreno: x de 0 a 7 (esquerda para direita), y de 0 a 24 (chão para cima; casa 5 a 8, prédio 9 a 15, arranha-céu 18 a 24), z de 0 a 6 (fundo para frente; a porta fica na frente, em z perto de 5). Uma pessoa tem 1,8 de altura; uma porta tem cerca de 1 de largura por 1,9.
Cada bloco: {"x":,"y":,"z":,"w":largura,"h":altura,"d":fundo,"cor":"#rrggbb","mat":"liso|tijolo|madeira|pedra|janelas|vidro|telha|luz|letreiro|tela|marmore|metal|painel|concreto|grama|neon","txt":"só no letreiro"}.
"janelas" desenha janelas sozinho na parede inteira. "luz" brilha à noite. "letreiro" é uma placa fina (d 0.1) na frente com texto curto em txt. "tela" é um telão (d 0.1) que passa os vídeos do canal da cidade: use quando pedirem telão, cinema ou anúncio em vídeo. Blocos finos (d 0.1) colados na frente servem para porta, letreiro, relógio e desenho. Não deixe bloco voando sem apoio.
Pode ser qualquer coisa construível: prédio, estátua, ponte, quadra, parque de diversão, placa, quiosque. Use de 35 a 130 blocos. Silhueta que dá para reconhecer de longe, telhado ou topo marcante, entrada clara, detalhes (degraus, toldo, vasos, antena, placa). Ocupe bem o terreno e a altura que o pedido merece. Cores ricas, nada tudo cinza. Inspirar-se em prédio real ou de jogo pode: capte proporção, recuos, topo e cores, sem desenhar logotipo.
NADA DE MODELO PRONTO: não faça caixa com janela repetida. Antes de desenhar, decida a silhueta, três detalhes que só este prédio tem e um topo que ninguém mais tem na cidade. Varie recuos, alturas e espessuras; monte curvas e inclinações com degraus finos de bloco.`;
/* quem desenha por dentro inventa cada peça */
const REGRAS_DENTRO=`Você projeta o interior de um prédio, em blocos, e inventa TODAS as peças. Não existe catálogo de móveis: cada móvel, máquina e enfeite é desenhado por você para este prédio.
Responda SOMENTE com JSON: {"pecas":{"nome_curto":{"l":largura,"f":fundo,"b":[[x,y,z,w,h,d,"#cor","mat","texto se for letreiro"]],"m":[...blocos que se mexem],"mov":"gira|sobe|vaivem|pisca|esteira"}},"andares":[{"nome":"","piso":"marmore|madeira|concreto|carpete|xadrez|metal|grama","parede":"#rrggbb","itens":[["nome_curto",x,y]]}]}
PEÇA: origem no canto de trás, à esquerda. x de 0 a l (até 12), z de 0 (fundo) a f (frente, até 5), y é a altura (até 3.3). Pessoa tem 1.8, tampo de mesa 0.75, assento 0.45. De 4 a 30 blocos por peça, com espessura, pés, painel, alça, luz, cabo: dá para reconhecer o que é. mat: liso, tijolo, madeira, pedra, vidro, luz, letreiro, tela, marmore, metal, painel, concreto, grama, neon. "tela" passa vídeo de verdade.
MÁQUINA tem função clara no assunto do prédio. Em "b" vai a parte parada e em "m" só a que se mexe. gira = roda em volta do próprio centro, visto de frente; sobe = sobe e desce; vaivem = vai para os lados; pisca = acende e apaga. Peça sem movimento não tem "m" nem "mov".
LINHA DE PRODUÇÃO, quando o prédio fabrica algo: peça com "mov":"esteira", tampo a 0.5 de altura, l de 8 a 12, e "produto":{"nome":"Carros feitos","l":largura do produto,"fases":[[blocos no começo],[no meio],[pronto]]}, com y a partir de 0. O produto anda sozinho e vai ficando pronto.
Tapete é peça com altura até 0.1. Quadro, placa e janela são peças com todos os blocos acima de 1 de altura, encostadas na parede em y 1.6.
ANDAR: 24 de largura por 16 de fundo. x de 1 a 22, y de 2.2 (parede do fundo) a 13 menos o fundo da peça. Deixe livre a entrada (x 9 a 14, y 11 a 15) e o elevador (x 20 a 22, y 2 a 4). Nada em cima de nada. De 2 a 4 andares, cada um com outro uso, e de 12 a 30 itens por andar; repita uma peça só quando faz sentido, como cadeira. De 10 a 20 peças diferentes no prédio, pelo menos 3 que se mexem.`;
const longe=(x,y)=>Math.hypot(x-74,(y-60)*1.2),livres=()=>TERRENOS.filter(l=>!OBRAS.some(o=>o.lote===l.n)).sort((a,b)=>longe(a.x+3,a.y+11)-longe(b.x+3,b.y+11)),acharLote=n=>n&&TERRENOS.some(l=>l.n===n)&&!OBRAS.some(o=>o.lote===n)?n:livres()[0]?.n;
function gravarObra(o){const{bl,ordem,img,luz,pn,topo,m3,n3,cena3,pl,plDe,id,...d}=o;return gravar('obras/'+id,d)}
async function construir({nome,pedido,lote,reforma,pesquisar,anexos}){if(/https?:\/\//.test(pedido))pesquisar=true;if(anexos?.length&&!reforma)pedido+='\n(O dono mandou arquivos de referência.)';nome=String(nome).slice(0,28);const n=reforma?reforma.lote:acharLote(lote);if(!n){UI.toast('Todos os terrenos estão ocupados. Abra um bairro de terrenos em Construir.','#d8503f');return null}
 if(pesquisar&&!reforma)return obraPesquisada({nome,pedido,n,anexos});
 if(!ESTADO.claude){UI.toast('Ainda não consegui ligar no seu Claude.','#d8503f');return null}
 const sala=r=>AGENTES.filter(a=>a.f===10&&a.r===r&&!QUEM_TRABALHA.has(a.id)&&!FORCADO.has(a.n)),sorte=l=>l[Math.random()*l.length|0],arq=sorte(sala(Math.random()*2|0)),ob=sala(4).sort(()=>Math.random()-.5).slice(0,10).map(a=>a.id);
 const o={id:novoId('o'),nome,pedido:String(pedido).slice(0,2000),lote:n,st:'projeto',arq:arq.id,ag:ob,at:agoraMs(),blocos:'[]',...(anexos?.length?{anexos}:{})};if(!reforma){OBRAS.push(o);arrumarObras();gravarObra(o);avisar('obras')}
 return projetar(o,{reforma,n})}
/* o arquiteto desenha por fora e por dentro, olhando as fotos aprovadas */
async function projetar(o,{reforma,n=o.lote}={}){const{nome,pedido}=o,arq=PORID[o.arq],fotos=[...(o.fotos||[]),...(o.anexos||[])];
 const c=entrar(arq),esc={t:'codigo',arquivo:'projeto.json',texto:'Desenhando…',aoVivo:true},v=VIVO[arq.id]={txt:'',passos:[{t:'papel',titulo:'Minha tarefa',texto:`Projetar: ${nome}\n\n${pedido}`},esc]};c.estado='digita';c.tela='codigo';UI.toast(`${arq.nome} está desenhando: ${nome}.`,'#b0563f');
 try{const im=await imagensDe(fotos),tx=await textoAnexos((o.anexos||[]).filter(i=>!/^(image|video)/.test(MIDIA.find(m=>m.id===i)?.tipo||'')));const cb=await pensarAntes(arq,{titulo:nome,pedido,etapas:[{ag:arq.id}]},{oque:nome,semFoco:true}).catch(()=>null),cabO=cb&&(cb.refs.length||cb.mem.length)?textoCabeca({...cb,sk:[],fic:''}):'';if(cb?.refs.length){v.passos.splice(1,0,passoBusca(arq,cb));avisar('tela:'+arq.id)}const r=await ESTADO.claude(`${tx}\nVocê é ${arq.nome}, da sala ${salaDe(arq).nome}, na torre da Cidade dos Agentes.\n${REGRAS_OBRA}\n${cabO}OBRA: ${nome}\nPEDIDO: ${pedido}\n${o.resumo?'PESQUISA APROVADA PELO DONO: '+o.resumo+'\n':''}${im.length?'As imagens em anexo são a referência: siga a forma, as proporções e as cores delas.\n':''}${reforma?'PROJETO ATUAL, que você vai reformar mantendo o que é bom:\n'+reforma.blocos+'\n':''}Responda SOMENTE com JSON: {"ideia":"uma frase sobre o projeto","blocos":[...]}`,{cache:false,...(im.length?{images:im}:{}),onText:({text})=>{esc.texto=text;avisar('tela:'+arq.id)}});
  const m=/\{[\s\S]*\}/.exec(r.text);let p=null;try{p=JSON.parse(m[0])}catch{const l=[...r.text.matchAll(/\{[^{}]*"x"[^{}]*\}/g)].map(x=>{try{return JSON.parse(x[0])}catch{return null}}).filter(Boolean);p={ideia:'',blocos:l}}
  const bl=limparBlocos(p.blocos);if(bl.length<8)throw{code:'invalid_json'};
  Object.assign(o,{blocos:JSON.stringify(bl),dentro:reforma?.v===2?reforma.dentro:'[]',v:2,produz:null,ideia:String(p.ideia||'').slice(0,300),st:'obra',ini:agoraMs(),dur:75000+bl.length*900,bl:null,img:null});
  if(reforma){await apagar('obras/'+reforma.id);OBRAS=OBRAS.filter(x=>x.id!==reforma.id);OBRAS.push(o)}else if(!OBRAS.some(x=>x.id===o.id)){OBRAS=OBRAS.filter(x=>x.lote!==n);OBRAS.push(o)}else OBRAS=OBRAS.map(x=>x.id===o.id?o:x);
  arrumarObras();gravarObra(o);avisar('obras');esc.aoVivo=false;esc.texto=r.text.slice(0,5000);v.passos.push({t:'projeto',titulo:nome,blocos:o.blocos,texto:o.ideia},{t:'papel',titulo:'Papel que eu passei',texto:'Projeto pronto. Equipe da obra, podem começar.'});gravar('telas/'+arq.id,{passos:v.passos,at:agoraMs()});avisar('tela:'+arq.id);falar(arq,'Projeto pronto. Podem começar a obra!',8);UI.toast(`A obra começou: ${nome}, terreno ${n}.`,'#3aa35b');
  projetarDentro(o,{base:reforma?.v===2?reforma.dentro:''});
  setTimeout(()=>UI.toast(`${nome} ficou pronto! Passe lá para ver.`,'#e0a63a'),o.dur);setTimeout(()=>{arrumarObras();avisar('obras')},o.dur+400);return o
 }catch(e){if(o.fotos?.length){o.st='confirma';arrumarObras();gravarObra(o);avisar('obras')}else if(!reforma){OBRAS=OBRAS.filter(x=>x.id!==o.id);arrumarObras();apagar('obras/'+o.id);avisar('obras')}UI.toast('A obra não começou. '+textoErro(e),'#d8503f');return null}
 finally{c.estado='';setTimeout(()=>{sairDoPredio(arq);setTimeout(()=>{if(VIVO[arq.id]===v)delete VIVO[arq.id]},60000)},9000)}}
/* o agente de interiores inventa móveis e máquinas só para este prédio */
const DESENHANDO=new Set();
async function projetarDentro(o,{base='',tent=0}={}){if(window.SITE||!ESTADO.claude||DESENHANDO.has(o.id))return;DESENHANDO.add(o.id);const a=sortear(10,2,1)[0]||PORID['11c21'],c=entrar(a),esc={t:'codigo',arquivo:'por-dentro.json',texto:'Pensando em cada peça…',aoVivo:true},v=VIVO[a.id]={txt:'',passos:[{t:'papel',titulo:'Minha tarefa',texto:`Desenhar por dentro, com peças inventadas: ${o.nome}\n\n${o.pedido}`},esc]};c.estado='digita';c.tela='codigo';avisar('obras');let ok=false;
 try{const im=await imagensDe([...(o.fotos||[]),...(o.anexos||[])]);const r=await ESTADO.claude(`Você é ${a.nome}, da sala Interiores, na torre da Cidade dos Agentes.\n${REGRAS_DENTRO}\nPRÉDIO: ${o.nome}\nPEDIDO DO DONO: ${o.pedido}\n${o.ideia?'IDEIA DO ARQUITETO: '+o.ideia+'\n':''}${o.resumo?'PESQUISA APROVADA: '+o.resumo+'\n':''}${base&&base.length>10?'INTERIOR ATUAL, mude o que o pedido muda e mantenha o que é bom:\n'+base.slice(0,60000)+'\n':''}`,{cache:false,...(im.length?{images:im}:{}),onText:({text})=>{esc.texto=text;avisar('tela:'+a.id)}});
  const d=JSON.parse(/\{[\s\S]*\}/.exec(r.text)[0]),q=JSON.stringify({pecas:d.pecas,andares:d.andares}),pl=plantaDe({id:'prova'+o.id,nome:o.nome,dentro:q,v:2});if(!pl.length||q.length>170000)throw{code:'invalid_json'};
  const vivo=OBRAS.find(x=>x.id===o.id)||o;Object.assign(vivo,{dentro:q,v:2,pl:null,plDe:null});gravarObra(vivo);ok=true;esc.aoVivo=false;esc.texto=r.text.slice(0,5000);const n=Object.keys(d.pecas||{}).length,mv=Object.values(d.pecas||{}).filter(p=>p?.mov).length;v.passos.push({t:'papel',titulo:'Papel que eu passei',texto:`Desenhei ${n} peças só para este prédio, ${mv} que se mexem, em ${pl.length} andares.`});gravar('telas/'+a.id,{passos:v.passos,at:agoraMs()});UI.toast(`${o.nome} por dentro: ${n} peças inventadas, ${mv} que se mexem.`,'#3aa35b')
 }catch(e){if(!tent&&(!e?.code||e.code==='invalid_json'))setTimeout(()=>projetarDentro(o,{base,tent:1}),1500);else UI.toast(`O interior de ${o.nome} não saiu. Abra a obra e toque em Desenhar por dentro. `+(e?.code?textoErro(e):''),'#d8503f')}
 finally{DESENHANDO.delete(o.id);c.estado='';avisar('obras');setTimeout(()=>{sairDoPredio(a);setTimeout(()=>{if(VIVO[a.id]===v)delete VIVO[a.id]},60000)},6000)}return ok}
const sortear=(f,r,n)=>AGENTES.filter(a=>a.f===f&&a.r===r&&!QUEM_TRABALHA.has(a.id)&&!FORCADO.has(a.n)).sort(()=>Math.random()-.5).slice(0,n);
/* obra inspirada em algo que existe: a nuvem pesquisa, vê as fotos e manda o projeto pronto */
async function obraPesquisada({nome,pedido,n,anexos}){const arq=sortear(10,0,1)[0],o={id:novoId('o'),nome,pedido:String(pedido).slice(0,2000),lote:n,st:'pesquisa',arq:arq.id,ag:sortear(10,4,10).map(a=>a.id),at:agoraMs(),blocos:'[]',...(anexos?.length?{anexos}:{})};OBRAS.push(o);arrumarObras();await gravarObra(o);avisar('obras');const c=entrar(arq);c.tela='busca';c.estado='pensa';UI.toast(`${arq.nome} vai pesquisar fotos e medidas de ${nome}.`,'#b0563f');const r=await acordarNuvem('há obra para pesquisar e projetar: '+o.id);UI.toast(r.txt);return o}
const aprovarObra=o=>{if(window.SITE)return SITE.levar(`Construa ${o.nome}: ${o.pedido}`);o.st='projeto';arrumarObras();gravarObra(o);avisar('obras');return projetar(o)},desenharAgora=aprovarObra;
async function procurarMais(o,dica){Object.assign(o,{st:'pesquisa',dicas:[...(o.dicas||[]),String(dica).slice(0,500)].slice(-6)});arrumarObras();await gravarObra(o);avisar('obras');const r=await acordarNuvem('procurar mais fotos para a obra '+o.id);UI.toast(r.txt)}

/* ---------- bairros: a cidade cresce para dentro do mato ---------- */
const USOS={casas:'Casas',praia:'Praia',parque:'Parque',praca:'Praça',lago:'Lago',terreno:'Terrenos para prédios',mercado:'Mercado'};let BAIRROS=[],bairrosFeitos='';
const quadraDe=b=>CID.quadras.find(q=>q.c===b.c&&q.r===b.r);
function aplicarBairros(){const pronto=BAIRROS.filter(b=>progresso(b)>=1&&USOS[b.uso]&&quadraDe(b)?.base==='mato'),k=pronto.map(b=>b.c+','+b.r+b.uso).sort().join();if(k===bairrosFeitos)return;bairrosFeitos=k;for(const q of CID.quadras){if(q.base!=='mato')continue;const b=pronto.find(b=>b.c===q.c&&b.r===q.r),t=b?b.uso:'mato';if(q.tipo===t)continue;q.tipo=t;montarQuadra(q);CID.casas.forEach(h=>{if(h.x>=q.x0&&h.x<q.x0+14&&h.y>=q.y0&&h.y<q.y0+12)h.nova=true})}povoar();solObras=[];arrumarObras();if(CENA.cidade)CENA.cidade=pintarCidade();V3.chave='';avisar('obras')}
setInterval(()=>{if(BAIRROS.length)aplicarBairros()},1500);
EXTRAS.push((db,lista)=>{lista(db.collection('bairros').orderBy('at','desc').limit(60),l=>{BAIRROS=l;aplicarBairros();avisar('obras')})});
async function abrirBairro({nome,uso}){uso=USOS[uso]?uso:'casas';const q=CID.quadras.filter(q=>q.base==='mato'&&!BAIRROS.some(b=>b.c===q.c&&b.r===q.r)).sort((a,b)=>longe(a.x0+7,a.y0+6)-longe(b.x0+7,b.y0+6))[0];if(!q){UI.toast('A cidade já ocupou todo o mato em volta.','#d8503f');return null}const id=novoId('b'),d={nome:String(nome||USOS[uso]).slice(0,28),uso,c:q.c,r:q.r,at:agoraMs(),ini:agoraMs(),dur:25000};BAIRROS=[{id,...d},...BAIRROS];gravar('bairros/'+id,d);avisar('obras');UI.toast(`As máquinas entraram no mato: ${d.nome}. Fica pronto em meio minuto.`,'#3aa35b');return{id,...d}}
function verBairro(b){const q=quadraDe(b);irAoLugar(q.x0+7,q.y0+13)}
async function desfazerBairro(b){const q=quadraDe(b);for(const o of OBRAS.filter(o=>{const l=loteDe(o);return l&&l.x>=q.x0&&l.x<q.x0+14&&l.y===q.y0}))await derrubar(o);BAIRROS=BAIRROS.filter(x=>x.id!==b.id);aplicarBairros();await apagar('bairros/'+b.id)}
async function derrubar(o){OBRAS=OBRAS.filter(x=>x.id!==o.id);arrumarObras();avisar('obras');await apagar('obras/'+o.id)}
