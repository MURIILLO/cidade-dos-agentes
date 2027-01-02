"""Monta a pasta do site (site/) com os arquivos do jogo mais a camada própria. Uso: python3 montar.py DEPENDENCIAS SAIDA"""
import sys,shutil,pathlib,re,json
dep,saida=map(pathlib.Path,sys.argv[1:]);aqui=pathlib.Path(__file__).resolve().parent;jogo=aqui.parent
saida.mkdir(parents=True,exist_ok=True);nm=dep/'node_modules'
js='dados skills bib cabeca mundo projetos dentro obras vida midia monitor motor tres carros voz tela apps automacao roblox'.split()+[f'b{i}' for i in range(1,21)]
for f in [x+'.js' for x in js]+['estilo.css','icone.png','icone-grande.png']:shutil.copy(jogo/f,saida/f)
for f in ['ponte.js','mente.js','construtor.js','novidades.json','site.js','sw.js','manifest.webmanifest','cidade-inicial.json']:shutil.copy(aqui/f,saida/f)
shutil.copy(nm/'three/build/three.min.js',saida/'three.min.js')
ia=dep.parent/'ia';(saida/'ia').mkdir(exist_ok=True);w=ia/'wllama-wllama-4.1.0/package'
shutil.copy(w/'esm/index.min.js',saida/'ia/wllama.js');shutil.copy(w/'esm/wasm/wllama.wasm',saida/'ia/wllama.wasm');shutil.copy(w/'LICENCE',saida/'ia/LICENCA-wllama.txt');shutil.copy(ia/'compat/package/wasm/wllama.wasm',saida/'ia/compat.wasm')
css=''
for w in(400,500,600,700):
    n=f'pixelify-sans-latin-{w}-normal.woff2';shutil.copy(nm/'@fontsource/pixelify-sans/files'/n,saida/n);css+=f'@font-face{{font-family:"Pixelify Sans";font-weight:{w};font-display:swap;src:url({n}) format("woff2")}}\n'
(saida/'fonte.css').write_text(css)
h=(jogo/'index.html').read_text();h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n','',h)
h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','<link rel="stylesheet" href="fonte.css">',h)
csp="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://upload.wikimedia.org https://thumb.wikimedia.org; media-src 'self' blob:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'self' blob: https://pt.wikipedia.org https://commons.wikimedia.org https://upload.wikimedia.org https://thumb.wikimedia.org https://api.github.com https://huggingface.co https://*.hf.co"
h=h.replace('<meta charset="utf-8">',f'''<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Cidade"><meta name="theme-color" content="#17191f">''')
h=h.replace('<script src="dados.js"></script>','<script src="ponte.js"></script>\n<script src="mente.js"></script>\n<script src="dados.js"></script>').replace('<script src="automacao.js"></script>','<script src="automacao.js"></script>\n<script src="construtor.js"></script>\n<script src="site.js"></script>')
assert 'ponte.js'in h and'site.js'in h and'googleapis'not in h
(saida/'index.html').write_text(h);(saida/'.nojekyll').write_text('')
