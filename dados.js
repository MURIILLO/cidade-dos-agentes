/* Dados da cidade: andares, salas, especialidades, diretores, skills, nomes e acontecimentos. */
const ANDARES = [
 {nome:'Vídeos', cor:'#d8503f', salas:[
  ['Roteiro','Gancho de 3 segundos|História com virada|Série de episódios|Diálogo engraçado|Final que volta ao começo|Narração falada|Roteiro para Roblox|Vídeo de tutorial|Título do vídeo|Ritmo de cenas'],
  ['Tendências','Sons em alta|Formatos que bombam|Comentários do público|Melhor horário|Nicho de jogos|Concorrentes|Palavras de busca|Ideias de série|Retenção|Desafios'],
  ['Animação','Personagem quadrado|Câmera|Expressão do rosto|Luz da cena|Movimento de andar|Cenário|Transição|Efeito de partícula|Texto animado|Cena de ação'],
  ['Edição','Corte no tempo certo|Legenda palavra por palavra|Zoom|Cor|Capa do vídeo|Versão vertical|Versão longa|Abertura|Pausa dramática|Exportação'],
  ['Som e voz','Direção de voz|Ritmo da fala|Efeitos sonoros|Trilha|Volume|Silêncio|Voz de personagem|Limpeza de ruído|Batida do corte|Ambiente']]},
 {nome:'Modelagem 3D', cor:'#4f8ed6', salas:[
  ['Personagens','Corpo de blocos|Rosto|Cabelo|Roupas|Acessórios|Proporção|Esqueleto|Mascotes|Vilões|Animais'],
  ['Cenários','Casas|Ruas|Floresta|Caverna|Ilha|Castelo|Cidade futurista|Interior|Relevo|Iluminação'],
  ['Objetos','Ovos e pets|Armas de brinquedo|Veículos|Móveis|Ferramentas|Moedas e prêmios|Comida|Plantas|Placas|Máquinas'],
  ['Texturas','Madeira|Pedra|Metal|Pixel art|Tecido|Brilho|Paleta de cores|Repetição sem emenda|Pele|Água'],
  ['Otimização','Menos polígonos|Nível de detalhe|Encaixe de peças|Exportar FBX e OBJ|Three.js|Blender com Python|Colisão|Tamanho do arquivo|Mapa UV|Impressão 3D']]},
 {nome:'Roblox Studio', cor:'#3aa35b', salas:[
  ['Scripts Luau','Sistema de pets|Chocar ovos|Combate|Ferramentas|Inimigos|Missões|Teleporte|Rodadas|Animações por código|Correção de erros'],
  ['Mapas','Lobby|Obby|Mundo aberto|Zonas que liberam|Terreno|Pontos de nascer|Decoração|Iluminação do mapa|Segredos|Mapa leve'],
  ['Modelos e efeitos','Modelos de ovos|Pets|Partículas|Raridades|Materiais|Malhas|Ferramentas na mão|Trilhas e raios|Som no jogo|Animações R15'],
  ['Telas e botões','Loja|Inventário|Barra de vida|Botões no celular|Tela de ovo abrindo|Avisos|Menu|Ranking|Tutorial|Animação de tela'],
  ['Economia e dados','Salvar progresso|Moedas|Rebirth|Passes e produtos|Códigos|Bônus diário|Eventos remotos seguros|Equilíbrio de preços|Anti-exploit|Trocas']]},
 {nome:'Sites', cor:'#e0a63a', salas:[
  ['Páginas','Página de venda|Portfólio|Site de jogo|Blog|Página de link|Página de evento|Cardápio|Site de serviço|Página de obrigado|Perguntas frequentes'],
  ['Aparência','Cores|Letras|Espaço|Ilustração em SVG|Animação leve|Tema escuro|Ícones|Cartões|Topo da página|Estilo pixel'],
  ['Código','HTML|CSS|JavaScript|React|Formulários|Menu no celular|Tabelas|Gráficos|Integração|Correção de erros'],
  ['Google e busca','Título da página|Palavras-chave|Velocidade|Dados estruturados|Texto alternativo|Mapa do site|Busca local|Links internos|Busca por IA|Auditoria'],
  ['Publicação','Domínio|Hospedagem|GitHub Pages|Netlify|Vercel|Backup|Certificado|Análise de visitas|Erros 404|Versões']]},
 {nome:'Jogos para navegador', cor:'#a45bc9', salas:[
  ['Ideias de jogo','Regra simples|Progressão|Recompensa|Dificuldade|Fases|Jogo de clique|Jogo de fuga|Quebra-cabeça|Multijogador|Tema'],
  ['Programação','Movimento|Colisão|Pontuação|Inimigos|Toque na tela|Salvar jogo|Física|Câmera|Three.js|Canvas 2D'],
  ['Arte','Pixel art|Personagens|Fundo|Itens|Efeitos|Telas|Animação em quadros|Interface|Ícone|Paleta'],
  ['Sons do jogo','Pulo|Moeda|Vitória|Derrota|Música em loop|Clique|Explosão|Ambiente|Volume|Web Audio'],
  ['Testes','Celular fraco|Bugs|Equilíbrio|Primeiro minuto|Controles|Tela pequena|Casos estranhos|Desempenho|Tutorial|Diversão']]},
 {nome:'Apps e programas', cor:'#39a9a6', salas:[
  ['Planejamento','Lista de funções|Telas|Fluxo|Versão mínima|Regras|Nomes|Casos de uso|Prazos|Prioridade|Documento'],
  ['Telas do app','Início|Cadastro|Lista|Detalhe|Configuração|Aviso|Vazio e erro|Toque|Leitura fácil|Gestos'],
  ['Programação','Python|JavaScript|Automação|Robô de mensagens|Planilhas|API|Extensão|Linha de comando|Arquivos|Agendamento'],
  ['Dados','Modelo de dados|SQL|Supabase|Firebase|Importar|Exportar|Limpeza|Cópia de segurança|Busca|Permissões'],
  ['Conexões','MCP|GitHub|Google|Telegram|WhatsApp|Discord|Webhook|Login|Pagamentos|Zapier e n8n']]},
 {nome:'Design e imagem', cor:'#e2708f', salas:[
  ['Marca','Nome|Logo em SVG|Cores da marca|Letras da marca|Jeito de falar|Mascote|Slogan|Manual|Ícone|Cartão'],
  ['Capas','Capa de TikTok|Capa de YouTube|Ícone de jogo Roblox|Miniatura|Banner|Contraste|Texto curto|Rosto em destaque|Teste A e B|Coleção'],
  ['Posts','Carrossel|Story|Meme|Frase|Antes e depois|Anúncio|Calendário visual|Convite|Cartaz|Modelo pronto'],
  ['Ilustração','Pixel art|Personagem|Cenário|Adesivos|Ícones SVG|Padrões|Quadrinhos|Mapa|Isométrico|Animação em SVG'],
  ['Comandos de imagem','Comando para imagem|Comando para vídeo|Estilo igual em série|Luz|Câmera|Composição|Correção de mãos|Cenário|Personagem fixo|Lista de variações']]},
 {nome:'Redes sociais', cor:'#5a67d8', salas:[
  ['Perfil','Bio|Nome de usuário|Fixados|Destaques|Identidade|Público|Metas|Link|Comparação|Plano de crescimento'],
  ['Legendas','Legenda curta|Hashtags|Pergunta que gera comentário|Chamada|TikTok|Instagram|YouTube|Kwai|Primeira linha|Busca no TikTok'],
  ['Calendário','Semana|Mês|Dois por dia|Datas especiais|Série fixa|Horários|Reaproveitar|Lives|Banco de ideias|Campanha'],
  ['Comunidade','Responder comentário|Resposta em vídeo|Regras|Fãs|Comentário ruim|Discord|Enquete|Sorteio correto|Mensagem direta|Colaboração'],
  ['Números','O que bombou|O que parou|Retenção|Seguidores|Comparar semanas|Relatório|Teste|Meta|Público novo|Próximo passo']]},
 {nome:'Pesquisa e dados', cor:'#8a6b4a', salas:[
  ['Pesquisa na internet','Notícias|Preços|Ferramentas|Documentação|Comparação|Tutoriais|Leis e regras|Plugins e skills|GitHub|Roblox'],
  ['Checagem','Fonte original|Data|Número|Boato|Contradição|Citação|Imagem falsa|Resumo fiel|Dúvidas abertas|Risco'],
  ['Estudos','Resumo|Plano de estudo|Exercícios|Explicação simples|Inglês|Matemática|Redação|Cartões|Prova|Trabalho de escola'],
  ['Planilhas','Fórmulas|Orçamento|Controle|Gráfico|Tabela limpa|Previsão|Lista|Comparação|Modelo|Relatório'],
  ['Organização','Agenda|Checklist|Rotina|Notas|Reunião|Prioridades|Prazos|Arquivos|E-mails|Decisão']]},
 {nome:'Negócios', cor:'#c98a2b', salas:[
  ['Ofertas','Preço|Pacote|Garantia honesta|Bônus|Orçamento|Proposta|Serviço novo|Assinatura|Passe de jogo|Comparação'],
  ['Vendas','Mensagem de venda|Resposta a objeção|Cobrança educada|Primeiro cliente|Seguimento|Roteiro de ligação|Página de venda|Anúncio|Parceria|Pós-venda'],
  ['Contratos','Combinado simples|Recibo|Escopo|Prazo|Cancelamento|Direitos do vídeo|Uso de imagem|Lista de dúvidas para advogado|Modelo|Revisão'],
  ['Finanças','Custo|Lucro|Fluxo de caixa|Meta do mês|Robux para reais|Imposto: o que perguntar|Planilha|Corte de gasto|Reserva|Previsão'],
  ['Estratégia','Plano de 30 dias|Concorrência|Público|Posicionamento|Lançamento|Risco|Foco|Teste barato|Crescimento|Próximo produto']]},
 {nome:'Construtores', cor:'#b0563f', salas:[
  ['Projetos','Casa|Prédio alto|Loja|Escola|Hospital|Estádio|Castelo|Ponte|Prédio maluco|Planta baixa'],
  ['Monumentos','Estátua|Fonte|Torre|Relógio|Portal|Ovo gigante|Foguete|Pirâmide|Farol|Mural'],
  ['Interiores','Sala|Quarto|Cozinha|Escritório|Loja por dentro|Iluminação|Cores|Móveis|Jardim interno|Circulação'],
  ['Cidade','Ruas|Praças|Parques|Mobiliário urbano|Transporte|Zonas|Mapa de jogo|Paisagem|Lotes|Sinalização'],
  ['Canteiro de obras','Fundação|Paredes|Telhado|Vidros|Pintura|Acabamento|Andaime|Transporte de blocos|Segurança da obra|Jardim']]},
 {nome:'Música', cor:'#7b4fc9', salas:[
  ['Composição','Melodia|Harmonia|Refrão|Tema de jogo|Tema de vídeo|Vinheta|Trilha triste|Trilha de ação|Lo-fi|Chiptune'],
  ['Letras','Rap|Funk limpo|Pop|Sertanejo|Infantil|Rima|Refrão que gruda|Paródia própria|História cantada|Revisão de letra'],
  ['Batidas','Bateria|Baixo|Ritmo|Loop|Virada|Web Audio|Andamento|Percussão|Efeito|Batida para corte'],
  ['Voz','Afinação|Interpretação|Coro|Respiração|Personagem|Dublagem|Locução|Ritmo da fala|Aquecimento|Direção'],
  ['Mixagem','Volume|Equalização|Compressão|Reverb|Masterização|Limpeza|Estéreo|Volume para TikTok|Exportar|Conferência']]},
 {nome:'Escola e ensino', cor:'#2f8f8a', salas:[
  ['Exatas','Matemática|Física|Química|Lógica|Frações|Geometria|Equações|Problemas|Programação básica|Revisão de prova'],
  ['Humanas','História|Geografia|Filosofia|Sociologia|Atualidades|Artes|Brasil|Mundo|Linha do tempo|Mapa mental'],
  ['Línguas','Inglês|Espanhol|Português|Redação|Leitura|Gramática|Conversação|Vocabulário|Pronúncia|Tradução'],
  ['Ciências','Biologia|Corpo humano|Animais|Plantas|Espaço|Clima|Experimentos seguros|Meio ambiente|Feira de ciências|Curiosidades'],
  ['Aulas','Plano de aula|Exercícios|Jogo educativo|Resumo|Flashcards|Simulado|Explicação simples|Trabalho em grupo|Apresentação|Rotina de estudo']]},
 {nome:'Saúde e bem-estar', cor:'#d9667b', salas:[
  ['Movimento','Alongamento|Caminhada|Treino em casa|Postura|Esporte|Aquecimento|Descanso|Plano semanal|Dança|Praia'],
  ['Alimentação','Lanche|Água|Café da manhã|Prato equilibrado|Lista de compras|Marmita|Frutas|Comer fora|Rótulos|Receita leve'],
  ['Sono e rotina','Dormir melhor|Pausa de tela|Manhã|Noite|Rotina|Descanso dos olhos|Organização|Foco|Hábito|Lazer'],
  ['Cabeça boa','Calma|Respiração|Conversa difícil|Amizades|Autoestima|Estresse|Gratidão|Limites|Diário|Quando pedir ajuda'],
  ['Cuidados','Primeiros socorros|Protetor solar|Vacinas: o que perguntar|Consulta: lista de dúvidas|Higiene|Pets|Casa segura|Viagem|Criança|Idoso']]},
 {nome:'Culinária', cor:'#dd7d2f', salas:[
  ['Doces','Bolo|Brigadeiro|Sorvete|Biscoito|Torta|Pudim|Açaí|Cobertura|Sem forno|Festa'],
  ['Salgados','Pizza|Pão de queijo|Coxinha|Macarrão|Arroz e feijão|Churrasco|Sanduíche|Sopa|Legumes|Peixe'],
  ['Bebidas','Suco|Vitamina|Limonada|Chá|Café|Milkshake|Água saborizada|Refresco|Gelo criativo|Festa sem álcool'],
  ['Cozinha prática','Com pouco dinheiro|Em 15 minutos|Air fryer|Micro-ondas|Sobras|Congelar|Medidas|Segurança|Lista de compras|Cardápio da semana'],
  ['Negócio de comida','Cardápio|Preço do prato|Foto da comida|Embalagem|Nome|Entrega|Receita padrão|Cálculo de custo|Promoção|Higiene']]},
 {nome:'Moda e personagens', cor:'#c24d9a', salas:[
  ['Roupas de Roblox','Camisa clássica|Calça clássica|Roupa em camadas|Chapéu|Cabelo|Uniforme|Coleção|Modelo da textura|Cores|Nome do item'],
  ['Estilo','Rua|Praia|Festa|Escola|Retrô|Futurista|Esporte|Básico|Combinação de cores|Mala de viagem'],
  ['Fantasias','Herói original|Vilão original|Animal|Comida|Robô|Monstro fofo|Época antiga|Espaço|Mascote|Dupla'],
  ['Costura e estampa','Estampa repetida|Bordado|Molde|Camiseta|Boné|Patch|Tecido|Ajuste|Customização|Ficha técnica'],
  ['Avatar','Rosto|Cabelo|Pose|Expressão|Paleta|Silhueta|Acessório|Versão em pixel|Evolução|Ficha do personagem']]},
 {nome:'Viagens e eventos', cor:'#2c86b8', salas:[
  ['Roteiros','Praia|Cidade|Trilha|Com criança|Barato|Fim de semana|Chuva|Comida|Museu|Carro'],
  ['Organização','Mala|Documentos|Orçamento|Reserva|Horários|Lista|Transporte|Seguro|Mapa|Plano B'],
  ['Festas','Aniversário|Tema Roblox|Convite|Decoração|Brincadeiras|Música|Comida|Lembrança|Cronograma|Fotos'],
  ['Eventos online','Live|Campeonato|Evento no Roblox|Sorteio correto|Regras|Divulgação|Premiação|Inscrição|Transmissão|Moderação'],
  ['Lugares','Brasil|América do Sul|Europa|Ásia|Natureza|História|Curiosidades|Clima|Idiomas|Segurança']]},
 {nome:'Livros e histórias', cor:'#7a5a3a', salas:[
  ['Enredo','Começo|Conflito|Virada|Final|Mistério|Aventura|Comédia|Terror leve|Fantasia|Ficção científica'],
  ['Personagens','Herói|Vilão|Melhor amigo|Bicho|Família|Defeito e desejo|Jeito de falar|Passado|Nome|Evolução'],
  ['Mundos','Cidade estranha|Regras do mundo|Mapa|Criaturas|História antiga|Objetos mágicos|Economia|Clima|Língua inventada|Festas'],
  ['Escrita','Conto|Livro infantil|Quadrinho|Diálogo|Poema|Roteiro|Descrição|Capítulo|Sinopse|Reescrita'],
  ['Publicar','Capa|Diagramação|E-book|Revisão|Título|Registro: o que perguntar|Série|Divulgação|Leitores teste|Versão em vídeo']]},
 {nome:'Segurança digital', cor:'#46556e', salas:[
  ['Contas','Senha forte|Duas etapas|Recuperar conta|Golpe por mensagem|Conta Roblox|Conta TikTok|E-mail|Sessões abertas|Aplicativos ligados|Família'],
  ['Código seguro','RemoteEvent|Entrada do usuário|Chaves|Permissões|Dependências|Login|Banco de dados|Registro de erros|Cópia de segurança|Revisão'],
  ['Privacidade','Dados pessoais|Localização|Fotos|Crianças|Política simples|Cookies|Pedidos de exclusão|Grupo de mensagem|Público ou privado|LGPD: o que perguntar'],
  ['Moderação','Regras do servidor|Filtro de texto|Denúncia|Banimento justo|Chat seguro|Spam|Conteúdo impróprio|Equipe|Registro|Recurso'],
  ['Prevenção','Celular perdido|Wi-Fi público|Backup|Atualização|Antigolpe|Compra segura|Link suspeito|Checklist|Treino|Plano de resposta']]},
 {nome:'IA e automação', cor:'#4b8f3f', salas:[
  ['Comandos','Pedido claro|Exemplos|Passo a passo|Formato|Personagem|Imagem|Vídeo|Revisão|Economia de uso|Biblioteca'],
  ['Agentes','Divisão de tarefas|Memória|Ferramentas|Passagem de papel|Revisor|Equipe|Limites|Falhas|Relatório|Rotina'],
  ['Skills e plugins','Criar skill|Achar skill|Conferir segurança|Plugin|MCP|Instalar|Documentar|Testar|Atualizar|Remover'],
  ['Automação','Planilha|E-mail|Postagem|Arquivos|Agenda|Aviso|Webhook|GitHub Actions|Robô|Relatório diário'],
  ['Melhoradores','Consertar código|Corrigir texto|Refazer a parte fraca|Caso difícil|Conferir de novo|Desempenho|Visual|Simplificar|Juntar pontas|Acabamento']]}
].map((a,i)=>({...a,n:i+1,salas:[...a.salas.map(s=>({nome:s[0],focos:s[1].split('|')})),{nome:'Diretoria',focos:[]}]}));
const LETRAS='abcdef';
/* função de cada um na sala: um passa para o outro nesta ordem */
const MODOS=['pesquisa','projeta','faz','testa e conserta','dá o acabamento'];

/* Cada diretoria tem 50: 16 funções com 3 pessoas e 2 chefes de andar. */
const DIRETORES = [
 ['ia','Tirar cara de IA','Procure o que entrega texto ou visual feito por IA: frases genéricas, entusiasmo falso, trincas de adjetivos, travessões em excesso, "não é só X, é Y", roxo em degradê, emojis como ícone, blocos todos iguais. Troque por detalhes concretos e voz de gente.'],
 ['rev','Revisão geral','Compare a entrega com o pedido ponto por ponto. Falta alguma coisa? Há contradição, parte inacabada, código cortado ou nome trocado entre as partes?'],
 ['seg','Segurança','Procure chave ou senha no código, entrada do usuário sem checagem, innerHTML com texto de fora, confiança no cliente (em Roblox: RemoteEvent sem validação no servidor), permissão demais, coleta de dados sem necessidade.'],
 ['fat','Fatos e números','Marque afirmação sem fonte, número inventado, data duvidosa. Corrija ou diga claramente que precisa confirmar.'],
 ['por','Português','Corrija ortografia, concordância e frases travadas, sem mudar o jeito de falar.'],
 ['cla','Clareza','Encurte o que está comprido e explique termo difícil. A pessoa entende de primeira?'],
 ['des','Desempenho','Procure laço caro, trabalho repetido a cada quadro, vazamento de conexão ou memória, arquivo grande demais.'],
 ['cel','Celular','Confira em tela de 360 px: toque de 44 px, texto legível, nada cortado, controles sem teclado.'],
 ['tes','Testes','Percorra o resultado como quem usa: caminho normal, vazio, erro, clique duplo, valor absurdo. Corrija o que quebrar.'],
 ['dir','Direitos autorais','Veja se há marca, música, personagem ou texto de outra pessoa sem permissão e proponha troca original.'],
 ['ori','Originalidade','Ache a parte mais comum da entrega e deixe-a própria deste projeto.'],
 ['upg','Melhoria','Escolha a melhoria pequena que mais aumenta o valor da entrega e aplique.'],
 ['ace','Acessibilidade','Contraste, foco visível, nomes dos botões, movimento reduzido, legenda.'],
 ['cus','Custo','Veja o que pode ser feito de graça ou com menos peça, sem perder qualidade.'],
 ['pub','Público','Isso prende quem vai usar ou assistir nos primeiros segundos? Ajuste o começo.'],
 ['fim','Acabamento','Última passada: detalhes desalinhados, sobras, comentários de rascunho, nomes ruins.']
].map(d=>({id:d[0],nome:d[1],guia:d[2]}));

/* Resumo de técnica que vai de verdade no pedido de cada agente, por andar. */
const SABER = [
 'Gancho visual e falado nos 3 primeiros segundos. Um protagonista, um desejo, piora, virada perto de 75% e final que emenda no começo. Algo novo a cada 2 a 4 s. Narração calma, frases de até 12 palavras, pausas marcadas. Vídeos de história: 75 a 90 s ou mais.',
 'Entregue medidas, hierarquia de peças, cores em hex e o arquivo ou script que gera o modelo (Blender Python, OBJ ou Three.js). Silhueta legível de longe, poucas peças, origem no chão, nomes claros.',
 'Luau com --!strict quando couber. Servidor manda: o cliente só pede; valide tipo, distância, posse e frequência em todo RemoteEvent. task.wait/task.spawn, nunca wait(). DataStore com UpdateAsync, pcall, nova tentativa e BindToClose. Solte conexões. Diga o caminho de cada script (ServerScriptService, ReplicatedStorage, StarterGui). Interface com Scale e UIAspectRatioConstraint para celular. Só jogo limpo: nada de trapaça ou exploit.',
 'Um arquivo HTML completo que abre sozinho, com CSS e JS dentro, sem imagem externa. Cores do assunto, uma imagem ou ilustração forte no primeiro olhar, títulos diretos, 360 px sem rolagem lateral, botões de 44 px. Nada de depoimento inventado.',
 'Um arquivo HTML completo que roda sozinho. Canvas, requestAnimationFrame com delta de tempo, toque e teclado, reinício, som gerado com Web Audio só depois do toque, recorde salvo com try/catch. Divertido em 10 segundos.',
 'Comece pela versão menor que funciona. Código completo, com tratamento de erro, instruções de uso em poucas linhas, sem chave dentro do código: use variável de ambiente.',
 'Entregue SVG completo ou o texto exato para gerar a imagem. Um foco por peça, contraste forte, texto de até 4 palavras em capa, paleta de 3 cores em hex.',
 'Fale como gente. Uma ideia por post, primeira linha que dá vontade de parar, pergunta real no fim, de 3 a 5 hashtags do assunto. Não prometa número.',
 'Separe o que você sabe do que precisa confirmar. Nunca invente fonte, preço ou data. Resposta primeiro, detalhes depois.',
 'Contas abertas, com cada suposição à vista. Mensagens curtas e educadas. Em contrato ou imposto, diga o que levar a um profissional.',
 'Construção na cidade é feita de blocos em um terreno de 7 por 6, com até 12 de altura. Silhueta reconhecível de longe, base, corpo e topo, porta na frente, 3 cores principais e um detalhe que só aquele prédio tem. Para obra de verdade, oriente a procurar engenheiro ou arquiteto.',
 'Letra original, nunca trecho de música existente. Entregue letra, andamento, acordes e estrutura; som em código com Web Audio quando pedirem para ouvir. Batida com ataque claro e volume sem estourar.',
 'Explique do simples para o difícil, com exemplo do dia a dia e um exercício com resposta. Mostre a conta passo a passo. Ensine a fazer, não só a resposta.',
 'Informação geral e segura, sem diagnóstico nem remédio. Nada de dieta radical ou meta de peso. Em dor forte, emergência ou sofrimento, diga para procurar ajuda: 192 SAMU, 188 CVV no Brasil.',
 'Receita com medida, tempo, temperatura e rendimento. Passos curtos. Avise sobre alergia, faca, fogo e tempo fora da geladeira. Diga o que dá para trocar.',
 'Personagem e roupa originais. Entregue paleta em hex, lista de peças e SVG ou medidas da textura clássica do Roblox (585 por 559). Sem marca de terceiros.',
 'Roteiro com horário folgado, custo estimado marcado como estimativa e plano B. Preço, visto e horário mudam: diga para confirmar na fonte oficial.',
 'Um desejo, um obstáculo, uma escolha difícil. Mostre em cena, corte explicação, diálogo com subtexto. Mundo com poucas regras bem usadas. Tudo original.',
 'Só defesa: proteger conta, código e pessoas. Nunca peça senha. Nada de invadir, burlar ou trapacear. Passos na ordem do que mais protege.',
 'Automatize o que se repete e tem regra clara. Diga o que a pessoa aprova, o que roda sozinho, onde falha e como desfazer. Sem chave dentro do código.'
];
const SKILLS = 'agent-browser ai-seo airtable-automation anatomy api-test-suite-builder apify-lead-generation architecture-decision-records astro audio-transcriber build-dashboard canvas-design capcut-cli caveman changelog-automation cloudflare cold-email commit-craft competitive-brief content-strategy contract-and-proposal-writer copy-editing copywriting cron-doctor data-quality-auditor deploy-on-aws deploy-to-vercel docker-expert earshot emails explore-data faster-whisper-karaoke-silence-cutter ffmpeg-lufs-voiceover-mastering file-conversion find-skills first-customer-finder fix-layout-shift focused-fix frontend-lighthouse gcp-cloud-run gh-cli git-advanced-workflows git-hooks-automation github-actions-templates github-issue-creator google-sheets-automation grilling hallmark handle-objection hyperframes image-studio improve-animations inngest javascript-testing-patterns landing-page-generator last30days logo-designer marketing-psychology mcp-builder media-use meeting-notes n8n-code-javascript n8n-workflow-patterns netlify-deploy nextjs-app-router-patterns offers okr-system open-sourcing polars pr-review-expert pricing property-based-testing react-best-practices readme remotion-best-practices render-deploy responsive-design reverse-any-video risk-assessment s-h-3-step-negotiation sales-enablement schema security-and-hardening semgrep seo-audit shadcn site-architecture slack-bot-builder slack-gif-creator sprint-planning sql-queries startup-financial-modeling statistical-analysis status-report stripe-integration supabase supply-chain-risk-auditor tailwind-design-system task-management telegram-bot-builder terraform-skill theme-factory ui-ux-pro-max use-railway video-use wcag-audit-patterns web-artifacts-builder web-design-guidelines web-perf web-scraper webapp-testing whatsapp-cloud-api write-spec youtube-summarizer zapier-make-patterns'.split(' ');

const NOMES='Ana Bento Caio Dora Enzo Flora Gael Helena Ícaro Joana Kauã Lia Miguel Nina Otto Pérola Rafa Sofia Theo Uriel Valentina Wes Yara Zeca Alice Breno Clara Davi Elis Fábio Gabi Hugo Iris João Kelly Luan Maya Noah Olga Pedro Raul Sara Tito Vera Xande Yuri Zoe Bia Ciro Duda Eva Fred Gil Heitor Ivo Júlia Lara Malu Nico Paco Rita Samuel Tainá Vitor Aline Bruna Cauê Denise Emílio Fátima Guto Inês Jonas Lívia Marta Nando Rosa Sílvio Tales Wanda'.split(' ');
const SOBRE='Pedra Ramos Lima Rocha Prado Telhado Campos Serra Ponte Vale Mato Barros Ferro Luz Ribeiro Monte Nunes Farol Costa Pires Tijolo Moura Brasa Carvalho Dias Leme Horta Neves Porto Quadros Reis Sales Tavares Viana Areia Bosque Cubo Duarte Estrela Faria Gomes Hortelã Jardim Lago Melo Nobre Oliveira Pinho Rios Souza Trigo Vidal Xavier Zanetti Amaral Borges Castro Freire Matos Torres'.split(' ');

/* 100 acontecimentos da vida da cidade (faz de conta). efeito|lugar|texto */
const EVENTOS = `festa|praca|Festa junina na praça, com fogueira de blocos
fogos|torre|Fogos em cima da torre
chuva|rua|Chuva forte: todo mundo de guarda-chuva
neve|rua|Nevou quadradinhos pela primeira vez no ano
festa|mercado|Feira de pastel no mercado
festa|parque|Piquenique dos especialistas em Luau
bolha|lago|Campeonato de bolhas no lago
fogos|praca|Aniversário da cidade
chuva|rua|Garoa fina e cheiro de terra
festa|praca|Show da banda Os Pixels
nada|parque|Um pato entrou na biblioteca do parque
festa|lago|Corrida de barquinhos de papel
nada|rua|Um caminhão derrubou 300 melancias
festa|mercado|Liquidação de chapéus
bolha|parque|A máquina de bolhas ficou ligada sozinha
fogos|lago|Lanternas acesas sobre o lago
neve|praca|Guerra de bolas de neve na praça
nada|torre|O elevador parou no 7º andar por 4 minutos
festa|torre|Café grátis na porta da torre
chuva|rua|Arco-íris quadrado depois da chuva
festa|parque|Cinema ao ar livre
nada|mercado|Acabou o pão de queijo às 9 da manhã
festa|praca|Aula de dança para quem não sabe dançar
bolha|praca|Banho de espuma na fonte
nada|rua|Um gato parou o trânsito
fogos|parque|Festival de pipas iluminadas
festa|lago|Pesca sem anzol
neve|parque|Concurso de boneco de neve cúbico
chuva|rua|Trovoada: a torre piscou
festa|mercado|Noite da pizza quadrada
nada|praca|A estátua da praça ganhou um bigode
festa|parque|Torneio de xadrez gigante
bolha|lago|Apareceu um peixe dourado do tamanho de um carro
festa|praca|Feira de troca de figurinhas
nada|rua|Pintaram a faixa de pedestre de verde
fogos|torre|A diretoria comemorou a revisão mais rápida
festa|mercado|Concurso de bolo de cenoura
chuva|rua|Chuva de verão com sol
nada|parque|Plantaram 40 árvores novas
festa|praca|Karaokê até a voz acabar
neve|rua|As ruas amanheceram brancas
festa|lago|Caiaque em dupla
nada|torre|Alguém esqueceu um sanduíche no elevador
bolha|mercado|Loja de sabão abriu com desconto
festa|parque|Corrida de saco
fogos|praca|Virada de mês na praça
nada|rua|O carteiro entregou tudo antes do almoço
festa|praca|Exposição de ovos pintados
chuva|rua|Neblina e garoa o dia todo
festa|mercado|Festival da batata frita
nada|lago|Uma ilha flutuante passou devagar
festa|parque|Acampamento dos novatos
bolha|praca|Show de mágica com bolhas
nada|rua|Um robô pediu informação
fogos|lago|Show de luzes na água
festa|torre|Dia de trazer seu bicho de estimação
neve|lago|O lago congelou e virou pista
nada|mercado|Nova loja de botões
festa|praca|Campeonato de pular corda
chuva|rua|Choveu só do lado esquerdo da cidade
festa|parque|Roda de violão
nada|praca|O relógio da praça adiantou 5 minutos
festa|mercado|Feira de livros usados
bolha|parque|Cachorro correndo atrás de bolhas
fogos|torre|Recorde de gente no térreo
festa|lago|Almoço flutuante
nada|rua|Obra terminou um dia antes
festa|praca|Desfile de fantasias de bloco
chuva|rua|Campeonato de pular poça
nada|parque|Acharam um mapa do tesouro
festa|parque|Caça ao tesouro
neve|praca|Chocolate quente para todos
nada|torre|A janela do 10º andar foi limpa
festa|mercado|Dia do sorvete
bolha|lago|Banho de lago dos patos
fogos|praca|Noite das estrelas cadentes
festa|praca|Teatro de bonecos
nada|rua|Apareceu uma galinha de chapéu
festa|parque|Ioga às sete da manhã
chuva|rua|Vento forte levou os chapéus
festa|mercado|Degustação de sopa
nada|lago|Uma garrafa com bilhete chegou à margem
festa|torre|Campeonato de digitação no saguão
neve|rua|Trenó no lugar de ônibus
nada|praca|Uma semente gigante brotou à noite
festa|praca|Baile dos vizinhos
bolha|mercado|Chafariz novo no mercado
fogos|parque|Vaga-lumes por toda parte
nada|rua|Semáforo ficou azul
festa|lago|Regata de patinhos
chuva|rua|Céu roxo antes da chuva
festa|mercado|Dia de provar fruta estranha
nada|parque|Um coelho adotou um jardineiro
festa|praca|Foto com a cidade inteira
neve|parque|Último floco do inverno
nada|torre|Trocaram a música do elevador
festa|parque|Torneio de peteca
bolha|praca|Lavagem da estátua
fogos|lago|Festa das lanternas
festa|praca|Ovos gigantes escondidos pela cidade`.split('\n').map(l=>{const [fx,lugar,txt]=l.split('|');return{fx,lugar,txt}});

/* número estável a partir de um texto ou número */
function acaso(n){n=Math.imul(n^(n>>>15),2246822519);n=Math.imul(n^(n>>>13),3266489917);return((n^(n>>>16))>>>0)/4294967296}
const PELES=['#f4c9a0','#e0a878','#b97b4f','#8a5635','#f7d9bd'],CABELOS=['#2a1d16','#5b3a21','#a0602c','#d8b04a','#7a2f22','#1d2530','#8d8f96','#3b2a55'],CAMISAS=['#d8503f','#4f8ed6','#3aa35b','#e0a63a','#a45bc9','#39a9a6','#e2708f','#5a67d8','#f0ead8','#47505e','#c98a2b','#8fc24a'];

/* 6.000 agentes: 20 andares x 6 salas x 50 mesas */
const AGENTES=[],PORID={};
ANDARES.forEach((a,f)=>a.salas.forEach((s,r)=>{for(let i=0;i<50;i++){
  const n=AGENTES.length,d=r===5,dir=d&&i<48?DIRETORES[i/3|0]:null;
  const ag={n,id:`${f+1}${LETRAS[r]}${String(i+1).padStart(2,'0')}`,f,r,i,
    nome:NOMES[(n*37+(n/80|0))%80]+' '+SOBRE[acaso(n*31+9)*60|0],
    pele:PELES[acaso(n*7+1)*5|0],cabelo:CABELOS[acaso(n*7+2)*8|0],camisa:d?'#22252e':CAMISAS[acaso(n*7+3)*12|0],calca:['#2f3e5c','#4a3a2c','#39424e','#6a3232'][acaso(n*7+4)*4|0],
    corte:acaso(n*7+5)*3|0,diretor:d,funcao:dir,
    foco:d?(dir?dir.nome:'Chefia do andar'):s.focos[i%10],modo:d?'':MODOS[i/10|0],h:acaso(n+991),h2:acaso(n+5077),h3:acaso(n+77001)};
  ag.espec=d?ag.foco:`${ag.foco} · ${ag.modo}`;
  AGENTES.push(ag);PORID[ag.id]=ag;
}}));
const amigos=ag=>[1,2,3].map(k=>AGENTES[ag.f*300+(acaso(ag.n*13+k)*300|0)]).filter(x=>x!==ag);
const salaDe=ag=>ANDARES[ag.f].salas[ag.r];
function semAcento(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
