/* O que cada skill ensina, em resumo próprio. nome|assuntos|como fazer */
const SKILLS_TXT=`agent-browser|navegador site abrir clicar preencher formulario|Abra a página, liste os elementos, aja um por vez e confira a tela depois de cada clique. Nunca preencha senha nem confirme compra.
ai-seo|busca ia chatgpt google citar site|Para ser citado por IA: resposta direta na primeira frase, um assunto por título, números com fonte, perguntas reais como subtítulo e página aberta aos robôs.
airtable-automation|airtable tabela base registro automacao|Leia o esquema antes de gravar, use id de campo, grave em lotes de 10 e guarde o que já foi processado para não duplicar.
anatomy|explicar peca por dentro isometrico svg ilustracao|Mostre a ideia como objeto físico em corte, com camadas separadas, rótulo perto da peça e uma só direção de luz.
api-test-suite-builder|api teste rota endpoint erro|Para cada rota: caso certo, sem login, sem permissão, dado faltando, limite e repetido. Confira código, formato e efeito no banco.
apify-lead-generation|clientes contato lista prospeccao captar|Defina quem é o cliente ideal antes de coletar, use só dado público, tire repetidos, dê nota e diga de onde veio. Respeite a LGPD.
architecture-decision-records|decisao arquitetura sistema registro|Registre: contexto, opções, escolha, consequência boa e ruim. Uma decisão por página e nunca apague a antiga, marque como trocada.
astro|site blog rapido conteudo astro|Página estática por padrão; JavaScript só na parte interativa; imagem com tamanho definido; conteúdo em coleções com formato conferido.
audio-transcriber|transcrever audio reuniao fala ata|Separe quem fala, tire vícios sem mudar o sentido, marque trecho inaudível e feche com resumo e próximos passos.
build-dashboard|painel grafico numeros indicador relatorio|No topo, 3 a 5 números que pedem decisão; cada um com comparação; gráfico de linha para tempo e barra para comparar; filtro simples.
canvas-design|cartaz arte poster imagem visual|Uma ideia visual só, muito espaço vazio, duas famílias de letra, alinhamento por grade e texto mínimo.
capcut-cli|capcut editar video legenda corte|Corte no movimento ou na batida, legenda de até 4 palavras, zoom leve a cada 3 a 5 segundos e áudio sem estourar.
caveman|resumir curto economia resposta|Responda primeiro, corte enfeite, mantenha todo fato técnico.
changelog-automation|novidades versao atualizacao lista mudancas|Agrupe em Novo, Mudou, Consertado e Removido; escreva o efeito para quem usa, não o nome do arquivo.
cloudflare|hospedagem dominio dns cdn worker seguranca|Estático vai para Pages, lógica para Workers, arquivo para R2, estado para D1 ou Durable Objects; ligue cache e limite de pedidos.
cold-email|email cliente novo prospeccao mensagem fria|Abra com algo real sobre a pessoa, uma dor, uma prova e um pedido pequeno. Até 90 palavras e no máximo três retornos.
commit-craft|git commit historico codigo|Um assunto por commit, título no imperativo, motivo no corpo e nunca chave ou .env.
competitive-brief|concorrente comparar mercado|Compare oferta, preço, público, pontos fortes e furos; separe fato de suposição; feche com o que fazer de diferente.
content-strategy|conteudo ideias calendario pauta publico|Três a cinco temas fixos; cada peça é para ser achada na busca ou compartilhada; 60% procurado, 30% compartilhável, 10% teste.
contract-and-proposal-writer|contrato proposta escopo servico freelancer|Defina entrega, prazo, preço, revisões incluídas, o que fica fora, cancelamento e dono dos arquivos. Advogado confere o final.
copy-editing|revisar texto melhorar enxugar|Passe várias vezes: sentido, prova, clareza, ritmo e português. Corte a frase que não muda nada.
copywriting|texto venda titulo pagina anuncio chamada|Título diz o resultado para quem; depois problema, solução, prova, oferta e um botão só com verbo claro. Nada de promessa sem prova.
cron-doctor|agendar horario rotina cron diario|Confira fuso, dia da semana, hora repetida no horário de verão e fuja do minuto zero. Rotina tem de poder rodar duas vezes sem estragar.
data-quality-auditor|dados limpeza planilha erro repetido vazio|Conte vazios, repetidos, formatos misturados e valores absurdos antes de analisar; registre o que mudou.
deploy-on-aws|aws nuvem servidor custo|Comece pelo serviço mais simples que resolve, permissão mínima, alerta de gasto ligado e tudo escrito em código.
deploy-to-vercel|publicar site vercel next|Confira build local, variáveis no painel, prévia antes da versão final e volta rápida se der erro.
docker-expert|docker container imagem servidor|Imagem pequena em etapas, usuário sem root, versão fixa, .dockerignore e checagem de saúde.
earshot|som efeito jogo interface barulho|Peça o som pelo objeto real (porta de madeira, tecla), varie em 6 tomadas o que repete e deixe a maioria dos momentos em silêncio.
emails|email sequencia boas vindas newsletter|Uma ideia por mensagem, assunto curto e honesto, um pedido, e pare quando a pessoa já fez a ação.
explore-data|analisar dados entender tabela|Veja tamanho, tipos, vazios, distribuição e relação entre colunas antes de tirar conclusão.
faster-whisper-karaoke-silence-cutter|legenda palavra karaoke silencio video|Corte pausa maior que 0,35 s deixando um respiro; destaque a palavra falada; legenda na área segura do vertical.
ffmpeg-lufs-voiceover-mastering|voz volume audio masterizar narracao|Voz em -14 LUFS com pico em -1 dB; música abaixa quando a voz entra; confira no celular.
file-conversion|converter arquivo formato pdf mp4 png|Guarde o original, confira o resultado aberto e avise quando o formato perde qualidade.
find-skills|achar skill plugin ferramenta|Procure pelo problema, leia o código antes de instalar, veja data, licença e permissões pedidas.
first-customer-finder|primeiro cliente vender comeco|Procure quem reclamou do problema esta semana, fale um a um e peça conversa, não venda.
fix-layout-shift|pagina pulando layout mexe carregar|Reserve o tamanho de imagem, anúncio e fonte; anime com transform; número com largura fixa.
focused-fix|consertar erro bug quebrado funcao|Reproduza, ache a causa raiz seguindo os dados, conserte num lugar só e teste o caso que falhava e os vizinhos.
frontend-lighthouse|velocidade nota site desempenho|Meta: maior elemento em 2,5 s, resposta em 200 ms e mudança de layout abaixo de 0,1, no celular lento.
gcp-cloud-run|google cloud servidor container|Serviço sem estado, porta da variável PORT, mínimo zero para economizar e segredo no Secret Manager.
gh-cli|github repositorio issue pull request|Leia pelo gh com login, peça só os campos necessários e confira o repositório certo antes de escrever.
git-advanced-workflows|git rebase historico branch conflito|Antes de reescrever histórico, crie uma cópia; nunca force em branch compartilhada; bisect acha o commit culpado.
git-hooks-automation|git checagem antes commit qualidade|Gancho rápido só no que mudou; o resto roda no servidor.
github-actions-templates|github actions automacao teste publicar|Fixe versões, permissão mínima, cache de dependências e segredo nunca no log.
github-issue-creator|erro relatar issue bug|Título com o sintoma, passos, esperado, aconteceu, ambiente e um caso por issue.
google-sheets-automation|planilha google formula automacao|Leia o cabeçalho, escreva só no intervalo certo, fórmula em vez de número fixo e confira depois de gravar.
grilling|plano duvida furo questionar|Faça as perguntas difíceis antes: quem paga, o que quebra, o que acontece se der certo demais.
hallmark|site design pagina bonito visual|Escolha um conceito ligado ao assunto, uma letra com personalidade, cor com função e um detalhe memorável. Fuja de degradê roxo e três cartões iguais.
handle-objection|objecao venda caro cliente responder|Repita a dúvida, descubra a razão real, responda com prova e proponha o próximo passo pequeno.
hyperframes|video animacao html motion|Toda cena é função do tempo; gancho nos primeiros 2 segundos; um movimento principal por vez; confira quadro a quadro.
image-studio|gerar imagem comando prompt estilo|Diga assunto, ação, lugar, luz, câmera, estilo e formato. Para série, repita a mesma ficha do personagem.
improve-animations|animacao movimento interface suave|Entrada rápida que desacelera, 150 a 250 ms, só transform e opacity, e respeito a quem reduz movimento.
inngest|tarefa fundo fila evento repetir|Divida em passos que podem repetir sem duplicar; cada passo guarda o resultado; defina tentativas e prazo.
javascript-testing-patterns|teste javascript jest vitest|Teste comportamento, não detalhe; um motivo de falha por teste; relógio e rede controlados.
landing-page-generator|pagina venda landing site produto|Topo com promessa e botão, prova, como funciona, benefícios concretos, dúvidas e botão de novo. Uma ação só.
last30days|noticias tendencia recente mes|Só aceite o que tem data dos últimos 30 dias, junte fontes diferentes e diga o que ainda é boato.
logo-designer|logo marca simbolo|Três caminhos diferentes, funciona em 16 px e em uma cor, formas simples, SVG limpo.
marketing-psychology|convencer comprar motivo psicologia|Reduza esforço e medo, mostre prova de gente parecida, dê um padrão bom. Sem falsa urgência.
mcp-builder|mcp ferramenta conectar servidor|Ferramentas com nome de tarefa, descrição clara, entrada validada, erro que ensina e resposta curta.
media-use|musica imagem voz video banco|Use material com licença clara, guarde o crédito e a fonte, e prefira o real ao genérico.
meeting-notes|reuniao ata decisao tarefa|Separe decisão, tarefa com dono e prazo, e pergunta aberta. Sem dono, marque sem dono.
n8n-code-javascript|n8n codigo no javascript|Devolva sempre lista de objetos com json; trate vazio; use os nós prontos antes do código.
n8n-workflow-patterns|n8n automacao fluxo webhook|Gatilho, conferir, agir, avisar erro. Todo fluxo tem caminho de falha e limite de repetição.
netlify-deploy|publicar site netlify|Pasta de saída certa, redirecionamento para página única, variáveis no painel e prévia por branch.
nextjs-app-router-patterns|next react servidor pagina|Componente de servidor por padrão, cliente só onde há clique, carregamento em partes e cache explícito.
offers|oferta preco bonus garantia vender|Junte resultado, prazo, menos esforço e menos risco; bônus que tira uma objeção; garantia que dá para cumprir.
okr-system|meta objetivo resultado trimestre|Um objetivo que anima e até três resultados medíveis; confira toda semana.
open-sourcing|codigo aberto publicar licenca|Tire segredos do histórico, escolha licença, README que roda em 5 minutos e guia de contribuição.
polars|dados tabela python rapido|Trabalhe em modo preguiçoso, filtre cedo, expressões em vez de laço.
pr-review-expert|revisar codigo mudanca|Procure erro de verdade: entrada vazia, corrida, permissão, limite. Mostre arquivo, linha e como falha.
pricing|preco cobrar plano valor|Cobre pelo valor, não pela hora; três opções com a do meio clara; teste com cliente novo antes.
property-based-testing|teste regra aleatorio limite|Escreva o que vale sempre (ida e volta, ordem, soma) e deixe a máquina procurar o caso que quebra.
react-best-practices|react desempenho componente|Evite busca em cascata, não guarde o que dá para calcular, chave estável e pacote pequeno.
readme|documento projeto instalar usar|O que é, para quem, como rodar, exemplo real e problemas comuns. Comandos testados.
remotion-best-practices|remotion video react|Anime por quadro com interpolate e spring, mídia pelo componente próprio e duração calculada do conteúdo.
render-deploy|publicar render servidor|Serviço, banco e variáveis num arquivo só; rota de saúde; migração antes de ligar.
responsive-design|celular tela pequena adaptar responsivo|Comece em 360 px, grade que se ajusta, letra com clamp, toque de 44 px e nada que role para o lado.
reverse-any-video|copiar estilo video analisar cenas|Meça cortes, ritmo, texto e movimento do vídeo de referência e use a estrutura, com conteúdo próprio.
risk-assessment|risco plano problema prevenir|Chance vezes estrago, dono, sinal de alerta e o que fazer se acontecer.
s-h-3-step-negotiation|negociar acordo preco|Entenda o que o outro quer, proponha troca em vez de desconto e feche por escrito.
sales-enablement|material venda apresentacao argumento|Uma página com problema, prova, comparação justa e respostas às três dúvidas mais comuns.
schema|google dados estruturados json-ld|Marque só o que está visível na página, tipo mais específico possível e valide antes.
security-and-hardening|seguranca proteger codigo ataque senha|Valide no servidor, escape na saída, permissão mínima, segredo fora do código e limite de tentativas.
semgrep|seguranca varrer codigo falha|Rode as regras da linguagem, confirme cada achado lendo o código e separe ruído.
seo-audit|google achar site busca posicao|Primeiro se a página pode ser lida e indexada; depois velocidade, título, conteúdo que responde e links internos.
shadcn|componentes interface react|Use componentes prontos como base, mude os tokens de cor e mantenha teclado e foco funcionando.
site-architecture|paginas menu organizar site|Até três cliques para tudo, nomes que o público usa, endereço curto e ligação entre páginas irmãs.
slack-bot-builder|slack robo mensagem equipe|Responda em 3 segundos e trabalhe depois; permissões mínimas; mensagem com botões claros.
slack-gif-creator|gif animado figurinha|Poucas cores, 10 a 15 quadros por segundo, ciclo sem emenda e arquivo leve.
sprint-planning|planejar semana prioridade tarefas|Some o tempo real disponível, deixe folga de 20% e cada item com pronto definido.
sql-queries|sql banco consulta|Filtre antes de juntar, cuidado com junção que duplica linha, trate nulo e veja o plano se ficar lento.
startup-financial-modeling|financas projecao custo receita|Monte de baixo para cima: clientes x preço x permanência; três cenários; mostre quando o caixa acaba.
statistical-analysis|estatistica media teste comparar|Mostre tamanho da amostra, mediana junto da média e não chame coincidência de causa.
status-report|relatorio andamento situacao|Verde, amarelo ou vermelho com motivo; o que mudou, risco e pedido de ajuda.
stripe-integration|pagamento cobrar cartao assinatura|Pagamento na página do provedor, confirmação por webhook assinado, chave de repetição e modo teste antes.
supabase|banco login supabase dados|Regra de acesso por linha ligada em toda tabela, chave de serviço só no servidor, índice no que filtra.
supply-chain-risk-auditor|dependencia pacote seguranca|Veja quem mantém, última versão, falhas conhecidas e scripts de instalação.
tailwind-design-system|css estilo cores tokens|Cores por função, escala única de espaço, variantes em vez de classe solta.
task-management|tarefa lista organizar dia|Uma lista só, próxima ação com verbo, três prioridades por dia.
telegram-bot-builder|telegram robo mensagem bot|Comandos claros, botões, guarde o estado por conversa, limite de envio e token fora do código.
terraform-skill|infraestrutura codigo nuvem|Estado remoto com trava, veja o plano antes, módulos pequenos e nada criado à mão.
theme-factory|tema cores letra estilo|Uma cor principal, uma de destaque, neutros com tom e par de letras; aplique igual em tudo.
ui-ux-pro-max|interface tela usavel app design|Hierarquia clara, um botão principal, estados de carregar, vazio e erro, contraste de 4,5 e toque de 44 px.
use-railway|publicar servidor railway banco|Serviço e banco no mesmo projeto, variáveis por referência, logs antes de mexer.
video-use|editar video corte gancho legenda|Comece pela parte mais forte, corte em fim de frase, cor igual entre cenas e legenda por último.
wcag-audit-patterns|acessibilidade leitor teclado contraste|Tudo funciona por teclado, foco visível, imagem com descrição, rótulo em campo e cor nunca sozinha.
web-artifacts-builder|app pagina html interativo|Um arquivo só, estado simples, funciona sem internet e guarda o que a pessoa fez.
web-design-guidelines|revisar interface regras site|Confira foco, formulário com rótulo, erro perto do campo, botão que diz a ação e volta que funciona.
web-perf|lento carregar desempenho pagina|Ache o maior elemento, corte script que bloqueia, imagem no tamanho certo e sem pedido em cadeia.
web-scraper|extrair dados site tabela|Prefira API ou arquivo oficial, respeite robots e limite, guarde a fonte e a data.
webapp-testing|testar app tela clique|Abra de verdade, espere a tela assentar, faça o caminho da pessoa e veja os erros do console.
whatsapp-cloud-api|whatsapp mensagem atendimento robo cliente|Só fale com quem autorizou; fora de 24 horas só modelo aprovado; confira a assinatura do webhook; ofereça sair e falar com gente.
write-spec|especificar funcao requisito planejar|Problema, para quem, o que entra, o que fica fora, como saber que ficou pronto.
youtube-summarizer|youtube resumir video|Resumo em uma frase, pontos com minuto, o que é opinião e o que é fato.
zapier-make-patterns|zapier make automacao sem codigo|Gatilho com filtro logo no começo, passo de erro, aviso quando falha e teste com dado real.
meshy-3d|modelo 3d personagem objeto textura|Comece pela silhueta, poucos polígonos, textura depois da forma, eixo e escala certos antes de exportar.
session-start|iniciar projeto preparar ambiente|Deixe um passo só que instala e confere tudo antes de trabalhar.
roblox-leaderstats|roblox moedas placar leaderstats|Crie a pasta leaderstats no servidor em PlayerAdded; some moedas só no servidor.
roblox-datastore|roblox salvar progresso datastore inventario|UpdateAsync dentro de pcall com novas tentativas; salve na saída, a cada poucos minutos e em BindToClose; não salve se o carregar falhou.
roblox-remotes|roblox remoteevent cliente servidor seguranca|O cliente pede, o servidor decide: confira tipo, distância, dono, preço e tempo entre pedidos.
roblox-monetizacao|roblox gamepass produto robux loja ganhar|ProcessReceipt num lugar só, que pode repetir sem entregar duas vezes; mostre a chance de item aleatório; preço com salto claro de valor.
roblox-desempenho|roblox lag celular leve mapa|StreamingEnabled, peças ancoradas, menos peças com união ou malha, reaproveite objetos e desligue conexões.
roblox-telas|roblox gui tela celular botao|Escala em vez de pixel fixo, UIAspectRatioConstraint, área segura e botão grande para o polegar.`;
const SKILLS_MAPA=new Map(SKILLS_TXT.split('\n').map(l=>{const[n,k,t]=l.split('|');return[n,{n,k,t}]}));
