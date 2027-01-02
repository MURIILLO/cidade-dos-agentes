/* Cabeça dos agentes dentro do próprio site: um modelo de texto aberto que baixa uma vez, fica guardado e roda neste aparelho. Sem chave, sem conta, sem servidor. */
const MENTE=window.MENTE={st:'vendo',pct:0,mb:0,erro:'',total:721918496};
(()=>{
const REPO='https://huggingface.co/unsloth/gemma-3-1b-it-GGUF/resolve/f0b45be0aac41bd6a100a4b5734cad5f67255bfb/gemma-3-1b-it-Q4_0.gguf',TAM=MENTE.total,PED=16*1048576,N=Math.ceil(TAM/PED);
const tamDe=i=>i===N-1?TAM-PED*(N-1):PED;
const diz=(st,x={})=>{Object.assign(MENTE,{st,...x});window.avisarMente?.()};
/* pedaços guardados: se a internet cair ou a tela apagar, continua de onde parou */
const banco=new Promise((ok,ruim)=>{const r=indexedDB.open('cidade-mente',1);r.onupgradeneeded=()=>r.result.createObjectStore('partes');r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error)});
const op=async(modo,f)=>{const b=await banco;return new Promise((ok,ruim)=>{const t=b.transaction('partes',modo),r=f(t.objectStore('partes'));t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>ruim(t.error)})};
const marca=(k,v)=>{try{v===undefined?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}},le=k=>{try{return localStorage.getItem(k)}catch{return null}};
let fim=null,trava=null;
async function acordado(on){try{if(on)trava=await navigator.wakeLock?.request('screen');else{await trava?.release();trava=null}}catch{}}
async function baixar(){const tem=new Set(await op('readonly',s=>s.getAllKeys()));let feito=[...tem].reduce((s,i)=>s+tamDe(i),0),url='';const conta=()=>diz('baixando',{pct:Math.floor(feito/TAM*100),mb:Math.round(feito/1e6),erro:''});conta();if(tem.size===N)return;
 const e=await navigator.storage?.estimate?.().catch(()=>null);if(e?.quota&&e.quota-e.usage<TAM-feito+5e7)throw{motivo:'espaco'};
 acordado(true);const falta=[...Array(N).keys()].filter(i=>!tem.has(i));
 const um=async i=>{for(let n=0;;n++)try{const r=await fetch(url||REPO,{headers:{Range:`bytes=${i*PED}-${i*PED+tamDe(i)-1}`},cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(180000)});if(r.status!==206){url='';throw Error('resposta '+r.status)}if(r.url)url=r.url;const b=await r.blob();if(b.size!==tamDe(i))throw Error('pedaço incompleto');await op('readwrite',s=>s.put(new Blob([b]),i));feito+=b.size;conta();return}catch(x){if(x?.name==='QuotaExceededError')throw{motivo:'espaco'};url='';if(n>=5)throw{motivo:'rede',x};await new Promise(r=>setTimeout(r,1500*(n+1)))}};
 try{if(falta.length)await um(falta.shift());await Promise.all([0,1,2].map(async()=>{while(falta.length)await um(falta.shift())}))}finally{acordado(false)}}
let w=null,abrindo=null,dorme=0;
async function abrir(){if(w)return w;return abrindo||=(async()=>{diz('abrindo');const l=await op('readonly',s=>s.getAll());if(l.length!==N)throw{motivo:'rede'};
 marca('mente-abrindo','1');const{Wllama}=await import('./ia/wllama.js'),x=new Wllama({default:new URL('ia/wllama.wasm',document.baseURI).href},{suppressNativeLog:true});x.setCompat({wasm:new URL('ia/compat.wasm',document.baseURI).href});
 const nucleos=navigator.hardwareConcurrency||4,modo=extra=>({n_ctx:4096,n_batch:256,n_threads:window.crossOriginIsolated?Math.max(1,Math.min(6,nucleos-(nucleos>4?2:1))):1,...extra});
 try{await x.loadModel([new Blob(l)],modo({}))}catch(e){console.warn('sem placa de vídeo, indo pelo processador',e);await x.exit().catch(()=>{});await x.loadModel([new Blob(l)],modo({n_gpu_layers:0}))}
 marca('mente-abrindo');marca('mente-ligada','1');w=x;diz('pronta');return x})().catch(e=>{marca('mente-abrindo');diz('erro',{erro:e?.motivo==='rede'?'A internet caiu no meio. Toque em ligar para continuar de onde parou.':'Este aparelho não aguentou abrir a cabeça dos agentes. Feche outros aplicativos e tente de novo, ou use um computador.'});console.error(e);throw{code:'desligada'}}).finally(()=>{abrindo=null})}
/* solta a memória quando fica parada, para o jogo não pesar */
const descansar=()=>{clearTimeout(dorme);dorme=setTimeout(async()=>{if(fila.length||tocando||!w)return;const x=w;w=null;diz('guardada');await x.exit().catch(()=>{})},240000)};
MENTE.ligar=()=>fim||=(async()=>{try{await baixar();marca('mente-ligada','1');await abrir();anda()}catch(e){if(e?.code!=='desligada')diz('erro',{erro:e?.motivo==='espaco'?'Falta espaço neste aparelho: são 722 MB. Libere espaço e toque em ligar.':'A internet caiu no meio. Toque em ligar para continuar de onde parou.'})}})().finally(()=>{fim=null;descansar()});
MENTE.apagar=async()=>{const x=w;w=null;await x?.exit().catch(()=>{});await op('readwrite',s=>s.clear());marca('mente-ligada');diz('desligada',{pct:0,mb:0})};
MENTE.tem=()=>['pronta','guardada','abrindo'].includes(MENTE.st);
(async()=>{try{const n=await op('readonly',s=>s.count()),caiu=le('mente-abrindo');marca('mente-abrindo');if(n===N)caiu?diz('erro',{erro:'Da última vez o aparelho fechou a cidade enquanto os agentes ligavam. Feche outros aplicativos e toque em ligar.'}):diz('guardada');else diz('desligada',{pct:Math.floor(n/N*100)})}catch(e){diz('erro',{erro:'Este navegador não deixa guardar a cabeça dos agentes. Abra a cidade numa aba normal, sem ser anônima.'})}})();

/* ---------- fila: um pensa por vez, conversa passa na frente ---------- */
const fila=[];let tocando=false;
const SEM=/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200d\ufe0f]/gu,limpa=t=>t.replace(SEM,'').replace(/[ \t]+\n/g,'\n').replace(/^\s+/,'').replace(/ {2,}/g,' ');
const corta=(t,n)=>t.length<=n?t:t.slice(0,n*.7|0)+'\n[…]\n'+t.slice(-(n*.3|0));
function turnos(q){const l=(typeof q==='string'?[{role:'user',content:q}]:q).map(m=>({role:m.role==='assistant'?'assistant':'user',content:String(m.content)})),r=[];for(const m of l)r.at(-1)?.role===m.role?r.at(-1).content+='\n\n'+m.content:r.push({...m});let sobra=8500;r[0].content=corta(r[0].content,6000);sobra-=r[0].content.length;const fica=[];for(const m of r.slice(1).reverse()){const c=corta(m.content,2200);if((sobra-=c.length)<0)break;fica.unshift({...m,content:c})}while(fica[0]?.role==='user'&&r[0].role==='user'){r[0].content+='\n\n'+fica.shift().content}return[r[0],...fica]}
async function escrever({q,o}){const x=await abrir();let t='',motivo='';const pronto=()=>limpa(t);
 await x.createChatCompletion({messages:turnos(q),max_tokens:o.max||520,temperature:o.temp??.65,top_p:.92,top_k:50,repeat_penalty:1.1,stream:true,abortSignal:o.signal,onData:d=>{const c=d.choices?.[0];if(c?.finish_reason)motivo=c.finish_reason;const s=c?.delta?.content;if(s){t+=s;o.onText?.({text:pronto()})}}});
 if(o.signal?.aborted)throw{code:'cancelled',text:pronto()};let r=pronto().trim();if(motivo==='length'&&!o.cru){const k=Math.max(r.lastIndexOf('. '),r.lastIndexOf('.\n'),r.lastIndexOf('!'),r.lastIndexOf('?'));if(k>r.length*.5)r=r.slice(0,k+1)}if(!r)throw{code:'vazio'};return{text:r,truncated:false}}
async function anda(){if(tocando||!fila.length||!MENTE.tem())return;tocando=true;const p=fila.shift();try{if(p.o.signal?.aborted)throw{code:'cancelled'};p.ok(await escrever(p))}catch(e){p.ruim(p.o.signal?.aborted?{code:'cancelled'}:e?.code?e:(console.error(e),{code:'caiu'}))}tocando=false;descansar();anda()}
function pensar(q,o={}){return new Promise((ok,ruim)=>{const p={q,o,ok,ruim};o.frente?fila.unshift(p):fila.push(p);o.signal?.addEventListener('abort',()=>{const i=fila.indexOf(p);if(i>=0){fila.splice(i,1);ruim({code:'cancelled'})}});if(!MENTE.tem())o.onText?.({text:'Esperando você ligar os agentes. Abra Agentes e toque em Ligar.'});anda()})}
/* o que é feito sem o modelo (pesquisar de verdade, conferir) entra por aqui: @@nome dados */
MENTE.tarefas={};
const sample=async(q,o={})=>{const m=typeof q==='string'&&/@@(\w+) ?(.*)$/m.exec(q);if(m&&MENTE.tarefas[m[1]]){const t=await MENTE.tarefas[m[1]](m[2].trim(),o);if(o.signal?.aborted)throw{code:'cancelled'};o.onText?.({text:t});return{text:t,truncated:false}}return pensar(q,o)};
sample.json=async(q,o={})=>{const r=await pensar(q,{...o,cru:true,temp:.4}),m=/[{[][\s\S]*[}\]]/.exec(r.text);try{return JSON.parse(m[0])}catch{throw{code:'invalid_json',text:r.text}}};
sample.limits=async()=>({images:false});
MENTE.sample=sample;
})();
