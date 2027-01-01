/* Ponte do site próprio: dá ao jogo o que ele usa (guardar, arquivos, Claude, baixar) sem depender do claude.ai.
   Tudo fica no navegador de quem usa. A chave da API só sai daqui para api.anthropic.com. */
window.SITE={};
{
const abrirBanco=new Promise((ok,ruim)=>{const r=indexedDB.open('cidade-dos-agentes',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('arquivos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error)});
const op=async(loja,modo,f)=>{const b=await abrirBanco;return new Promise((ok,ruim)=>{const t=b.transaction(loja,modo),r=f(t.objectStore(loja));t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>ruim(t.error?.name==='QuotaExceededError'?{code:'quota_exceeded'}:{code:'invalid_argument',message:String(t.error)})})};
const M=new Map(),ouve=new Set();
const pronto=(async()=>{const k=await op('docs','readonly',s=>s.getAllKeys()),v=await op('docs','readonly',s=>s.getAll());k.forEach((x,i)=>M.set(x,v[i]));
 if(!M.has('site/semeado')){try{const s=await(await fetch('cidade-inicial.json')).json();for(const[p,d]of Object.entries(s))if(!M.has(p))await por(p,d);await por('site/semeado',{at:Date.now()})}catch(e){console.warn('sem cidade inicial',e)}}
 navigator.storage?.persist?.().catch(()=>{})})();
const canal=window.BroadcastChannel?new BroadcastChannel('cidade-dos-agentes'):null;
const mudou=p=>ouve.forEach(f=>f(p));
if(canal)canal.onmessage=async e=>{const d=await op('docs','readonly',s=>s.get(e.data));d===undefined?M.delete(e.data):M.set(e.data,d);mudou(e.data)};
async function por(p,d){d===undefined?M.delete(p):M.set(p,structuredClone(d));mudou(p);await op('docs','readwrite',s=>d===undefined?s.delete(p):s.put(d,p));canal?.postMessage(p)}
const foto=p=>({id:p.split('/').pop(),exists:M.has(p),data:()=>M.has(p)?structuredClone(M.get(p)):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
const assina=(vale,f)=>{let m=0;const g=p=>{if(p!==undefined&&!vale(p))return;if(m)return;m=setTimeout(()=>{m=0;f()},0)};ouve.add(g);g();return()=>{ouve.delete(g);clearTimeout(m)}};
const donos={};
const db={doc:p=>({get:async()=>foto(p),set:d=>por(p,d),update:d=>por(p,{...M.get(p),...d}),delete:()=>por(p),
  acquire:async({holder,ttlMs})=>{if(!navigator.locks)return{acquired:true};if(donos[p])return{acquired:true};const ok=await new Promise(r=>{navigator.locks.request('cidade:'+p,{ifAvailable:true},l=>{if(!l){r(false);return}donos[p]=1;r(true);return new Promise(()=>{})})});return{acquired:ok}},
  onSnapshot:f=>assina(x=>x===p,()=>f(foto(p)))}),
 collection:c=>{let ord=null,n=1e9;const q={orderBy:(k,d)=>(ord=[k,d==='desc'?-1:1],q),limit:x=>(n=x,q),
  onSnapshot:f=>assina(x=>x.startsWith(c+'/'),()=>{let l=[...M.keys()].filter(k=>k.startsWith(c+'/')).map(foto);if(ord)l=l.map(s=>[s,s.data()[ord[0]]]).filter(x=>x[1]!==undefined).sort((a,b)=>(a[1]>b[1]?1:a[1]<b[1]?-1:0)*ord[1]).map(x=>x[0]);f({docs:l.slice(0,n),metadata:{fromCache:false}})})};return q}};

/* arquivos: guardados no navegador e servidos em /_blob/ pelo sw.js */
const assets={upload:async b=>{const id='a'+crypto.randomUUID().replace(/-/g,''),dados=await b.arrayBuffer();await op('arquivos','readwrite',s=>s.put({tipo:b.type||'application/octet-stream',dados},id));return{id,url:'/_blob/'+id,contentType:b.type,sizeBytes:b.size}},delete:id=>op('arquivos','readwrite',s=>s.delete(id))};
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};

/* ---------- Claude pela chave da pessoa ---------- */
const L={get:(k,d)=>{try{return localStorage.getItem('cidade:'+k)??d}catch{return d}},set:(k,v)=>{try{v==null?localStorage.removeItem('cidade:'+k):localStorage.setItem('cidade:'+k,v)}catch{}}};
const MODELOS={'claude-opus-5-6':{nome:'Opus 5.6, o mais capaz',e:4,s:20},'claude-sonnet-5-6':{nome:'Sonnet 5.6, metade do preço',e:2,s:10}};
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const gasto=()=>{const[d,v]=L.get('gasto','|0').split('|');return d===hoje()?+v||0:0};
const somar=(u,mod)=>{const m=MODELOS[mod]||MODELOS['claude-opus-5-6'],v=((u.input_tokens||0)+(u.cache_creation_input_tokens||0)*1.25+(u.cache_read_input_tokens||0)*.1)*m.e/1e6+(u.output_tokens||0)*m.s/1e6+(u.server_tool_use?.web_search_requests||0)*.01;L.set('gasto',hoje()+'|'+(gasto()+v))};
const cliente=()=>new ClaudeSDK.Anthropic({apiKey:L.get('chave',''),dangerouslyAllowBrowser:true,maxRetries:2});
const b64=b=>new Promise((ok,ruim)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=ruim;r.readAsDataURL(b)});
function erro(e,text){const A=ClaudeSDK.Anthropic;if(e?.code&&!(e instanceof Error))return e;
 if(e instanceof A.APIUserAbortError)return{code:'cancelled',text};if(e instanceof A.AuthenticationError||e instanceof A.PermissionDeniedError)return{code:'chave',text};
 if(e instanceof A.RateLimitError)return{code:'rate_limited',text};if(e instanceof A.BadRequestError&&/credit balance/i.test(e.message))return{code:'saldo',text};
 if(e instanceof A.APIConnectionError)return{code:'rede',message:e.message,text};return{code:'failed',message:String(e?.message||e).slice(0,300),text}}
async function sample(entrada,o={}){
 const teto=+L.get('teto','3');if(gasto()>=teto)throw{code:'teto'};
 const mod=MODELOS[L.get('modelo')]?L.get('modelo'):'claude-opus-5-6',msgs=(typeof entrada==='string'?[{role:'user',content:entrada}]:entrada).map(m=>({...m}));
 if(o.images?.length){const u=msgs.at(-1);u.content=[...await Promise.all(o.images.slice(0,10).map(async b=>({type:'image',source:{type:'base64',media_type:b.type,data:await b64(b)}}))),{type:'text',text:u.content}]}
 const ferr=(o.tools||[]).map(t=>({name:t.name,description:t.description,input_schema:t.inputSchema||{type:'object',properties:{}},eager_input_streaming:true}));
 if(o.web)ferr.push({type:'web_search_20260318',name:'web_search',max_uses:5,allowed_callers:['direct']},{type:'web_fetch_20260318',name:'web_fetch',max_uses:4,max_content_tokens:12000,allowed_callers:['direct']});
 let todo='',fontes=[];
 try{for(let volta=0;volta<14;volta++){if(volta&&gasto()>=teto)throw{code:'teto',text:todo};
  const s=cliente().beta.messages.stream({model:mod,max_tokens:32000,output_config:{effort:'medium'},betas:['server-side-fallback-2026-07-01'],fallbacks:'default',messages:msgs,...(ferr.length?{tools:ferr}:{})},{signal:o.signal});
  s.on('text',d=>{todo+=d;o.onText?.({text:todo,delta:d})});
  const busca={};s.on('contentBlock',b=>{if(b.type==='server_tool_use')busca[b.id]=b.input;
   if(b.type==='web_search_tool_result'&&Array.isArray(b.content)){const it=b.content.map(r=>({titulo:r.title,url:r.url,trecho:r.page_age||''}));fontes.push(...it);o.onWeb?.({t:'busca',q:busca[b.tool_use_id]?.query||'',itens:it.slice(0,8)})}
   if(b.type==='web_fetch_tool_result'&&b.content?.type==='web_fetch_result'){const d=b.content.content,x=d?.source?.type==='text'?d.source.data:'';o.onWeb?.({t:/^https:\/\/github\.com\//.test(b.content.url)?'github':'pagina',url:b.content.url,titulo:d?.title||b.content.url,texto:String(x).slice(0,4000)})}});
  const m=await s.finalMessage();somar(m.usage,mod);window.dispatchEvent(new Event('gasto'));
  if(m.stop_reason==='refusal')throw{code:'refused',text:todo};
  if(m.stop_reason==='pause_turn'){msgs.push({role:'assistant',content:m.content});continue}
  if(m.stop_reason==='tool_use'){msgs.push({role:'assistant',content:m.content});const res=[];
   for(const b of m.content)if(b.type==='tool_use'){const t=(o.tools||[]).find(t=>t.name===b.name);try{if(!t)throw Error('Ferramenta desconhecida');if(!b.input||typeof b.input!=='object'||(t.inputSchema?.required||[]).some(k=>!(k in b.input)))throw Error('Faltou um campo obrigatório');const r=await t.execute(b.input,{signal:o.signal});res.push({type:'tool_result',tool_use_id:b.id,content:typeof r==='string'?r:JSON.stringify(r)})}catch(x){res.push({type:'tool_result',tool_use_id:b.id,is_error:true,content:String(x?.message||x)})}}
   msgs.push({role:'user',content:res});continue}
  return{text:todo,truncated:m.stop_reason==='max_tokens',sources:fontes.map(f=>({url:f.url,title:f.titulo}))}}
  return{text:todo,truncated:false}
 }catch(e){throw erro(e,todo)}}
sample.limits=async()=>({images:true,webSearch:true});
sample.json=async(p,o)=>{const r=await sample(p,o),t=r.text.replace(/```(?:json)?/g,''),a=t.search(/[[{]/),f=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));try{return JSON.parse(t.slice(a,f+1))}catch{throw{code:'invalid_json',text:r.text}}};
const serv={db,assets,downloads,sample:null};
window.claude={use:async n=>{await pronto;if(n==='sample')return L.get('chave')?sample:null;return serv[n]||null}};

Object.assign(SITE,{L,MODELOS,gasto,sample,por,
 testar:async k=>{try{await new ClaudeSDK.Anthropic({apiKey:k,dangerouslyAllowBrowser:true,maxRetries:1}).models.retrieve('claude-opus-5-6');return''}catch(e){return erro(e).code}},
 exportar:async()=>{const k=await op('arquivos','readonly',s=>s.getAllKeys()),v=await op('arquivos','readonly',s=>s.getAll()),arq={};for(let i=0;i<k.length;i++)arq[k[i]]={tipo:v[i].tipo,b64:await b64(new Blob([v[i].dados]))};return new Blob([JSON.stringify({cidade:1,docs:Object.fromEntries(M),arq})],{type:'application/json'})},
 importar:async f=>{const c=JSON.parse(await f.text());if(c.cidade!==1||!c.docs)throw Error('Este arquivo não é uma cópia da cidade.');for(const[i,a]of Object.entries(c.arq||{})){const d=Uint8Array.from(atob(a.b64),x=>x.charCodeAt(0));await op('arquivos','readwrite',s=>s.put({tipo:a.tipo,dados:d.buffer},i))}for(const[p,d]of Object.entries(c.docs))await por(p,d)}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e));
}
