/* Mundo 2D: mapas, pintura em pixels, vida dos moradores e câmera vista de cima. */
const T=16, CW=184, CH=132, NC=10, NR=8, AW=70, AH=44;
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tom=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v+k))).join()+')'};
const menosMov=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- blocos de 16x16 ---------- */
const TEX={};
function bloco(nome,cor,forca,extra){if(TEX[nome])return TEX[nome];const c=tela(T,T),g=c.getContext('2d');let s=nome.length*97+nome.charCodeAt(0);
  for(let y=0;y<T;y++)for(let x=0;x<T;x++){g.fillStyle=tom(cor,(acaso(s++*31+x*7+y*131)-.5)*forca|0);g.fillRect(x,y,1,1)}
  extra?.(g,cor);return TEX[nome]=c}
const linhas=(passo,alt)=>(g,c)=>{g.fillStyle=tom(c,-34);for(let y=passo-1;y<T;y+=passo){g.fillRect(0,y,T,1);}for(let y=0,k=0;y<T;y+=passo,k++)g.fillRect((k*alt)%T,y,1,passo);g.fillStyle=tom(c,20);for(let y=0;y<T;y+=passo)g.fillRect(0,y,T,1)};
bloco('grama','#6aa84b',26,g=>{g.fillStyle='#4f8a38';[[3,4],[10,2],[7,11],[13,9]].forEach(p=>g.fillRect(p[0],p[1],1,3))});
bloco('grama2','#62a046',26);
bloco('asfalto','#55585f',12);bloco('calcada','#b9b4a6',12,g=>{g.fillStyle='#9a9587';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);g.fillRect(0,7,16,1);g.fillRect(7,0,1,8)});
bloco('caminho','#c9a86a',20);bloco('agua','#3f86c9',14,g=>{g.fillStyle='#7fb8e6';g.fillRect(2,4,5,1);g.fillRect(9,11,5,1)});
bloco('areia','#dcc78c',16);bloco('praca','#cfc5b0',10,g=>{g.fillStyle='#aca28c';g.fillRect(0,0,16,1);g.fillRect(0,0,1,16);g.fillStyle='#d8503f';g.fillRect(7,7,2,2)});
bloco('tabua','#b5854c',14,linhas(4,6));bloco('tijolo','#a8543f',18,linhas(4,8));bloco('pedra','#85878d',20,linhas(8,8));bloco('reboco','#e8dfc8',8);
bloco('concreto','#d9dbd8',8,g=>{g.fillStyle='#b9bcb9';g.fillRect(0,15,16,1)});bloco('piso','#c6cbd0',6,g=>{g.fillStyle='#b3b9bf';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16)});
bloco('parede','#eef0ec',6,g=>{g.fillStyle='#b9beb9';g.fillRect(0,13,16,3)});bloco('topo','#4b505c',8);
const TELHADOS=['#b5483a','#3f6ea8','#5b7f45','#8a5a9c','#c98438','#4d5563'],PAREDES=['tabua','tijolo','reboco','pedra'];
TELHADOS.forEach((c,i)=>bloco('telha'+i,c,16,linhas(4,5)));
bloco('soalho','#cf9f6b',10,g=>{g.fillStyle='#b98955';g.fillRect(0,7,16,1);g.fillRect(0,15,16,1);g.fillRect(4,0,1,7);g.fillRect(11,8,1,7);g.fillStyle='#dcb07e';g.fillRect(0,0,16,1);g.fillRect(0,8,16,1)});
bloco('ladrilho','#dfc698',6,g=>{g.fillStyle='#cdb183';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);g.fillStyle='#e9d3aa';g.fillRect(1,1,13,1)});
bloco('parede2','#f6e8cd',5,g=>{g.fillStyle='#8a5f3c';g.fillRect(0,12,16,4);g.fillStyle='#a97a50';g.fillRect(0,12,16,1)});bloco('topo2','#6b4a33',8);
ANDARES.forEach((a,i)=>bloco('carpete'+i,a.cor,10,g=>{g.globalAlpha=.34;g.fillStyle='#fbe7c4';g.fillRect(0,0,16,16);g.globalAlpha=.16;g.fillStyle='#3b2413';for(let y=0;y<16;y+=4)for(let x=y%8?2:0;x<16;x+=4)g.fillRect(x,y,1,1);g.globalAlpha=1}));

/* ---------- cidade ---------- */
const TERRENOS=[];
const CID={chao:new Uint8Array(CW*CH),solido:new Uint8Array(CW*CH),casas:[],arvores:[],postes:[],quadras:[]};
const ix=(x,y)=>y*CW+x;
const arv=(x,y,t=0)=>{CID.arvores.push({x,y,t});CID.solido[ix(x,y)]=1};
/* monta (ou refaz) uma quadra: casas, praia, parque, praça, lago, terrenos ou mato */
function montarQuadra(q){const ch=CID.chao,{c,r,x0,y0,tipo}=q,dentro=o=>o.x>=x0&&o.x<x0+14&&o.y>=y0&&o.y<y0+12;
 for(let y=0;y<12;y++)for(let x=0;x<14;x++){ch[ix(x0+x,y0+y)]=0;CID.solido[ix(x0+x,y0+y)]=0}CID.arvores=CID.arvores.filter(a=>!dentro(a));CID.casas=CID.casas.filter(a=>!dentro(a));for(let i=TERRENOS.length;i--;)if(dentro(TERRENOS[i]))TERRENOS.splice(i,1);
 if(tipo==='casas'){for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=x0+i*5,y=y0+j*6,k=(r*NC+c)*6+j*3+i;CID.casas.push({n:k+1,x,y,tel:acaso(k*3+5)*6|0,par:acaso(k*5+8)*4|0,mor:[]});for(let a=0;a<5;a++)for(let b=0;b<4;b++)CID.solido[ix(x+b,y+a)]=1;ch[ix(x+1,y+5)]=3}
   for(const gx of[4,9])for(const gy of[1,8])if(acaso(c*31+r*77+gx*3+gy)>.3)arv(x0+gx,y0+gy,acaso(c+r*9+gx)*2|0)}
 else if(tipo==='terreno'){for(let k=0;k<2;k++){TERRENOS.push({n:q.base==='terreno'?q.lotes?.[k]??((q.lotes||(q.lotes=[]))[k]=TERRENOS.length+1):100+(r*NC+c)*2+k,x:x0+k*7,y:y0});for(let y=5;y<11;y++)for(let x=0;x<7;x++)ch[ix(x0+k*7+x,y0+y)]=x===0||x===6||y===5?0:6}for(let x=0;x<14;x++)ch[ix(x0+x,y0+11)]=3}
 else if(tipo==='parque'){for(let x=0;x<14;x++)ch[ix(x0+x,y0+6)]=3;for(let y=0;y<12;y++)ch[ix(x0+7,y0+y)]=3;for(let i=0;i<20;i++){const x=x0+(acaso(i*7+c)*14|0),y=y0+(acaso(i*11+r)*12|0);if(ch[ix(x,y)]===0&&!CID.solido[ix(x,y)])arv(x,y,i%3===0?1:0)}}
 else if(tipo==='lago'){for(let y=0;y<12;y++)for(let x=0;x<14;x++){const d=((x-6.5)/6)**2+((y-5.5)/5)**2;if(d<1){ch[ix(x0+x,y0+y)]=4;CID.solido[ix(x0+x,y0+y)]=1}else if(d<1.45)ch[ix(x0+x,y0+y)]=6}}
 else if(tipo==='praia'){for(let y=0;y<12;y++)for(let x=0;x<14;x++){const m=4.4+Math.sin(x*.8+c)*.8,i=ix(x0+x,y0+y);if(y<m){ch[i]=4;CID.solido[i]=1}else ch[i]=6}for(const[x,y]of[[1,10],[6,11],[12,10],[13,7]])arv(x0+x,y0+y,2)}
 else if(tipo==='mato'){for(let y=0;y<12;y++)for(let x=0;x<14;x++)if(acaso(x*13+y*37+c*101+r*57)>.72)arv(x0+x,y0+y,acaso(x+y*9)*2|0)}
 else{for(let y=0;y<12;y++)for(let x=0;x<14;x++)ch[ix(x0+x,y0+y)]=5;
   if(tipo==='praca'){for(let y=4;y<7;y++)for(let x=6;x<9;x++)CID.solido[ix(x0+x,y0+y)]=1;[[1,1],[12,1],[1,10],[12,10]].forEach(p=>arv(x0+p[0],y0+p[1],1));if(q.base==='praca')for(let x=3;x<11;x++)CID.solido[ix(x0+x,y0+1)]=1}
   else for(let k=0;k<6;k++){const bx=x0+1+(k%3)*5,by=y0+2+(k/3|0)*5;for(let a=0;a<2;a++)for(let b=0;b<3;b++)CID.solido[ix(bx+b,by+a)]=1}}}
function povoar(){CID.casas.forEach(h=>h.mor=[]);const base=CID.casas.filter(h=>!h.nova),nov=CID.casas.filter(h=>h.nova);AGENTES.forEach(a=>{const k=a.n%(base.length+nov.length),h=k<base.length?base[k]:nov[k-base.length];a.lar=h;a.casa=h.n-1;h.mor.push(a)});Q_RUA.length=0;Q_RUA.push(...CID.quadras.filter(q=>q.tipo!=='mato'));Q_PARQUE.length=0;Q_PARQUE.push(...CID.quadras.filter(q=>['parque','praca','praia'].includes(q.tipo)))}
const Q_RUA=[],Q_PARQUE=[];
function guardaSol(g,x,y,cor){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+2,y+20,22,5);g.fillStyle='#f4efe0';g.fillRect(x+11,y+8,2,16);for(let i=0;i<6;i++){g.fillStyle=i%2?'#fffdf2':cor;g.fillRect(x+i*4,y+2,4,8);if(i>0&&i<5)g.fillRect(x+i*4,y-2,4,4)}g.fillStyle=cor;g.fillRect(x+26,y+16,8,14);g.fillStyle='#fffdf2';g.fillRect(x+26,y+16,8,4)}
const TORRE={x:62,y:37,w:24,h:24,porta:[73,60]};
const LUGARES={praca:[65,74],parque:[47,42],lago:[29,74],mercado:[101,26],torre:[74,62.4],rua:[74,66]};
{const ch=CID.chao;
 for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const cx=x%18,cy=y%16,vx=cx<4,vy=cy<4;ch[ix(x,y)]=vx||vy?((vx&&(cx===1||cx===2)&&!(vy&&(cy===0||cy===3)&&false))||(vy&&(cy===1||cy===2))?1:2):0}
 for(let y=36;y<64;y++)for(let x=58;x<90;x++)ch[ix(x,y)]=5;
 for(let x=72;x<76;x++)ch[ix(x,64)]=2;
 const esp={'3,4':'praca','2,2':'parque','5,3':'parque','1,4':'lago','5,1':'mercado','0,1':'parque','6,5':'parque'};for(const k of['5,2','2,3','3,1','4,4','7,2','7,4','1,6','4,6','7,0','5,5'])esp[k]='terreno';
 for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){if((c===3||c===4)&&(r===2||r===3))continue;const q={c,r,x0:c*18+4,y0:r*16+4,tipo:c>7||r>6?'mato':esp[c+','+r]||'casas'};q.base=q.tipo;CID.quadras.push(q);montarQuadra(q)}
 for(let y=TORRE.y;y<TORRE.y+TORRE.h;y++)for(let x=TORRE.x;x<TORRE.x+TORRE.w;x++)CID.solido[ix(x,y)]=1;
 [[59,37],[59,42],[59,47],[59,52],[59,57],[88,37],[88,42],[88,47],[88,52],[88,57]].forEach(p=>arv(p[0],p[1],1));
 for(let r=0;r<=NR;r++)for(let c=0;c<=NC;c++){const x=c*18+3,y=r*16+3;if(x<CW&&y<CH&&ch[ix(x,y)]===2)CID.postes.push({x,y})}
 povoar();
}

function pintarCidade(){const c=tela(CW*T,CH*T),g=c.getContext('2d'),N=['grama','asfalto','calcada','caminho','agua','praca','areia'];
 for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const t=CID.chao[ix(x,y)];g.drawImage(TEX[t===0&&acaso(x*3+y*71)>.5?'grama2':N[t]],x*T,y*T);
  if(t===0&&!CID.solido[ix(x,y)]){const k=acaso(x*17+y*911);if(k>.9){const f=['#f2d44e','#e2708f','#f5f2e8','#8f7ae0'][k*1e4%4|0];g.fillStyle='#3f7a2d';g.fillRect(x*T+7,y*T+8,1,4);g.fillStyle=f;g.fillRect(x*T+6,y*T+5,3,3);g.fillStyle='#f7efb0';g.fillRect(x*T+7,y*T+6,1,1)}}}
 g.fillStyle='#e9e2c4';/* faixas */
 for(let r=0;r<=NR;r++)for(let x=6;x<CW;x+=3)if(CID.chao[ix(x,r*16+1)]===1&&x%18>4)g.fillRect(x*T,(r*16+2)*T-1,T+8,2);
 for(let k=0;k<=NC;k++)for(let y=6;y<CH;y+=3)if(CID.chao[ix(k*18+1,y)]===1&&y%16>4)g.fillRect((k*18+2)*T-1,y*T,2,T+8);
 for(let r=0;r<=NR;r++)for(let k=0;k<=NC;k++){const x=k*18,y=r*16;if(x>54&&x<90&&y>32&&y<64)continue;for(let i=0;i<4;i++){g.fillRect((x+1)*T+i*8+1,(y+4)*T+2,4,11);if(x+4<CW)g.fillRect((x+4)*T+2,(y+1)*T+i*8+1,11,4)}}
 for(const h of CID.casas)casa(g,h);
 /* praça: fonte; mercado: barracas */
 for(const q of CID.quadras)if(q.tipo==='praca'){const x=(q.x0+6)*T,y=(q.y0+4)*T;g.fillStyle='#7c7f88';g.fillRect(x,y,48,48);g.fillStyle='#a9acb4';g.fillRect(x+3,y+3,42,42);g.fillStyle='#4a92d6';g.fillRect(x+7,y+7,34,34);g.fillStyle='#8cc4ee';g.fillRect(x+11,y+12,9,2);g.fillRect(x+27,y+32,9,2);g.fillStyle='#d9dbe0';g.fillRect(x+19,y+13,10,20);g.fillStyle='#f0c13f';g.fillRect(x+21,y+7,6,8)}
 for(const q of CID.quadras)if(q.tipo==='mercado'){for(let k=0;k<6;k++){const x=(q.x0+1+(k%3)*5)*T,y=(q.y0+2+(k/3|0)*5)*T,cor=['#d8503f','#3aa35b','#4f8ed6','#e0a63a','#a45bc9','#e2708f'][k];g.fillStyle='#7a5330';g.fillRect(x,y+20,48,12);for(let i=0;i<12;i++){g.fillStyle=['#e0a63a','#d8503f','#8fc24a','#f0ead8'][i%4];g.fillRect(x+2+i*4,y+17,3,4)}for(let i=0;i<6;i++){g.fillStyle=i%2?'#f7f2e2':cor;g.fillRect(x+i*8,y-2,8,15)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+13,48,2)}}
 for(const q of CID.quadras)if(q.tipo==='praia')[[1,6],[5,7],[9,6.5],[3,9],[8,9]].forEach(([x,y],i)=>guardaSol(g,(q.x0+x)*T|0,(q.y0+y)*T|0,['#d8503f','#4f8ed6','#e0a63a','#3aa35b','#c24d9a'][i]));
 torre(g);return c}
function casa(g,h){const X=h.x*T,Y=h.y*T;for(let b=0;b<4;b++){for(let a=0;a<3;a++)g.drawImage(TEX['telha'+h.tel],X+b*T,Y+a*T);for(let a=3;a<5;a++)g.drawImage(TEX[PAREDES[h.par]],X+b*T,Y+a*T)}
 g.fillStyle='rgba(255,255,255,.16)';g.fillRect(X,Y,64,3);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X,Y+45,64,4);g.fillStyle='#70737c';g.fillRect(X+46,Y+4,9,11);g.fillStyle='#3a3c44';g.fillRect(X+48,Y+5,5,4);
 g.fillStyle='#4a2f1b';g.fillRect(X+17,Y+58,14,22);g.fillStyle='#7a4d29';g.fillRect(X+19,Y+60,10,20);g.fillStyle='#f0c13f';g.fillRect(X+26,Y+70,2,2);
 for(const wx of[3,41]){g.fillStyle='#f4efe0';g.fillRect(X+wx,Y+56,13,13);g.fillStyle='#6fb0d8';g.fillRect(X+wx+2,Y+58,9,9);g.fillStyle='#f4efe0';g.fillRect(X+wx+6,Y+58,1,9)}
 /* floreiras, toldinho, capacho e arbustos */for(const wx of[3,41]){g.fillStyle='#7a4d29';g.fillRect(X+wx-1,Y+69,15,4);g.fillStyle='#3f8a34';g.fillRect(X+wx,Y+66,13,3);for(let i=0;i<4;i++){g.fillStyle=['#e2708f','#f2d44e','#f5f2e8','#d8503f'][(h.n+i)%4];g.fillRect(X+wx+i*3+1,Y+65+i%2,2,2)}g.fillStyle='#ffdf9a';g.fillRect(X+wx+2,Y+58,3,4)}
 const tc=['#d8503f','#3aa35b','#4f8ed6','#e0a63a'][h.n%4];for(let i=0;i<5;i++){g.fillStyle=i%2?'#f7f2e2':tc;g.fillRect(X+14+i*4,Y+52,4,6)}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X+14,Y+58,20,1);g.fillStyle='#c9a268';g.fillRect(X+17,Y+80,14,3);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X,Y+80,16,3);g.fillRect(X+32,Y+80,32,3);for(const bx of[56,33]){g.fillStyle='#2f6f2a';g.fillRect(X+bx,Y+73,8,8);g.fillStyle='#4f9a3c';g.fillRect(X+bx+1,Y+73,5,4)}}
function torre(g){const X=TORRE.x*T,Y=TORRE.y*T,W=TORRE.w*T;for(let y=0;y<4;y++)for(let x=0;x<TORRE.w;x++)g.drawImage(TEX.topo,X+x*T,Y+y*T);
 g.fillStyle='#6a7080';g.fillRect(X,Y,W,4);g.fillRect(X,Y,4,64);g.fillRect(X+W-4,Y,4,64);g.fillStyle='#2d313b';for(const k of[30,120,250,318]){g.fillRect(X+k,Y+16,34,24);g.fillStyle='#8b91a0';g.fillRect(X+k+3,Y+19,28,4);g.fillStyle='#2d313b'}
 g.fillStyle='#e7e3d4';g.fillRect(X+176,Y+12,34,34);g.fillStyle='#d8503f';g.fillRect(X+184,Y+18,4,22);g.fillRect(X+198,Y+18,4,22);g.fillRect(X+184,Y+27,18,4);
 for(let f=0;f<20;f++){const y=Y+64+(19-f)*16;g.fillStyle='#d9b48a';g.fillRect(X,y,W,16);for(let b=0;b<3;b++)for(let x=0;x<W;x+=12){g.fillStyle=['#e2c09a','#cfa67a','#dcb78d','#d3ab80'][acaso(x*7+f*31+b*13)*4|0];const u=x+(b%2?0:6);if(u<W)g.fillRect(X+u,y+4+b*4,Math.min(11,W-u),3)}g.fillStyle=ANDARES[f].cor;g.fillRect(X,y,W,3);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X,y+3,W,1);
  for(let k=0;k<12;k++){if(f<2&&(k===5||k===6))continue;const x=X+k*32+5;const q=acaso(f*53+k*17);g.fillStyle='#f7efdc';g.fillRect(x,y+4,22,11);g.fillStyle=q>.55?'#8a6a3c':'#41627e';g.fillRect(x+1,y+5,20,9);if(q>.55){g.fillStyle='#ffd98a';g.fillRect(x+1,y+5,20,7);g.fillStyle='#fff0c2';g.fillRect(x+3,y+6,6,3)}else{g.fillStyle='#8fc0dc';g.fillRect(x+2,y+6,5,2)}
   if(q*10%1>.45){g.fillStyle=['#d8503f','#f0ead8','#4f8ed6','#e0a63a'][q*100%4|0];g.fillRect(x+1,y+5,3,8);g.fillRect(x+18,y+5,3,8)}g.fillStyle='#f7efdc';g.fillRect(x+10,y+5,2,9);if((k+f)%2===0){g.fillStyle='#7a4d29';g.fillRect(x+1,y+13,20,3);g.fillStyle='#3f8a34';g.fillRect(x+2,y+11,18,2);for(let i=0;i<5;i++){g.fillStyle=['#e2708f','#f2d44e','#f5f2e8'][(i+k+f)%3];g.fillRect(x+3+i*4,y+10+i%2,2,2)}}}}
 const px=TORRE.porta[0]*T-16,py=Y+W-42;g.fillStyle='#2d313b';g.fillRect(px-6,py-4,76,46);g.fillStyle='#9fd0ea';g.fillRect(px,py+2,30,40);g.fillRect(px+34,py+2,30,40);g.fillStyle='#e6f4fb';g.fillRect(px+4,py+6,4,20);g.fillRect(px+38,py+6,4,20);for(let i=0;i<12;i++){g.fillStyle=i%2?'#f7f2e2':'#3aa35b';g.fillRect(px-14+i*8,py-12,8,10+(i%2))}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(px-14,py-1,96,2);/* luz da entrada, tapete e vasos */g.fillStyle='rgba(255,214,140,.35)';g.fillRect(px,py+2,64,40);g.fillStyle='#9c2f38';g.fillRect(px+4,Y+W,56,14);g.fillStyle='#d9a441';g.fillRect(px+4,Y+W+11,56,2);for(const vx of[-26,80]){g.fillStyle='#a8552f';g.fillRect(px+vx,Y+W-8,14,12);g.fillStyle='#c46a3e';g.fillRect(px+vx-1,Y+W-10,16,4);g.fillStyle='#2f6f2a';g.fillRect(px+vx-1,Y+W-26,16,17);g.fillStyle='#4f9a3c';g.fillRect(px+vx+2,Y+W-24,8,7)}
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X,Y+W,W,4)}

/* ---------- andares ---------- */
const PAR={solido:new Uint8Array(AW*AH)};const ia=(x,y)=>y*AW+x;
const ELEV={x:1,y:19,w:4,h:2,frente:[3,21.5]},MESA={x:7,y:21,w:4,h:1,cad:[9,22.6]},QUADRO={x:16,y:19,w:6,h:1},GER={x:12.5,y:22.4};
const salaXY=r=>({x:(r%3)*23+1,y:r<3?2:27});
function mesaXY(ag){const s=salaXY(ag.r);return{x:s.x+1+(ag.i%10)*2,y:s.y+1+(ag.i/10|0)*3}}
const cadeira=ag=>{const m=mesaXY(ag);return{x:m.x+1,y:m.y+1.75}};
{const s=PAR.solido,cx=(x,y,w,h)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)s[ia(a,b)]=1};
 cx(0,0,AW,2);cx(0,18,AW,1);cx(0,25,AW,2);cx(0,43,AW,1);for(const x of[0,23,46,69]){cx(x,0,1,19);cx(x,25,1,19)}cx(0,0,1,AH);cx(69,0,1,AH);
 for(let c=0;c<3;c++)for(const y of[18,25,26])for(const k of[10,11])s[ia(c*23+1+k,y)]=0;
 for(let r=0;r<6;r++){const q=salaXY(r);for(let k=0;k<5;k++)cx(q.x+1,q.y+1+k*3,20,1)}
 cx(ELEV.x,ELEV.y,ELEV.w,ELEV.h);cx(MESA.x,MESA.y,MESA.w,MESA.h);cx(QUADRO.x,QUADRO.y,QUADRO.w,1);cx(26,19,2,1);cx(43,19,2,1);cx(48,19,4,1);cx(66,19,2,1)}
const PISOS={};
/* chão do andar, igual no 2D e no 3D: soalho, corredor claro e um tapete da cor do andar em cada sala */
function chaoAndar(g,f){const P=(k,x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)g.drawImage(TEX[k],(x+a)*T,(y+b)*T)};P('soalho',0,0,AW,AH);P('ladrilho',0,19,AW,6);
 for(let r=0;r<6;r++){const q=salaXY(r),y=q.y+1,h=14;P('carpete'+f,q.x+1,y,20,h);const X=(q.x+1)*T,Y=y*T,W=20*T,H=h*T;g.strokeStyle='#fbe9c8';g.lineWidth=2;g.strokeRect(X+5,Y+5,W-10,H-10);g.strokeStyle=tom(ANDARES[f].cor,-45);g.strokeRect(X+1,Y+1,W-2,H-2);g.fillStyle='#fbe9c8';for(let k=2;k<H;k+=4){g.fillRect(X-3,Y+k,3,2);g.fillRect(X+W,Y+k,3,2)}}
 const X=6*T,Y=22.6*T;g.fillStyle=tom(ANDARES[f].cor,-20);g.fillRect(24*T,21.3*T,44*T,2.2*T);g.fillStyle='#fbe9c8';g.fillRect(24*T,21.3*T+3,44*T,1);g.fillRect(24*T,23.5*T-4,44*T,1)}
function pintarAndar(f){if(PISOS[f])return PISOS[f];const c=tela(AW*T,AH*T),g=c.getContext('2d'),cor=ANDARES[f].cor;
 chaoAndar(g,f);
 const par=(x,y,n)=>{for(let i=0;i<n;i++)g.drawImage(TEX.parede2,(x+i)*T,y*T)},top=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)g.drawImage(TEX.topo2,(x+a)*T,(y+b)*T)};
 top(0,0,AW,1);par(0,1,AW);for(let k=0;k<3;k++){const x=k*23;top(x,18,11,1);top(x+13,18,10,1);top(x,25,11,1);top(x+13,25,10,1);par(x,26,11);par(x+13,26,10);for(const k of[11,12])g.drawImage(TEX.soalho,(x+k)*T,18*T)}
 top(0,43,AW,1);for(const x of[0,23,46,69]){top(x,0,1,19);top(x,25,1,19)}top(0,19,1,6);top(69,19,1,6);
 g.fillStyle=cor;g.fillRect(T,19*T,68*T,3);/* faixa do andar */
 for(let r=0;r<6;r++){const q=salaXY(r);/* janelas */if(r<3)for(let k=0;k<5;k++){const x=(q.x+2+k*4)*T;g.fillStyle='#cfd4d8';g.fillRect(x,T-9,34,18);g.fillStyle='#8ecbea';g.fillRect(x+2,T-7,30,14);g.fillStyle='#d9f0fb';g.fillRect(x+5,T-5,7,3);g.fillRect(x+18,T,9,3);g.fillStyle=tom(cor,18);g.fillRect(x-4,T-10,5,20);g.fillRect(x+33,T-10,5,20);g.fillStyle='rgba(255,236,170,.2)';for(let b=0;b<30;b++)g.fillRect(x+2+b*.5,2*T+b,30,1)}
  else for(let k=0;k<4;k++){const x=(q.x+(k<2?2+k*4.5:13.5+(k-2)*4.5))*T,y=26*T-4;if(k%2){g.fillStyle='#7a5234';g.fillRect(x,y-8,38,22);g.fillStyle='#4e3320';g.fillRect(x+2,y-6,34,8);g.fillRect(x+2,y+4,34,8);for(let b=0;b<15;b++){g.fillStyle=['#d8503f','#e0a63a','#4f8ed6','#3aa35b','#f4e6c8','#a45bc9'][(b*7+r+k)%6];g.fillRect(x+3+b*2.1,y-5+(b%3),2,7-(b%3));g.fillRect(x+3+b*2.1,y+5+((b+1)%3),2,7-((b+1)%3))}}else{g.fillStyle='#8a5f3c';g.fillRect(x+4,y-7,26,17);g.fillStyle='#bfe0ee';g.fillRect(x+6,y-5,22,13);g.fillStyle='#f0c13f';g.fillRect(x+20,y-3,4,4);g.fillStyle=tom(cor,0);g.fillRect(x+6,y+3,22,5);g.fillStyle=tom(cor,-30);g.fillRect(x+10,y+1,8,7)}}
  for(let i=0;i<50;i++){const x=(q.x+1+(i%10)*2)*T,y=(q.y+1+(i/10|0)*3)*T;
   g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+1,y+14,30,4);g.fillStyle=r===5?'#5b3d28':'#a9774a';g.fillRect(x+1,y+1,30,13);g.fillStyle=r===5?'#75513a':'#c99560';g.fillRect(x+1,y+1,30,3);
   g.fillStyle='#2a2d36';g.fillRect(x+9,y-9,15,12);g.fillStyle='#12141a';g.fillRect(x+10,y-8,13,9);g.fillStyle='#3a3e4a';g.fillRect(x+14,y+3,5,2);g.fillStyle='#d6d9de';g.fillRect(x+9,y+7,12,4);g.fillStyle='#9aa0aa';g.fillRect(x+10,y+8,10,1);g.fillRect(x+24,y+7,3,4);
   if(i%3===0){g.fillStyle='#f4f1e6';g.fillRect(x+3,y+5,5,6)}if(i%4===1){g.fillStyle=cor;g.fillRect(x+27,y+3,3,4)}
   g.fillStyle=tom(cor,-60);g.fillRect(x+11,y+23,11,6);g.fillStyle=tom(cor,-25);g.fillRect(x+11,y+22,11,3);if(i%5===2){g.fillStyle='#8a5f3c';g.fillRect(x+27,y+6,3,2);g.fillRect(x+28,y-2,1,8);g.fillStyle='#ffe39a';g.fillRect(x+25,y-6,7,4)}if(i%7===3){g.fillStyle='#b5613f';g.fillRect(x+3,y+1,5,4);g.fillStyle='#4f9a45';g.fillRect(x+2,y-4,7,5);g.fillStyle='#74bd60';g.fillRect(x+4,y-6,3,4)}}}
 /* corredor */
 {const x=ELEV.x*T,y=ELEV.y*T;g.fillStyle='#3b404d';g.fillRect(x,y-6,64,38);g.fillStyle='#b9c0c9';g.fillRect(x+6,y,25,32);g.fillRect(x+33,y,25,32);g.fillStyle='#e3e7eb';g.fillRect(x+9,y+2,4,28);g.fillRect(x+36,y+2,4,28);g.fillStyle='#f0c13f';g.fillRect(x+27,y-5,10,4)}
 {const x=MESA.x*T,y=MESA.y*T;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+15,64,4);g.fillStyle='#6b4226';g.fillRect(x,y-1,64,16);g.fillStyle='#8a5a35';g.fillRect(x,y-1,64,4);g.fillStyle='#22252e';g.fillRect(x+12,y-16,34,20);g.fillStyle='#3fbf6a';g.fillRect(x+14,y-14,30,15);g.fillStyle='#d8f7e2';g.fillRect(x+17,y-11,14,2);g.fillRect(x+17,y-7,21,2);g.fillRect(x+17,y-3,9,2);g.fillStyle='#e6e8ec';g.fillRect(x+18,y+7,22,5);g.fillStyle='#d8503f';g.fillRect(x+50,y+4,6,7);g.fillStyle='#3a2415';g.fillRect(x+24,y+24,16,10);g.fillStyle='#7d2e2e';g.fillRect(x+24,y+22,16,6)}
 {const x=QUADRO.x*T,y=QUADRO.y*T;g.fillStyle='#6b4226';g.fillRect(x,y-16,96,30);g.fillStyle='#d3a76c';g.fillRect(x+3,y-13,90,24);['#f7efb0','#bfe3c8','#f3c0c0','#c5dbf3','#f7efb0','#f3c0c0','#bfe3c8','#f7efb0'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(x+6+(i%8)*11,y-10+(i%2)*9,8,9);g.fillStyle='#5b5f6b';g.fillRect(x+7+(i%8)*11,y-7+(i%2)*9,5,1)})}
 const planta=(x,y)=>{g.fillStyle='#a8543f';g.fillRect(x+4,y+8,9,8);g.fillStyle='#3f8a3a';g.fillRect(x+2,y-4,13,12);g.fillStyle='#5fae4f';g.fillRect(x+4,y-7,5,7);g.fillRect(x+10,y-2,4,5)};
 planta(26*T,19*T);planta(27*T,19*T);planta(66*T,19*T);planta(67*T,19*T);
 {const x=43*T,y=19*T;g.fillStyle='#e8ecef';g.fillRect(x+3,y-2,12,18);g.fillStyle='#6db7e6';g.fillRect(x+4,y-12,10,11);g.fillStyle='#4a4e5c';g.fillRect(x+17,y-8,14,24);g.fillStyle='#d8503f';g.fillRect(x+19,y-5,10,8);g.fillStyle=cor;g.fillRect(x+48+34,y-3,62,18);g.fillStyle=tom(cor,-35);g.fillRect(x+82,y+6,62,9);g.fillRect(x+80,y,5,15);g.fillRect(x+142,y,5,15)}
 /* luz quente de luminárias */
 g.globalCompositeOperation='lighter';const luz=(x,y,r)=>{const q=g.createRadialGradient(x,y,4,x,y,r);q.addColorStop(0,'rgba(255,196,96,.13)');q.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};for(let k=0;k<7;k++)luz((5+k*10)*T,22*T,60);for(let r=0;r<6;r++){const q=salaXY(r);for(const k of[5,16])luz((q.x+k)*T,(q.y+8)*T,120)}g.globalCompositeOperation='source-over';
 const ks=Object.keys(PISOS);if(ks.length>4)delete PISOS[ks.find(k=>+k!==J.f)];return PISOS[f]=c}

/* ---------- bonecos ---------- */
const SPR=new Map();const SW=16,SH=22;
function folha(p){const k=[p.pele,p.cabelo,p.camisa,p.calca,p.corte,p.franja].join();let c=SPR.get(k);if(c)return c;c=tela(SW*12,SH);const g=c.getContext('2d');
 const q=(f,cor,x,y,w,h)=>{g.fillStyle=cor;g.fillRect(f*SW+x,y,w,h)};const esc=h=>tom(h,-26);
 for(let d=0;d<3;d++)for(let a=0;a<3;a++){const f=d*3+a,l=a===1?1:0,r=a===2?1:0;
  if(d<2){q(f,p.calca,4,16,4,5-l);q(f,esc(p.calca),8,16,4,5-r);q(f,'#26282f',4,20-l,4,1);q(f,'#26282f',8,20-r,4,1);
   q(f,p.camisa,4,9,8,7);q(f,esc(p.camisa),4,15,8,1);q(f,esc(p.camisa),2,9,2,3);q(f,esc(p.camisa),12,9,2,3);q(f,p.pele,2,12+l,2,3);q(f,p.pele,12,12+r,2,3);
   q(f,p.pele,3,0,10,9);q(f,p.cabelo,3,0,10,3);
   if(d===0){q(f,p.cabelo,3,0,1,p.corte===1?8:5);q(f,p.cabelo,12,0,1,p.corte===1?8:5);if(p.corte===2||p.franja)q(f,p.cabelo,4,3,p.franja?8:4,1);if(p.franja)q(f,p.cabelo,5,4,2,1);q(f,'#fff',4,5,3,2);q(f,'#fff',9,5,3,2);q(f,'#2a2d3a',6,5,1,2);q(f,'#2a2d3a',9,5,1,2);q(f,esc(p.pele),7,8,2,1);if(p.franja){q(f,'#8d6b3e',5,11,1,3);q(f,'#8d6b3e',7,11,1,3);q(f,'#8d6b3e',9,11,2,1)}}
   else q(f,p.cabelo,3,0,10,p.corte===1?9:7)}
  else{q(f,p.calca,5+l*2-r,16,4,5);if(a)q(f,esc(p.calca),7-l*2+r,16,4,5);q(f,p.camisa,5,9,6,7);q(f,esc(p.camisa),7+l-r,9,3,4);q(f,p.pele,7+l*2-r*2,13,3,2);q(f,p.pele,3,0,10,9);q(f,p.cabelo,3,0,10,3);q(f,p.cabelo,3,0,4,p.corte===1?9:6);q(f,'#fff',10,5,2,2);q(f,'#2a2d3a',11,5,1,2)}}
 /* digitando, de costas */
 for(let a=0;a<2;a++){const f=9+a;q(f,p.camisa,4,11,8,7);q(f,esc(p.camisa),2,10+a,2,4);q(f,esc(p.camisa),12,11-a,2,4);q(f,p.pele,2,8+a*2,2,2);q(f,p.pele,12,10-a*2,2,2);q(f,p.pele,3,2,10,9);q(f,p.cabelo,3,2,10,p.corte===1?9:7);q(f,'#3b404d',4,17,8,3)}
 SPR.set(k,c);return c}
/* dir: 0 baixo, 1 cima, 2 direita, 3 esquerda */
function boneco(g,x,y,p,dir,fr,papel){const c=folha(p),f=(dir>=2?2:dir)*3+fr,X=Math.round(x-SW/2),Y=Math.round(y-SH+1);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X+3,Y+SH-3,10,3);
 if(dir===3){g.save();g.translate(X+SW,Y);g.scale(-1,1);g.drawImage(c,f*SW,0,SW,SH,0,0,SW,SH);g.restore()}else g.drawImage(c,f*SW,0,SW,SH,X,Y,SW,SH);
 if(papel){g.fillStyle='#fffdf2';g.fillRect(X+4,Y+10,8,9);g.fillStyle='#8a8d98';g.fillRect(X+5,Y+12,6,1);g.fillRect(X+5,Y+14,5,1);g.fillRect(X+5,Y+16,6,1);if(papel==='bloco'){g.fillStyle='#b5854c';g.fillRect(X+3,Y+9,10,9);g.fillStyle='#d6a768';g.fillRect(X+3,Y+9,10,2)}}}

/* ---------- caminhos ---------- */
function caminho(sol,W,H,ax,ay,bx,by){ax|=0;ay|=0;bx|=0;by|=0;if(bx<0||by<0||bx>=W||by>=H)return null;
 if(sol[by*W+bx]){let m=null,md=99;for(let d=1;d<4&&!m;d++)for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++){const X=bx+x,Y=by+y;if(X<0||Y<0||X>=W||Y>=H||sol[Y*W+X])continue;const k=x*x+y*y+(y<0?.5:0);if(k<md){md=k;m=[X,Y]}}if(!m)return null;[bx,by]=m}
 const ant=new Int32Array(W*H).fill(-1),f=new Int32Array(W*H);let i=0,n=0;const s=ay*W+ax,e=by*W+bx;f[n++]=s;ant[s]=s;
 while(i<n){const c=f[i++];if(c===e)break;const x=c%W,y=c/W|0;for(const[d,ok]of[[1,x<W-1],[-1,x>0],[W,y<H-1],[-W,y>0]])if(ok&&!sol[c+d]&&ant[c+d]<0){ant[c+d]=c;f[n++]=c+d}}
 if(ant[e]<0)return null;const r=[];for(let c=e;c!==s;c=ant[c])r.push({x:c%W+.5,y:(c/W|0)+.7});return r.reverse()}

/* ---------- moradores soltos na cidade: posição calculada pela hora ---------- */
const QUEM_TRABALHA=new Map();/* id -> boneco no prédio */
let HORA=12,EV=null,evIdx=-1;
function dormindo(a){if(a.h3<.05)return false;const d=22+a.h*2,ac=6+a.h2*2;return HORA>=d||HORA<ac}
function ondeEsta(a){if(QUEM_TRABALHA.has(a.id))return'torre';const fo=FORCADO.get(a.n);if(fo)return fo.onde;if(dormindo(a))return'dormindo';if(a.h3<.05)return'rua';if(HORA>=6&&HORA<23){if(a.h2<.17)return'rua';if(a.h2<.23)return'parque';if(HORA>=17.5&&HORA<21.5&&a.h2<.29)return'clube'}return'casa'}
function posCidade(a,t){const o=ondeEsta(a);if(o==='casa'||o==='dormindo'||o==='torre')return null;const fo=FORCADO.get(a.n);if(fo)return fo.pos(a,t);if(o==='clube')return posClube(a,t);
 if(EV&&(EV.fx==='festa'||EV.fx==='fogos')&&o!=='dormindo'&&a.h3>.05&&a.h3<.06&&EV.lugar!=='rua'){const p=LUGARES[EV.lugar],an=a.h*6.28,r=3.2+acaso(a.n+31)*4.2;return{x:p[0]+Math.cos(an)*r,y:p[1]+Math.sin(an)*r*.7+(EV.lugar==='torre'?2.2:1),dir:Math.sin(an)>0?1:0,fr:menosMov?0:(t*3+a.h*9|0)%3}}
 if(o==='rua'){const q=Q_RUA[a.h*Q_RUA.length|0],v=.55+a.h3*.7,s=t*v+1.8*Math.sin(t*.13+a.h*50)*v,sen=a.n%2?1:-1;let p=((a.h2*997+s*sen)%56+56)%56;const lx=q.x0-.5+(a.h3*.7-.3),ly=q.y0-.4+(a.h3*.5-.2);
  const par=Math.cos(t*.13+a.h*50)*1.8*.13<-.2,fr=menosMov||par?0:(t*5+a.n|0)%4,F=[0,1,0,2][fr];let x,y,d;if(p<15){x=lx+p;y=ly;d=2}else if(p<28){x=lx+15;y=ly+p-15;d=0}else if(p<43){x=lx+15-(p-28);y=ly+13;d=3}else{x=lx;y=ly+13-(p-43);d=1}if(sen<0)d=[1,0,3,2][d];return{x,y,dir:d,fr:F}}
 if(o==='parque'){const q=Q_PARQUE[a.h*Q_PARQUE.length|0],w=.05+a.h3*.06,x=q.x0+7+Math.sin(t*w+a.h*60)*6*(.3+a.h2*1.6),y=q.y0+6.6+Math.cos(t*w*1.3+a.h3*40)*.9+(a.n%3-1)*.4;const vx=Math.cos(t*w+a.h*60);return{x,y,dir:Math.abs(vx)<.35?0:vx>0?2:3,fr:menosMov||Math.abs(vx)<.35?0:[0,1,0,2][(t*4+a.n|0)%4]}}
 return null}

/* ---------- equipe no prédio ---------- */
function entrar(ag,jaNaMesa){let e=QUEM_TRABALHA.get(ag.id);if(e){e.saindo=false;e.fila=e.fila.filter(a=>a.t!=='sair');if(!e.fila.length&&!e.path&&!e.mesa)e.fila.push({t:'mesa'});return e}
 const c=cadeira(ag);e={ag,f:ag.f,x:jaNaMesa?c.x:ELEV.frente[0],y:jaNaMesa?c.y:ELEV.frente[1],dir:1,mesa:!!jaNaMesa,path:null,fila:jaNaMesa?[]:[{t:'mesa'}],papel:false,fala:'',ate:0,esp:0};QUEM_TRABALHA.set(ag.id,e);return e}
function sairDoPredio(ag){const e=QUEM_TRABALHA.get(ag.id);if(!e||e.saindo)return;e.saindo=true;e.mesa=false;e.fila.push({t:'ir',p:ELEV.frente},{t:'sair'})}
function falar(ag,txt,seg=7){const e=QUEM_TRABALHA.get(ag.id);if(e){e.fala=String(txt).slice(0,110);e.ate=performance.now()/1e3+seg}}
function entregarPapel(de,para,txt){const e=entrar(de,true),d=entrar(para);e.mesa=false;const p=cadeira(para),volta=[{t:'mesa'}];e.fila=[{t:'papel',v:true}];
 if(de.f!==para.f)e.fila.push({t:'ir',p:ELEV.frente},{t:'andar',f:para.f});e.fila.push({t:'ir',p:[p.x+(para.i%10===9?-1:1),p.y]},{t:'dar',para,txt});if(de.f!==para.f)e.fila.push({t:'ir',p:ELEV.frente},{t:'andar',f:de.f});e.fila.push(...volta);return d}
function moverEquipe(dt){const agora=performance.now()/1e3;for(const[id,e]of QUEM_TRABALHA){if(e.esp>0){e.esp-=dt;continue}
  if(e.path){const p=e.path[0];if(!p){e.path=null;continue}const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),v=4.2*dt;e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1;if(d<=v){e.x=p.x;e.y=p.y;e.path.shift();if(!e.path.length)e.path=null}else{e.x+=dx/d*v;e.y+=dy/d*v}continue}
  const a=e.fila.shift();if(!a)continue;
  if(a.t==='mesa'){const c=cadeira(e.ag);if(Math.hypot(c.x-e.x,c.y-e.y)<.9){e.x=c.x;e.y=c.y;e.dir=1;e.mesa=true;e.papel=false}else{e.path=caminho(PAR.solido,AW,AH,e.x,e.y,c.x,c.y);if(e.path)e.fila.unshift(a);else{e.x=c.x;e.y=c.y;e.mesa=true}}}
  else if(a.t==='ir')e.path=caminho(PAR.solido,AW,AH,e.x,e.y,a.p[0],a.p[1]);
  else if(a.t==='andar'){e.f=a.f;e.x=ELEV.frente[0];e.y=ELEV.frente[1];e.esp=.5}
  else if(a.t==='papel')e.papel=a.v;
  else if(a.t==='dar'){e.papel=false;e.dir=1;e.esp=2.4;e.fala=a.txt.slice(0,110);e.ate=agora+8;const d=QUEM_TRABALHA.get(a.para.id);if(d){d.recebeu=agora+12}}
  else if(a.t==='sair')QUEM_TRABALHA.delete(id)}}

/* ---------- jogador e cena ---------- */
const EU={pele:'#e8b98e',cabelo:'#5b3a21',camisa:'#f0ead8',calca:'#c43d36',corte:0,franja:true};
const CLAUDE={pele:'#e9a383',cabelo:'#c9633f',camisa:'#2e323d',calca:'#22252e',corte:2};
const J={lugar:'cidade',f:0,x:74,y:64.2,dir:0,fr:0,anda:0,path:null,alvo:null};
const mapaAtual=()=>J.lugar==='dentro'?{s:DEN.solido,W:DW,H:DF}:J.lugar==='cidade'?{s:CID.solido,W:CW,H:CH}:{s:PAR.solido,W:AW,H:AH};
const livre=(x,y)=>{const m=mapaAtual();if(x<.3||y<.3||x>m.W-.3||y>m.H-.1)return false;for(const[a,b]of[[-.28,-.25],[.28,-.25],[-.28,0],[.28,0]])if(m.s[(y+b|0)*m.W+(x+a|0)])return false;return true};
function irParaAndar(f){J.carro=false;J.lugar='andar';J.f=f;J.x=ELEV.frente[0]+.5;J.y=ELEV.frente[1]+.6;J.dir=0;J.path=null;avisarLugar()}
function irParaCidade(){J.lugar='cidade';J.x=74;J.y=62;J.dir=0;J.path=null;avisarLugar()}
let avisarLugar=()=>{};
function moverJogador(dt,vx,vy){const v=(J.carro?12:5.4)*dt,m=Math.hypot(vx,vy);J.vel=(J.vel||0)*.94+((m>.15||J.path)?.06*(J.carro?12:5):0);if(m>.15){J.path=null;J.alvo=null;const k=Math.min(1,m)/m;vx*=k;vy*=k}
 else if(J.path){const p=J.path[0];if(!p){J.path=null;vx=vy=0;const a=J.alvo;J.alvo=null;a?.()}else{const dx=p.x-J.x,dy=p.y-J.y,d=Math.hypot(dx,dy);if(d<=v){J.x=p.x;J.y=p.y;J.path.shift();return}vx=dx/d;vy=dy/d;J.x+=vx*v;J.y+=vy*v;J.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?2:3):vy>0?0:1;J.anda+=dt;return}}else{J.anda=0;return}
 const nx=J.x+vx*v,ny=J.y+vy*v;if(livre(nx,J.y))J.x=nx;if(livre(J.x,ny))J.y=ny;J.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?2:3):vy>0?0:1;J.anda+=dt}
/* o que está perto do jogador e dá para usar */
function perto(){if(J.lugar==='dentro'){const e=pertoDentro();if(e)return e}else if(J.lugar==='cidade'){if(Math.hypot(J.x-74,J.y-61.5)<2.2)return{t:'porta',txt:'Entrar na torre'};const h=CID.casas.find(h=>Math.hypot(J.x-h.x-1.5,J.y-h.y-5.4)<1.1);if(h)return{t:'casa',h,txt:'Casa '+h.n};const ex=pertoExtra();if(ex)return ex}
 else{if(Math.hypot(J.x-3,J.y-21.6)<1.7)return{t:'elevador',txt:'Elevador'};if(Math.hypot(J.x-9,J.y-22.6)<1.9)return{t:'pc',txt:'Usar meu PC'};if(J.y<21.8&&J.x>15&&J.x<23)return{t:'quadro',txt:'Ver o quadro'}}
 let m=null,d=1.9;for(const p of visiveis){const k=Math.hypot(p.x-J.x,p.y-J.y);if(k<d){d=k;m=p}}if(m)return m.ag===CLAUDE?{t:'gerente',txt:'Falar com o gerente'}:{t:'agente',ag:m.ag,txt:'Ver '+m.ag.nome.split(' ')[0]};return null}

let visiveis=[];
const CENA={zoom:2,camx:0,camy:0,cidade:null};
let cv,g2,ov,go,LW=0,LH=0,VW=0,VH=0,DPR=1;
function iniciarTela(a,b){cv=a;ov=b;g2=cv.getContext('2d');go=ov.getContext('2d');CENA.cidade=pintarCidade();medir()}
function medir(){const r=cv.parentElement;VW=r.clientWidth||360;VH=r.clientHeight||640;DPR=Math.min(3,devicePixelRatio||1);LW=Math.ceil(VW/CENA.zoom);LH=Math.ceil(VH/CENA.zoom);cv.width=LW;cv.height=LH;ov.width=VW*DPR|0;ov.height=VH*DPR|0;g2.imageSmoothingEnabled=false}
const paraTela=(x,y)=>[(x*T-CENA.camx)*CENA.zoom,(y*T-CENA.camy)*CENA.zoom];
const paraMundo=(px,py)=>[(px/CENA.zoom+CENA.camx)/T,(py/CENA.zoom+CENA.camy)/T];
let fagulhas=[];
function escuro(){const h=HORA;if(h>=7&&h<17.5)return 0;if(h>=19.5||h<5)return 1;return h<7?(7-h)/2:(h-17.5)/2}

function arvore(g,x,y,t){const X=x*T-CENA.camx|0,Y=y*T-CENA.camy|0;if(t===2){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X,Y+12,18,4);g.fillStyle='#9a6b3c';g.fillRect(X+7,Y-16,3,30);g.fillStyle='#7d5429';for(let i=0;i<5;i++)g.fillRect(X+7,Y-12+i*6,3,1);g.fillStyle='#3f9a4a';g.fillRect(X-6,Y-20,13,4);g.fillRect(X+10,Y-20,13,4);g.fillRect(X-8,Y-17,4,6);g.fillRect(X+21,Y-17,4,6);g.fillStyle='#63bb5c';g.fillRect(X+2,Y-25,6,6);g.fillRect(X+9,Y-25,7,6);g.fillRect(X+5,Y-22,7,7);return}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X-2,Y+12,20,5);g.fillStyle='#6b4527';g.fillRect(X+6,Y+3,5,12);const c=t?['#3c7a3a','#4f9648','#6ab35a']:['#4a8f35','#61aa45','#82c45c'];g.fillStyle=c[0];g.fillRect(X-4,Y-18,24,22);g.fillStyle=c[1];g.fillRect(X-2,Y-21,20,17);g.fillStyle=c[2];g.fillRect(X,Y-20,7,5);g.fillRect(X+10,Y-14,5,4);g.fillRect(X+1,Y-8,4,3);if(!t&&(x+y)%3===0){g.fillStyle='#d8503f';g.fillRect(X+2,Y-12,3,3);g.fillRect(X+12,Y-5,3,3)}}
const CARROS=Array.from({length:28},(_,i)=>({h:i%2,via:i%2?[0,1,2,4,5,6,7,8][(i/2|0)%8]:[0,1,2,3,5,6,7,8,9,10][(i/2|0)%10],o:acaso(i*5+3)*184,v:3+acaso(i+40)*3,c:CAMISAS[i%8]}));

function desenhar(t,anda){const g=g2,m=mapaAtual(),mw=m.W*T,mh=m.H*T;
 CENA.camx=mw<=LW?-(LW-mw)/2:Math.max(0,Math.min(mw-LW,J.x*T-LW/2));CENA.camy=mh<=LH?-(LH-mh)/2:Math.max(0,Math.min(mh-LH,J.y*T-10-LH/2));CENA.camx=Math.round(CENA.camx);CENA.camy=Math.round(CENA.camy);
 const cx=CENA.camx,cy=CENA.camy;g.fillStyle=J.lugar==='cidade'?'#4f8a38':'#21160f';g.fillRect(0,0,LW,LH);
 const base=J.lugar==='dentro'?DEN.base:J.lugar==='cidade'?CENA.cidade:pintarAndar(J.f);g.drawImage(base,-cx,-cy);
 const x0=cx/T-2,y0=cy/T-1,x1=(cx+LW)/T+2,y1=(cy+LH)/T+3,it=[];visiveis=[];const fr=[0,1,0,2][(J.anda*8|0)%4];
 it.push({y:J.y,d:()=>J.carro?pintarCarro(g,J.x*T-cx,J.y*T-cy-4,J.dir>1,ELETRICO?'#f2f5f7':'#c43d36',ELETRICO,EU,J.dir,t):boneco(g,J.x*T-cx,J.y*T-cy,EU,J.dir,J.anda?fr:0)});
 if(J.lugar==='dentro')desenharDentro(it,g,t,cx,cy);else
 if(J.lugar==='cidade'){
  if(!menosMov)for(let i=0;i<30;i++){const a=acaso(i*7+1)*12,b=acaso(i*9+2)*10,x=(23+a)*T-cx,y=(69+b)*T-cy,k=(t*.5+i*.37)%1;if(CID.chao[ix(23+a|0,69+b|0)]===4&&k<.5){g.fillStyle='#a8d3f2';g.fillRect(x+k*6|0,y|0,5,1)}}
  for(const c of CARROS){const L=c.h?CW:CH,p=((c.o+t*c.v*(menosMov?0:1)*(c.via%2?1:-1))%L+L)%L,x=c.h?p:c.via*18+(c.via%2?1.5:2.5),y=c.h?c.via*16+(c.via%2?2.6:1.6):p;if(x<x0-2||x>x1+2||y<y0-2||y>y1+2)continue;const i=CARROS.indexOf(c),el=ehEletrico(i);visiveis.push({ag:c.ag,x,y:y+.5,carro:true});it.push({y:y+.2,d:()=>pintarCarro(g,x*T-cx,y*T-cy,!!c.h,el?['#f2f5f7','#c4262e','#22252e','#3f8fd6'][i%4]:c.c,el,c.ag,c.h?(c.via%2?2:3):(c.via%2?0:1),t)})}
  extrasCidade(it,g,t,cx,cy,x0,x1,y0,y1);
  for(const a of CID.arvores)if(a.x>x0-1&&a.x<x1&&a.y>y0&&a.y<y1+1)it.push({y:a.y+.95,d:()=>arvore(g,a.x,a.y,a.t)});
  for(const p of CID.postes)if(p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1+1)it.push({y:p.y+.9,d:()=>{const X=p.x*T-cx,Y=p.y*T-cy;g.fillStyle='#3a3e4a';g.fillRect(X+7,Y-14,2,28);g.fillRect(X+4,Y-16,8,3);g.fillStyle='#ffe9a3';g.fillRect(X+5,Y-13,6,3)}});
  for(const a of AGENTES){const p=posCidade(a,t);if(!p||p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;visiveis.push({ag:a,x:p.x,y:p.y});it.push({y:p.y,d:()=>{boneco(g,p.x*T-cx,p.y*T-cy,a,p.dir,p.fr,p.papel);if(p.cap){const X=Math.round(p.x*T-cx-8),Y=Math.round(p.y*T-cy-21);g.fillStyle='#ffc62e';g.fillRect(X+3,Y-2,10,3);g.fillRect(X+2,Y+1,12,1);g.fillStyle='#fff0b0';g.fillRect(X+4,Y-2,3,1)}}})}
 }else{
  it.push({y:GER.y,d:()=>boneco(g,GER.x*T-cx,GER.y*T-cy,CLAUDE,0,0)});visiveis.push({ag:CLAUDE,x:GER.x,y:GER.y});
  for(const e of QUEM_TRABALHA.values()){if(e.f!==J.f)continue;visiveis.push({ag:e.ag,x:e.x,y:e.y,e});
   if(e.mesa){const q=mesaXY(e.ag),st=e.estado;it.push({y:e.y-.9,d:()=>{const X=q.x*T-cx+10,Y=q.y*T-cy-8;const w=e.tela,k=menosMov?3:(t*6|0)%4;if(st&&['busca','pagina','github'].includes(w)){const gh=w==='github';g.fillStyle='#f7f5ec';g.fillRect(X,Y,13,9);g.fillStyle=gh?'#24292f':'#4f8ed6';g.fillRect(X,Y,13,2);g.fillStyle=gh?'#57606a':'#8a8d98';for(let i=0;i<3;i++)g.fillRect(X+1,Y+3+i*2,[10,7,9][(i+(t|0))%3],1)}else if(st&&w==='papel'){g.fillStyle='#c98438';g.fillRect(X,Y,13,9);g.fillStyle='#fffdf2';g.fillRect(X+4,Y+1,5,7)}else{g.fillStyle=st==='digita'?(w==='studio'?'#16305c':'#123a24'):'#1d2c44';g.fillRect(X,Y,13,9);g.fillStyle=st==='digita'?(w==='studio'?'#8ecbff':'#6ef09a'):'#7fb1e8';for(let i=0;i<4;i++)g.fillRect(X+1,Y+1+i*2,st==='digita'?[9,6,10,4][(i+k)%4]:i===1?6:0,1)}}});
    it.push({y:e.y,d:()=>{const c=folha(e.ag),a=e.estado==='digita'&&!menosMov?(t*7+e.ag.n|0)%2:0;g.drawImage(c,(9+a)*SW,0,SW,SH,Math.round(e.x*T-cx-8),Math.round(e.y*T-cy-18),SW,SH)}})}
   else it.push({y:e.y,d:()=>boneco(g,e.x*T-cx,e.y*T-cy,e.ag,e.dir,e.path?[0,1,0,2][(t*8|0)%4]:0,e.papel)})}}
 it.sort((a,b)=>a.y-b.y);for(const i of it)i.d();
 if(J.lugar==='cidade')clima(g,t,cx,cy);
 desenharTextos(t)}

function clima(g,t,cx,cy){/* janelas da torre acesas onde há trabalho de verdade */
 const acesos=new Set([...QUEM_TRABALHA.values()].map(e=>e.f)),k=escuro();
 if(k>0){g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${255-165*k|0},${255-150*k|0},${255-85*k|0})`;g.fillRect(0,0,LW,LH);g.globalCompositeOperation='source-over'}
 for(const f of acesos){const y=(TORRE.y+4+(19-f))*T-cy;for(let w=0;w<12;w++){if(f<2&&(w===5||w===6))continue;g.fillStyle='#ffe28a';g.fillRect((TORRE.x*T)+w*32+6-cx,y+6,20,8);g.fillStyle='#d9a93f';g.fillRect((TORRE.x*T)+w*32+15-cx,y+6,1,8)}}
 if(k>.25){luzesObras(g,cx,cy);for(const h of CID.casas){const X=h.x*T-cx,Y=h.y*T-cy;if(X<-70||X>LW||Y<-90||Y>LH||h.n%3===0)continue;g.fillStyle='#ffdf85';for(const w of[3,41]){g.fillRect(X+w+2,Y+58,4,9);g.fillRect(X+w+7,Y+58,4,9)}}
  g.globalCompositeOperation='lighter';for(const p of CID.postes){const X=p.x*T-cx+8,Y=p.y*T-cy-8;if(X<-50||X>LW+50||Y<-50||Y>LH+50)continue;const q=g.createRadialGradient(X,Y+8,2,X,Y+8,46);q.addColorStop(0,`rgba(255,205,110,${.42*k})`);q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(X-46,Y-38,92,92)}g.globalCompositeOperation='source-over'}
 if(!EV||menosMov)return;
 if(EV.fx==='chuva'){g.fillStyle='rgba(40,60,90,.22)';g.fillRect(0,0,LW,LH);g.fillStyle='rgba(200,225,250,.65)';for(let i=0;i<110;i++){const y=(acaso(i*3)*LH+t*330)%LH,x=(acaso(i*5+1)*LW+y*.16)%LW;g.fillRect(x|0,y|0,1,6)}}
 else if(EV.fx==='neve'){g.fillStyle='rgba(235,243,252,.2)';g.fillRect(0,0,LW,LH);g.fillStyle='#fff';for(let i=0;i<120;i++){const y=(acaso(i*3)*LH+t*(18+i%3*9))%LH,x=(acaso(i*5+1)*LW+Math.sin(t+i)*7+LW)%LW;g.fillRect(x|0,y|0,2,2)}}
 else if(EV.fx==='bolha'){const p=LUGARES[EV.lugar];for(let i=0;i<40;i++){const k=(t*.16+acaso(i*3))%1,x=p[0]*T-cx+(acaso(i*7)-.5)*190+Math.sin(t*2+i)*5,y=p[1]*T-cy+60-k*170;g.strokeStyle=`rgba(225,245,255,${.9-k*.7})`;g.strokeRect((x|0)+.5,(y|0)+.5,3+i%4,3+i%4)}}
 else if(EV.fx==='fogos'){if(Math.random()<.05&&fagulhas.length<260){const p=LUGARES[EV.lugar],c=CAMISAS[Math.random()*8|0],x=p[0]*T+(Math.random()-.5)*220,y=p[1]*T-90-Math.random()*90;for(let i=0;i<30;i++){const a=i/30*6.28,v=22+Math.random()*26;fagulhas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:1.3,c})}}for(const f of fagulhas){f.x+=f.vx/60;f.y+=f.vy/60;f.vy+=.35;f.v-=1/60;g.fillStyle=f.c;g.fillRect(f.x-cx|0,f.y-cy|0,2,2)}fagulhas=fagulhas.filter(f=>f.v>0)}
 else if(EV.fx==='festa'){const p=LUGARES[EV.lugar];for(let i=0;i<46;i++){const k=(t*.2+acaso(i*3))%1;g.fillStyle=CAMISAS[i%8];g.fillRect(p[0]*T-cx+(acaso(i*7)-.5)*200+Math.sin(t*3+i)*4|0,p[1]*T-cy-90+k*160|0,2,3)}}}

const CONVERSAS=['Oi, sumido!','Viu o jornal?','Hoje rendeu.','Bora pro parque?','Tô com fome.','Me ensina isso?','Amei seu chapéu.','Te devo um café.','Que céu bonito!','Passa lá em casa.','Vi um pato gigante.','Amanhã eu te conto.'];
function balao(x,y,txt,cor='#fffdf2',tinta='#23252d'){const g=go,px=Math.max(13,Math.min(15,VW/28));g.font=`500 ${px}px "Pixelify Sans",system-ui,sans-serif`;const mx=Math.min(210,VW*.5),l=[];let a='';for(const p of txt.split(/\s+/)){const b=a?a+' '+p:p;if(g.measureText(b).width>mx&&a){l.push(a);a=p}else a=b}l.push(a);if(l.length>4){l.length=4;l[3]+='…'}
 const w=Math.max(...l.map(s=>g.measureText(s).width))+16,h=l.length*(px+3)+10,X=Math.max(4,Math.min(VW-w-4,x-w/2))|0,Y=Math.max(4,y-h-8)|0;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X+3,Y+3,w,h);g.fillStyle='#23252d';g.fillRect(X-2,Y,w+4,h);g.fillRect(X,Y-2,w,h+4);g.fillStyle=cor;g.fillRect(X,Y,w,h);g.fillRect(x-3,Y+h,7,5);g.fillStyle=tinta;g.textBaseline='top';l.forEach((s,i)=>g.fillText(s,X+8,Y+6+i*(px+3)))}
function placa(x,y,txt,cor){const g=go;g.font='600 14px "Pixelify Sans",system-ui,sans-serif';const w=g.measureText(txt).width+12;g.fillStyle='rgba(22,24,31,.82)';g.fillRect(x-w/2|0,y|0,w,20);g.fillStyle=cor||'#f2efe4';g.textBaseline='middle';g.fillText(txt,(x-w/2|0)+6,(y|0)+11)}
function desenharTextos(t){const g=go,z=CENA.zoom;g.setTransform(DPR,0,0,DPR,0,0);g.letterSpacing='.4px';g.clearRect(0,0,VW,VH);const agora=performance.now()/1e3;
 if(J.lugar==='andar'){for(let r=0;r<6;r++){const q=salaXY(r),[x,y]=paraTela(q.x+11,r<3?18:25);if(x>-120&&x<VW+120)placa(x,y+(r<3?-26:-2)-(r<3?0:0),ANDARES[J.f].salas[r].nome,r===5?'#f0c13f':'#f2efe4')}
  const[a,b]=paraTela(9,20);placa(a,b-22,J.f===10?'Pedir obra':'Meu PC','#8ff0ae');const[c,d]=paraTela(19,18);placa(c,d-20,'Quadro');const[e,f]=paraTela(3,18.4);placa(e,f-20,'Elevador');const[h,i]=paraTela(GER.x,GER.y+.15);placa(h,i,'Claude, gerente','#ffb694')}
 else if(J.lugar==='cidade'){const[x,y]=paraTela(74,60);if(x>-200&&x<VW+200)placa(x,y-44*z/2-24,'Torre · 20 andares','#8ff0ae');
  let n=0;for(let i=0;i<visiveis.length&&n<2;i+=1){const p=visiveis[i];if(((t/6|0)+p.ag.n*7)%41===0){const[a,b]=paraTela(p.x,p.y);if(b<60||Math.abs(a-VW/2)>VW/2-30)continue;n++;balao(a,b-22*z,CONVERSAS[(p.ag.n+(t/6|0))%CONVERSAS.length])}}}
 for(const p of visiveis){if(!p.e)continue;const[a,b]=paraTela(p.x,p.y);if(a<-80||a>VW+80||b<-20||b>VH+60)continue;if(z>=2)placa(a,b+3,p.ag.nome.split(' ')[0],p.e.estado==='digita'?'#8ff0ae':'#c9d3ea');if(p.e.ate>agora)balao(a,b-22*z,p.e.fala);else if(p.e.recebeu>agora)balao(a,b-22*z,'Recebi o papel. Deixa comigo.','#e5f7ea')}}

/* quem foi tocado na tela */
function tocar(px,py){const[x,y]=paraMundo(px,py);let m=null,d=1.15;for(const p of visiveis){const k=Math.hypot(p.x-x,(p.y-.6-y)*.8);if(k<d){d=k;m=p}}if(m)return m.ag===CLAUDE?{t:'gerente'}:{t:'agente',ag:m.ag};
 if(J.lugar==='dentro')return tocarDentro(x,y);
 if(J.lugar==='cidade'){const ex=tocarExtra(x,y);if(ex)return ex;if(x>70&&x<78&&y>57&&y<62.2)return{t:'porta',p:[74,61.5]};if(x>TORRE.x&&x<TORRE.x+24&&y>37&&y<61)return{t:'porta',p:[74,61.5]};const h=CID.casas.find(h=>x>=h.x&&x<h.x+4&&y>=h.y&&y<h.y+5.3);if(h)return{t:'casa',h,p:[h.x+1.5,h.y+5.5]}}
 else{if(x>1&&x<5&&y>18&&y<21)return{t:'elevador',p:ELEV.frente};if(x>7&&x<11&&y>19.6&&y<22.2)return{t:'pc',p:MESA.cad};if(x>16&&x<22&&y>17.6&&y<20)return{t:'quadro',p:[19,21]};
  for(const ag of AGENTES.slice(J.f*300,J.f*300+300)){const q=mesaXY(ag);if(x>=q.x&&x<q.x+2&&y>=q.y-.7&&y<q.y+2)return{t:'agente',ag}}}
 return{t:'chao',p:[x,y]}}
function andarAte(p,fim){const m=mapaAtual(),c=caminho(m.s,m.W,m.H,J.x,J.y,p[0],p[1]);if(c){J.path=c;J.alvo=fim||null}else fim?.()}
