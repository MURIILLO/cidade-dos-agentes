// Tira a foto real da tela do navegador: node foto.js <url> <saida.jpg> [texto para achar] 
const {chromium}=require('playwright');(async()=>{const[,,u,o,achar]=process.argv;const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined});const c=await b.newContext({viewport:{width:1100,height:690},locale:'pt-BR'});const p=await c.newPage();
let r;try{r=await p.goto(u,{waitUntil:'domcontentloaded',timeout:25000})}catch(e){console.log('ERRO',e.message.split('\n')[0]);process.exitCode=1}
await p.waitForTimeout(2500);if(achar)await p.getByText(achar).first().scrollIntoViewIfNeeded().catch(()=>{});await p.screenshot({path:o,type:'jpeg',quality:72});console.log(r?.status(),await p.title());await b.close()})();
