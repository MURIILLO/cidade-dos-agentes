/* Ponte da versão direta: guarda a cidade neste navegador. Não usa chave, conta nem serviço de fora. */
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
const assets={upload:async b=>{const id='a'+crypto.randomUUID().replace(/-/g,''),dados=await b.arrayBuffer();await op('arquivos','readwrite',s=>s.put({tipo:b.type||'application/octet-stream',dados},id));return{id,url:'_blob/'+id,contentType:b.type,sizeBytes:b.size}},delete:id=>op('arquivos','readwrite',s=>s.delete(id))};
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};

window.claude={use:async n=>{await pronto;return n==='sample'?window.MENTE?.sample||null:({db,assets,downloads})[n]||null}};
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').then(r=>r.update().catch(()=>{})).catch(e=>console.warn('sw',e));
 /* na primeira visita a página ainda não passou pelo sw.js: recarrega uma vez para os agentes usarem todos os núcleos do aparelho */
 const vez=()=>{if(window.crossOriginIsolated)return;try{if(sessionStorage.isolou)return;sessionStorage.isolou=1}catch{return}location.reload()};
 if(navigator.serviceWorker.controller)vez();else navigator.serviceWorker.addEventListener('controllerchange',vez,{once:true})}
}
