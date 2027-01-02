/* Microfone: mostra sempre o que está acontecendo, religa sozinho nas pausas e nunca falha calado. */
{
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition,ANDROID=/Android/i.test(navigator.userAgent);
const TROCAS=[[/\b(r[oó]bl[oó]x|robl[oó]quis|r[oó]bilox|roblo[ckx]+s?)\b/gi,'Roblox'],[/\b(lu[aá]u)\b/gi,'Luau'],[/\btik\s?t[oó][ck]\b/gi,'TikTok'],[/\b(git\s?h[uã]b|guit\s?rab[ie]?)\b/gi,'GitHub'],[/\b(yo?u\s?tube|iutube)\b/gi,'YouTube'],[/\b(whats\s?app|uats\s?[aá]pp?|zap zap)\b/gi,'WhatsApp'],[/\b(rob[uú]x|robucs)\b/gi,'Robux'],[/\b(data\s?stor[ei]?)\b/gi,'DataStore'],[/\b(i?st[uú]dio do roblox|roblox i?st[uú]dio)\b/gi,'Roblox Studio'],[/\bmaze bank|meize? banc?k?\b/gi,'Maze Bank'],[/\b(cl[oó]ud[ei]?|clod[ei]?) (code|gerente)\b/gi,'Claude $2']];
const arrumar=t=>TROCAS.reduce((s,[a,b])=>s.replace(a,b),t).replace(/\s+/g,' ').trim();
/* no Android cada resultado pode repetir os anteriores: fica só o mais completo */
function juntar(l){const n=s=>s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'').trim(),r=[];for(const s of l){const t=s.trim();if(!t)continue;const a=r.at(-1);if(a&&n(t).startsWith(n(a)))r[r.length-1]=t;else if(a&&n(a).startsWith(n(t)))continue;else r.push(t)}return r.join(' ')}
const TECLADO='Toque no microfone do teclado do celular e fale. O texto entra aqui do mesmo jeito.';
const ERROS={'not-allowed':'O microfone está bloqueado para esta página. '+TECLADO,'service-not-allowed':'Aqui o aparelho não deixa a página ouvir. '+TECLADO,'audio-capture':'Não achei nenhum microfone. Confira se outro aplicativo está usando.',network:'A internet caiu e a voz parou. O que você já falou ficou no texto.','language-not-supported':'Este aparelho não transcreve português. '+TECLADO};
let parar=null;
window.VOZ={juntar,arrumar,parar:()=>parar?.()};
window.micro=alvo=>{
 const b=document.createElement('button'),st=document.createElement('p');b.type='button';b.className='mic';b.textContent='Microfone';st.className='micSt';st.setAttribute('role','status');st.hidden=true;
 const diz=t=>{if(!st.isConnected)(b.closest('.mandar,.linha')||b).after(st);st.textContent=t;st.hidden=!t};
 const teclado=t=>{diz(t||'Aqui a página não consegue ouvir. '+TECLADO);alvo.focus()};
 b.onclick=()=>{if(b.dataset.on){parar?.();return}parar?.();
  const dit=ESTADO.ditado;if(!dit&&!Rec){teclado();return}
  const base=alvo.value?alvo.value.trimEnd()+' ':'';let feito='',meio='',on=true,ouviu=false,t0=0,voltas=0,solta=()=>{},corta=()=>{};
  const poe=()=>{alvo.value=(base+arrumar((feito+' '+meio).trim())).slice(0,6000);alvo.dispatchEvent(new Event('input',{bubbles:true}))};
  const guarda=()=>{feito=(feito+' '+meio).trim();meio=''};
  const fim=(msg)=>{if(!on)return;on=false;clearTimeout(t0);guarda();poe();solta();delete b.dataset.on;b.textContent='Microfone';b.classList.remove('verm');if(parar===para)parar=null;diz(msg||'')};
  const para=()=>{fim(ouviu?'':'Não ouvi nada. Chegue mais perto e tente de novo.');try{corta()}catch{}};parar=para;
  const abriu=()=>{b.textContent='Parar';diz('Ouvindo. Pode falar.');clearTimeout(t0);t0=setTimeout(()=>{if(on&&!ouviu)diz('Estou ouvindo, mas ainda não chegou voz. Fale mais perto, ou use o microfone do teclado.')},7000)};
  b.dataset.on=1;b.classList.add('verm');b.textContent='Abrindo…';diz('Abrindo o microfone…');
  t0=setTimeout(()=>{if(on){fim();try{corta()}catch{}teclado('O microfone não abriu. '+TECLADO)}},9000);
  if(dit){const u=[dit.onPartial(({text})=>{if(!ouviu){ouviu=true;abriu()}meio=text;poe()}),dit.onFinal(({text})=>{ouviu=true;meio='';feito+=(feito?' ':'')+text.trim();poe()}),dit.onState(({state,reason})=>{if(state==='listening')abriu();if(state==='idle'&&on)fim(reason==='hidden'?'O microfone parou porque a tela saiu da frente. Toque para continuar.':'')})];solta=()=>u.forEach(f=>typeof f==='function'&&f());corta=()=>dit.stop();
   Promise.resolve(dit.start()).then(()=>{if(on&&b.textContent==='Abrindo…')abriu()},e=>{if(!on)return;fim();e?.code==='dismissed'?diz('Você fechou o pedido do microfone. Toque de novo quando quiser.'):teclado()});return}
  const liga=()=>{const r=new Rec();r.lang='pt-BR';r.interimResults=true;r.continuous=!ANDROID;r.maxAlternatives=1;let falha='',certo='';corta=()=>r.stop();r.onstart=()=>{if(on)abriu()};
   r.onresult=e=>{if(!on)return;ouviu=true;voltas=0;const l=[...e.results];certo=juntar(l.filter(x=>x.isFinal).map(x=>x[0].transcript));const p=l.filter(x=>!x.isFinal).map(x=>x[0].transcript).join(' ');meio=ANDROID?juntar([certo,p]):(certo+' '+p).trim();const antes=feito;alvo.value=(base+arrumar((antes+' '+meio).trim())).slice(0,6000);alvo.dispatchEvent(new Event('input',{bubbles:true}));diz('Ouvindo. Pode falar.')};
   r.onerror=e=>{falha=e.error};
   r.onend=()=>{if(!on)return;if(meio){feito=(feito+' '+meio).trim();meio=''}
    if(ERROS[falha]){fim();falha==='network'||falha==='audio-capture'?diz(ERROS[falha]):teclado(ERROS[falha]);return}
    if(++voltas>12){fim('Parei de ouvir porque ficou em silêncio. Toque para falar de novo.');return}
    setTimeout(()=>{if(on)try{liga()}catch{fim('O microfone parou. Toque para falar de novo.')}},voltas>1?400:120)};
   r.start()};
  try{liga()}catch{fim();teclado()}};
 return b};
/* fechar a janela ou sair da página desliga a escuta */
document.addEventListener('close',()=>parar?.(),true);addEventListener('pagehide',()=>parar?.());
}
