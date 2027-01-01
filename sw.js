/* Serve os arquivos guardados no navegador em /_blob/<id> e deixa a cidade abrir sem internet. */
const CACHE='cidade-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const pega=id=>new Promise((ok,ruim)=>{const r=indexedDB.open('cidade-dos-agentes',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('arquivos')};r.onerror=()=>ruim(r.error);r.onsuccess=()=>{const q=r.result.transaction('arquivos').objectStore('arquivos').get(id);q.onsuccess=()=>{r.result.close();ok(q.result)};q.onerror=()=>ruim(q.error)}});
async function arquivo(req,id){const a=await pega(id);if(!a)return new Response('',{status:404});const n=a.dados.byteLength,h={'Content-Type':a.tipo,'Accept-Ranges':'bytes','Content-Security-Policy':"sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:"},f=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
 if(!f)return new Response(a.dados,{headers:{...h,'Content-Length':n}});let i=f[1]?+f[1]:n-+f[2],j=f[1]&&f[2]?Math.min(+f[2],n-1):n-1;return new Response(a.dados.slice(i,j+1),{status:206,headers:{...h,'Content-Range':`bytes ${i}-${j}/${n}`,'Content-Length':j-i+1}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;const m=/^\/_blob\/([\w-]+)$/.exec(u.pathname);if(m){e.respondWith(arquivo(e.request,m[1]));return}
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(e.request,c)))}return r}).catch(async x=>{const r=await caches.match(e.request,{ignoreSearch:true});if(r)return r;throw x}))});
