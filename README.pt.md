# Caderno de erros de quatro disciplinas

<!-- locale-links:start -->
[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md)
<!-- locale-links:end -->

> **Guia do site atual** — Ferramenta de estudo de quatro disciplinas. O registo, início de sessão e sincronização de contas na nuvem ainda não estão abertos. Pode estudar sem conta. O banco contém 15 010 exercícios e 118 modelos; a cobertura completa em dez idiomas continua em desenvolvimento.

## Início rápido

1. **[https://lanzaihua.github.io](https://lanzaihua.github.io)** — Abra o site online. O GitHub Pages é publicado a partir do ramo principal por Actions. Para executar localmente, use `npm run build` e abra `dist/index.html`.
2. Escolha uma disciplina e adicione um erro manualmente ou use a introdução assistida por IA.
3. Resolva primeiro o exercício, depois compare a solução padrão, a explicação detalhada e o modelo. Pratique exercícios semelhantes do banco.

Histórico de versões: [Release](https://github.com/lanzaihua/lanzaihua.github.io/releases/tag/v2027.01.02) · [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip).

Esta edição mantém a única versão diária v2027.01.02 e inclui as alterações abaixo de 2027-01-02. A hora de publicação, os downloads e as somas de verificação constam do registo efetivo do GitHub Release. A compilação do sítio é indicada no selo acima. O guia detalhado é gerado a partir deste README e abre dentro do sítio.

| Para | Conteúdo | Armazenamento |
|---|---|---|
| Álgebra, análise, geometria analítica e economia universitárias: revisão de erros e preparação de exames | **118** modelos de resolução · **8350** exercícios de tipo exame (incluindo 100 complementares de economia) + **1876** exercícios de manual + **4784** exercícios de coletâneas · caderno unificado | IndexedDB por defeito; exportação/importação de cópias JSON |

## Quatro disciplinas

| Disciplina | Temas principais | Modelos | Banco de exercícios |
|---|---|---:|---:|
| Álgebra avançada | Determinantes, matrizes, sistemas lineares, espaços vetoriais, transformações lineares, autovalores, formas quadráticas, espaços euclidianos | 52 | 2429 |
| Análise matemática | Limites, continuidade, derivadas, integrais, séries, cálculo multivariável, integrais de linha e de superfície | 29 | 8352 |
| Geometria analítica | Vetores e coordenadas, planos e retas no espaço, superfícies cilíndricas, cônicas e de revolução, cônicas e quádricas | 13 | 1241 |
| Economia ocidental | Oferta e procura, elasticidade, consumidores, produtores, custos, estrutura de mercado, falhas de mercado, PIB, IS–LM, AD–AS, desemprego, inflação, crescimento | 24 | 2988 |
| **Total** | | **118** | **15010** |

Cada disciplina tem o seu próprio caderno, numeração, capítulos, modelos e banco de exercícios.

## Recursos

### Caderno de erros

- Cada registro recebe um número único no caderno. Os prefixos são <code>A-001</code> para álgebra avançada, <code>M-001</code> para análise matemática, <code>G-001</code> para geometria analítica e <code>E-001</code> para economia ocidental.
- Registre o enunciado original, a resolução em formato de prova, a explicação detalhada, a resposta, o modelo, o capítulo, os conceitos essenciais, a dificuldade e a causa do erro.
- Marcar ou desmarcar o domínio de uma questão atualiza as estatísticas da página inicial e da disciplina.
- Busque por palavra-chave ou filtre por capítulo, causa do erro, modelo, dificuldade e estado. Expanda, edite ou exclua os registros.

### Modelos e banco de questões

- Os 118 modelos são organizados por disciplina e capítulo. Use o índice superior para ir diretamente ao capítulo.
- Cada modelo indica como reconhecer o problema, qual método tentar primeiro, os passos da solução e os erros frequentes.
- O banco reúne 8350 questões no estilo dos exames de ingresso na pós-graduação, incluindo 100 complementares de economia, 1876 exercícios de fim de capítulo e 4784 de coletâneas. Expanda uma questão para consultar a resolução de referência, a explicação detalhada, a resposta, os pontos essenciais e os erros frequentes.
- Copie o Markdown de modelos, questões e erros ou gere links de leitura.
- A área gráfica das quatro disciplinas representa pontos, segmentos, retas, círculos, polígonos, vetores, funções, curvas paramétricas, cônicas, regiões e texto. As figuras acompanham enunciados, soluções, explicações, erros, provas, simulados e links. O DOCX incorpora imagens PNG. O núcleo de 8350 questões segue a distribuição por capítulo e dificuldade de 1–5★, com 10 objetivas, 10 de preenchimento e 10 discursivas por nível, além das 100 complementares de economia incluídas no total. Os 1876 exercícios de livros e os 4784 das coletâneas ficam fora dessa cota.
- Os exercícios dos capítulos 1–23 do livro de análise matemática foram transcritos das imagens das páginas. A coletânea de Demidóvitch inclui 3861 exercícios com numeração original, dos quais 273/820 pertencem ao volume 1. Foram registrados os exercícios recuperáveis dos volumes 2–6. Os de álgebra avançada seguem a numeração do livro e os dos guias e seleções dependem do material recuperável. Consulte a [matriz de cobertura por fonte](docs/audit/BANK-INGEST-COVERAGE.md).

### Biblioteca de notas

- **Cadernos manuscritos**. Use caneta, marca-texto, borracha, reta e laço, escolha entre 10 tipos de papel e insira texto e imagens em várias páginas.
- **Notas de conhecimento**. Use Markdown, <code>[[links bidirecionais]]</code>, referências de entrada, etiquetas, busca no texto completo e grafo de relações.
- **Busca comum**. Alterne entre todos os itens, cadernos e notas de conhecimento na mesma caixa de busca.
- **Digitalização inteligente**. Recorte automaticamente, aplique filtros, gire, digitalize várias páginas e reconheça caracteres por OCR. Depois de salvar, exporte em PDF.
- **Importação e exportação**. Converta imagens e PDFs em páginas, exporte em PNG ou PDF e inclua as notas na cópia JSON.

### Entrada inteligente com IA

Após configurar o modelo, digite o enunciado ou envie uma imagem. A IA pode gerar a resolução em formato de prova, explicação detalhada, resposta, modelo em quatro partes e 1–2 variantes.

- As definições incluem interfaces compatíveis com OpenAI, DeepSeek (incluindo a configuração antiga Harness), Claude, Gemini, Grok, Qwen e Moonshot Kimi. A disponibilidade depende das permissões, região e ligação.
- Se você enviar sua tentativa incorreta, a IA pode indicar o passo errado, a dificuldade principal, como corrigi-la e como evitar a repetição antes de apresentar a resolução.
- O indicador do DeepSeek segue o horário de pico configurado para dias úteis, das 09:00 às 12:00 e das 14:00 às 18:00. Fins de semana e feriados oficiais ficam fora do pico.
- Durante o pico, guarde questões e imagens na bandeja local e envie mais tarde.
- Novos erros podem entrar na fila de preenchimento local; a fila mantém-se ao fechar a página e retoma ao reabrir.



### Revisão final

- Nas estatísticas, escolha uma causa de erro ou um capítulo da disciplina e use a opção de refazer as questões filtradas. O progresso pertence à rodada atual. As revisões diárias ficam no plano.
- A revisão individual mostra o enunciado e a figura original. Escreva a resposta ou a dedução antes de abrir a explicação. Compare sua tentativa com o erro anterior e a resolução de referência, depois escolha a avaliação pela data de revisão indicada em cada nível. O rascunho dura a rodada atual.
- O plano, a montagem de provas e o simulado têm acessos separados. O plano distribui pelos dias disponíveis os capítulos selecionados até a prova. Cada dia traz conceitos com referência à seção do livro, todos os modelos de resolução, exemplos com solução, modelo, explicação e erros frequentes, além de estratégias de memorização e uso na prova.
- Com IA configurada, personalize as unidades diárias por capítulo, data e duração. Capítulos, modelos e números das questões são validados no banco local. Se a solicitação falhar ou expirar, o plano local continua disponível e pode ser restaurado com um clique.
- Inclua questões do caderno e do banco. A montagem considera duração e capítulos. Cada objetiva vale até 7 pontos, as discursivas recebem pesos conforme a dificuldade e o total é de 100 pontos. Você pode ajustar a distribuição.
- Edite enunciados, respostas, pontuação e ordem, acrescente ou remova questões.
- A correção usa Markdown e LaTeX para erros, pontos essenciais, dificuldades e respostas. Ao arquivar, preserva as alternativas, a escolha incorreta, a tentativa e o ponto de bloqueio, sem exibir delimitadores brutos como <code>$$...$$</code>. A escrita segue em PNG de fundo branco com a questão. A IA deve transcrevê-la antes da correção. Quando a leitura falha, aplica-se uma revisão cautelosa.
- Exporte em DOCX ou use a janela de impressão para salvar em PDF.

### Critérios de redação

- Enunciados, demonstrações, soluções, explicações, modelos e conceitos usam linguagem acadêmica precisa, com a terminologia dos livros e periódicos do idioma de destino. Evitam gírias, exageros, exclamações e emojis.
- Boas-vindas, instruções, lembretes, perguntas, confirmações e telas vazias falam diretamente com você, de forma cordial e concreta, sem repreensões nem promessas exageradas.
- A tradução da interface e a geração por IA seguem as mesmas regras de tom; a cache de tradução é v11.

### Dados, cópias e idiomas

- Sem sincronização autoalojada, os dados permanecem no navegador; exporte uma cópia antes de trocar de dispositivo ou limpar dados do site. Ligações longas e curtas são independentes das contas; quem possuir uma ligação pública pode ler o conteúdo partilhado. Configure o seu fornecedor e chaves de IA, que podem gerar custos; verifique as respostas. As chaves na nuvem, reciclagem de contas e textos jurídicos relacionados ainda não estão abertos.
- Por padrão, o JSON inclui erros, modelos e questões criados pelo usuário, notas e configurações. As 15010 questões e os 118 modelos incorporados acompanham a página. A importação permite mesclar ou substituir dados pessoais sem reverter o banco incorporado.
- As cópias no idioma atual pré-traduzem o conteúdo segundo a configuração existente e exportam ficheiros .json.gz comprimidos.
- O chinês simplificado está integrado e o tradicional parcialmente. Os restantes oito idiomas exigem IA configurada para gerar traduções e guardá-las em cache; sem IA continua disponível o chinês simplificado. A seleção é persistente; interface, banco, guia, notas e diálogos partilham a cache v11.
- O guia detalhado integrado, o README e as notas de versão incluem dez idiomas selecionáveis independentemente, sem IA. Os elementos das notificações que correspondem exatamente às notas usam as mesmas traduções. A cobertura em dez idiomas dos restantes ecrãs, questões, conceitos e conteúdos do utilizador ainda não está completa.

- No GitHub Pages, o primeiro acesso exige conexão. O IndexedDB mantém o banco por disciplina e o atualiza quando muda a compilação. Sem rede, é possível usar o cache anterior. Os recursos dos livros são baixados na busca de conceitos ou no primeiro uso desse material pela IA. A versão de arquivo único já os inclui.

## Interface

<p align="center"><sub>Visão geral · Biblioteca de notas · Modelos · Normas</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/v2/20261127-overview.png" alt="Visão geral" width="100%"><br><sub><b>Visão geral</b> · Capítulos, domínio e distribuição das causas de erro</sub></td>
<td width="50%"><img src="assets/v2/20261127-notes.png" alt="Biblioteca de notas" width="100%"><br><sub><b>Biblioteca de notas</b> · Cadernos manuscritos e notas em Markdown</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/v2/20261127-templates.png" alt="Modelos" width="100%"><br><sub><b>Modelos</b> · Índice de capítulos e cartões em duas colunas</sub></td>
<td width="50%"><img src="assets/v2/20261127-guide.png" alt="Normas" width="100%"><br><sub><b>Normas</b> · Cinco componentes, numeração e calendário de revisão</sub></td>
</tr>
</table>

<p align="center"><img src="assets/v2/20261127-final.png" alt="Revisão final" width="860"><br><sub><b>Revisão final</b> · Plano, provas e simulados com tempo limitado</sub></p>

<p align="center"><img src="assets/v2/20261127-welcome.png" alt="Aviso da primeira visita" width="820"><br><sub><b>Primeira visita</b> · Lembrete único quando a IA ainda não foi configurada</sub></p>

## Adaptação a telas

| Dispositivo | Área visível | Ajustes |
|---|---|---|
| Celular | 390 × 844 | Uma coluna, barra compacta, ações em várias linhas, filtros recolhidos e rolagem interna nos diálogos |
| Tablet na vertical | 834 × 1112 | Sem barra lateral, configurações com largura 780 e histórico em duas colunas |
| Tablet na horizontal | 1112 × 834 | Configurações com largura 860 e histórico em duas colunas |
| Computador | 1440 × 1000 | Largura de leitura limitada, configurações com largura 860 e histórico de 860 em duas colunas |

Fórmulas longas rolam dentro da própria área sem alargar a página. No celular, cada linha das tabelas de normas e estatísticas vira um cartão.

<details>
<summary><b>Comandos para verificar o layout</b></summary>

    npm ci
    npx playwright-core install --with-deps chromium
    npm run qa:responsive

Os testes cobrem oito dimensões de tela nas boas-vindas, visão geral, erros, modelos, banco, normas, notas, revisão final, configurações e histórico. Incluem cliques nas disciplinas, filtros por origem, seções dos capítulos e seleção de capítulos do simulado, criação de notas e importação e exportação de cópias.

</details>

## Dados e privacidade

Sem sincronização autoalojada, os dados permanecem no navegador; exporte uma cópia antes de trocar de dispositivo ou limpar dados do site. Ligações longas e curtas são independentes das contas; quem possuir uma ligação pública pode ler o conteúdo partilhado. Configure o seu fornecedor e chaves de IA, que podem gerar custos; verifique as respostas. As chaves na nuvem, reciclagem de contas e textos jurídicos relacionados ainda não estão abertos.

## Administração e horas

Avisos e gestão são separados dos dados privados de estudo; apenas administradores autorizados podem operar. Tradução de avisos em dez idiomas dentro do limite diário do servidor; o administrador revê e publica. O site usa o fuso horário do dispositivo, segurança e validade o relógio do servidor e datas do repositório a hora de Pequim.

## Histórico de versões

### 2027-01-02 · Guardar notas e guia

**11 itens · 11 grupos**

Melhora a confirmação de gravação das notas, o guia detalhado e a tradução de avisos. A sincronização formal de contas permanece fechada.

| Grupo | Atualização |
|---|---|
| **Aparência** | O centro de gestão e a entrada original de avisos suportam os temas do sistema, claro e escuro. A mudança preserva a sessão do administrador e os rascunhos traduzidos; a preferência de aparência é guardada localmente. |
| **Limite de tradução** | Mostra tentativas restantes e a próxima reposição confirmadas pelo servidor, no fuso do dispositivo. Quando o limite se esgota, a tradução automática é desativada, mas a entrada manual continua disponível. Atualizar o limite preserva os rascunhos. Não altera o limite diário nem os serviços públicos de conta. |
| **Centro de gestão** | Após verificar a assinatura do administrador, há oito módulos: gestão de avisos, estado do serviço de avisos, registos de operações, versões e banco, verificação de serviços públicos, controlo de manutenção, auditoria de manutenção e verificação da estrutura do banco. A manutenção pausa apenas novas publicações e tradução automática, sem impedir a leitura de avisos publicados ou a retirada urgente. Não acede a contas, erros ou chaves API privadas. |
| **Tradução de avisos** | O servidor de avisos utiliza um novo modelo de tradução e verifica rigorosamente os resultados nos dez idiomas. O limite diário do servidor permanece; o administrador revê e publica pessoalmente. |
| **Guardar notas** | As notas de conhecimento distinguem a guardar, guardado e ainda não guardado. Tenta guardar imediatamente ao mudar de nota, voltar à biblioteca ou ocultar a página. Mantenha a página aberta se a escrita não estiver confirmada. Confirma armazenamento local, não sincronização na nuvem. |
| **Guia do site** | A introdução detalhada em Convenções usa uma página interna gerada a partir do mesmo README do repositório. Só essa página liga ao original no GitHub, sem ligação direta na página inicial. |
| **Correção do acesso ao guia** | A introdução detalhada na posição e estilo originais da página inicial e o acesso em Convenções abrem uma caixa de diálogo no próprio sítio, sem navegar para uma página separada. O guia provém diretamente do README do repositório; a única ligação ao README do GitHub encontra-se no guia. |
| **Documentação em dez idiomas** | O README e as notas de versão incluem chinês simplificado e tradicional, inglês, alemão, francês, japonês, coreano, espanhol, português e russo, com seleção independente do idioma no sítio. Todos os grupos históricos de alterações foram comparados com a fonte. A sincronização de contas permanece fechada. |
| **Correções de navegação** | Corrige divergências entre o URL e a página apresentada durante o carregamento lento do banco de questões ou a atualização de dados locais por outro separador. O guia interno deixa de alterar o URL; a gestão de partilhas, a navegação por disciplina, recuar/avançar e recarregar mantêm a página correspondente. |
| **Banco de questões e figuras** | Corrige as deduções e a convergência nos extremos de nove exercícios de séries de potências MA-6582–MA-6590 e acrescenta curvas exatas das funções e somas parciais. Enunciados e respostas mantêm-se; apenas as explicações e figuras são melhoradas. |
| **Traduções integradas do banco** | Acrescenta conteúdo verificado em dez idiomas para 843 questões cujos hashes de origem coincidem exatamente com os originais. Permite consultar, pesquisar, ver resoluções, copiar Markdown, partilhar ligações longas e ler offline. Sem tradução verificada, conserva e identifica o texto original. Enunciados, respostas, contas de produção e backend de sincronização mantêm-se. |

<details>
<summary>Versões anteriores · 37</summary>

### 2027-01-01 · Datas e estado de sincronização

**3 itens · 3 grupos**

Corrige datas e indicações de sincronização e inclui uma entrada independente para gestão de avisos reservada a administradores autorizados.

| Grupo | Atualização |
|---|---|
| **Datas** | Não é inventada uma hora para datas sem hora. Novas horas explícitas são convertidas do fuso do dispositivo para instantes ISO, representando o mesmo momento entre dispositivos. As datas históricas conhecidas não são alteradas. |
| **Sincronização** | O site principal informa explicitamente que a sincronização de contas na nuvem ainda não está aberta. O rodapé deixa de mostrar sempre gravação local; a sincronização autoalojada mantém o estado real. Esta versão não abre registo nem sincronização de contas e não altera o servidor. |
| **Avisos** | A entrada independente /admin é restrita a administradores autorizados, segue o design do site principal e separa gestão de avisos, estado e registos de operações. Admite preenchimento manual em dez idiomas, revisão, publicação e retirada sem aceder a dados privados dos utilizadores. A entrada antiga continua compatível; só administradores previamente registados possuem credenciais e páginas públicas deixam de as gerar. Os avisos podem ter efeito imediato ou agendado; após rejeição explícita, é possível corrigir e tentar novamente. Um modelo gratuito traduz em dez idiomas, preserva o original, divide textos longos, explica falhas e protege rascunhos. O administrador revê cada tradução antes de publicar. O centro de notificações inclui uma categoria própria de avisos. |

### 2026-12-09 · Revisão por causa do erro e autoavaliação do mesmo conceito

**5 alterações · 5 grupos**

A partir das estatísticas de aprendizagem, é possível refazer questões individualmente por causa do erro ou capítulo; foram adicionadas 3 questões prioritárias e autoavaliações do mesmo conceito em Análise Matemática.

| Grupo | Atualização |
|---|---|
| **Identificação das causas de erro** | Expanda a questão errada para marcar a causa. Cada disciplina oferece etiquetas frequentes. As estatísticas e filtros incluem etiquetas específicas da disciplina, etiquetas já importadas e questões sem causa indicada. |
| **Revisão pelas estatísticas** | Abra as questões erradas da disciplina na distribuição por causa ou capítulo e refaça individualmente os resultados filtrados. Capítulos homônimos são contabilizados separadamente por disciplina. Ao terminar uma rodada, o filtro original é restaurado. |
| **Comparação de soluções** | Durante a revisão, escreva primeiro a resposta ou a dedução e, ao expandir, compare com a solução errada original, a figura e a solução padrão. Os quatro níveis da autoavaliação diária mostram a data prevista da próxima revisão. |
| **3 questões prioritárias** | O plano diário prioriza até 3 questões erradas com prazo de revisão mais próximo. As questões não incluídas ou ignoradas permanecem na fila. |
| **Autoavaliação do mesmo conceito** | Abaixo da explicação de uma questão errada de Análise Matemática, pode-se escolher uma nova questão do mesmo conceito. Se não houver correspondência, não se substitui por outro conceito do mesmo capítulo. A resposta começa recolhida; a autoavaliação não altera o domínio nem o calendário da questão original. |

### 2026-12-07 · Carregamento inicial mais leve e revisão do banco de questões

**3 alterações · 3 grupos**

A versão online carrega os pacotes didáticos sob demanda; foram revistas 6 questões de Álgebra Superior e atualizadas as informações de cobertura do banco.

| Grupo | Atualização |
|---|---|
| **Carregamento inicial** | A edição GitHub Pages carrega o pacote no primeiro uso da busca por conceitos ou de uma função de IA que requer material didático. A edição de arquivo único continua incorporando o material. |
| **Revisão do banco** | Foram completadas as condições de 6 questões de Álgebra Superior, eliminada a ambiguidade das alternativas únicas e atualizadas as soluções e explicações. |
| **Cobertura** | O volume 1 de Demidovich contém 273 exercícios com numeração original; todos os exercícios recuperáveis dos volumes 2–6 foram inseridos. |

### 2026-11-30 · Revisão por data e correções no compartilhamento

**7 alterações · 7 grupos**

Os planos e as questões vencidas podem ser consultados por data; foram removidos avisos de atualização duplicados e melhorados os links, o retorno do compartilhamento e a navegação de questões erradas.

| Grupo | Atualização |
|---|---|
| **Revisão integrada** | O plano de hoje e as questões a revisar usam a data do dispositivo. Apenas hoje é aberto inicialmente; altere a data para consultar outros planos e tarefas futuras. Cada página exibe até 8 questões, com referências de capítulos e configurações do plano recolhidas. |
| **Notificações** | Novas alterações no mesmo dia atualizam o aviso existente. Quatro filtros de categoria permitem navegação pelo teclado. Avisos de atualização excluídos permanecem excluídos após recarregar, até haver novas alterações reais. |
| **Compartilhamento** | A leitura de links curtos evita caches antigos do navegador. Alternar rapidamente entre compartilhamentos impede respostas atrasadas de sobrescrever o compartilhamento ativo ou o resultado da verificação. A página distingue visualização somente leitura de importação. Se a cópia falhar, oferece cópia manual. O sucesso corresponde ao estado real da gravação. A leitura do corpo da resposta de um link curto pode ser repetida após timeout. |
| **Inicialização** | A página inicial e as quatro disciplinas aparecem primeiro; as contagens reais são preenchidas quando o banco termina de carregar. |
| **Questões duplicadas em simulados** | A prova padrão compara os enunciados entre formatos para evitar duplicatas entre questões objetivas e discursivas. |
| **Serviço local** | O acesso local permanece disponível quando não é possível listar interfaces de rede; nomes de host de origens desconhecidas continuam rejeitados. |
| **Navegação das questões erradas** | Identificadores malformados nos links de questões erradas não impedem a abertura e consulta da lista. |

### 2026-11-29 · Restauração de links curtos e fila de revisão

**8 alterações · 8 grupos**

Restaurados GitHub Pages e links curtos, com melhorias na gestão de links longos e curtos, na fila de revisão, na navegação dos simulados e nos grafos de notas.

| Grupo | Atualização |
|---|---|
| **Links curtos** | GitHub Pages passou a publicar via Actions e a entrada principal foi reaberta. Os links curtos usam uma API HTTPS. A criação suporta prova de trabalho temporária, verificação de assinatura e origem no servidor e limitação de frequência. |
| **Validade** | Escolha um prazo predefinido ou personalizado de 10 segundos a 3 anos, ou um link permanente. A criação mostra a expiração. Revogue links em Meus compartilhamentos. |
| **Verificação** | Antes do envio, consulte o estado do desafio, a versão da compilação e as instruções de revogação. Datas históricas em milissegundos são normalizadas antes da consulta do estado. Falhas de rede permitem nova tentativa. Compartilhamentos expirados ou revogados ocultam Importar. |
| **Meus compartilhamentos** | Filtre por comprimento do link e volte à lista original após consultar. Links longos não exigem envio. Abra a URL completa em outro dispositivo. |
| **Grafo de relações** | Explicações longas quebram linha e as disciplinas têm cores distintas na legenda. Grafos densos mostram menos conexões inferidas, mantendo os links duplos explícitos. |
| **Navegação do simulado** | O salto para uma questão considera a altura real do cabeçalho fixo para que o enunciado permaneça visível. |
| **Revisão** | A fila apresenta questões de hoje e vencidas, com autoavaliação individual e metas diárias. Quatro níveis ajustam o próximo intervalo. |
| **Segurança** | Validadas as cores do grafo e das notas e os endereços de imagens dos documentos. Reforçados o escape na compilação, a gravação do cache e as dependências de CI. |

### 2026-11-28 · Links curtos de compartilhamento e gráficos

**5 alterações · 5 grupos**

O compartilhamento abrange sete tipos de conteúdo, com opção de link curto de 9 caracteres; o quadro de gráficos e o grafo de relações estão disponíveis. Refinadas a deduplicação na entrada por IA e na criação de provas, a barra inferior do simulado e os filtros de notificações. Passaram 262 testes; a publicação de Pages deste site ainda estava pendente.

| Grupo | Atualização |
|---|---|
| **Links de compartilhamento** | Questões do banco, questões erradas, modelos, provas de treino, registros de simulados, cadernos manuscritos e notas de conhecimento podem ser compartilhados com Copiar link. O conteúdo comprimido na URL abre em modo somente leitura como questão, solução, prova ou página de notas, sem depender do IndexedDB de quem compartilha, sem gravar dados no leitor e sem incluir a chave de IA. |
| **Links curtos** | Os sete tipos podem usar links de 9 caracteres. Mediante consentimento explícito do usuário, o conteúdo comprimido é enviado ao Cloudflare Worker + D1 e pode ser lido em qualquer dispositivo. O token de revogação permanece local. Ao revogar, o conteúdo na nuvem é imediatamente apagado. Sem serviço configurado, os links curtos são desativados e os longos permanecem. |
| **Quadro de gráficos** | As quatro disciplinas permitem desenhar pontos, segmentos, retas, circunferências, polígonos, vetores, funções, curvas paramétricas, cônicas, regiões e texto. Enunciados, soluções padrão, explicações, questões erradas, provas, simulados e links aceitam figuras; o DOCX incorpora PNG. Há instruções em três etapas no primeiro uso, restauráveis nas configurações. As primeiras 11 questões representativas de cônicas, gráficos de análise e IS-LM receberam figuras com resíduos das equações verificados; acrescentaram-se 6 malhas 3D de quádricas, incluindo paraboloide de revolução, cone, hiperboloide de duas folhas, paraboloide elíptico e hiperbólico, totalizando 8 questões de superfícies 3D. |
| **Grafo de relações** | O grafo das notas infere relações a partir de disciplinas, capítulos, 574 conceitos e etiquetas no texto. Os [[links duplos]] explícitos conservam a direção. As conexões exigem conceito, capítulo ou etiqueta em comum, ou grande similaridade textual; etiquetas genéricas de disciplina não bastam. Os nós são organizados evitando sobrepor rótulos; podem ser arrastados e ampliados pela roda do mouse. Um clique exibe a fundamentação completa e dois abrem a nota. No celular, o grafo abre diretamente na tela de desenho, sem passar pela lista de notas; há um único retorno ao editor. |
| **Interação** | As páginas somente leitura dos sete tipos podem importar para a biblioteca correspondente com um clique, rejeitando duplicatas de questões incorporadas. Questões também podem ser transferidas entre erros e banco. A entrada e a criação de provas por IA deduplicam primeiro os enunciados com similaridade >50%. Os botões inferiores do simulado têm margens; a 360px, os quatro filtros formam uma grade 2×2. Atualizações no mesmo dia mantêm um aviso, atualizando os grupos sem novo envio. As configurações incluem Desenho e notas, as instruções de desenho voltam à posição correta, ambos os tipos de notas podem inserir figuras diretamente, e o banco possui 8 questões de superfície 3D (GE-TX201/GE-TX188 e 6 quádricas). |

### 2026-11-27 · Complementação do primeiro volume e consolidação do banco

**1 alteração · 1 grupo**

O banco alcançou 15010 questões. A inclusão de 102 exercícios do volume 1 de Demidovich elevou seu total para 273/820. A revisão individual e a verificação de dificuldade registraram 0 problemas; passaram 232 testes.

| Grupo | Atualização |
|---|---|
| **Volume 1** | O volume 1 de Demidovich passou de 171 a 273 questões (273 das 820 inseridas), com 102 acréscimos. Apenas duplicatas exatas e OCR irrecuperável foram ignorados. As explicações assinalam erros de impressão originais. |

### 2026-11-22 · Notificações, dificuldade e consolidação do banco

**9 alterações · 9 grupos**

O banco atingiu 14908 questões, com 168 exercícios selecionados de Álgebra Superior, 3 complementos de um guia de estudo e 1314 dos volumes 5–6 de Demidovich (3759 nos seis volumes). Corrigidos filtros, estrelas, protocolos de IA e DOCX. A revisão individual terminou; passaram 231 testes.

| Grupo | Atualização |
|---|---|
| **Seis volumes** | Os volumes 5–6 foram conferidos com as imagens das páginas. Foram acrescentados 1314 exercícios (753 do volume 5 e 561 do volume 6), chegando a 3759. Duplicatas foram ignoradas e erros de impressão anotados na explicação. |
| **Exercícios selecionados** | A terceira seleção de Álgebra Superior acrescentou 168 exemplos após verificar os dez capítulos, excluindo duplicatas e OCR incompleto sem fazer suposições. Álgebra passou de 2258 a 2429, e o banco chegou a 14908. |
| **Guia de estudo** | Conferidos suplementos da quarta edição pela numeração. A questão 5 do capítulo 2 e as questões 3 e 8 do capítulo 4 forneceram 3 questões sobre diferenças finitas de determinante binomial, identidade de posto para $A^2=E$ e decomposição por cisalhamentos de matriz unimodular de ordem dois. O circuito da questão 6 do capítulo 2 estava ilegível e foi registrado como não inserido. |
| **Notificações** | As quatro categorias ocupam uma linha fixa que listas longas não podem comprimir ou cortar. Filtrar, expandir e excluir não desloca os controles. Avisos antigos excluídos ou ausentes voltavam a aparecer na próxima visita. |
| **Dificuldade** | Recalibradas as 14908 questões de 1–5 estrelas conforme enunciado, subquestões, palavras-chave e extensão da solução, por capítulo e tipo, com pelo menos 10 de cada nível. Cartões, filtros e geração de provas compartilham a classificação. |
| **Revisão integral** | Uma revisão independente por fragmentos das 14908 questões corrigiu respostas, alternativas e explicações pouco claras. Um registro separado documenta 148 enunciados ou alternativas ambíguos; não se afirmou cobertura sem erros. |
| **Protocolos personalizados** | As configurações compatíveis com OpenAI ou Anthropic aceitam URL base e nome de modelo digitados manualmente. Listas vazias evitam atribuir modelo de outro fornecedor. APIs compatíveis podem ser usadas sem alterar código. |
| **Exportação** | DOCX suporta letras caligráficas, setas bidirecionais, coeficientes binomiais, acentos e operadores grandes; expoentes com vários caracteres não são mais cortados. Uma amostra estratificada de 71 questões gerou 68 páginas no Word e no WPS, verificadas uma a uma, com 0 comandos LaTeX residuais e 0 transbordamentos. |
| **Regressões** | As verificações em navegador real exigem a visibilidade integral dos quatro filtros no painel e lembretes. Adicionados auditoria da dificuldade e 231 testes. Renderização, QA estrito, LaTeX e terminologia das 14908 questões registraram 0 problemas. |

### 2026-11-21 · Complementação do banco e correções na exportação

**14 alterações · 14 grupos**

O banco atingiu 11921 questões: 943 dos volumes 1–2 de Demidovich, 239 dos capítulos 18–23 de Análise Matemática, 157 da seleção de exercícios e 26 do livro de Álgebra Superior. Corrigidos ξ e ≥ na exportação DOCX. Passaram 154 testes.

| Grupo | Atualização |
|---|---|
| **Complementação de Geometria Analítica** | Das 325 questões de fim de capítulo do pacote de Geometria Analítica, foram selecionadas 26 ainda ausentes, mais 8 questões de escolha e 8 de lacunas da revisão e teste do primeiro capítulo. O total passou de 1199 para 1241; alternativas padronizadas, condições e soluções conferidas nas subseções do livro. |
| **Questões originais de economia** | Os modelos vazios de 160 exercícios foram substituídos pelos enunciados reais, soluções padrão, explicações detalhadas, pontos principais e erros frequentes da segunda edição de Economia Ocidental. Foram inseridas 105 questões reais do banco complementar de ingresso na pós-graduação; o total de economia passou de 2883 para 2988. |
| **Olimpíadas** | O conjunto das edições 1–12 da Olimpíada Nacional Chinesa de Matemática Universitária, a preliminar e a prova complementar da edição 13 e as categorias A/B das edições 15–17 totalizam 8 digitalizações, processadas por OCR a 200dpi. Após deduplicação, foram inseridas 77 questões: 29 de Álgebra Superior e 48 de Análise Matemática, cada fonte identificada por edição e prova A/B. |
| **Complementação dos livros** | Os capítulos 1–23 de Análise Matemática totalizaram 920 questões (239 dos capítulos 18–23 nesta etapa), os volumes 1–2 de Demidovich 943, com 772 do volume 2 nesta etapa; 26 do livro de Álgebra Superior. Duplicatas, figuras ausentes ou fórmulas irrecuperáveis foram registradas individualmente na lista skipped, sem inventar enunciados. |
| **Fila inicial** | O painel diário passou a usar a fila real: pendentes de hoje, concluídas de hoje, vencidas e conclusão calculam-se pelo próximo marco não registrado de cada erro. O foco vai ao prazo mais próximo; no celular, o painel vem antes das disciplinas, sem fingir que a contagem total corresponde às tarefas do dia. |
| **Critérios de contagem** | Criado inventário unificado: 11921 questões incorporadas e 118 modelos incorporados; recursos próprios ou importados contam por ID único. Início, estatísticas e configurações usam os mesmos critérios; IDs duplicados apenas geram aviso. Os quatro cartões estatísticos mostram questões disponíveis, modelos disponíveis, revisões pendentes de hoje e simulados entregues. |
| **Segurança dos dados** | Após exportar o backup, registra-se a hora da última cópia. Configurações mostram estado do backup, tamanho atual dos dados e integridade estrutural. Verificam números de itens, campos obrigatórios, horários de revisão e IDs repetidos de questões e modelos. A chave de API continua criptografada com AES-GCM em IndexedDB; backups e avisos não contêm texto em claro. |
| **Categorias de notificações** | A central acrescenta quatro filtros com suas contagens: todas, lembretes de estudo, registros de operações e avisos de sistema. Lista, indicador de não lidos e selecionar tudo são calculados pelos registros reais; categorias apenas filtram, sem excluir ou fundir operações importantes. |
| **Estado da IA** | Adicionados estados: solicitação em andamento, último sucesso, timeout e última falha, diretamente visíveis no indicador de IA online das configurações. A falha afeta apenas a solicitação atual; erros, edição manual e planos locais continuam disponíveis. A mensagem de erro não contém chaves nem texto da resposta upstream. |
| **Ajustes visuais** | Os cartões estatísticos iniciais ganharam subtítulos de incorporados / próprios e importados; entradas das quatro disciplinas mostram modelos e questões disponíveis. Os quatro cartões de estatísticas em celulares ocupam duas colunas sem comprimir o número principal. Filtros de notificações não transbordam horizontalmente em larguras de 360–1440. |
| **Tamanho das fórmulas** | Frações em linha passaram de 0.7 para 0.92 do tamanho padrão de MathML; dfrac escrito pelo autor não é mais reduzido a frac. Matrizes, funções por partes e outras fórmulas altas, junto de sua pontuação subsequente, são alinhadas em middle; o texto não fica pendurado abaixo. qa:formulas verifica o tamanho das frações e o segmento final de fórmulas altas. |
| **Prevenção de regressões** | qa:polish verifica indicadores da fila inicial, posição do painel em celulares, critérios de recursos disponíveis e quatro categorias de avisos. Acrescentados testes unitários de reviewQueueStats, libraryInventory, categorias de notificações e estado da IA; todos os 154 testes passaram. |
| **Complementação dos exercícios** | Inseridas 157 questões recuperáveis e ainda ausentes dos capítulos 1–10 de Exercícios selecionados e soluções detalhadas de Álgebra Superior, incluindo tipos básicos e avançados. Objetivas preservam quatro alternativas e resposta; discursivas recebem solução padrão e explicação detalhada. Duplicatas e OCR incompleto estão na lista skipped. |
| **Correção de exportação** | DOCX corrige letras gregas e desigualdades: xi, zeta, eta, kappa, chi não aparecem por seus nomes em inglês; geqslant/leqslant não são truncados para qslant por comandos mais curtos. Reexportadas 7 páginas em Word e WPS, verificadas uma a uma, sem comandos restantes. |

### 2026-11-19 · Ajustes no estado de agendamento

**2 alterações · 2 grupos**

Após o agendamento por IA, o botão mostra Agendado pela IA, sem aparecer junto de Restaurar agendamento local. Tanto no sucesso quanto na falha, o estado ocupado termina antes de atualizar. Passaram 148 testes.

| Grupo | Atualização |
|---|---|
| **Estado de agendamento** | Ao terminar com sucesso, o estado ocupado é removido antes de redesenhar o plano como Agendado pela IA. Na falha, Agendando com IA… termina antes de apresentar o erro. Durante o processamento, Restaurar agendamento local fica oculto, evitando estados contraditórios. |
| **Prevenção de regressões** | Os testes renderizam diretamente o estado concluído e o estado em andamento do plano por IA: o concluído deve conter Agendado pela IA, não Agendando, e manter o botão de restauração; o estado em andamento deve conter apenas Agendando, sem o botão. Os testes também fixam a ordem busy→render nos caminhos de sucesso e falha; todos os 148 testes e controles existentes foram executados. |

### 2026-11-18 · Memorização e restauração após atualização

**11 alterações · 11 grupos**

O plano de revisão final permite agendamento por capítulos e subseções. A IA pode ler erros locais, provas de treino e simulados; 574 conceitos têm instruções individuais de memorização e uso na prova. A busca normaliza pseudo-LaTeX de IA e livros em fórmulas padrão e usa fallback se houver HTML ou fórmulas não fechadas. Atualizar restaura a página anterior. Passaram 147 testes.

| Grupo | Atualização |
|---|---|
| **Alinhamento do layout** | A descrição do painel inicial em desktop não quebra sem necessidade; a frase final usa trecho não separável. Removidos separadores duplicados da barra de funções e reduzido seu espaço até o rodapé de 62px para 36px. A ordem do guia resumido é 01 conjunto de escrita, 02 conjuntos de numeração, 05 campos obrigatórios e 20–32 marcos de revisão. As descrições preservam como unidades notas de conhecimento, digitalização e contagens, assim como solução padrão, erros frequentes, faça primeiro e registro de erro nas respectivas páginas. O filtro de modelos cabe em uma linha de 560px no desktop; em celulares contagem à esquerda e limpar à direita. O cabeçalho das notas ocupa uma linha no desktop e duas no celular, mantendo contagem de cadernos, páginas e itens. O critério estatístico passa a últimos 30 dias, igual ao cartão de revisão dos últimos 30 dias. A descrição da disciplina no plano final esclarece que usa apenas capítulos e conceitos da disciplina atual, sem reutilizar texto de prova. |
| **Ordem do planejamento** | As subseções no filtro do plano final seguem a ordem dos capítulos do livro (primeiro→sexto), não a ordem de cliques; selecionar o quarto antes do primeiro não inverte os grupos. Títulos das provas seguem a mesma ordem. Em celulares ≤560px, capítulos / N capítulos escolhidos ocupa linha própria, e os botões Todos e capítulos começam na próxima linha. |
| **Agendamento com leitura de questões** | O plano personalizado da IA lê primeiro erros locais, banco, modelos, provas e simulados entregues. Filtra erros reais, causas, números de questões das provas e respostas erradas dos simulados por capítulo e subseção; prioriza capítulos frágeis. Erros pessoais podem ser exemplos do dia com etiqueta Da sua lista de erros e explicação diária do motivo da escolha. Capítulos, modelos e números são validados localmente, com fallback para exemplos locais ou módulo de capítulo completo se faltarem dados. HTML, fórmulas não fechadas ou respostas não analisáveis não são salvos. Três novas asserções verificam leitura de registros, exemplo de erro pessoal e fallback de número inválido; total 147. |
| **Detalhes das fórmulas** | Um espaço após separador de linhas da matriz no guia de variantes de autoavaliação não é mais substituído por espaço fino provocando ponto e vírgula inicial; a matriz conserva as linhas originais. Operadores sum, det, dim em details/summary não são tratados como fórmulas; </summary> e </details> não são convertidos em texto literal, permitindo abrir e fechar. qa:formulas acrescenta verificações permanentes de ausência de fórmulas ou sinais angulares em summary e de ponto e vírgula inicial no primeiro mtd de mtr; passaram 14 superfícies de teste. |
| **Espaçamento e grade** | Título, disciplina, capítulo, agendamento inteligente, etapas e plano diário compartilham o mesmo recuo esquerdo. Cartões com borda não encostam na borda externa; em celular, botões de disciplina formam grade 2×2 de 42px e capítulos 2 colunas de 44px, títulos de duas linhas aumentam a altura. Filtro de capítulos da prova volta ao recuo de 20px; a largura 360, busca nas notas em linha própria e contagem abaixo. qa:polish acrescenta largura 360 para verificar recuos, larguras iguais, borda direita da contagem e recuo da prova. A descrição da revisão usa quebra equilibrada para que a última linha a largura 360 não tenha apenas dois ou três caracteres. |
| **Hierarquia tipográfica** | A frase final do painel não é mais alterada por seletor de etiqueta para fonte monoespaçada laranja de 10px; todo o texto é cinza de 12.5px. O símbolo § da subseção usa cinza neutro, sem cor de destaque de capítulo; título de saudação passa de peso 600 a 700. qa:polish verifica cor, tamanho, peso e cor dos conceitos. |
| **Critério de duração** | Como usar cada dia divide o total em minutos: cerca de 60 minutos = 10 de explicação oral + 40 de exemplos + 10 de comparação. Não há mais 10 + 60 excedendo o plano; o título indica o total. |
| **Memorização e aplicação** | Reescritas individualmente as dicas de memorização e aplicação na prova dos 574 conceitos. A dica condensa definição, critério ou fórmula; a aplicação indica o primeiro passo e a última verificação. Por exemplo, descontinuidade removível exige completar a definição ou corrigir o valor antes de avaliar, sem compartilhar a mesma frase de descontinuidade de salto ou de segunda espécie. Cartões mostram duas linhas Memória e Prova. qa:memory verifica 574 conceitos, unicidade das duas instruções, delimitadores pareados e ausência de HTML e caracteres de substituição. |
| **Atualização e histórico** | Ao recarregar, restaura a última subpágina de preparação (plano, criação de prova ou simulado) e a página principal, sem voltar sempre ao plano. O resumo recente é condensado em um parágrafo; README só expande a última seção, CHANGELOG e Release mantêm um registro por dia. qa:resume verifica página e subpágina após atualização no navegador real. |
| **Busca de fórmulas** | A busca normaliza pseudo-LaTeX de IA e livros: f(^{n}) vira f^{(n)}, C(n,k) vira \binom{n}{k}, sinx vira \sin x, 1/[x(1-x)] e n!/[...] viram frações; tags literais span/br e fragmentos class são removidos. A explicação complementar é normalizada antes de knowledgeContentIssues; se houver HTML, $ não fechado, comandos LaTeX fora de $ ou caracteres de substituição, mantém a explicação local e explica no painel, sem diálogo Tarefa falhou. O vocabulário de análise incorpora descontinuidade, continuidade uniforme e derivadas superiores; buscar descontinuidade não mais leva a Álgebra Superior. O excerto é limitado ao item correspondente e dois da mesma subseção, sem repetir todo o capítulo. qa:search verifica busca local, retorno normal e inválido de IA a 390/768/1440, integrado ao CI. |
| **Prevenção de regressões** | qa:final seleciona o segundo capítulo antes do primeiro, verifica ordem das subseções e separação de etiquetas e botões a 390. qa:polish cobre 360/390/768/1440, verificando linhas do painel, recuos do plano, larguras iguais de capítulos e disciplinas, distâncias da barra de funções, ordem do guia, critérios estatísticos, quebra de palavras nas notas, contagem e largura do filtro de modelos. qa:formulas testa ponto e vírgula inicial e tags summary; qa:memory verifica memória e aplicação dos 574 conceitos. Passaram 147 testes e todos os controles de CI. |

### 2026-11-17 · Plano de revisão e consolidação do histórico

**6 alterações · 6 grupos**

Nesta etapa, o plano de revisão final passou a usar a IA configurada pelo usuário. A opção Personalizar com IA cria unidades diárias por capítulos, data e duração da prova; cada unidade conserva os itens específicos dos 574 conceitos locais, referências de capítulos e subseções, todos os modelos de resposta, exemplos completos (solução padrão de prova / modelo / explicação detalhada / erros frequentes), memorização e uso na prova. Capítulos, conceitos, IDs de modelos e números de questões são validados no banco local; referências inventadas são descartadas, com fallback local. Timeout, modelo ausente, JSON inválido ou fórmula incompleta preservam o plano local. Plano, criação de prova e simulado mantêm entradas separadas; pode-se restaurar o planejamento local com um clique. Também houve ajustes de layout: filtro recolhido do banco em celular não deixa cartão vazio, contagem de modelos volta à barra e o botão limpar ganha recuo, busca e abas das notas ficam à esquerda, quatro ações do resumo em celular formam 2×2, campo de nome de usuário preenche a linha, instrução de capítulos usa quantidades reais por disciplina (10 / 23 / 6 / 16), e a abertura menciona o plano personalizado por IA. A seleção de subseções foi completada: cada capítulo selecionado permite escolher suas próprias subseções; módulos, tarefas diárias e agendamento ficam limitados a elas. Os 574 conceitos recebem dicas independentes de memorização e uso na prova. Passaram 143 regressões, qa:final nas quatro disciplinas e três formatos, verificação de fórmulas, linguagem matemática, banco e publicação. Ajustado o histórico: restaurado o bloco completo de 2026-11-15, e os registros de edição de prova, espaçamento de filtros, armazenamento local e fragmentação do banco repetidos em 11-16 voltaram a 11-15. Nesse lançamento, o README só expande 11-17, recolhe 25 versões anteriores e Release mantém um registro por data. Publicado com v2026.11.17 Release.

| Grupo | Atualização |
|---|---|
| **Agendamento por IA** | O plano de revisão ganha Personalizar com IA. Sem configuração, o botão fica desativado com instrução de abrir configurações; com modelo, envia capítulos escolhidos, data, duração da prova, 574 conceitos, modelos e resumos dos exemplos para gerar unidades diárias. Cada unidade mantém nomes dos conceitos locais, referências de capítulos e subseções, modelos, exemplos completos (solução padrão / modelo / explicação / erros frequentes), tarefa diária, memorização e aplicação na prova. |
| **Validação local** | O resultado da IA precisa ser validado localmente: capítulos devem estar selecionados, conceitos são recuperados pelo nome, IDs de modelos e números de questões devem existir. Questões ausentes usam exemplos locais; capítulos ausentes usam módulos locais. Campos com HTML, $ não fechado ou JSON inválido são limpos ou recusados. Timeout, modelo ausente ou resposta ilegível preservam o plano local e mostram a razão; o plano de IA é salvo em finalExam.aiPlan local e pode ser revertido por Restaurar agendamento local. |
| **Consolidação da publicação** | Plano, criação de prova e simulado mantêm três entradas. tools/qa-final-review.js verifica a 390 / 768 / 1440 e nas quatro disciplinas se o botão de IA é visível, o texto não é cortado, a altura é suficiente e cartões e conceitos diários não transbordam, além de fórmulas e linguagem matemática. Módulos e detalhes renderizam sob demanda; a troca dos 23 capítulos de análise caiu de cerca de 12 segundos para menos de 1 segundo. Detalhes em celulares usam grade minmax(0,1fr); fórmulas longas rolam no próprio contêiner. Regressões aumentaram para 143; validação do plano, três formatos, banco, fórmulas e publicação integrados ao CI. |
| **Ajustes de layout** | Filtro recolhido do banco no celular não deixa cartão vazio 344×62; aberto, campos e cartões mantêm largura total. O filtro de modelos traz a contagem para dentro da barra e amplia o recuo de limpar; menu de capítulo mede 340px no desktop. Busca e abas de notas alinhadas à esquerda, sem recuo de 60px. Quatro ações do resumo no celular em 2×2; retirados separadores de pseudo-elementos no início da linha. Campo de nome preenche a linha, botão salvar não transborda. Instruções usam capítulos reais 10 / 23 / 6 / 16, em vez de primeiro a décimo fixos; boas-vindas incluem plano personalizado. qa:polish verifica 390 / 768 / 1440, texto dos botões, recuos, filtro recolhido, alinhamento de busca e transbordamento de diálogos. Regressões 143. |
| **Complementação do histórico** | Restaurado bloco completo de 2026-11-15 (32 itens / 32 grupos); edição de prova, espaçamento de filtros, armazenamento local e fragmentação repetidos em 11-16 voltaram a 11-15. README recolheu 25 versões de 2026-11-16 e anteriores; Release mantém um registro por data e notificações do mesmo dia só acrescentam novidades sem repetir os pontos anteriores. |
| **Agendamento por subseções** | O plano permite escolher subseções de vários capítulos. Cada capítulo selecionado expande seus próprios seletores, como §1.1 e §2.1. Alternar capítulo mantém escolhas; remover capítulo limpa suas subseções; Todas as subseções limpa apenas o atual. Módulos, conceitos diários, prompt e assinatura da IA consideram capítulo + subseção; point retornado pela IA precisa pertencer às subseções escolhidas. qa:final a 390 / 768 / 1440 verifica dois grupos de capítulos e subseções, primeiro apenas §1.1 e segundo completo. Os 574 conceitos têm dicas de memória e prova independentes, sem repetir a mesma frase de capítulo. |

### 2026-11-16 · Coerência da interface e consolidação da publicação

**14 alterações · 14 grupos**

Unificadas instruções de marcos de revisão, armazenamento e chaves de IA; revisadas individualmente 9651 questões. A preparação final separa plano, criação de prova e simulado; 574 conceitos identificam capítulos e exemplos. O README recolhe o histórico e Releases do mesmo dia são unificados. Passaram 138 testes e oito tamanhos de tela.

| Grupo | Atualização |
|---|---|
| **Coerência da interface** | Os marcos de revisão no guia são unificados em 20–32 (até D1–D1800), sem declarar simultaneamente D1 a D365 e D1800. Armazenamento no guia e estatísticas passa a IndexedDB, e chaves nas configurações a IndexedDB criptografadas por AES-GCM. Comentário do banco atualizado para 9651 questões. |
| **Contagem de notas** | Cabeçalho, abas e seções usam os mesmos critérios: X cadernos · Y páginas manuscritas · Z notas de conhecimento. Abas exibem Todo o conteúdo 3 itens / Cadernos 0 / Notas de conhecimento 3, sem misturar unidades. |
| **Resumo vazio** | Sem questões erradas, o resumo não exibe um enorme cartão de progresso 0%, mas Ainda não há erros e o botão Escolher no banco. Quando houver erros, o progresso de domínio permanece real. |
| **Cabeçalhos e celulares** | Unificados espaçamentos e alturas de títulos, descrições, ações e cartões; abaixo de 430px, saudações, títulos e entradas das disciplinas ficam mais compactos, textos longos quebram naturalmente sem encolher o corpo à força. |
| **Banco e fontes** | Descrições das fontes no banco e resumo seguem as fontes reais da disciplina; não mostram + coleção quando não houver. O banco ainda tem 9651 questões, 2046 / 3523 / 1199 / 2883 por disciplina, com contagens coerentes de fontes e filtros. |
| **Fórmulas e renderização** | Mantidas correções no processamento: separadores de linhas de matrizes, $$ em várias linhas, menor que matemático, barras verticais e chaves de conjuntos não são confundidos. Frações, raízes e matrizes recebem has-tall; excertos de conceitos não truncam fórmulas. Auditorias de renderização das 9651 questões, linguagem matemática de 104223 campos e 14 verificações de fórmulas mantêm 0 resíduos. |
| **Erros e títulos longos** | Títulos de erros quebram em qualquer posição sem termos longos em inglês saírem do cartão. .main em celular e tablet ocupa 100% da largura; ferramentas de notas, área de desenho e paginação retornam ao campo visível. |
| **Preparação final** | Plano, geração de prova e simulado são entradas independentes. O plano agenda por capítulos escolhidos e data da prova, 574 conceitos do pacote das quatro disciplinas com referências de capítulo e subseção. Cada capítulo inclui todos os modelos, memória, uso na prova e exemplos completos (solução padrão / modelo / explicação / erros frequentes). A geração filtra as questões por capítulo. |
| **IA e segurança** | O servidor resolve o endereço de IA uma vez e fixa o IP, bloqueia redirecionamentos e limita o corpo da resposta. A chave API fica em IndexedDB com AES-GCM, sem texto em claro em localStorage; há regressões para parsing de blocos JSON, validação Host, JSON Content-Type e ocultação de detalhes sensíveis em erros. |
| **Auditoria de dados** | 0 duplicatas no banco, IDs únicos e alternativas objetivas de quatro opções consistentes com respostas. 21 respostas provisórias de geometria viraram conclusões concretas; 22 grupos com enunciado igual em tipos distintos foram diferenciados em variantes; 525 notas finais Resposta alinhadas às respostas oficiais. qa:latex, qa:bank-consistency e bloqueio da linha de base entraram nos controles. |
| **Verificação da exportação** | O DOCX do simulado final foi exportado em PDF no Word e WPS locais, 5 páginas verificadas uma a uma. Word 2691 caracteres, WPS 2484; solução padrão, explicação, pontos de resolução e erros comuns completos, sem \frac, $$, U+FFFD, mid isolado ou B．B．. |
| **Cadeia de publicação** | source.zip passa a incluir todos os arquivos rastreados em git archive HEAD. O pacote estático inclui skills.js, _headers e fragmentos. release-check valida SHA256SUMS por artefato e falha se consulta Pages falhar. CI remove a antiga Release hydration e acrescenta git diff de artefatos e qa:pages. |
| **Unificação do histórico** | README expande somente o último bloco; 2026-11-15 e anteriores estão em details. GitHub Releases mantém uma entrada por dia, sem sufixos para registros do mesmo dia. Site, CHANGELOG e README compartilham datas, títulos, contagens e grupos. |
| **Prevenção de regressões** | Regressões aumentaram para 138, com verificações de integridade dos conceitos no plano, três entradas separadas e exemplos diários. QA estrito, linha de base do banco, fórmulas, linguagem matemática, fragmentação, 8 tamanhos, cartões de edição de papel, filtros e preparação final estão no CI; falha crítica impede publicar. |

### 2026-11-15 · Ampliação do banco e reforço da estabilidade

**32 alterações · 32 grupos**

Leitura de confirmação das gravações locais e fallback por quota; Pages separado em interface e fragmentos do banco, com atualização do cache por versão; reforçados links profundos 404, fallback da IA, foco e controles de publicação; no mesmo dia, corrigidos edição de provas, filtros e chaves de backup. Passaram 112 testes e oito tamanhos de tela.

| Grupo | Atualização |
|---|---|
| **Ampliação do armazenamento local** | Questões erradas e notas passam a usar IndexedDB como armazenamento principal (sanke-cuotiben-store); localStorage conserva apenas espelho de 3MB e metadados de versão. Capacidade calculada dinamicamente segundo quota do navegador, reservando 20%, sem o antigo limite de 4MB de caracteres. Alertas e exportação de backup permanecem. Chromium mediu quota de 10.77GB e 8.6GB utilizáveis; configurações mostram capacidade atual e permitem solicitar persistência. Gravação de estado de 6MB e recuperação após recarregar verificadas. |
| **Fragmentação do banco** | Pages separa o banco em bank-index.json e fragmentos das quatro disciplinas. O carregador lê primeiro o índice, busca em paralelo os fragmentos ausentes e grava cache IndexedDB por disciplina; se um fragmento falhar, usa bank.json inteiro. Na primeira visita, 2046/3523/1199/2883 questões; na segunda, zero solicitação do banco. O banco permanece completo quando um fragmento falha. |
| **Inserção de exercícios** | Segundo os pacotes didáticos, inseridos 192 exercícios de Exercícios selecionados e soluções detalhadas de Álgebra Superior (ch01–ch10, ignorados OCR incompleto e duplicatas), 69 de uma coleção de tarefas de Análise Matemática I e 1 de matemática do ChatGPT. Novos exercícios seguem numeração GA-B/MA-TX, com solução padrão, erros frequentes e registro de verificação sympy por questão. |
| **Revisão integral** | As 9651 questões passaram deduplicação e QA estrito: 0 enunciados normalizados duplicados, IDs únicos, categorias e tipos coerentes, questões objetivas com exatamente quatro alternativas e letra da resposta consistente. Corrigidas 9 questões sem correct e 3 ocorrências de escape de barra invertida danificado ou delimitadores de fórmula quebrados por linha. |
| **Revisão da exportação** | DOCX do simulado final exportado em PDF no Word e WPS locais, com 5 páginas verificadas individualmente; Word 2691 caracteres, WPS 2484. Corrigidos \mid exibido como mid, resposta repetida B．B． e linha vazia após Solução; testes impedem a recorrência dos três defeitos. |
| **Verificação da publicação** | Adicionados verify:release e release-check diário: diretório de trabalho limpo, HEAD igual a origin/main, tag do dia, artefatos de Release, commit de implantação Pages e BUILD_ID online alinhados. docs/RELEASE.md fixa lista de dez passos para evitar versão apenas local ou tag não enviada. |
| **Edição de simulados** | Corrigido o cartão Meus simulados. Cabeçalho usa CSS Grid explícito com quatro colunas (título, duração, contagem, ações); no celular título ocupa linha inteira, duração e número de questões outra linha, seis botões em grade auto-fit. Altura acompanha o texto, sem corte por altura fixa. Em 18 larguras (320–1440), testes de navegador real verificam título sem truncamento, textos de botões dentro dos limites, distância de etiquetas até 40px e limite de altura. CI executa qa:paper; removidas as implementações antigas duplicadas 58/60. |
| **Espaçamento dos filtros** | O filtro do banco em desktop usava fluxo inline com apenas espaços entre controles e ficava comprimido em 1097px. Passou a Grid com campos quebráveis (quatro colunas a partir de 1301px, 2–3 nas demais larguras), mantendo duas colunas recolhidas no celular. Limpar e contagem não encostam na borda. qa:filters verifica em 22 larguras (320–1920) distância ≥8px, sem sobreposição, transbordamento ou texto cortado; CI executa junto de qa:paper. |
| **Espaçamento dos cartões** | As seções das configurações têm borda arredondada, mas título e linhas ficavam a 1px da borda esquerda. Alterado para 18px de recuo, 16/14px no celular e 10px entre seções, realinhando títulos e conteúdo. |
| **Recuo da preparação final** | Linhas de plano e materiais, descrição de Meus simulados, entrada de simulado e cartão do último simulado usam recuo lateral de 20px. Títulos longos e botões não tocam a borda. |
| **Nomes de revisão** | O plano diário não usa mais identificadores internos FX-AI-mvz8... ou GA-B0001, mas títulos das questões, truncados após 14 caracteres. Se vazio, usa Questão do banco / Questão errada; textos longos podem ocupar duas linhas. |
| **Numeração de materiais** | A coluna esquerda dos materiais usa números 01/02; títulos até duas linhas com dica title. O ID original não quebra caractere a caractere comprimindo o texto, e tipo e remover permanecem alinhados à direita. |
| **Texto da IA** | Iniciar prova com questões de IA usa aiConfigReady() para mostrar Gerar novas questões por capítulo · IA configurada ou É necessário configurar API, evitando contradição entre configurações e página final. |
| **Numeração do guia** | O exemplo de banco no guia muda de GA-001 para GA-B0001 (Álgebra Superior) e MA-0001 (Análise Matemática), correspondendo aos identificadores reais, sem exemplos inexistentes. |
| **Prevenção de regressões** | Testes ampliados para 112: finalPlanLabel, numeração de materiais, texto dinâmico da IA, exemplos do guia, armazenamento silencioso, tamanho de fragmentos, cabeçalhos de cache, links profundos, chaves do backup, localização por ID, confirmação de revisão, limite de armazenamento, tentativas de sincronização, análise das alternativas DOCX e layout do cartão de edição. Capturas em 1440/390/820 revisaram configurações, preparação final e edição de prova; recuos, títulos longos e botões não encostam nem são cortados. |
| **Confirmação de gravação** | Após localStorage.setItem, lê e compara imediatamente. Falha silenciosa ou quota cheia faz fallback para memória e exibe aviso. O cartão de erro oferece Exportar backup; não mostra mais salvo quando os dados desaparecem após atualizar. |
| **Separação do banco** | A página inicial de Pages caiu de 15.2MB para 3.0MB; 9651 questões foram movidas para data/bank.json (12.8MB), evitando interpretar todo o banco na abertura. dist mantém a edição offline de arquivo único; ambas usam a mesma versão de compilação. |
| **Cache indexado** | A primeira abertura do banco grava no IndexedDB por disciplina; alteração de versão atualiza automaticamente. Falha na rede usa o cache anterior e só avisa falha de carregamento quando não consegue lê-lo. Questões erradas e notas permanecem disponíveis. |
| **Fallback de links profundos** | 404 usa /?spa_redirect=… e restaura o hash sem depender de sessionStorage. Limpar dados da sessão ainda permite voltar à página original; somente caminhos desconhecidos retornam ao início. |
| **Limites do cache** | Removida meta Cache-Control forçada. Nome do cache do Service Worker vincula-se à versão, registro inclui ?v=; apenas respostas 200 não Range são guardadas, ignorando /api e o próprio script. |
| **IA e foco** | Respostas de estado da IA que não são JSON são tratadas como não configuradas, com razão. Após renderizar filtros novamente, o foco volta ao controle; se fechar diálogo deslocar foco ao body, retorna ao título. |
| **Controles de publicação** | CI executa build:pages antes de publicar; qa:pages em navegador real verifica carregamento de fragmentos, cache IndexedDB na segunda visita e links profundos. Página inicial acima de 4MB ou redução menor que 25% impede publicar; 98 regressões. |
| **Cache Cloudflare** | Adicionados _headers e documentação de migração para Cloudflare Pages: validação imediata de HTML, banco com cache de 1 hora + stale-while-revalidate e cabeçalhos de segurança. GitHub Pages continua servindo o site; a mudança não foi anunciada como realizada. |
| **Unificação do histórico** | README expande apenas o último bloco; 23 versões até 2026-11-14 são recolhidas em details. Um Release por dia, tags v2026.11.15 / v2026.11.14, sem sufixos de pequenas versões do mesmo dia. Página, CHANGELOG, README e Release compartilham o resumo. |
| **Deduplicação de notificações** | Ao alterar novamente registro do mesmo dia, o aviso acrescenta somente os novos itens e resumo, sem repetir conteúdo enviado. Avisos duplicados antigos são agrupados pela data ao iniciar; títulos do histórico e dos avisos usam data e título. |
| **Chaves de backup** | backupSafeState / backupSafeLibraries não eliminam mais recursivamente por nome de chave, apenas limpam state.sync.token e credenciais no nível superior de configuração da IA. blocks[].key, key de anexos e prefs.apiNoticeDismissed são conservados; após importar, blocos de solução, formato de alternativas e revisão são restaurados. |
| **Localização por ID** | Todas as consultas #entry- / #bank- / #tpl- usam document.getElementById. IDs com espaços, parênteses e pontos não causam DOMException, mantendo localização, rolagem e destaque após salvar edição. |
| **Confirmação de revisão** | toggleReview, ao cancelar marco registrado, calcula primeiro marcos posteriores concluídos. Se houver, pede confirmação e informa quantos serão removidos junto; apenas após confirmar remove em cascata. Sem registros posteriores, mantém cancelamento de um clique. |
| **Limite de armazenamento** | O antigo orçamento de 4MB de caracteres permanece somente no fallback sem IndexedDB. Com IndexedDB usa quota do navegador; excesso mostra Exportar backup / Tentar novamente e registra beforeunload. Imagens de notas, páginas PDF, digitalizações, capas e imagens de resposta passam individualmente por noteImageFits; excesso é rejeitado com aviso. |
| **Nova tentativa de sincronização** | pushSync limita a três tentativas reais com espera progressiva (800ms/1600ms), apenas para erros de rede e 5xx. 409/401/413 e outros 4xx retornam imediatamente com a razão; 413 indica excluir imagens de notas. O limite de PUT /api/state no servidor sobe de 6MB para 8MB. |
| **Exportação de prova** | Extraído finalPaperDocxDocumentXml: questões objetivas mostram quatro alternativas no formato key．text; respostas passam a Respostas de referência e explicações, incluindo solução padrão, explicação detalhada, pontos de resolução e erros frequentes. debug/test-paper.docx aberto em Word/WPS, ambos com 2 páginas. |
| **Calibração do banco** | 21 questões de geometria cujo answer era igual ao enunciado foram primeiro marcadas Demonstração concluída (consulte solução padrão) e no próximo bloco receberam conclusões concretas; 10 respostas provisórias viraram conclusões concretas. options ausente/null passa a [] nas quatro disciplinas, 30 ocorrências de ^{} viraram ^{\prime} e 27 grupos de distratores repetidos foram reescritos. QA verifica arrays de options e expoentes vazios. |

### 2026-11-14 · Correções de robustez e publicação

**25 alterações · 25 grupos**

Quando o armazenamento não é gravável ou a quota falha, conserva-se uma cópia em memória e backup de dados corrompidos; links profundos são restaurados pela página 404; Service Worker só guarda respostas completas; acrescentados cartões de erro, foco e controles de toque; interface acadêmica em branco quente refinada com estados vazios e conclusões estatísticas. Passaram 86 testes e oito tamanhos de tela.

| Grupo | Atualização |
|---|---|
| **Fallback de armazenamento** | Quando o armazenamento local não é gravável ou a quota está cheia, alterações são mantidas primeiro em memória e recomenda-se exportar backup. Assim que as gravações voltam a funcionar, retorna automaticamente a localStorage; não há alteração sem salvar e sem aviso. |
| **Backup de dados corrompidos** | Se a inicialização encontrar JSON corrompido, o original é copiado para key-corrupted-backup, sem alterar o armazenamento original, com aviso para exportar antes de restaurar ou limpar. |
| **Fallback de links profundos** | Ao acessar diretamente rotas sem extensão como /gaodai ou /shufen/bank, a página 404 converte o caminho em rota #/ e abre a página correspondente, em vez de apenas informar Página inexistente. |
| **Limites do cache** | Nome do cache de Service Worker passa a v2, armazenando apenas respostas de status 200 sem Range e ignorando /api e o próprio script. Offline ainda abre a última página carregada com sucesso. |
| **Erros e foco** | Adicionados cartão global de erro e fallback de Promise não tratada, informando que os dados não foram perdidos e permitindo recarregar. Após troca de rota hash, o foco passa ao título para leitores de tela; painel de busca de conceitos fecha com Escape e devolve foco à busca, estado sincronizado com aria-hidden. Botões principais móveis têm altura de toque de 44px. |
| **Sistema visual** | Refinada a estética acadêmica em branco quente (Warm Academic): tela branco quente, painéis brancos, divisores finos e destaque vermelho-tijolo. Uniformizados tamanho e altura de títulos, corpo, metadados, botões e campos. Abertura, estado vazio de erros, introdução do guia, escopo do banco, entrada de preparação e conclusões estatísticas foram ajustados juntos. Tema escuro usa os mesmos tokens. |
| **Cabeçalho em celulares** | Barra superior de celulares e tablets encolhe para cerca de 146px: marca, busca, configurações e notificações na mesma linha, troca de disciplina e abas principais em linhas separadas. O conteúdo não é mais empurrado para fora da tela inicial por uma barra de 247px. Indicadores iniciais formam 2×2 e entradas das disciplinas sobem. |
| **Ações principais** | Os botões principais reaparecem em celulares com quebra de linha em vez de ocultação. Botões, abas e fechar diálogos mantêm alvos de toque de 40–44px; títulos e botões longos quebram naturalmente em telas estreitas. |
| **Consulta ao banco** | Em celulares, novo filtro recolhível mostra por padrão apenas fonte e contagem; ao abrir, exibe capítulo, tipo, forma, modelo e dificuldade. A descrição de fontes do banco e resumo usa as fontes reais da disciplina, sem + coleção se não houver. Desktop mantém filtros completos; a primeira questão sobe de 787px para cerca de 544px. |
| **Leitura dos resultados** | Resultados do simulado começam com questões expandidas individualmente, que podem ser recolhidas; filtros Todas / Só erradas / Só não respondidas. A página longa não abre as 27 questões de uma vez; revisão prioriza erros e não respondidas. |
| **Tabelas móveis** | Guia e tabelas de estatísticas viram cartões por linha no celular, preservando nome do campo, texto e posição, sem comprimir três colunas em faixas estreitas que exigem rolagem lateral. Tabelas usam cabeçalhos de coluna; desktop conserva formato original. |
| **Painel inicial** | Corrigido transbordamento provocado pelos registros recentes nas três colunas. Essa coluna usa minmax(0,1fr) e trunca títulos longos dentro dela. Celular não oculta progresso das quatro disciplinas, registros e ritmo de estudo; mostra tudo em uma coluna. Desktop tem três colunas; tablet, duas mais ritmo em linha inteira, sem invadir colunas adjacentes. |
| **Arquitetura do painel** | Cabeçalho STUDY DESK abaixo da saudação reúne estatísticas, progresso das quatro disciplinas, registros recentes e ritmo na mesma tela. Entradas preservam números e cores; zero dados não produz progresso fictício. |
| **Reorganização do guia** | Guia com quatro cartões de pontos principais, três blocos 01/02/03 e índice à direita: campos, exemplos de formato e manutenção dos dados. O índice permite saltar à seção. Desktop mantém tabela de três colunas; celular usa cartões verticais com rótulos de campos. |
| **Entrada da preparação final** | Adicionada descrição de etapas FINAL WORKFLOW, separando geração de prova e execução de simulado em cartões com hierarquia: prova com banco padrão é primária e geração pela IA secundária. Tela estreita em coluna única, sem sensação de cartões grandes repetidos. |
| **Escopo do banco** | Abaixo dos filtros, mostra escopo atual, condições e quantidade de resultados. Ao recolher em celular, não repete a mesma contagem; ao expandir conserva todos os controles. |
| **Conclusões estatísticas** | Os cinco painéis ganham uma conclusão com dados reais: dia mais ocupado, total e máximo entre disciplinas, causa mais comum, concentração por capítulo, média recente e nota máxima. Sem dados, permanece estado vazio explícito. |
| **Acesso à ação de IA** | A linha de envio do diálogo de entrada inteligente fica fixa embaixo; o viewport inicial de desktop não corta Gerar e adicionar automaticamente. O corpo rola e botões em telas estreitas continuam acessíveis. |
| **Proteção contra corrupção na sincronização** | Se o arquivo de dados do servidor estiver corrompido, GET /api/state retorna 500 STATE_CORRUPTED e gravação retorna 409; health informa stateCorrupted e caminho do backup. Interface impede sobrescrever dados locais e informa Arquivo de dados local corrompido, cópia original preservada. Logs de inicialização não imprimem senhas vazias ou repetidas. |
| **Tela inicial** | Reduzidos espaços verticais da saudação e painel (34→22 / 34→24); o 4º cartão das disciplinas tem bottom≈978px em 1440×1000, ficando inteiro no viewport com margem. Celular conserva ordem de coluna única e tamanho do corpo, sem compressão à força. |
| **Orientação em estados vazios** | Estado sem erros oferece três passos: escolher no banco, inserir manualmente ou entrada inteligente. Filtros sem resultados recomendam mudar ou limpar condições, sem preencher com dados falsos. |
| **Calibração documental** | README, CHANGELOG, histórico no site e GitHub Release coincidem neste bloco de 25 itens / 25 grupos, 86 regressões e 8 tamanhos. O distintivo de versão aponta à compilação final, as nove cores dos distintivos são distintas e o histórico permanece em details. |
| **Limite da publicação** | Código, histórico web, README, CHANGELOG e GitHub Release foram alinhados na mesma compilação e publicados; versão online igual à do repositório, sem rótulos de candidato ou pendência. |
| **Controles de teste** | Corrigido node --test no Windows que não terminava: diretório temporário recebe marcador de pacote commonjs, stopChild verifica código de saída antes de esperar exit, e encerramento do teste SSRF passa a Promise com callback. As 86 regressões encerram com 0 em cerca de 3 segundos. |
| **Tamanho dos alvos de toque** | Regra ampliada para larguras de 1112px ou menos: entrada da marca 42px, troca de disciplina 42px, busca 40px, configurações 40px e paginação 40px. Alvos em celular, tablet e tablet horizontal não ficam abaixo de 40px; desktop inalterado. |

### 2026-11-13 · Estética acadêmica em branco quente e refinamento integral do site

**22 alterações · 22 grupos**

O site passou à estética Warm Academic: fundo branco quente, painéis brancos, bordas finas e sombras leves formam um conjunto de tokens; títulos, corpo, botões, campos, cartões e diálogos compartilham hierarquia. A página inicial ganhou painel de estudos, sequência de estudo e ritmo dos últimos 7 dias, e o simulado ganhou folha de respostas. A barra de horário de menor tarifa da fila de IA passou ao cinza-esverdeado da referência. Refinados fórmulas, alinhamento em três formatos, cabeçalho móvel, filtro de fontes, numeração e recolhimento do histórico. Banco das quatro disciplinas: 1559 / 3522 / 1199 / 2883 = 9163. O centro de estatísticas usa erros locais, registros de revisão e simulados para exibir ritmo dos últimos 14 dias, comparação das disciplinas, causas e capítulos, com estado vazio explícito. Passaram 76 regressões, QA estrito, consistência, fórmulas, interação real em seis tamanhos e desempenho; fórmulas achatadas de economia foram restauradas em LaTeX e incluídas nos controles. Histórico README recolhido e sincronizado. Este bloco contém 22 itens / 22 grupos.

| Grupo | Atualização |
|---|---|
| **Sistema de design** | Todo o site adota Warm Academic: fundo branco quente, painéis brancos, bordas finas e sombras leves sob os mesmos tokens; cores auxiliares das quatro disciplinas somente para identificação e gráficos. Títulos, corpo, informações auxiliares, botões, campos, cartões e diálogos têm hierarquia fixa; tema escuro não usa preto puro. |
| **Painel de estudos** | Abaixo da saudação da página inicial, painel com total de erros, pendências, dominados, porcentagem de conclusão, sugestão de hoje, progresso das disciplinas, registros recentes, dias consecutivos, ritmo dos últimos 7 dias e entrada inteligente por IA, sem precisar navegar para decidir as tarefas do dia. |
| **Folha de respostas** | O simulado ganha folha de respostas com 27 números dispostos em alvos de toque de 34px; ao tocar, rola suavemente até a questão, destacando as respondidas. O topo conserva tempo restante, contagem de respostas e botão de entrega. |
| **Cores de horário fora de pico** | A fila de IA e a barra de tarifas de pico e fora de pico usam o cinza-esverdeado da referência do usuário (#B7C1AF); o pico mantém vermelho-tijolo. Legendas, trilhos e estado fora de pico durante todo o dia usam a mesma cor, sem dois verdes distintos. |
| **Frações em linha** | Fórmulas em linha não elevam mais a caixa de linha por comandos de exibição forçada. Antes de renderizar, usam frações comuns; fórmulas em bloco mantêm tamanho. Na busca de conceitos, dy/dx deixa de medir 21.7px e o parágrafo 49.1px, voltando à linha de base do texto. |
| **Pontuação** | A fórmula e a pontuação chinesa seguinte formam uma sequência indivisível math-tail; vírgula, ponto e dois-pontos não saltam sozinhos para a próxima linha. Fórmulas longas quebram como conjunto, sem deixar pontuação isolada no início. |
| **Alternativas suspensas** | As alternativas A．/B． em enunciados de erros usam flex md-option, com letra de largura fixa e corpo ocupando o restante. No simulado em andamento, exam-opt-text usa flex:1 e min-width:0, permitindo que enunciados longos e fórmulas quebrem naturalmente à direita sem isolar a letra. |
| **Modelo de caixa em linha** | No final de styles.css, regras consolidadas: .math-inline-scroll comum é inline; apenas .is-wide usa inline-block e rolagem horizontal. mrow/mstyle de MathML permanecem inline math; tamanho 1em sem conversão indevida em bloco por patches antigos. |
| **Linha de base em três formatos** | Banco, erros, simulado e busca de conceitos foram revisados página a página a 390 / 820 / 1440. Alternativas, enunciados, soluções e fórmulas compartilham linha de base; parágrafos usam text-wrap:pretty, evitando pontuação isolada e fragmentos de linha. |
| **Linguagem matemática** | Varredura estática de question / answer / standardSolution / detailedAnalysis / options nas quatro disciplinas não deixou LaTeX cru após excluir trechos matemáticos. Capítulos e subseções mantêm texto Unicode, sem $...$ não renderizado. |
| **Fórmulas de economia** | Expressões achatadas como x0.5, x1 e x2 na coleção e exercícios de livro de economia foram restauradas em LaTeX: função utilidade, quatro alternativas fracionárias e solução de WE-9116; função min e proporções de substituição de WE-9117; e mais 13 grupos de enunciados, alternativas ou soluções. Referências sem figuras removidas e A． suspenso nas respostas. |
| **Centro de estatísticas** | Nova visão Estatísticas: seis indicadores (total de erros, dominados e pendentes, tamanho do banco, modelos por tipo, revisão dos últimos 30 dias e simulados entregues); registros dos últimos 14 dias, comparação das disciplinas, distribuição de causas e capítulos e notas recentes. Dados lidos de erros, revisões e provas locais, sem números fixos. |
| **Estado vazio das estatísticas** | Sem registros de estudo, não mostra gráfico de barras vazio: registros, capítulos e notas de simulados oferecem explicação e próximos passos. Valores 0 preservam critérios reais, sem dados provisórios ou progresso fictício. |
| **Prevenção de regressões** | 76 testes, incluindo asserções de dados reais, estados vazios e integração da visão estatística. Consistência e compilação executam QA estrito, fórmulas, interação real em seis tamanhos e desempenho. Alterações posteriores de fórmulas, alternativas ou critérios estatísticos exigem a mesma suíte. |
| **Hierarquia visual** | Uniformizadas alturas de títulos, corpo, informações auxiliares, botões e campos, com espaçamento coerente de cartões e seções. As duas entradas da preparação final usam cartões de largura igual; configurações agrupam tema, idioma, IA e sincronização. Índice de capítulos em celular e tablet vira cartões verticais sem rolagem lateral. Tema escuro recebe tokens de fundo, painel, texto e borda, sem texto claro sobre fundo claro. |
| **Cabeçalho móvel** | Barra de celulares e tablets compactada: ocultam-se subtítulo duplicado da marca e ícones de tema e idioma; busca em linha própria. No início, texto de rodapé e ferramentas ficam em linhas separadas. A biblioteca de notas remove busca duplicada; no tablet, conteúdo inicial centralizado verticalmente, sem uma tela vazia antes do rodapé. |
| **Filtro de fontes** | O banco só mostra tipos realmente existentes na disciplina atual. Para Álgebra Superior, Análise Matemática e Geometria Analítica, não aparece Coleção com 0 itens; ao trocar de disciplina, fonte com 0 itens retorna a Todas. Início e resumo usam três fontes: questões do tipo de ingresso na pós-graduação, exercícios de livro e coleções. |
| **Numeração do guia** | O guia distingue dois sistemas: erros A / M / G / E, banco e modelos GA / MA / GE / WE. Exemplos e regras de incremento foram reescritos, sem declarar crescimento sem redução como regra absoluta. |
| **Histórico recolhido** | Os 8 grupos mais recentes ficam abertos por padrão, e o histórico permanece recolhido. As configurações informam Últimas atualizações no topo e abertas, histórico recolhido, sem dizer 6 grupos. |
| **Critérios de sincronização** | A faixa LOCAL FIRST e a descrição do servidor nas configurações dizem que os dados ficam no dispositivo por padrão e podem ser exportados/importados ou sincronizados após iniciar server.js local. Eliminada contradição entre sincroniza e não sincroniza. |
| **Sincronização do repositório** | O último bloco README foi alinhado palavra por palavra ao histórico no site; 19 versões até 2026-11-10 ficam em details. Corrigidos números de questões 109/115, registros de 30/57 itens, três resumos undefined e sete contagens históricas de grupos. |
| **Unificação de publicação** | GitHub Releases guarda um registro por data de conteúdo, sem exibir lado a lado tags antigas e registros separados do mesmo dia. README, CHANGELOG, histórico no site e Release usam o mesmo resumo. |

### 2026-11-12 · Auditoria integral e controles de qualidade

**13 alterações · 13 grupos**

Corrigido diálogo que permanecia aberto após confirmação de importação; completados 404/MIME estáticos, autenticação de API, SSRF e limites de corpo. Adicionados consistência de compilação, verificação byte a byte dos pacotes didáticos, seis tamanhos, ciclo de backup e desempenho, integrados ao CI. Passaram 71 testes.

| Grupo | Atualização |
|---|---|
| **Serviço estático** | Recursos estáticos ausentes retornam 404.html e status 404, sem substituir JS/CSS/imagens pela página inicial. Completados MIME de webmanifest, txt, xml e json; respostas estáticas e JSON incluem cabeçalhos nosniff, no-referrer, DENY e política de permissões. |
| **Segurança das interfaces** | Todas as rotas /api exigem autenticação, inclusive health. Mesmo sem NOTEBOOK_TOKEN, ligação fora de loopback gera senha aleatória. Endereços upstream de IA passam antes por verificação DNS e redes privadas; rejeitados localhost, redes internas e metadados de nuvem. Corpos superiores a 6MB / 26MB retornam 413 e desconectam. |
| **Isolamento do cache** | Service Worker ignora solicitações /api para evitar gravar estado privado e respostas de IA em Cache Storage. Cache offline mantém somente páginas estáticas e recursos públicos. |
| **Proteção dos dados** | Corrigido bug real em que confirmar a importação não fechava o diálogo e bloqueava configurações. Após concluir a mesclagem, os diálogos de conflito e importação fecham juntos; contagem anterior e posterior não diminui, dados existentes não são sobrescritos. |
| **Ciclo de backup** | Automação de navegador realizou ciclo real: adicionar questão do banco aos erros → salvar no editor → exportar gzip em configurações → descomprimir e verificar app / version / entries → reimportar → manter contagem e confirmar diálogo fechado. |
| **Consistência da compilação** | Novo controle de publicação exige mesma versão em root, dist e dist-pages, igualdade byte a byte de root e dist-pages, recursos estáticos iguais a src/static e HTML exportado alinhado à compilação atual. Qualquer divergência falha. |
| **Consistência dos pacotes didáticos** | Novo controle regenera skills.json e gzip a partir de skills/, compara byte a byte com o pacote existente e verifica se SKILL.md das quatro disciplinas e todos os arquivos de capítulo estão presentes e não vazios. Não confia só em artefatos cacheados. |
| **Interação no navegador** | Testes responsivos ampliados a seis viewports: 390×844, 360×800, 430×932, 834×1112, 1112×834 e 1440×1000. Cliques reais em disciplinas da abertura, fontes e subseções do banco, selecionar tudo/limpar no diálogo de capítulos do simulado, criar notas, configurações e histórico, não apenas capturas. |
| **Desempenho** | Novas regressões: FCP inicial 528ms, DOMContentLoaded 605ms, load 610ms, troca do banco 583ms e heap JS 27MB. Limiares nos scripts, CI falha se excedidos. |
| **Controles de CI** | GitHub Actions executa regressões, instalação de Chromium, compilação, consistência de publicação, validação dos pacotes, interação real em seis tamanhos, fórmulas e desempenho. Falha obrigatória impede a publicação. |
| **Verificação dos dados** | Auditoria conferida item por item: banco atual 1559 / 3522 / 1199 / 2883 = 9163; diferença da antiga linha de base 8940 é de 223 exercícios de coleção de economia adicionados em 11-12, não perda de 115 questões. GA-B0868 já inclui opção U\subset V; GA-B0157 já contém matriz A, vetor b e busca x1. |
| **Regressões de segurança** | Novas regressões no servidor: arquivo estático ausente 404, MIME do manifest, acesso fora de loopback sem senha 401, endereço de IA privado 400 sem chamada upstream, corpo de 7MB retorna 413 e servidor ainda responde normalmente. |
| **Prevenção de regressões** | 71 testes. O script de consistência do site ganhou controles de segurança do servidor e cache SW; controles de compilação e pacotes entram em npm run check. Alterações futuras de código, banco, pacotes ou configuração de build exigem a mesma suíte. |

### 2026-11-11 · Ampliação do banco e filtro por subseção

**24 alterações · 24 grupos**

Acrescentadas 343 subseções aos 55 capítulos das quatro disciplinas; banco, modelos, simulados e revisão final passaram a selecionar capítulo antes de subseção. Adicionadas 115 questões verificáveis (100 de economia, 12 de álgebra, 3 de análise), total de 8940. Passaram 66 testes.

| Grupo | Atualização |
|---|---|
| **Resposta em streaming** | Solicitações de IA usam streaming por padrão, compatível com choices[0].delta.content de OpenAI e content block delta de Anthropic. Ao receber o primeiro byte já chama o callback, acumulando texto por blocos. Resposta JSON comum ativa fallback; stream encerrado sem texto gera erro de resposta vazia, sem esperar silenciosamente o pacote inteiro. |
| **Progresso por campos** | Entrada inteligente calcula progresso pela ordem real de aparição de 21 campos JSON. Cada novo campo avança uma etapa e o último estima caracteres recebidos, entre 8–88%. Exibe Recebidos 5 / 21 campos · 27%; análise, gravação e conclusão avançam a 90%, 96% e 100%. |
| **Contagem de questões geradas** | A IA lê o array questions do stream e incrementa com cada questão completa; a questão em geração progride por caracteres recebidos, entre 5–87%. Exibe Recebidas X / N questões; fim do lote, mesclagem/deduplicação e validação da prova avançam a 92%, 96% e 100%. |
| **Contagem de correção** | A correção pela IA lê objetos por questão e avança de 70% a 97% conforme corrigidas, antes de gerar o resultado. A espera do primeiro lote fica entre 5–70% nas etapas reais, sem completar antes da hora ou manter porcentagem fixa após retorno. |
| **Contagem do OCR** | Reconhecimento estima caracteres da página pelos pixels do canvas e avança de 8% a 94% conforme caracteres reconhecidos no stream; exibe Reconhecidos X caracteres. O OCR de servidor continua sem streaming e fica em 8% até resposta, limitação documentada. |
| **Organização automática** | Organização automática, busca de conceitos por IA e complementação automática usam o mesmo streaming: primeiro byte 8%, campos como título, texto, capítulo e etiquetas avançam até 85%; após retorno 90%, só após gravação 100%. |
| **Porcentagem de fonte única** | Largura da barra, número à direita e aria-valuenow vêm do mesmo inteiro arredondado, sem divergência de largura 11.8% e texto 12%. Progresso não diminui, retrocessos ficam limitados, conclusão escreve explicitamente 100%. |
| **Prevenção de regressões** | Adicionados testes de campos em stream, contagem do array, consistência entre porcentagem e largura, bloqueio de retrocesso, cancelamento e resposta vazia. Total 66. Capturados em 390 / 820 / 1440 os estados 6% → 12% → 27% → 39%, com largura, texto e aria iguais, sem transbordamento nem erro de script. |
| **Linha de base das fórmulas** | Corrigido MathML em linha tratado como bloco de largura total. Elementos matemáticos usam inline math; fórmulas comuns compartilham altura de linha e base do corpo, matrizes, frações e índices não deslocam pontuação para uma linha isolada. Apenas fórmulas largas mantêm rolagem horizontal. |
| **Cifrões escapados** | Pares de delimitadores que o modelo escreveu como cifrão com barra invertida voltam a fórmulas comuns. Cifrões indevidos dentro de cases, pmatrix e similares são removidos primeiro. Moedas reais continuam exibindo o cifrão literal, sem vazamento de $ ou LaTeX cru. |
| **Barras invertidas do banco** | Corrigidos comandos LaTeX sem barra invertida no sexto capítulo de álgebra, GA-B0868 / GA-B0869 / GA-B0870 (U\subset V, v\in V, V=\mathbb{R}^2). Banco, simulado e erros deixam de mostrar Usubset, mathbb e comandos crus. |
| **Expressões em inglês** | Termos em inglês nas explicações, como one-sided derivative, não são convertidos em fórmulas pelo scanner de matemática sem delimitador; hífen não é renderizado como menos e palavras não viram itálico. |
| **Controles de dados** | QA e compilação verificam comandos sem barra invertida. Frases em inglês, delimitadores, largura e linha de base continuam cobertos por regressões, total 66, impedindo retorno dos problemas às páginas. |
| **Linguagem de matrizes** | Acrescentado nome de matriz em 599 enunciados: Seja $...$ passa a Seja $A=...$, em que $...$ a em que a matriz dos coeficientes $A=...$. Após ponto final, posto, autovalor, determinante e resto passam a pedido após vírgula; evita frases truncadas Seja [matriz]. O posto… QA e compilação ganham controle permanente contra ausência de nome e pergunta após ponto final. |
| **Índices de coleções** | Dois pacotes didáticos incluem fontes de coleções: advanced-algebra ganha mapa capítulo/seção e índice de métodos de Exercícios selecionados e soluções detalhadas de Álgebra Superior; mathematical-analysis ganha mapa volume/página e tipos dos 6 volumes, 1,401 páginas, de Demidovich. Ambos indicam digitalização das páginas e OCR apenas para localizar, sem afirmar inclusão de todas as questões originais. |
| **Inserção de questões** | 115 questões verificáveis: questões de livro de determinantes GA-TX048/049/050 e GA-9001–GA-9009, análise MA-TX070/071/072 e alternativas únicas do banco complementar de economia WE-9001–WE-9100. Total 8940 (1559 / 3522 / 1199 / 2660), 590 de livro; campos, início de solução, unicidade entre quatro alternativas e classificação passaram QA estrito. |
| **Índice de subseções** | Mapas a partir dos sumários dos quatro livros: álgebra 10 capítulos 72 seções, análise 23 capítulos 81 seções, geometria 6 capítulos 44 seções, economia 16 capítulos 146 seções; total 55 capítulos 343 seções. Cada capítulo mantém Geral e outros como fallback; nomes exibidos sem estrelas ou crases. |
| **Seleção vinculada** | Banco, modelos, diálogo de capítulos do simulado e revisão final usam seleção em cascata: menus ou caixas de subseções aparecem só após escolher capítulo, listando subseções com questões. Alterar capítulo redefine subseções; contagem e estado vazio atualizam juntos, sem transbordamento em celular, tablet ou desktop. |
| **Ampliação do banco** | Limpas 100 questões de alternativa única do banco complementar de economia (WE-9001–WE-9100, 16 capítulos, respostas e explicações originais preservadas). Revisadas 9 questões discursivas dos exercícios de determinantes do segundo capítulo de álgebra (GA-9001–GA-9009, regra de Cramer, polinômios de interpolação e determinantes de Vandermonde). Enunciado, solução, conceito e erros frequentes seguem campos padrão. |
| **Limites mínimos de quota** | QA estrito, compilação, consistência e auditoria Python mudam de igualdade exata com total antigo / exatamente 10 por grupo / exatamente 15 por categoria de capítulo para mínimos. Novas questões não falham devido a quotas antigas, mas ainda são exigidos totais, valores por disciplina, 10 por grupo e cobertura mínima dos dez tipos. |
| **Reorganização do repositório** | README move Código-fonte, compilação e código aberto para depois de Notas técnicas e antes de Feedback. Contagens atualizadas para 590 exercícios de livro e 8940 total, links do código-fonte e SHA256SUMS para v2026.11.11, capturas iniciais e de interface 20261111, regressões 66. |
| **Alvos de toque** | Entradas cruzadas Revisão final / Notas têm no mínimo 34px no desktop, 38px em tablet e 40px no celular; link Consultar guia e exemplo da disciplina 34 / 40px; fechar diálogo e notificação 34 / 40px. |
| **Tamanho auxiliar** | Etiqueta LOCAL FIRST, números e contagens de capítulos dos modelos e etiquetas D1/3/7/15/30 do guia passam a 10px. Índices MathML continuam definidos pela fórmula, sem ampliá-los como texto pequeno. |
| **Conferência do histórico** | Conferidos os registros e dias de compilação de 20 datas: 11-11 guarda um único bloco, sem segundo bloco no mesmo dia. Histórico 11-10 e anterior mantém condições daquele dia, sem atualizar para contagens atuais; GitHub Releases mantém uma entrada por data. |

### 2026-11-10 · Retorno ao visual anterior e acabamento nos três dispositivos

**22 alterações · 22 grupos**

Paleta e diagramação retornaram a 2ea474da: papel bege quente, realce vermelho-tijolo, saudação com serifa e sombras nos cartões; preservado o progresso real da entrada inteligente, geração e correção por IA, importação/exportação de notas e OCR; refinados os controles de toque e tamanhos de fonte nos três dispositivos. Passaram 57 testes.

| Grupo | Atualização |
|---|---|
| **Tabelas da norma** | Corrigida a divisão errada de linhas das tabelas: o scanner de fórmulas sem delimitador interpretava barras verticais entre células e «2–4» como fórmulas, colocando Informações do registro na coluna de requisitos e deixando vazia a de posição na página. As linhas completas passam ao renderizador de tabelas Markdown, alinhando as três colunas; fórmulas nas células continuam em linha. |
| **Barra superior móvel** | A barra da disciplina em celulares e tablets não permanece mais inteira fixa: marca, busca, troca de disciplina, abas e acesso à revisão final / biblioteca de notas acompanham a rolagem. A leitura não fica encoberta por uma barra de 150–234px; desktop mantém navegação fixa. |
| **Destaques das notificações** | Contagem de «3 itens» passa a «3 destaques», distinta dos 28 itens / 28 grupos do corpo. A assinatura inclui notifyItems; alteração de texto de um grupo no mesmo dia emite nova notificação sem repetir grupos antigos. O instantâneo só é salvo após envio real, evitando repetição ao atualizar a página. |
| **Revisão final** | A primeira tela não repete data, duração e número de materiais; dados ficam no formulário de configurações e painel de materiais. O estado vazio não repete os acessos superiores Selecionar erros / Selecionar questões do banco; sem data definida não fica um travessão isolado. |
| **Texto das configurações** | Tamanho atual passa a Tamanho da disciplina atual, evitando confusão com o total do site; removido rótulo v1, que podia parecer versão do produto. A primeira saudação passa a Bem-vindo ao caderno de erros das quatro disciplinas. |
| **Toque e legibilidade** | Ícones da barra superior e rodapé no celular ficam em 40×40px, tablet e desktop em 36px; limpar filtro, disciplina da revisão final, troca de disciplina e copiar modelo têm pelo menos 34–40px, ações secundárias ficam em 34px, eliminando alvos pequenos de 25–32px. Subtítulo da marca, rótulos do rodapé e estados passam a 10.5–11px. |
| **Cartões do banco** | Quando o título já inclui questão objetiva, de preenchimento ou discursiva, o lado direito não repete a etiqueta do tipo. Se o título não o inclui, a etiqueta permanece, sem afetar filtros e classificação. |
| **Calibração do histórico** | Corrigido caractere de retrocesso corrompido no registro 11-02, ajustando contagem antiga de geometria a 900 e «2751 questões» a 2750, alinhando ao mesmo bloco 8352 = 1500 + 3450 + 900 + 2400. Reescrita nota README de 11-08, removendo a afirmação contraditória de que o bloco de 57 itens só mostrava 30 e excluía acessibilidade. As seções Estrutura do código, Linguagens e ferramentas e Código-fonte, compilação e código aberto foram reunidas nesta última, eliminando instruções repetidas de licença, compilação e execução local. |
| **Consolidação de Releases** | GitHub Releases mantém um bloco completo por data, tags somente com data: 11-09 v2026.11.09, 11-08 v2026.11.08 e 10-25 v2026.10.25. Releases e tags com sufixos -2…-10 foram limpos e não aparecem mais na página. |
| **Prevenção de regressões** | Adicionados testes de barras verticais de tabelas, assinatura de notificações, cores e saudação, resumo repetido da revisão final, barra móvel e diagramação nos três dispositivos. QA estrito, consistência do site e verificações 390 / 820 / 1440 executam juntos. |
| **Retorno da paleta** | Restaurado conforme 2026.11.10-2ea474da o papel bege quente, realce vermelho-tijolo, sombras e níveis decorativos em todo o site. Removidos papel frio, realce verde-escuro, títulos sem serifa e sobreposições que retiravam sombras. |
| **Restauração da saudação** | Página inicial volta a variar saudação e nome do usuário por hora: madrugada, manhã cedo, manhã, meio-dia, tarde, entardecer, noite e noite avançada têm textos próprios; o título não é fixo. Nome informado nas configurações aparece na saudação. |
| **Restauração das boas-vindas** | Diálogo inicial volta ao visual quente, ícone de selo circular, cartões de serviços, explicações e botões Explorar / Ir às configurações, sem diagramação fria ou rótulos ingleses. |
| **Restauração dos ícones** | Marca, ferramentas do rodapé, sino, botão fechar, cores de realce e estados voltam ao sistema quente de 2ea. Contornos frios e seleção verde-escura desaparecem. |
| **Nova revisão nos três dispositivos** | Em 390 / 820 / 1440, conferidos saudação inicial, boas-vindas, erros, banco, modelos, normas, notas, revisão final e histórico: visual quente consistente, sem rolagem horizontal nem erros de script. Barras de progresso real preservadas. |
| **Texto da noite avançada** | Título de acesso às disciplinas muda por hora: às 23:00–05:00 exibe De qual disciplina quer continuar amanhã?; durante o dia mantém Por qual disciplina quer começar? À noite não recomenda descanso e exige início imediato ao mesmo tempo. |
| **Hierarquia tipográfica** | Tamanhos auxiliares uniformizados: subtítulo da marca 10.5px; dicas e contagens iniciais, contagem dos filtros e etiquetas de troca de disciplina 11px; selo de notificação 10px e rótulos de seções das notas 10px, evitando texto ilegível de 8.5–9.5px. |
| **Orientação da revisão final** | No estado vazio dos materiais, No canto superior direito da página passa a No topo da página, consistente com o acesso móvel e sem instrução espacial de desktop para celular. |
| **Progresso real** | Cartões de tarefas longas de entrada inteligente, geração e correção por IA, importação/exportação de notas e OCR passam a usar dados reais: se houver total, mostram concluído / total; caso contrário, apenas indicador de atividade, sem inventar percentuais fixos como 33% e 67%. |
| **Espera em tempo real** | Tempo de espera começa ao enviar a solicitação e atualiza a cada 250 ms, com resolução de décimo de segundo (ex.: Aguardando há 5.2 segundos). Ponto de atividade pulsa, fase e texto mudam com callbacks reais, sem texto de carregamento estático. Hora do título de notificação adicional no mesmo dia usa fuso local em vez de UTC. |
| **Avanço por questão** | Geração por IA acumula questões retornadas em cada lote, exibindo Geradas 6 / 27 questões e solicitando o próximo lote. Correção por IA verifica questão a questão após resposta do modelo e libera quadros de renderização; barra e etapa acompanham a verificação, indo ao resultado somente ao concluir. |
| **Controle de progresso** | Novos testes de tarefas longas proíbem percentuais fixos, exigem precisão de 0.1 segundo, conclusão explícita e remoção da sobreposição ao cancelar. Em 390 / 820 / 1440, painel não transborda nem cobre o botão de cancelamento; total de testes sobe para 57. |

### 2026-11-09 · Tarefas longas, fórmulas e linguagens

**28 alterações · 28 grupos**

Além das notificações, simulados, tarefas longas e filtros existentes, foram corrigidas fórmulas e formatação numérica. As estatísticas de linguagens do repositório voltam do arquivo gerado único ao código-fonte: o arquivo de 15MB é marcado como linguist-generated, com auditoria/empacotamento Python executáveis, verificação completa Shell, entrada Makefile e controle de linguagens. Este bloco contém 28 itens / 28 grupos; passaram 51 testes, QA estrito, consistência do site e verificações nos três dispositivos.

| Grupo | Atualização |
|---|---|
| **Marcar tudo como lido** | A barra de ferramentas das notificações troca Limpar tudo por Marcar tudo como lido: só marca as não lidas, sem apagar notificações. Quando todas estão lidas, o botão desabilita automaticamente e exibe Nenhuma notificação não lida. |
| **Posição do selo** | Corrigido número vermelho isolado no canto superior direito da página inicial no celular, tablet e computador: o botão de notificações volta a ser a referência de posição e o selo retorna ao canto superior direito do sino, não da página inteira. |
| **Diagramação das atualizações** | Notificação expandida passa a três níveis: data/título, resumo e cartões de grupos. Cada atualização tem número, nome do grupo e texto, sem aglomerar tudo em um parágrafo. Lista mostra apenas resumo ou primeiro item; expansão mostra todo o texto. Título não passa mais pelo renderizador de fórmulas e preserva espaços ao redor de «·». |
| **Repetição das regras** | Após escolher capítulos no banco padrão, entra diretamente em Questões preparadas sem abrir primeiro as regras do candidato; ao clicar Iniciar simulado, abre as regras uma única vez, exigindo concordância antes do início. |
| **Texto das regras** | Primeira frase das regras do banco padrão passa a indicar correção local por respostas padrão, não Correção inteligente por IA. Esclarece que não reconhece manuscritos e respostas manuscritas podem receber conservadoramente 0 ponto. Resultado preserva soluções padrão e pontos principais. |
| **Progresso de tarefas longas** | Novo cartão unificado no canto inferior direito com título, segundos de espera, fases, progresso real e contagem. Conclusão, falha e cancelamento alteram botões e estados; se o total for incerto, mostra apenas indicador de atividade, sem inventar percentuais. |
| **Entrada inteligente** | Entrada de erros avança por 4 fases: organizar questão → solicitar à IA → gravar registro → concluir, exibindo fase N / 4 e tempo de espera real em vez de texto genérico de geração. |
| **Geração e correção** | Geração por IA avança por questões geradas / total; correção por IA avança por 4 fases: ler respostas → corrigir por IA → conferir cada questão → gerar resultado, exibindo fase N / 4 e descrição atual. |
| **Importação e exportação de notas** | Importação de PDF por página, importação de arquivos por arquivo, exportação em lote por página e salvamento de digitalização por página exibem concluído / total. Quando total é desconhecido, usa indicador de atividade sem percentuais fictícios. |
| **OCR de digitalização** | Reconhecer texto da página atual entra no cartão de tarefa longa, avançando por preparar imagem → reconhecer texto → gravar resultado, com segundos reais de espera e número de caracteres reconhecidos. É cancelável; falha mantém erro e o cartão fica sobre o diálogo de digitalização, sem ser encoberto. |
| **Tradução e complementação** | Tradução por IA, pesquisa de conceitos por IA e complementação automática entram no mesmo cartão: exibem fase real, concluído / total e segundos de espera, encerrando corretamente em conclusão, falha e cancelamento. |
| **Cancelamento e prevenção** | Botão de cancelamento interrompe a solicitação correspondente; falha mantém mensagem de erro e botão fechar. Adicionados testes de integração de progresso, estado determinado/indeterminado, cancelamento, cartão dentro de diálogo e diagramação nos três dispositivos, total 51. |
| **Fórmulas em linha** | Corrigidas fórmulas curtas no meio de frases tratadas como blocos: fórmulas comuns de uma linha entre $$...$$ voltam à linha; só matrizes, funções por partes, derivações multilinha ou fórmulas longas ficam em bloco, sem quebras antes e depois das fórmulas comuns. |
| **Listas e pontos principais** | Corrigido scanner de fórmulas sem delimitador que engolia marcadores de listas Markdown: pontos principais, erros frequentes e itens iniciados por «-», «*» ou «1.» voltam a listas separadas, sem virar um parágrafo. Fórmulas curtas compartilham a linha de base do texto. |
| **Restrições de prompts** | Prompts de entrada inteligente e geração por IA passam a exigir frases completas em cada points / pitfalls, fórmulas em linha por padrão e proibição de símbolos ou metades de equações em linha isolada. Conteúdo existente não é alterado. |
| **Revisão nos três dispositivos** | Em 390 / 820 / 1440, conferidos erros, banco e simulados: fórmulas em linha, sem transbordamento horizontal ou erros de script. Novos testes de listas, fórmulas curtas, matrizes e fórmulas longas, total 51, evitam recorrência. |
| **Preservação de espaços** | Corrigido scanner de fórmulas sem delimitador que removia espaços nas extremidades do texto comum. Mantidos espaços entre chinês e inglês, números e caracteres chineses e ao redor de barras. Resumos, atualizações e soluções não exibem junções como «Markdown列表» ou «19项/ 19组». |
| **Limpar filtros** | Barras de filtros de erros, banco e modelos ganham Limpar filtros: restaura de uma vez capítulos, tipos, formatos, modelos, dificuldade, data, estrelas, ordenação e origem. Sem filtros o botão fica desabilitado; contagem de resultados exibida e anunciada de modo acessível. |
| **Origem do banco** | Banco ganha três filtros: Todas as origens / Questões do tipo de exame de pós-graduação / Exercícios de livro. Combinam com capítulo e tipo, exibindo contagem atual. Estado salvo em versões antigas é completado com Todas as origens; acesso a partir de modelos ou conhecimentos não herda origem antiga. |
| **Prevenção nos filtros** | Novos testes de limpar filtros, origem, capítulos de modelos e migração de estado antigo, total 51. Em 390 / 820 / 1440, as três barras são conferidas sem transbordamento, com estado desabilitado correto e sem erros de script. |
| **Normalização de títulos** | Corrigidos títulos sem espaço como «##标题» e «###标题» exibidos literalmente: espaço é inserido antes de renderizar; subseções da base de conhecimentos são separadas corretamente; níveis de títulos, índice e ordem do texto permanecem consistentes. |
| **Negrito em chinês** | Corrigido negrito que falhava em texto chinês imediatamente seguinte, como «**用途1：…。**定义»: marcador de fechamento seguido por caracteres ou pontuação chinesa ainda é reconhecido; ** em fórmulas não é alterado. |
| **Preservação de fórmulas longas** | Corrigidas fórmulas em linha de demonstrações longas removidas por serem interpretadas como cifrões inválidos: preserva expressão inteira, sem perder parêntese esquerdo ou símbolo λ nem separar o ponto final em outra linha. Fórmulas ainda permitem rolagem horizontal. |
| **Alternativas do banco** | Corrigida alternativa A de GA-B0328 e GA-B0388: quebra de linha fora escrita como comando inválido, exibido como barra invertida e y. Convertida para duas linhas cases padrão; resposta permanece D, consistente com as demais alternativas. |
| **Frases repetidas e controles** | Removidas 60 ocorrências de frases repetidas no final das soluções. QA e compilação ganham regressões de comandos inválidos com três barras invertidas, frases repetidas, títulos sem espaços e negrito chinês. Passaram 42 regressões Markdown e todos os 51 testes. |
| **Linguagens do repositório** | Arquivo gerado único index.html de 15MB marcado como linguist-generated. GitHub Languages passa a contar template de página de 32KB, código JS, CSS, Python, Shell e Makefile; não mostra mais só HTML / JavaScript / CSS. |
| **Ferramentas** | Adicionados scripts executáveis de auditoria do banco e empacotamento de release em Python, verificação completa em Shell e entrada Makefile: python tools/audit_bank.py --strict-difficulty, python tools/package-source.py --all, bash tools/check.sh e make check executam diretamente, sem depender de diretórios locais do autor. |
| **Controle de linguagens** | Novos testes exigem seis tipos de código-fonte: HTML, CSS, JavaScript, Python, Shell e Makefile; Python com pelo menos 12KB e arquivo único marcado como gerado. npm run check e CI executam juntos, impedindo regressão das estatísticas para HTML isolado. |

### 2026-11-08 · Fórmulas, página de respostas e progresso

**57 alterações · 57 grupos**

Sobre os 54 itens existentes de 8 de novembro, acrescentados 3 itens de progresso real de IA: entrada inteligente, geração e correção exibem fases e tempo de espera reais; geração avança conforme questões geradas. Cancelar geração interrompe a solicitação sem entrar indevidamente nas regras do candidato; correção cancelável pode retornar às respostas padrão. Total de 57 itens / 57 grupos; passaram 40 testes, QA estrito e consistência do site.

| Grupo | Atualização |
|---|---|
| **Progresso real** | Entrada inteligente de erros, geração de questões e correção por IA usam barra de progresso real. Geração avança por questões geradas e total; entrada e correção exibem fase e tempo reais. Se o total for incerto, não mostra percentuais inventados, mas Etapa N / M. |
| **Cancelamento e exceções** | Cancelar geração por IA também interrompe solicitação de rede; resultados atrasados não abrem regras do candidato. Cancelar correção por IA recorre às respostas padrão. Objeto vazio ou campos ausentes na resposta não causam falha por propriedade null. |
| **Controle de progresso** | Novas regressões do componente, integração dos três fluxos, cancelamento de geração e correção vazia; fonte publicada não contém ganchos de depuração. Total 40 testes, QA estrito e consistência previnem recorrência. |
| **Barra inicial** | No celular e tablet, os quatro acessos a histórico, idioma, configurações e notificações voltam da barra flutuante ao rodapé em linha, com quebra conforme conteúdo, sem cobrir cartão de revisão final ou subtítulo. Alvos de toque de 36px e foco de teclado preservados. |
| **Consolidação de registros** | Os três blocos de 2026-11-08 foram reunidos: leitura de notificações, interface uniforme e correções de auditoria exibem os 57 itens juntos, preservando grupos válidos como acessibilidade. Removidos grupos duplicados e contagens intermediárias (28/30 testes, 203/287 arquivos); fica só estado final. Datas históricas não são reescritas pela data da compilação. |
| **Controle de datas** | Removida lógica que forçava data do primeiro bloco à data de compilação. QA exige um bloco por dia, nenhuma data futura e contagens por bloco de README/CHANGELOG; duplicação de dia ou data futura bloqueia compilação. |
| **Selos do repositório** | Os nove selos do README usam nove cores distintas (laranja, vermelho, verde, azul, âmbar, roxo, magenta, ciano, cinza-azulado). RELEASE aponta à tag desta versão e VERSION ao número desta compilação, evitando selos vizinhos da mesma cor. |
| **Revisão nos três dispositivos** | Em 390 / 820 / 1440, todas as rotas da página inicial, visão geral, erros, modelos, banco, normas, notas, revisão final e histórico foram revistas. Barra inicial sem sobreposição, sem transbordamento horizontal nem erros de script; fórmulas largas mantêm rolagem horizontal em bloco. |
| **Artefatos de release** | Reconstruídos dist, dist-pages, 四科错题本.html, ZIP estático, source.zip e SHA256SUMS. Captura de histórico usa 20261108e; referências do README e Release sincronizadas à mesma compilação. |
| **Sincronização documental** | README, CHANGELOG e GitHub Releases gerados do mesmo registro: bloco novo de 57 itens / 57 grupos totalmente expandido, blocos antigos preservados. Contagens, links, capturas e compilação online conferidos. |
| **Base de testes** | Novas regressões do componente e cancelamento abrangem progresso determinado/indeterminado, integração dos três fluxos, interrupção da geração e correção vazia. Total 40, com QA estrito e consistência. |
| **Lista de renderização permitida** | Corrigido Markdown que engolia texto e tags escapadas separadas como fórmulas: preserva tags em linha, como negrito e itálico, e sinais angulares literais. Tags desconhecidas são desembrulhadas mantendo texto; scripts, iframes e outras tags perigosas removidos por inteiro. Novas regressões. |
| **Renderização de tabelas** | Linhas de tabela não são envoltas como fórmulas sem delimitador $...$; tabelas Markdown do banco, erros e notas são renderizadas como tabelas e fórmulas nas células continuam em linha. |
| **Acessibilidade** | Abas de disciplina recebem role="tablist" e aria-label. Marca e entrada inicial têm aria-label igual ao texto visível. Em tema claro --faint passa a #5f665c e no escuro a #9aa091, atingindo contraste. |
| **Repetição do PDF** | Falha de carregamento da biblioteca PDF não fica mais em Promise de erro em cache; após falha de rede pode tentar novamente sem atualizar a página. |
| **Senha da rede local** | node server.js --lan, sem NOTEBOOK_TOKEN, gera senha aleatória, imprime-a e inicia em modo seguro por padrão. Solicitação sem senha recebe 401. |
| **Isolamento de credenciais** | Servidor local não lê credenciais de ~/.dsh por padrão; só reutiliza se ALLOW_DSH_CREDENTIAL_REUSE=1 estiver explícito, evitando configurações não autorizadas silenciosas. |
| **Faixa de impressão** | LOCAL FIRST não é impresso no papel. Log de inicialização muda Caderno de erros de três disciplinas para Caderno de erros de quatro disciplinas. |
| **Backup enxuto** | Backup por padrão só contém erros do usuário, modelos/banco próprios, notas e configurações. Não inclui 8825 questões nem 118 modelos internos; importação não reverte banco interno. Schema de backup sobe para v4. |
| **Skills na compilação** | Skills das quatro disciplinas são lidas preferencialmente de skills/ do repositório; compila mesmo sem SKILLS_ROOT. Clone limpo não depende da pasta pessoal do autor. |
| **Cache offline** | Novo service worker armazena página após primeiro acesso bem-sucedido; atualização sem rede retorna à última página aberta com sucesso. Hospedagem estática mantém prioridade da rede. |
| **Recursos estáticos** | Adicionados robots.txt, sitemap.xml, manifest.webmanifest, favicon.svg, 404.html e metadados canonical/og/twitter; compilação e publicação copiam esses arquivos. |
| **Rota desconhecida** | Links #/ inexistentes não ficam silenciosamente parados: mostram A página apontada pelo link não existe e ajustam o endereço à página inicial ou visão geral da disciplina atual. |
| **Contagem de modelos** | Contagem inicial e visão geral igualam biblioteca de modelos, incluindo os criados pelo usuário. Entrada de economia deixa de fixar 16 modelos. |
| **Aviso de chaves** | Área API Key nas configurações esclarece que chaves ficam no localStorage local, são excluídas do backup e precisam ser preenchidas de novo ao trocar de dispositivo. |
| **Descrição de idiomas** | README não diz mais «10 idiomas internos»: chinês simplificado interno, tradicional parcialmente interno e os outros 8 exigem IA configurada. Selo muda para Chinês + IA. |
| **Scripts de QA** | Três scripts passam a portas dinâmicas e servidor temporário, fechando automaticamente boas-vindas e gravando sementes isoladas. Chaves de cache i18n lidas do código; script de fórmulas deixa de depender de Python. |
| **Ritmo dos cabeçalhos** | Cabeçalhos da página inicial, visão geral, erros, banco, modelos, normas, notas e revisão final são alinhados: título, subtítulo e ações alinhados pela base no desktop, verticais no tablet e celular. Subtítulo com largura limitada; quebra de botões não comprime título, divisória coincide com começo do corpo. |
| **Largura das notas** | Biblioteca de notas no desktop retorna à largura de outras páginas, sem estante e cartões de conhecimento ocuparem toda a tela. Texto, etiquetas e rodapé dos cartões têm níveis de fonte; celular retorna a uma coluna. |
| **Segmentação da revisão final** | Opção selecionada Gerar prova simulada / Fazer simulado ganha barra colorida à esquerda, fundo claro e foco de teclado; não selecionada tem contraste reduzido. Celular mantém coluna única. |
| **Granularidade do histórico** | As 12 entradas longas de 11-02 são separadas em 26 grupos: revisão final, prova simulada, simulado, preenchimento, fórmulas em documentos, validação de pontuação máxima, quebras em exportação, retenção de exclusão, ampliação do banco, tipos de questões, limpeza de tipos, reconstrução do banco, diagramação de notas, pontuação de respostas vazias, dificuldade e enunciado de resultado, respostas objetivas, montagem aleatória, correção por IA, pesquisa de conceitos, fórmulas/manuscritos, disciplinas/skills, caminhos de origem, código aberto, diagramação nos três dispositivos e consistência do repositório. Os três blocos de 11-08 são consolidados sem repetição de data. |
| **Limpeza histórica** | Removido parágrafo repetido depois da tabela de 11-01. Títulos de 10-30 seguem Data · Tema. Três blocos 11-08 consolidados, apenas estado histórico final, sem alterar datas por compilação. |
| **Diagramação do repositório** | Captura 20261108c do README move para a versão correspondente, não no fim do bloco 10-31. Quota explicada como base 8352 por capítulo, 1–5★, 10 questões objetivas/de preenchimento/discursivas por grupo; 575 de livro são suplemento, não contam na quota. Larguras de configurações de tablet/desktop especificadas em 780 / 860. |
| **Controle de histórico** | qa-site-consistency lê registros, confronta data, título, itens, grupos e linhas de tabela do README por bloco, e verifica captura recente no bloco correspondente. Inconsistência ou captura ausente faz compilação falhar. |
| **Nova revisão nos três dispositivos** | Em 390 / 820 / 1440, revistos início, visão geral/erros/modelos/banco/normas das quatro disciplinas, notas, revisão final e histórico. Sem transbordamento horizontal nem erros de script; fórmulas longas mantêm rolagem horizontal em bloco. |
| **Leitura de notificações** | Abrir painel não marca tudo como lido. Somente abrir uma notificação marca aquela; fechar painel não altera contagem, selo reduz apenas após leitura real. |
| **Texto visível** | Removidos aria-label divergentes do texto visível em marca e link móvel de marca; usa dica title. Texto claro do acesso ao repositório passa a 10.5px e textos pequenos de 9–9.5px a 10px. |
| **Reclassificação de questões** | 150 questões de álgebra com prefixo de aplicação genérico e sem contexto real passam a cálculo; 100 de análise de erros sem sinais de diagnóstico passam a cálculo. Títulos e categorias sincronizados, preservando 8825 / 55 / 825 e 10 questões por grupo. |
| **Controle de qualidade** | QA, build e tests passam a exigir que aplicações não tenham prefixos de contexto fictício, análise de erros em álgebra contenha sinal de erro/diagnóstico e título de questões que não são de livro corresponda a category; qualquer falha impede compilação ou testes. |
| **Pacote de fontes** | source.zip reconstruído da árvore atual, excluindo node_modules, dist, backups, debug e artefatos gerados; inclui SHA256SUMS. Após extrair, npm ci, 40 testes, compilação e QA estrito passaram. |
| **Limites do registro** | Análise inicial do arquivo único de 14.9MB, campos internos verification/relatedEntries vazios e alguns templateId vazios são limites estruturais/de dados. Não são apresentados como corrigidos e permanecem documentados nos limites do README. |
| **Deduplicação de avisos** | Toast idêntico já na tela não é empilhado de novo: corrupção de armazenamento ou recuperação bloqueada mantém apenas um aviso, sem inundação causada por gravações seguidas. |
| **Preenchimento de alternativas** | Ao adicionar questão do banco aos erros, preserva alternativas A–D com linhas em branco; detalhes não ficam só com enunciado e fórmulas das alternativas objetivas são renderizadas. |
| **Delimitação de fórmulas** | Aritmética sem delimitadores em texto chinês, como 1/n < b-a, não vira texto comum. Cifrões, índices Unicode, lim e frações chinesas normalizados; varredura de 92837 campos do banco, erros e simulados com raw=0 e token de fórmula=0. |
| **Diagramação MathML** | MathML passa de display:inline a display:inline math e descendentes recuperam revert. Frações, matrizes e índices não são comprimidos à altura de linha de texto 15px; fórmulas e números voltam à mesma linha de base. |
| **Separação de subitens** | Subitens (1)(2)… em provas e soluções ganham parágrafos próprios, com espaçamento normal entre fórmulas longas. Em celular, fórmulas largas rolam no próprio bloco sem deslocar a linha seguinte. |
| **Matrizes e pontos principais** | Corrigidas 3 questões de análise com separadores de linha ausentes em vmatrix. Limpas 62 ocorrências de crases ímpares nos pontos principais e 7 operadores soltos no final; não há mais fórmulas truncadas. |
| **Títulos do banco** | Removido sufixo repetido «· N★» de 2400 títulos de economia. Estrelas só aparecem no selo; título não quebra por renderizador de fórmulas. |
| **Terminologia matemática** | Em 6 ocorrências de análise matemática, «Archimedes 性» passa a «阿基米德性» (propriedade arquimediana); corrigida separação de frases em 4 ocorrências de «由 阿基米德性». |
| **Ações nos três dispositivos** | Botões de banco e erros no celular usam grade de duas colunas; Copiar Markdown não fica isolado. Em 390 / 820 / 1440, matrizes, frações e subitens de banco, erros e simulados revistos. |
| **Controle de fórmulas** | Novas regressões: aritmética sem delimitador em chinês, datas e IDs de banco não envolvidos incorretamente, alternativas preservadas em erros, caixas MathML e duas colunas móveis. Total 40 testes, junto a QA estrito e consistência. |
| **Barra fixa de altura constante** | Barra informativa da página de respostas tem invólucro fixo de altura constante: tempo, contagem e botão Entregar visíveis em qualquer posição da prova, sem voltar ao topo. Altura reservada fixa, corpo não salta quando a barra muda. |
| **Recolhimento inteligente** | Após rolar para baixo mais de uma tela, barra fica estreita. Rolagem para cima no meio mantém barra estreita; só ao voltar ao topo restaura barra larga. No topo sempre exibe informações completas. |
| **Interação no desktop** | Ao passar o mouse sobre barra estreita, expande; ao sair da larga, recolhe. Clique em ambas alterna. Entregar e Sair temporariamente não disparam alternância acidental; posição de rolagem preservada. |
| **Interação tátil** | Celular/tablet expandem barra estreita com toque e recolhem com novo toque; arrastar para baixo sobre a barra expande sem rolar prova ao topo. Posição de rolagem e toque mantêm estabilidade. |
| **Prevenção de cintilação** | Removidas transições de altura, padding e espaçamento; invólucro de altura fixa. Ao trocar idioma ou ter título/botão longo, mede altura de novo e permite quebra adequada; barra estreita não transborda nem alterna repetidamente. |
| **Controle da página de respostas** | Novas regressões de posição fixa, invólucro constante, proteção do topo, restauração larga só no topo, mouse/clique desktop e toque/arrasto. Testados 390 / 820 / 1440 e dez idiomas, sem transbordamento horizontal nem erros de script. |

### 2026-11-07 · Diagramação geral e calibração do repositório

**9 alterações · 9 grupos**

Corrigidos títulos do banco que tratavam número do capítulo e estrelas como fórmulas, completada hierarquia de títulos de banco, modelos e erros. Conferidos os registros de 16 datas, removendo frase futura de 11-05 que citava 11-06. Sincronizados README, CHANGELOG e referências às capturas. Revistas diagramação e rolagem de fórmulas no celular, tablet e computador.

| Grupo | Atualização |
|---|---|
| **Títulos do banco** | «· 2★» nos títulos de economia não é mais separado em três linhas pelo renderizador de fórmulas. Títulos do banco saem como texto puro; título principal simplificado a Banco de questões e subtítulo indica Questões do tipo de exame de pós-graduação + exercícios de livro. |
| **Hierarquia dos títulos** | Banco, biblioteca de modelos e lista de erros recebem títulos de segundo nível ocultos visualmente; subseções dos capítulos dos modelos passam de h5 a h4. Tamanho visual inalterado, leitores de tela e estrutura têm ordem mais coerente. |
| **Datas do histórico** | Conferidos registros de 16 datas em relação à data de compilação. Removida de 11-05 a frase futura referindo-se a 11-06; cada bloco histórico descreve apenas o estado daquele dia. |
| **Documentos do repositório** | README, CHANGELOG e README no GitHub sincronizam bloco 11-07 com 9 itens / 9 grupos; nove selos conferidos um a um com cores todas distintas, referências de captura unificadas em 20261107. |
| **Nova revisão nos três dispositivos** | Em 390 / 820 / 1440, revistas página inicial, visão geral/erros/modelos/banco/normas das quatro disciplinas, notas, revisão final e histórico: sem transbordamento horizontal ou erros de script; fórmulas longas mantêm rolagem horizontal no bloco. |
| **Delimitação de fórmulas** | Cifrão isolado no texto de erros não faz mais o restante do LaTeX aparecer como texto comum. Fórmulas em linha, independentes e x em blocos de código são renderizados conforme o original. |
| **Matrizes e transpostas** | Corrigidos símbolos de transposição, índices e diagramação de fórmulas longas nas provas de matrizes: transpostas em expoente correto, fórmulas extensas com rolagem horizontal em bloco, sem misturar código LaTeX e texto. |
| **Pontos principais do banco** | Completados pontos principais truncados de 23 questões (15 de álgebra e 8 de geometria), recompondo fórmulas fragmentadas em expressões completas. |
| **Controle de qualidade** | Regressões Markdown incluem asserções de cifrões isolados, código LaTeX e contagem de fórmulas. QA e compilação verificam pares de cifrões; fórmulas truncadas ou delimitadores sem par causam falha. |

### 2026-11-06 · Datas, compilação e feriados

**3 alterações · 3 grupos**

Número da compilação passa a ser gerado pela data real local, sem fixar 2026-11-05 no histórico e documentos; antes da publicação, verifica número, três dispositivos e documentos do repositório. Integrado calendário de feriados de 2027 do Gabinete Geral do Conselho de Estado, com preços de pico e vale conforme feriados e dias compensatórios de trabalho.

| Grupo | Atualização |
|---|---|
| **Calibração de datas** | Data do número da compilação passa a ler data real local, não fixa 2026.11.05; número, histórico e documentos do repositório desta versão usam 2026-11-06. |
| **Verificação de publicação** | Antes de publicar, conferir número da compilação, histórico, README e páginas online nos três dispositivos para evitar divergência de datas. |
| **Feriados de 2027** | Integrado o Aviso do Gabinete Geral do Conselho de Estado sobre alguns feriados de 2027: Ano Novo 1/1–1/3, Festival da Primavera 2/5–2/13, Qingming 4/3–4/5, Dia do Trabalho 5/1–5/5, Barcos-Dragão 6/9, Meio do Outono 9/15, Dia Nacional 10/1–10/7; 1/31, 2/14, 5/8, 9/26 e 10/9 são dias compensatórios de trabalho, cobrados pelo pico de dias úteis. |

### 2026-11-05 · Segurança de dados, fórmulas e código aberto

**47 alterações · 47 grupos**

Sincronizados os skills das quatro disciplinas; corrigidas pesquisa de conceitos e renderização de fórmulas. Reescritas 150 provas e 46 questões de contraexemplo, eliminadas alternativas repetidas em 187 questões e acrescentados 575 exercícios de livros. Auditadas individualmente 8825 questões e corrigidos mais de 200 pontos. Reforçados salvamento, backup e mesclagem entre abas.

| Grupo | Atualização |
|---|---|
| **Sincronização dos skills** | Regenerados pacotes internos: advanced-algebra atualizado para ch01–ch10; mathematical-analysis conserva ch01–ch23 com conteúdo atualizado; analytic-geometry atualiza seis capítulos; western-economics recebe capítulo 0 introdutório, total 17. |
| **Pesquisa de conceitos** | Identificação de capítulos passa a reconhecer títulos que contêm o termo após retirar as partículas chinesas 的/性; busca «函数的连续» (continuidade de funções) encontra quarto capítulo, não primeiro. Se conteúdo local já explica diretamente, IA não pode substituí-lo por Nenhum resultado encontrado. Regenerado skills.json. |
| **Renderização de fórmulas** | Explicações do banco, erros e simulados usam Markdown + Temml, sem LaTeX cru. Identificação de capítulo pela pesquisa de conceitos inclui texto do corpo; busca «法式方程» localiza terceiro capítulo. |
| **Alinhamento de fórmulas** | Fórmulas em linha voltam à linha de base, fórmulas largas permitem rolagem horizontal. Banco, erros, simulados e conceitos unificam fonte, altura de linha e base numérica, sem fórmulas suspensas, números desalinhados ou cortados nos três dispositivos. |
| **Acabamento da interface** | Título noturno inicial não quebra deixando um único caractere. Com 0 erros, mostra «0 questões erradas» e Ainda sem erros, não Última atualização agora. Normas usam GA / MA / GE / WE, fórmulas independentes usam dois cifrões; rodapé indica Local primeiro · backup importável/exportável. Tabela móvel divide 24/50/26, índice de modelos em coluna única. |
| **Página do repositório** | Nove cores dos selos do README preservadas. Geometria tem 1199 questões. Adicionado e-mail 3554833568@qq.com e entrada de skills das quatro disciplinas; histórico e capturas sincronizados com 2026-11-05. |
| **Skills de código aberto** | Adicionado skills/ ao repositório: advanced-algebra, mathematical-analysis, analytic-geometry, western-economics, com explicações de origem, direitos autorais e limites de estudo pessoal. |
| **Qualidade das soluções** | 150 provas de teoremas tinham só uma frase ou modelo genérico, inadequado como resposta de exame. Todas reescritas como provas completas: hipóteses explícitas, desenvolvimento pela definição ou teorema, dedução passo a passo e conclusão. |
| **Reclassificação de questões** | 37 questões objetivas com tarefas de prova/dedução corrigidas (18 preenchimentos + 19 múltipla escolha): definição de limite passa a calcular N ou δ; sequências de funções passam a calcular limite; comparação econômica passa a escolher conclusão. |
| **Fórmulas nos três dispositivos** | Linha de base de banco, erros e simulados refeita. Fórmulas em linha voltam à base do texto, número isolado não ocupa linha toda, matrizes voltam a linhas e colunas; fórmulas largas rolam horizontalmente no bloco com aviso de gesto. Removidas fórmulas quebradas e LaTeX cru. |
| **Processo de resolução** | Reescritas 46 questões de contraexemplo contaminadas pela alteração de fórmula «·2» no enunciado; corrigidas 3 questões de discussão de casos que só forneciam fórmulas. Respostas de 150 provas passam à conclusão direta, sem remeter à solução padrão. |
| **Exercícios de livros** | Adicionados 575 exercícios de livros: álgebra superior 47, análise matemática 69, geometria analítica 299, economia ocidental 160. Mantidos enunciado, solução padrão, ponto avaliado e erros frequentes; as 8352 questões originais e funções da página não mudam. |
| **Quebras de linha** | Removido limite de 20ch do título inicial para não empurrar último caractere para linha isolada quando há espaço. Fórmulas nas alternativas e pontos principais voltam à linha, evitando separar A. Basta / AB / ter sentido para / AB=BA em linhas. |
| **Interface uniforme** | Unificados hierarquia de títulos, largura, margem do cabeçalho e ritmo de cartões em página inicial, visão geral, erros, banco, modelos, normas, notas, revisão final e histórico. Títulos usam mesma fonte display com serifa, corpo mesma sem serifa; fontes ajustadas por dispositivo. |
| **Deduplicação de alternativas** | Auditadas 8825 questões; removidas alternativas duplicadas por mutação de fórmula em 187 questões objetivas. Mantida única alternativa correta, outras substituídas por variantes de estruturas semelhantes com condições ou sinais distintos, mutuamente diferentes; letras e respostas corretas preservadas. |
| **Verificação de quotas** | Conferidos capítulo, estrela e tipo nas quatro disciplinas: 55 capítulos × 5 estrelas × 3 formas de resposta = 825 grupos, pelo menos 10 questões cada. Nenhuma faltante; não foram inflados números. Novo controle minQuota falha compilação se grupo tiver menos de 10. |
| **Controle da multiplicação por 2** | Revisados enunciados, respostas, soluções padrão, explicações e alternativas das 8825 questões para retirar multiplicação extra por 2 no final de fórmulas. Novo controle falha se final de enunciado, resposta, solução ou alternativa voltar a conter «·2». |
| **Início das soluções** | Padronizado início escrito das soluções padrão de 1866 questões discursivas: provas começam com Demonstração:, cálculos/respostas curtas com Solução:. Respostas e explicações preservadas. Compilação falha se solução discursiva não começar por Solução/Demonstração/Resposta. |
| **Verificação do site** | Novo tools/qa-site-consistency.js verifica total de banco, contagens por disciplina, datas de histórico não posteriores à compilação, proíbe misturar prefixos de identificadores de erros e de banco, contagens antigas e texto contraditório Apenas salvo localmente + serviço próprio. |
| **Proteção de dados** | Corrigidos erros apagados nas quatro disciplinas quando dados antigos não tinham clearEpoch. Migração preserva registros, anexos, domínio e revisão; armazenamento corrompido não é sobrescrito por state vazio em localStorage, preserva bytes e permite baixar arquivo para recuperação. |
| **Segurança da sincronização** | Sincronização passa a contador de alterações locais independente e revision CAS do servidor. 409, nuvem mais recente na inicialização e busca em segundo plano não sobrescrevem alterações locais não enviadas silenciosamente. Edição durante upload preservada; resposta antiga não regrava horário ou marca alterações novas como sincronizadas. |
| **Limpeza de conteúdo** | Removido apêndice de capítulo inteiro inserido por engano em explicações e erros de GA-TX005/014/024/030/043; respostas GA-TX005/014/043 passam a conclusões específicas. GA-TX043 mínimos quadrados usa matriz sem arredondamento prematuro, determinante e solução recalculados; 547 questões de modelos antigos reconstruídas por capítulo e conceito, com legacyTemplateId preservado; 30 cálculos trocam Q.E.D. por conclusão concreta. |
| **Correções de provas simuladas** | Prévia do editor mostra todas alternativas de escolha. Inserção de questão de materiais finais preserva options/correct, solução padrão, explicação detalhada e points/pitfalls. Geração por IA e simulado validam A–D únicas e não vazias e existência da resposta correta. |
| **Regressão de qualidade** | Novos 18 testes comportamentais e GitHub Actions cobrem migração de dados antigos, proteção de armazenamento corrompido, localStorage indisponível, rotas malformadas, links Markdown perigosos, lacunas de preenchimento, conflitos de sincronização, portabilidade de skills, limites de caminhos estáticos e consistência de páginas geradas. |
| **Matrizes no Word** | Prova simulada Word usa OMML nativo para matrizes e funções por partes; completado namespace xmlns:m em document.xml, matrizes não viram texto «(2 3 -3 ; …)». Corrigidos 25 separadores de linha de cases em análise/geometria, de barra invertida simples para dupla; alternativa com \ne mapeia para ≠. Word repaginado e PDF conferido página por página. |
| **Notação de fórmulas** | Corrigidas 54 questões de continuidade MA-0451–MA-0504 em análise: implicação/equivalência incorretamente escrita como = passa a \Rightarrow ou \iff conforme semântica, enunciado troca igualdade por proposição. Restauradas respostas de 6 preenchimentos atingidos indevidamente pela substituição em lote. Condição do teorema do valor intermediário passa a μ entre f(a) e f(b). |
| **Conclusão de provas** | Respostas de 150 provas de teorema passam de Q.E.D.: X vale a conclusão específica, como Demonstração: f é contínua em x0; separadas da standardSolution completa existente. QA estrito continua a bloquear preenchimentos em que resposta e solução padrão são idênticas. |
| **Respostas de provas** | Mais 405 respostas de provas vazias como Q.E.D. e proposição demonstrada foram substituídas pela própria conclusão: 163 de álgebra, 195 de análise, 47 de geometria. standardSolution preserva prova completa; QA bloqueia respostas genéricas. |
| **Julgamento de proposições** | 46 questões de julgamento passam de Proposição correta genérica a decisão e justificativa específicas. MA-0810 corrigida para falsa com contraexemplo à regra de L’Hôpital sem hipóteses; MA-1557 corrigida por condições insuficientes de substituição. Corrigidas também 18 notações de implicação/equivalência indevidamente escritas como =. |
| **Verificação questão a questão** | Auditadas 8825 questões por quatro processos independentes: álgebra 1547, análise 3519, geometria 1199 e economia 2560. Corrigidos mais de 200 pontos: conflitos entre resposta e dedução em MA-0075/0079/0093, enunciados de plano tangente GE-B758/788/818/848/878, 13 respostas ausentes em geometria, 9 deduções/notas editoriais de economia, 31 respostas incompletas de álgebra. Reclassificadas 75 questões de análise cujo rótulo não condizia com conteúdo. |
| **Correção de categorias** | 75 questões de análise dos capítulos nove a treze, antes Contraexemplo e existência, recebem classificação real: 25 escolhas e 25 julgamentos passam a distinção conceitual; 25 preenchimentos de correção de fórmula passam a preenchimento de fórmulas. Título, etiquetas, conceitos e métodos atualizados, conteúdo matemático intacto. QA/build: distinção conceitual 875 / preenchimento de fórmulas 850 / contraexemplo 750, permitindo escolha e julgamento na distinção conceitual. |
| **Reescrita de alternativas** | Reescritas alternativas genéricas de 40 questões objetivas. 30 de posto de matriz em álgebra usam eliminação gaussiana independente 3×3 / 4×4 para obter posto verdadeiro, candidatos distintos 0/1/2/3 ou 1/2/3/4. 10 de superfícies regradas em geometria usam quatro julgamentos substantivos: Sim, duas famílias de geratrizes retas / Sim, uma única família / Não é superfície regrada / Não é possível determinar. Letras corretas e enunciados intactos. |
| **Reparo de símbolos** | Corrigidos símbolos lógicos corrompidos em 27 questões, 107 campos: \Rightarrow / \iff escritos como = restaurados conforme teorema; \not escrito como - restaurado. Corrigidas 6 ocorrências de quadrado negativo \sqrt{-4^2+...}, separador de linha de matriz GE-TX202 e ≠ armazenado como quebra de linha. |
| **Acabamento dos preenchimentos** | 20 exercícios de geometria com duas soluções e comparação passam a resposta única verificável: 5 esferas em forma geral, 10 superfícies e 5 cônicas por tipo. Em 43 preenchimentos de comparação de economia, respostas longas encurtadas a Coincidem / Não coincidem / Coincidem parcialmente. Explicação conserva comparação dos métodos. |
| **Alinhamento de respostas** | Corrigidas 11 questões com resposta divergente ou incompleta: condição de redutibilidade sobre R em GA-B0116/0117; solução única t≠7 em GA-B0386/0387; matriz ortogonal a=0 em GA-B1286/1287; sinais de produto misto em GE-B145/146/147; falta de igualdade no final de MA-3338/3343. |
| **Geração por IA** | Geração não aceita só enunciado sem alternativas: parênteses de escolha com tipo diferente de choice, menos de 4 alternativas, alternativas vazias/duplicadas, preenchimento sem ____ ou sem resposta são inválidos e acionam fallback ao banco padrão. |
| **Calibração da interface** | Título principal inicial volta ao máximo 58px, páginas internas ao máximo 34px. Ações do cabeçalho alinhadas pela base no desktop e pelo topo no celular. Texto de armazenamento da versão estática unificado para Salvo localmente · backup importável/exportável, sem server.js; subtítulo inglês repetido da revisão final passa a FINAL REVIEW / Revisão e provas simuladas. Apêndice das normas evita «·» no título para não ativar fórmula. Histórico exibe primeiro 6 grupos com expansão completa. |
| **Limpeza de notação** | Reescritos coeficientes de completar quadrados em formas quadráticas reduzidos incorretamente a a+-b: 57 questões, 154 ocorrências de +-, denominadores negativos e frações aninhadas simplificados exatamente como racionais, retornando a + ou - único e frações normais. Nova varredura nas quatro disciplinas encontra 0 ocorrências de +-, -+ e denominadores negativos. |
| **Controle de QA** | QA estrito e build bloqueiam permanentemente: alternativas genéricas sem conteúdo≥2, letra da resposta divergente, alternativas vazias/duplicadas, preenchimento com número de lacunas diferente de 1, operadores danificados, números após barra invertida única, padrão de quadrado negativo na raiz e quebra de linha entre $...$. |
| **Confirmação de salvamento** | Falha de salvamento não exibe Salvo. Editor e notas só confirmam após gravação local real. Quota esgotada, armazenamento indisponível ou corrompido mantêm diálogo e rascunho, pedindo reparar armazenamento ou exportar backup. |
| **Mesclagem de abas** | Duas abas editando não se sobrescrevem silenciosamente: antes de gravar, leem e mesclam alterações da outra, conservando novos registros de ambas. Conflito no mesmo registro mantém versão mais recente e salva outra como registro Cópia independente para recuperação. |
| **Proteção de importação** | Backup validado antes de importar: acima de 30MB, versão superior à suportada, tipos de campos inválidos e gzip truncado rejeitados preservando dados atuais. Backup válido saneia coleções malformadas, como cadernos/páginas null, antes de mesclar ou substituir. |
| **Fallback de fórmulas** | Corrigida exibição de código cru: operadores Σ, lim/sup/max sem delimitadores, menos Unicode, lacunas a_n=____ e intervalos [a,b] renderizam normalmente. Varredura de 44,698 campos de enunciados, soluções, alternativas e modelos encontra 0 math-raw. |
| **Proteção de código** | Blocos e código em linha não viram fórmulas: `$x$`, `\frac{1}{2}` são exibidos literalmente; fórmulas comuns fora de código renderizam normalmente. |
| **Calendário de feriados** | 2026 mantém calendário oficial. Na época 2027 ainda não tinha calendário oficial integrado; datas fixas de Ano Novo, Qingming, Trabalho e Dia Nacional servem de fallback, 2027-01-01 deixa de ser dia útil. Anos sem calendário têm aviso de que julgamento de feriados pode ser impreciso. |
| **Contraexemplos em modelos** | Contraexemplo T-01-03 de álgebra à irredutibilidade sobre Q implicar irredutibilidade sobre R passa de x²+1 a x²−2. Critério de fatores múltiplos T-01-04 usa derivadas f^(k−1)/f^(k), evitando confundir potências do polinômio com derivadas. |
| **Regressões** | Novos 6 testes comportamentais abrangem saneamento de coleções malformadas, detecção de armazenamento corrompido, mesclagem concorrente de abas e cópias em conflito, fallback de feriados 2027, contraexemplos/derivadas em modelos, LaTeX dentro de código e lacunas de preenchimento. Total 24 testes. |

### 2026-11-04 · Banco de questões e interface

**9 alterações · 9 grupos**

Banco antigo das quatro disciplinas foi limpo e regenerado por capítulo, estrela, tipo e category: 8350 questões, 55 capítulos, 10 objetivas + 10 preenchimentos + 10 discursivas por estrela em cada capítulo, dez categorias com 10% cada. Enunciados únicos, com respostas padrão e soluções completas.

| Grupo | Atualização |
|---|---|
| **Reconstrução do banco** | Limpeza do banco antigo e reconstrução por skill de disciplina: álgebra 1500, análise 3450, geometria 900, economia 2400, total 8352 e 55 capítulos. Cada estrela em cada capítulo tem 10 objetivas + 10 preenchimentos + 10 discursivas, 15 questões por categoria em cada capítulo, 10 categorias com 10%. Enunciados únicos, sem repetição do banco antigo, com solução padrão, explicação, resposta, pontos principais e erros frequentes. |
| **Controle de compilação** | build.js executa primeiro qa-bank-strict.js --strict-difficulty; problema estrutural ou warning de dificuldade gera erro imediatamente e proíbe dist. |
| **Validação do banco** | Novo tools/qa-bank-strict.js conta capítulo, estrela, categoria e tipo, verifica unicidade global de enunciados, restrições categoria/tipo, campos, alternativas, lacunas, origem, delimitadores $ e repetição do banco antigo. Sinais de dificuldade permanecem warnings, com --strict-difficulty forçando falha. |
| **Calibração de dificuldade** | Estrelas recalibradas por complexidade, tarefas de prova/discussão/contraexemplo/erro e extensão da solução: 1★ aplicação direta de definições, 5★ provas integradas/construção/discussão paramétrica. Mantidas 10 questões por capítulo, estrela e forma. |
| **Limpeza de espaços** | Removidos espaços extras dos enunciados e alternativas das quatro disciplinas: extremidades dentro de \text{, dentro/fora de delimitadores matemáticos, entre caracteres chineses e ao redor de igual e mais. QA estrito passa a impedir compilação se futuras questões por IA contiverem espaços indevidos. |
| **Revisão final** | Simulado e geração de prova ficam separados; primeira frase de IA nas regras do candidato ganha negrito e tamanho maior. Geração por IA aceita preenchimentos, preserva itens já gerados ao falhar; registros de provas e simulados são conservados e exportáveis em DOCX/PDF. Resultado mantém enunciado e estrelas. |
| **Consistência da interface** | Hierarquia de títulos e rodapé uniformizados em página inicial, visão geral, erros, modelos, banco, normas, notas e revisão final. Normas usam GA / MA / GE / WE com exemplo GA-001; tabela móvel de três colunas quebra linhas para exibição completa. Menos espaço superior no tablet. Rodapé não combina mais Apenas salvo localmente e Serviço próprio. |
| **Página do repositório** | Nove selos do README conservam nove cores; histórico e capturas sincronizados com 2026-11-04. Descrição antiga do repositório corrigida para 8352 questões; verificados Public + MIT. |
| **Datas e notificações** | Conferidas datas de cada entrada, nenhuma após 2026-11-04, sem duplicatas de mesmo dia ou contradições. Nova notificação envia somente mudanças específicas desta rodada. |

### 2026-11-03 · Plano para o banco de questões

**5 alterações · 5 grupos**

Definida estrutura e interface finais para questões do tipo de exame de pós-graduação: quatro disciplinas, 55 capítulos, 1–5★, 10 objetivas + 10 preenchimentos + 10 discursivas por estrela, total 8350. Definidas proporções de 10 tipos, 3 pontos por objetiva, prova simulada 6+6+15, filtros, remoção de marcadores e fórmulas nos três dispositivos. Banco reconstruído em 11-04 conforme este plano.

| Grupo | Atualização |
|---|---|
| **Estrutura do banco** | Meta das quatro disciplinas: 55 capítulos, 1–5★ por capítulo, 10 objetivas + 10 preenchimentos + 10 discursivas por estrela, total 8352; álgebra 1500, análise 3450, geometria 900, economia 2400. Limpeza e reconstrução reais concluídas em 11-04. |
| **Norma de campos** | Campos por questão: enunciado, alternativas, resposta, solução padrão de exame, explicação detalhada, pontos principais, erros frequentes, origem, dificuldade em estrelas, capítulo e 10 tipos de questão. Enunciados não incluem metadados de ID de modelo, nome do capítulo ou traços identificadores. |
| **Formato do simulado** | Simulado padrão definido como 6 objetivas + 6 preenchimentos + 15 discursivas, objetivas e preenchimentos a 3 pontos, demais pontos distribuídos por dificuldade nas discursivas. Total 100 pontos com unidade de 0.5 ponto; rótulo de tipo oculto na prova. |
| **Interface e filtros** | Filtros do banco por capítulos, 10 tipos de questão, formato de resposta, modelo, dificuldade e contagem. Hierarquia de títulos e regras de espaçamento comuns à página inicial, visão geral, erros, modelos, banco, normas, notas e revisão final. |
| **Fórmulas e dispositivos** | Fórmulas renderizadas uniformemente por Temml, fórmulas em linha retornam à linha de base e longas rolam horizontalmente. Larguras de aceitação: celular 390, tablet 834, desktop 1440. |

### 2026-11-02 · Pesquisa de conhecimentos e consistência do site

**26 alterações · 26 grupos**

Aprimoradas revisão final, provas e simulados: preenchimentos adicionados, quantidade ampliada a 24–30 questões e ordem fixa objetiva → preenchimento → discursiva. Busca oferece conceitos detalhados, origem no livro e inclusão em notas; área manuscrita vira folha em branco. Fórmulas, disciplinas, skills e caminhos de origem corrigidos em todo o site; licença MIT publicada e histórico conferido.

| Grupo | Atualização |
|---|---|
| **Revisão final** | Divide dias disponíveis da data atual até exame em revisão de fundamentos, treino intensivo e simulado final. Erros e questões do banco entram no plano. Cada prova usa uma única disciplina. |
| **Prova simulada** | Seleção inteligente conforme duração e capítulos, ordenação livre, reescrita, imagens e anotações manuscritas. IA pode regenerar prova inteira com as edições e imagens atuais. Objetivas valem no máximo 7 pontos cada, discursivas ponderadas por dificuldade. Exportação DOCX/PDF. |
| **Simulado** | Escolhe capítulos antes de gerar por IA ou banco padrão; página Questões geradas só aparece após conclusão. Iniciar abre regras do candidato, sem exibir questões antes do início. Entrega antecipada após 30 minutos; durante exame, busca de conceitos, erros, banco, modelos, notas, normas, histórico, visão geral e índice geral bloqueados, inclusive por URL direta, até entrega. Resultado e respostas exportadas/impressas incluem critérios e rubrica. Cobertura completa das quatro disciplinas, inclusive capítulo vinte e três de análise e décimo de álgebra. Corrigidos fórmula crua, índices e ∏ da solução de Vandermonde nas normas e fórmulas em linha no simulado que dois cifrões separavam indevidamente. |
| **Preenchimentos** | Simulado acrescenta preenchimentos com resposta padrão única, pontuação igual às objetivas e digitação ou manuscrito. Ordem fixa objetiva → preenchimento → discursiva, 24–30 questões. Falha de geração por IA recorre ao banco; itens ausentes da correção recebem pontuação local, novas questões entram no banco apenas uma vez. Cada questão da prova conserva solução padrão, explicação detalhada, pontos principais e erros frequentes, pontuação em unidades de 0.5 ponto. |
| **Fórmulas em documentos** | Corrigida transcrição no DOCX: \boldsymbol não vira boldsymbola, \parallel aparece ∥, fração numérica vira 1/2. Vetores, índices e símbolos comuns convertidos para texto legível no Word. |
| **Pontuação máxima** | Corrigido total 100.5 no simulado: alocação inteligente normalizada exatamente a 100 em unidades de 0.5 ponto, soma das questões exatamente 100 e máximo exibido 100. |
| **Quebras na exportação** | Literal \n restaurado como parágrafo real na página, impressão, PDF e DOCX; asterisco sobrescrito como Q^* volta a Q*, fórmulas, números e identificadores diagramados por linha. |
| **Retenção na exclusão** | Excluir prova ou registro de simulado remove só o próprio registro, preservando questões originais em erros, banco e materiais finais. Botões e caixas de confirmação para exclusão de prova ou remoção de questão esclarecem que não apagam originais. |
| **Ampliação do banco** | Banco ampliado a 8352 questões: álgebra 1500, análise 3450, geometria 900, economia 2400. Nos 55 capítulos, cada estrela 1–5★ tem ao menos 10 questões, com solução padrão de exame, explicação detalhada, resposta, pontos principais e erros frequentes. Compilação verifica cobertura e campos. |
| **Tipos do banco** | Cada capítulo e estrela tem 10 objetivas, 10 preenchimentos e 10 discursivas. Objetivas têm quatro alternativas e correta; preenchimentos resposta única. Todas têm solução padrão, explicação detalhada, resposta, pontos principais e erros frequentes. |
| **Limpeza de tipos** | Removidas questões que perguntavam metadados como traços identificadores, etapas padrão, fórmula central, traços de tipo, aplicabilidade, erros frequentes, variações típicas ou etapas completas. Banco usa julgamento de proposições matemáticas, completar enunciados matemáticos e provas; compilação bloqueia perguntas de metadados nos três tipos. |
| **Remodelagem do banco** | Removidos todos preenchimentos de metadados (ID de modelo, capítulo e tipo), transformando 2750 preenchimentos em conteúdo de conhecimentos. Resposta de objetivas vira conclusão padrão, distratores passam a abordagens claramente erradas. Compilação impede retorno de metadados. |
| **Diagramação da pontuação** | Corrigidos espaços anormais entre fórmulas e texto na rubrica. Critérios de pontuação em grade de três colunas com fórmulas em linha; limites laterais e pontuação uniformizados; rubricas por IA, resultado e DOCX usam mesmas regras. |
| **Respostas vazias** | Corrigida resposta vazia marcada correta: toda vazia recebe 0 e Não dominada. Pontuação normalizada a pelo menos 0.5 por questão e total 100. |
| **Dificuldade no resultado** | Cada questão na página de resultado mostra estrelas de dificuldade. Prioriza resultado da correção; registros antigos recuperam da prova original, mantendo consistência. |
| **Enunciado no resultado** | Resultado volta a exibir enunciado completo e todas alternativas de objetivas. Enunciado conservado na correção facilita comparar erros, solução padrão e detalhes de pontuação. |
| **Respostas objetivas** | Corrigida resposta objetiva exibida só como texto de preenchimento. Resultado e exportação mostram Letra. Conteúdo; correção objetiva, por IA e local usam mesma normalização de letras. |
| **Provas aleatórias** | Simulado do banco padrão escolhe capítulos primeiro, sorteando questões dos capítulos escolhidos; combinação e ordem variam por tentativa. Regras, 24–30 questões, ordem objetiva → preenchimento → discursiva e unidade 0.5 iguais à geração por IA. Banco completa a quantidade de cada tipo, sem apenas uma objetiva e um preenchimento. |
| **Correção por IA** | Após entregar, IA corrige questão por questão, fornece total, erros, solução padrão, explicação detalhada, resposta, pontos principais e erros frequentes. Manuscritos reconhecidos antes da correção; resultados parciais complementados por respostas padrão locais. |
| **Pesquisa de conhecimentos** | Busca chama skill da disciplina automaticamente, exibindo conteúdo detalhado, capítulo, subseção e página do livro. Títulos bilíngues com chinês antes do inglês; disciplina encontrada é aberta automaticamente na vista atual. Primeiro busca definição, teorema ou conceito contendo consulta; quando não acha, indica claramente em vez de preencher com capítulos vizinhos. No canto inferior direito é possível adicionar às notas de conhecimentos, preservando original, origem e etiquetas. Sucesso/falha notifica centro com Disciplina + conceito + localização no livro ou Disciplina + sem resultado + sugestão. |
| **Fórmulas e manuscritos** | Fórmulas em linha compartilham base do chinês, não ocupam linha inteira. mrow superior de Temml usa inline math; fórmulas entre crases viram fórmulas em linha, espaços extras ao redor do negrito removidos. A⁻¹, MRS_1_2, |A| ≠ 0, AB ≠ BA e outras abreviações restauradas a LaTeX padrão, sem blocos de código ou LaTeX cru vermelho. Corrigidos índices consecutivos fundidos, caracteres corrompidos no histórico e crases duplamente escapadas no guia, sem fallback LaTeX cru. Área de manuscrito vira folha em branco sem linhas, conserva caneta, borracha, espessura, desfazer, refazer, limpar, altura automática. Anotações de erros capricham igualmente: ao levantar caneta perto do fim, aumenta altura e acompanha rolagem. |
| **Disciplinas e skills** | Simulado, erros, busca e rodapé mostram disciplina e skill reais. Origem do rodapé acompanha aba atual ou disciplina do exame, sem sobreposição por estado antigo de capítulos. Cartão de duração não quebra. |
| **Caminhos de origem** | Origens mostram diretório da disciplina, sem sufixo /错题本.md e sem pasta «错题本» repetida em geometria. |
| **Código aberto** | Fonte pública, licença MIT, estrutura, comandos de compilação e descrição online/offline adicionados. Selos do README têm cores distintas e número de versão e data alinhados. |
| **Diagramação e dispositivos** | Reorganizados títulos, corpo, cabeçalhos, cartões, botões e espaços; no celular faixa de prova, enunciados e alternativas reordenados, tablet duas colunas, desktop seções. Fórmulas e caminhos longos não transbordam silenciosamente; fórmulas em linha largas no celular rolam separadamente, com aviso de preservação, botões quebram, tabelas rolam e texto não é cortado à direita. Revisão final e notas ganham barra das quatro disciplinas para abrir visão geral; navegação superior reordenada, abas sem quebra, revisão final/notas em grupo próprio. |
| **Consistência do repositório** | Removida seção duplicada do histórico no README, unificados versão, data, selos e registros. Capturas e compilação correspondem às funções da rodada. Títulos do histórico limitados a 10 caracteres, verificados na compilação. |

### 2026-11-01 · Revisão final e simulados

**11 alterações · 11 grupos**

O plano de revisão segue a data da prova. A montagem de provas e a realização de simulados agora têm telas próprias, com seleção de capítulos, geração de questões por IA, edição livre, distribuição de pontos e exportação em DOCX ou PDF. Os simulados incluem instruções, tempo limitado, correção de respostas manuscritas e histórico. Também foram revistos títulos, texto, cabeçalhos, cartões e notas de versão. A atualização melhora a navegação multilíngue, a estabilidade da contagem regressiva, o fundo transparente para escrita, os anexos manuscritos, a ampliação de miniaturas, o alinhamento da barra superior, a impressão sem margens, o espaço para respostas discursivas e os critérios de correção em celulares, tablets e computadores.

| Grupo | Atualização |
|---|---|
| **Revisão final** | Depois de definir a data e a duração da prova, o sistema distribui os dias restantes entre revisão dos fundamentos, treino intensivo e simulados finais. As questões adicionadas a partir dos cartões de erros e do banco entram nas tarefas diárias. O plano acompanha as mudanças de data e duração e permite marcar cada dia concluído. Cada prova usa apenas a disciplina atual. |
| **Montagem de provas** | O sistema seleciona questões dos capítulos escolhidos de acordo com a duração da prova. Quanto maior o tempo, mais questões. É possível reordená-las, editar enunciados e respostas, inserir questões do caderno de erros ou do banco, adicionar imagens e fazer anotações à mão. A IA pode transcrever fórmulas e texto das imagens e refazer a prova com as edições atuais. A pontuação considera tipo e dificuldade. Cada questão objetiva vale no máximo 7 pontos e as discursivas recebem pesos por dificuldade. O total de 100 pontos pode ser ajustado manualmente ou redistribuído pelo sistema. Se a IA devolver apenas parte da prova, as questões prontas são preservadas. A exportação em DOCX e a impressão em PDF separam as seções objetiva e discursiva, colocam cada alternativa em sua própria linha e reservam linhas para as respostas discursivas. |
| **Simulado** | Selecione os capítulos e escolha entre geração por IA e banco padrão. A tela de confirmação só aparece quando a prova está pronta. Ao iniciar, leia as instruções. A primeira frase aparece em negrito e em tamanho maior e avisa que a IA fará a correção e que é preciso escrever de forma legível e respeitar o formato para evitar erros de leitura e omissões. O tempo só começa após o aceite e nenhuma questão aparece antes disso. Das 15–20 questões, predominam as regulares e intermediárias, com menos questões básicas e de desafio. As objetivas vêm antes das discursivas, em ordem crescente de dificuldade dentro de cada grupo. A pontuação fica bloqueada ao iniciar. Selecione alternativas, digite respostas ou escreva à mão. A área de escrita cresce manual ou automaticamente e oferece caneta, borracha, ajuste de espessura, desfazer, refazer e limpar. A entrega antecipada fica disponível após 30 minutos e lista as questões em branco por número e tipo para revisão. Ao fim do prazo, a prova é entregue automaticamente. Sair ou fechar a página não pausa o relógio. Os capítulos das quatro disciplinas vêm dos modelos dos livros e do banco. Se faltar configuração da IA, falhar a conexão, expirar o prazo ou vierem poucas questões, o sistema usa o banco padrão. |
| **Correção por IA e arquivo** | Após a entrega, a IA corrige cada questão e informa a nota total, os erros, a resolução de referência, a explicação detalhada, a resposta, os pontos essenciais e as armadilhas mais comuns. O sistema reconhece a escrita antes de corrigir e, se não conseguir lê-la, faz uma revisão cautelosa pelos critérios locais. Se a correção vier incompleta, o gabarito local cobre as questões restantes. As questões novas geradas por IA entram automaticamente no banco. Na tela de resultados, escolha quais enviar ao caderno de erros, com todas as alternativas, a opção incorreta marcada, a resposta digitada ou manuscrita, os erros e os pontos de dificuldade. |
| **Banco e histórico** | As provas e os simulados ficam disponíveis a longo prazo, inclusive os gerados por IA, com manuscritos, correções e histórico. É possível consultar, refazer, retomar, exportar em DOCX ou PDF e excluir um, vários ou todos os registros. Excluir um simulado em andamento exige nova confirmação e um aviso de que as respostas e o relógio serão interrompidos. O sistema classifica questões sem capítulo pelo enunciado, título, conceitos e identificador do modelo, usando os capítulos da disciplina atual. A migração inclui erros anteriores, banco, modelos e provas. Provas e simulados têm históricos independentes. A cópia JSON inclui todas as provas, o histórico dos simulados e os rascunhos em andamento. A importação permite mesclar ou substituir os dados. |
| **Layout em celulares, tablets e computadores** | Foram revistos títulos, texto, cabeçalhos, cartões, botões e espaçamento. A hierarquia tipográfica é uniforme nas boas-vindas, visão geral, erros, bancos de questões e modelos, normas, notas, revisão final e histórico. A montagem de provas e os simulados ocupam áreas separadas, com cabeçalhos adaptados a cada tela. O modo de concentração oculta as barras lateral e superior. No celular, a barra da prova, os enunciados e as alternativas foram reorganizados. No tablet, as alternativas voltaram a ocupar duas colunas. Os filtros de erros ocupam três linhas e os cabeçalhos dos itens foram divididos em áreas. Cartões com indicação de rolagem horizontal evitam cortes nas fórmulas longas. Em celulares e tablets, a área de escrita começa mais alta e cresce com rolagem automática ao atingir a borda inferior. Na revisão final e nas notas, os atalhos ficam à esquerda e a busca e as ferramentas se alinham à direita. |
| **Navegação multilíngue e cronômetro** | A revisão final e as notas têm entradas próprias. Traduções longas quebram a linha sem perder a área clicável. Fora da interface chinesa, a contagem regressiva deixou de reescrever o botão a cada segundo e de provocar ciclos de tradução e cintilação. Só os algarismos mudam. O botão de entrega é atualizado apenas quando muda o estado ou o idioma e fica fora da tradução automática. |
| **Escrita e repositório** | A folha do simulado passou a ter fundo transparente. O sistema remove os antigos fundos brancos, a borracha não deixa marcas claras e a tela de escrita é reamostrada ao redimensionar a janela. Os selos do repositório usam oito cores distintas. O histórico, as capturas e as descrições foram reorganizados em conjunto. As capturas do site e dos recursos do repositório foram refeitas com a compilação atual. A contagem de 10-28 e o título de 10-29 foram corrigidos no histórico. |
| **Impressão** | Provas e simulados usam A4 sem margens, com espaçamento interno no texto e título da janela em branco. As instruções recomendam desativar os cabeçalhos e rodapés do navegador para evitar que about:blank, a data e o título apareçam na prévia. |
| **Espaço para respostas e pontuação** | Na impressão e no DOCX, as questões discursivas oferecem 18–30 linhas conforme a pontuação. As provas geradas por IA incluem resolução de referência, explicação detalhada, pontos essenciais e erros frequentes. Após o gabarito, aparecem os critérios e a distribuição detalhada dos pontos. A tela de resultados do simulado também mostra os critérios por questão. |
| **Linguagem e fórmulas** | Questões, demonstrações, soluções, explicações, modelos e conceitos seguem o registro acadêmico formal. Todas as páginas com fórmulas usam Markdown e LaTeX. A entrada, geração de questões, montagem de provas e correção por IA exigem a notação $...$. Questões antigas recebem ajustes automáticos nos índices, expoentes, radicais, equações, matrizes e determinantes mais comuns. Antes de exportar para DOCX ou PDF, o sistema remove comandos LaTeX sem renderização, barras invertidas e sinais de dólar excedentes. |

### 2026-10-31 · Notificações, revisão e notas

**4 alterações · 4 grupos**

Cinco níveis de dificuldade, plano de revisão, fórmulas nas notificações, índices por data e estrelas, cadernos compactos, diagnóstico da IA e cópias de segurança sem configurações de IA.

| Grupo | Atualização |
|---|---|
| **Notificações** | Em todas as páginas, o acesso às notificações fica no canto superior direito, exceto na tela inicial, onde passou para o canto inferior direito. O selo vermelho mostra quantas estão por ler. O painel permite visualizar prévias, abrir mensagens completas e excluir uma, várias ou todas. Abre na parte inferior do celular e flutua no tablet e no computador. Os ícones seguem a ordem idioma → configurações → notificações. No celular, a barra horizontal de 32/36px na tela inicial segue a ordem do computador. A central registra avisos de ações, sucessos e falhas para consulta posterior. Excluir notificações ou esvaziar a lista não gera novos avisos. Cada mensagem mostra data, hora, objeto e página, em vez de indicar apenas “agora”. A primeira abertura de cada compilação, identificada por uma versão única, informa data, resumo e todas as novidades. Prévias e mensagens completas renderizam Markdown e fórmulas LaTeX. Atualizações posteriores no mesmo dia aparecem como complemento e só incluem novidades ainda não enviadas. Fora do horário de pico, a indicação de feriado tem prioridade sobre a de fim de semana. |
| **Caderno de erros** | Os exercícios do caderno e do banco foram reclassificados por conteúdo numa escala de 1–5 estrelas. O plano parte de 20 revisões para 1★, 21 para 2★, 22 para 3★, 24 para 4★ e 28 para 5★. O tipo de erro, os pontos essenciais e o número de variantes refinam o plano até 32 etapas e D1800. A liberação considera a hora de inclusão, a revisão anterior e o intervalo próprio da etapa. D1 abre no dia da inclusão. As demais etapas começam no dia seguinte, com uma por dia. Não é possível compensar várias faltas no mesmo dia. Registros antigos inválidos são revertidos. Há ordenação por número decrescente e dificuldade crescente e índices por data e estrelas. A contagem acompanha os filtros combinados, evitando indicar 6 questões e listar apenas 1. Capítulo, modelo, data, estrelas e ordem ocupam uma barra compacta de uma linha no computador. Abaixo, ao lado da contagem, a opção Limpar redefine os filtros. Fórmulas em bloco ganharam espaço abaixo e matrizes e frações em linha já não comprimem o texto. |
| **Notas** | Os cadernos formam uma grade alinhada à esquerda com três colunas, cartões de 220px e espaçamento de 18px. Os cartões têm a mesma altura, com título, número de páginas e ações alinhados, inclusive no cartão de criação. Há duas colunas no tablet e uma no celular. |
| **Configurações** | A bandeja de rascunhos e o modo de raciocínio trocaram de lugar. O grupo de IA e entrada inteligente mantém suas funções. Em caso de erro, o diagnóstico verifica a compatibilidade entre chave de API, protocolo, URL base e modelo. As cópias exportadas excluem todas as configurações de IA. |

### 2026-10-30 · Recursos, tradução e interação

**8 alterações · 6 grupos**

Novo nome do recurso de álgebra avançada, tipografia e registros de linguagem em dez idiomas, acesso às configurações, prévias de rascunhos, raciocínio, histórico de revisão e uniformização dos tamanhos de texto.

| Grupo | Atualização |
|---|---|
| **Recursos** | O recurso de álgebra avançada passou de /linear-algebra para /advanced-algebra no banco, na entrada inteligente, nos indicadores de origem e na interface. Identificadores e traduções antigos são normalizados ao carregar. |
| **Idiomas** | O cache v10 uniformiza a terminologia matemática e os formatos Chapter N: e § N nos nove idiomas de destino. Corrige a falta de espaço entre palavras, símbolos e etiquetas em linha. Japonês, coreano e chinês tradicional usam tamanho de letra, espaçamento e fonte de títulos iguais aos do chinês simplificado. |
| **Idiomas** | Enunciados, demonstrações, soluções, explicações, modelos e conceitos seguem o registro acadêmico formal. Boas-vindas, lembretes, perguntas, telas vazias e confirmações dirigem-se ao leitor em tom cordial. As traduções e as instruções de geração por IA nos dez idiomas seguem essa distinção. |
| **Layout** | No celular, os botões de destaque da visão geral podem ocupar várias linhas. A origem do erro tem linha própria, sem repetir data e hora. O campo da senha de sincronização ficou menor e os avisos de domínio da matéria usam 13px. Títulos, texto, cabeçalhos e espaços seguem um padrão. Nos demais idiomas, a pontuação depois de etiquetas em linha perdeu espaços indevidos antes do sinal e recuperou os necessários depois dele. Índice geral, itens recentes, títulos e pontos essenciais das anotações usam Markdown e LaTeX. As fórmulas são protegidas antes da tradução e restauradas sem alterações. O título do site conserva apenas a marca. As abreviações das disciplinas ficam na segunda linha do cabeçalho e do título inicial. |
| **Configurações** | Idioma e tradução mostra o idioma atual e abre o seletor. O título chinês da seção de IA e entrada inteligente perdeu o espaço depois de IA. O modo de raciocínio e as intensidades baixa, média, alta e muito alta também podem ser definidos aqui e permanecem sincronizados com a entrada inteligente. Foi removida a indicação redundante de ativação por padrão. |
| **Entrada inteligente** | A bandeja mostra miniaturas e o número de imagens. Toque para ampliar e deslize para navegar. O texto aparece em três linhas e pode ser expandido ou recolhido. Sem texto, não há espaço reservado. |
| **Entrada inteligente** | Também é possível ampliar as imagens de enunciados e resoluções incorretas. Todos os protocolos e modelos iniciam com raciocínio aprofundado em nível alto (high). É possível desativá-lo ou escolher entre baixo, médio, alto e muito alto. O limite de saída do DeepSeek subiu para 64K. Uma resposta vazia aciona nova tentativa com 128K e, se persistir, mais uma com configuração reduzida. |
| **Caderno de erros** | Concluir uma revisão cria o registro e remove a indicação de pendência. Desfazer a conclusão apaga o registro e exibe um aviso imediato. Marcar uma questão como dominada cria um registro de domínio e desmarcá-la o remove. Ao carregar dados antigos, o sistema preenche registros ausentes e exclui os incompatíveis com o estado atual. |

### 2026-10-29 · Tradução, fontes e layout

**18 alterações · 4 grupos**

Retomada de traduções, terminologia especializada, abreviações das disciplinas, tipografia, barra superior, avisos e tela vazia de notas, com ajustes para celulares.

| Grupo | Atualização |
|---|---|
| **Idiomas** | Lotes com falha temporária entram numa fila em segundo plano. As tentativas continuam com intervalos progressivos de 5–30 segundos até concluir a tradução. |
| **Layout** | Os ícones de histórico, tema, idioma e configurações da barra superior usam 18×18 e traço de 1.6. O ícone de tema passou de caractere a SVG do mesmo tamanho. |
| **Layout** | No computador, a solução de referência e a explicação detalhada aparecem lado a lado quando contêm apenas texto. Com fórmulas, ocupam toda a largura para não invadir a outra coluna. O texto deixou de ter limite fixo de caracteres por linha, reduzindo o vazio à direita. |
| **Layout** | O aviso superior ocupa uma linha e recebeu o selo LOCAL FIRST. A tela vazia de notas mostra uma prévia do papel à direita. |
| **Layout** | Nos demais idiomas, as estatísticas dos cartões das disciplinas aparecem na horizontal abaixo da descrição para aproveitar o espaço. O layout chinês foi mantido. |
| **Layout** | Descrições, orientações e mensagens de telas vazias deixaram de usar largura fixa em ch e quebra equilibrada. Cada linha aproveita a largura disponível antes de quebrar. |
| **Fontes** | Texto, etiquetas e marca nos outros idiomas usam o tamanho do chinês. Apenas a navegação superior se compacta conforme o espaço disponível. |
| **Fontes** | Texto, descrições, formulários e controles principais usam fontes sem serifa. Os títulos grandes em chinês mantêm o estilo Song. Nos demais idiomas, os títulos de páginas e seções usam fontes sem serifa. A marca e o selo conservam o estilo Song. |
| **Fontes** | Títulos e texto ficaram um nível menores. No computador, o título inicial usa 66px, os títulos de página 37px e o corpo 14.5px. O celular também recebeu ajustes. A tela inicial continua alinhada à esquerda, com espaço natural à direita. |
| **Layout** | Em telas largas, os botões do cabeçalho ficam na mesma linha, sem serem empurrados pela descrição. Em telas estreitas, continuam com rolagem horizontal. |
| **Layout** | O nome da disciplina ocupa uma largura fixa e recebe reticências quando necessário. A navegação usa o espaço restante. Etiquetas mais compactas permitem exibir as seis opções nas larguras 1440 / 1484. |
| **Layout** | A navegação só se compacta quando necessário. No computador, idiomas de alfabeto latino com termos longos, como o inglês, usam 12.5px / 8px. Japonês, coreano e chinês tradicional mantêm 13.5px / 24px como o chinês simplificado em 1440 / 1484. Entre 901–1420 o modo compacto é comum a todos. No celular, o padrão é o mesmo do chinês. |
| **Layout** | A marca e as abreviações das quatro disciplinas ocupam linhas separadas em chinês e inglês. As abreviações podem quebrar conforme a largura. |
| **Celular** | A barra superior ocupa duas linhas. A marca aparece por inteiro e a busca usa toda a segunda linha, sem pressão dos ícones à direita. A indicação “Buscar questões / conceitos” voltou a ser igual à do computador. |
| **Idiomas** | As instruções de tradução seguem o vocabulário de livros e periódicos acadêmicos do idioma de destino e preservam fórmulas, numeração, referências e convenções para nomes próprios. Há verificações de fórmulas, omissões e trechos ainda em chinês. O novo cache refaz as traduções antigas. |
| **Idiomas** | O cache v7 invalida traduções literais inadequadas. Navegação, botões e títulos frequentes usam glossários fixos nos nove idiomas. O texto segue o estilo dos livros e periódicos de cada idioma e a interface tem regras próprias para cada língua. |
| **Idiomas** | Nos nove idiomas, o subtítulo usa Alg. · Anal. · Geom. · Econ. para álgebra, análise, geometria e economia. A linha da marca deixou de incluir os nomes completos. |
| **Idiomas** | A marca usa nomes curtos fixos como Four-Subject Notebook, 四科目ノート e Cahier des quatre matières para evitar títulos longos gerados por tradução literal. |

### 2026-10-28 · Primeiro aviso e validação

**8 alterações · 6 grupos**

Aviso inicial, validação de datas e capítulos, ordem fixa de álgebra avançada, cabeçalhos e tradução da busca e da aba do navegador.

| Grupo | Atualização |
|---|---|
| **Tela inicial** | Na primeira visita sem IA configurada, um aviso explica que o caderno de erros, os modelos, o banco e as notas já funcionam. A IA pode ser configurada depois para entrada inteligente, tradução e preenchimento automático. |
| **Tela inicial** | Explorar primeiro, fechar no canto superior direito ou abrir as configurações marca o aviso como lido. Ele não volta nas visitas seguintes. |
| **Configurações** | Restaurar os dados iniciais apaga a marca de leitura. O aviso volta a aparecer uma vez na tela inicial. |
| **Caderno de erros** | Datas seguem o formato YYYY-MM-DD HH:mm dia da semana, por exemplo 2026-10-21 22:20 quarta-feira, nas listas, visão geral, editor, exportações e cópias. |
| **Caderno de erros** | Datas antigas são convertidas ao abrir dados, importar cópias ou sincronizar com a nuvem. Ao editar datas ou inserir questões, o dia da semana é preenchido automaticamente. |
| **Livros** | Álgebra avançada segue a ordem dos capítulos 1–10 na visão geral, nos filtros, nos modelos, no banco e nas normas. Ao carregar, erros, modelos e questões salvos são reordenados por capítulo e gravados novamente no dispositivo. |
| **Layout** | Os cabeçalhos ganharam um divisor fino e uma linha de base comum para título, descrição e ações. A navegação por capítulo deixa espaço acima do destino para separá-lo da barra superior. |
| **Idiomas** | A indicação da busca e o título da aba são traduzidos novamente ao trocar de idioma, redimensionar a janela ou redesenhar a página, sem voltar ao chinês. |

### 2026-10-27 · Seletor de protocolo, horários de pico e idiomas

**14 alterações · 6 grupos**

Seleção de protocolo, fila para horários de menor demanda, tradução, compressão de cópias, biblioteca de notas unificada e ajustes nas configurações e nas normas.

| Grupo | Atualização |
|---|---|
| **Interface** | Os seletores de protocolo e de modelo passaram a ter a mesma largura, altura, cantos, borda, espaçamento interno e seta. |
| **Entrada inteligente** | Os avisos de DeepSeek e DeepSeek Harness seguiam o horário oficial de pico nos dias úteis, das 09:00 às 12:00 e das 14:00 às 18:00. Fins de semana e feriados oficiais inteiros ficavam fora do pico, com preço pela metade. |
| **Entrada inteligente** | A nova bandeja permite guardar localmente textos, instruções, imagens das questões e das soluções incorretas para enviar à entrada inteligente fora do pico. A geração bem-sucedida remove o rascunho. |
| **Interface** | O campo de tratamento nas configurações permite saudações como “Boa tarde, Ana”. Se ficar vazio, o nome não aparece. |
| **Interface** | A bandeja passou a mostrar uma linha do tempo dos horários de pico e de menor demanda, uma ilustração de fila vazia e uma lista numerada. O layout aproveita melhor o espaço no computador, tablet e celular e inclui modo escuro. |
| **Interface** | Os diálogos mantêm as ações inferiores de cancelar e confirmar, sem o botão redundante de fechar no canto inferior direito. As instruções no rodapé ficaram menores e alinhadas à esquerda. |
| **Layout** | Configurações e sincronização foram reorganizadas em aparência e tratamento, IA e entrada inteligente, sincronização e dados, informações e atualizações. Uma ilustração de papel reduz os espaços vazios. |
| **Layout** | A página de normas ganhou um resumo à direita com os cinco componentes, o ritmo D1–D30 e os prefixos de numeração. Fica ao lado do texto no computador e em coluna única no celular. |
| **Layout** | Os testes de adaptação passaram a cobrir celular de 390, tablet de 834 / 1112 nas duas orientações e computador de 1440, incluindo altura dos diálogos e transbordamento horizontal. |
| **Biblioteca de notas** | As notas de conhecimento inspiradas no Obsidian aceitam Markdown, [[ligações bidirecionais]], referências de entrada, etiquetas, busca no texto completo e grafo de relações. São exportadas na cópia JSON. |
| **Biblioteca de notas** | As bibliotecas de notas e de conhecimento foram unificadas. É possível alternar entre tudo, cadernos e notas de conhecimento, pesquisar no conjunto e abrir as notas na mesma página. |
| **Idiomas** | O menu de 10 idiomas segue a ordem A–Z dos nomes em inglês. A preferência fica salva e a IA configurada gera e armazena em cache as traduções da interface e do conteúdo. |
| **Idiomas** | A troca de idioma inclui textos curtos, trechos junto a fórmulas, indicações de campos e títulos. A tradução paralela prioriza a interface visível e termos curtos, completando textos longos em segundo plano sem bloquear diálogos em caso de falha. Configurações e histórico ficaram mais largos. Foram revistos os títulos, a marca e as duas colunas do histórico nos demais idiomas. |
| **Cópias de segurança** | A entrada inteligente gera todos os campos no idioma atual. A cópia traduz previamente o conteúdo e gera um arquivo .json.gz compactado com gzip. |

### 2026-10-26 · Notas, digitalização e banco de questões

**25 alterações · 7 grupos**

Reorganização das páginas de notas, arquivamento automático de questões e modelos, ordem dos capítulos, digitalização no celular e histórico de versões.

| Grupo | Atualização |
|---|---|
| **Notas** | Páginas em branco e digitalizadas entram depois da página atual. Cópias continuam logo após a original. |
| **Notas** | A exclusão em lote no editor permite escolher várias páginas, selecionar todas, excluir a seleção ou cancelar. Excluir a última página remove o caderno. |
| **Exportação** | O diálogo separa intervalo, páginas e formato. A grade de páginas destaca melhor a seleção. |
| **Notas** | Os traços ficaram mais grossos. A caneta começa em 12 e vai até 56. A borracha começa em 48 e vai até 140. |
| **Notas** | A paleta reúne 15 cores. O preto é o padrão e o antigo tom de tinta saiu. Branco, cinza, marrom, vermelho, magenta, laranja, dourado, amarelo, verde-claro, verde, verde-azulado, ciano, azul e roxo estão organizados por tons neutros, quentes e frios. |
| **Notas** | Há 10 tipos de papel, incluindo preto, azul-escuro, rosa-claro e azul-acinzentado. A caneta branca sobre papel escuro permite simular uma lousa. |
| **Configurações** | Restaurar os dados iniciais apaga erros, notas, configuração de IA, senha de sincronização, tema e todas as preferências. Só permanecem os modelos e o banco de questões. |
| **Interface** | No celular, desfazer ou refazer preserva a posição horizontal da barra e dos botões, sem voltar ao início. |
| **Interface** | No celular, a barra mantém duas linhas de altura ao alternar entre marca-texto, borracha, laço e reta, mesmo quando muda o número de botões. |
| **Interface** | No celular, as ações do cabeçalho ocupam uma linha. O botão Importar ficou mais curto e Exportar aparece sem rolar. |
| **Interface** | A primeira linha da barra agrupa modo, ferramentas, ponta, cor, papel e espessura. A outra reúne inserção, desfazer e salvar. As paletas de cores e papel têm duas linhas compactas. |
| **Interface** | Escolher uma cor com a borracha ativa retoma o último instrumento usado, seja caneta, marca-texto ou reta, mantendo o tipo de ponta. |
| **Interface** | A biblioteca vazia convida a começar o primeiro caderno. À esquerda fica a capa e à direita as instruções e ações de criar, digitalizar e importar. Exportação e exclusão em lote ficam ocultas. |
| **Notas** | Uma página nova herda o papel da atual. Se o papel for preto, a próxima também terá fundo preto. |
| **Interface** | O cabeçalho do editor perdeu o botão redundante de nova página. A criação continua disponível na barra lateral e nas abas inferiores. |
| **Interface** | No celular, a digitalização inteligente organiza prévia, cartões de filtros e ajustes, páginas da sessão e barra inferior fixa. Filtros e ajustes deixaram de cobrir as instruções da prévia. |
| **Banco e modelos** | As questões com erros inseridas manualmente ou por IA entram no banco correspondente com suas variantes. Os modelos de resolução também são arquivados na biblioteca adequada. |
| **Banco e modelos** | A questão expandida mostra resolução de prova, explicação detalhada, resposta, pontos essenciais e erros frequentes. Os dois últimos são gerados ao arquivar uma nova questão do caderno. |
| **Caderno de erros** | A ordem crescente ou decrescente por capítulo fica salva no dispositivo após atualizar ou reabrir a página. |
| **Importação e exportação** | A cópia JSON inclui modelos e banco de questões. A importação ignora duplicatas exatas e resolve conflitos de numeração pela ordem dos capítulos. |
| **Interface** | O índice geral das quatro disciplinas mostra número, capítulo, questão e estado. No computador, a linha inteira cabe sem rolagem horizontal. |
| **Interface** | A página de normas das quatro disciplinas adota os mesmos campos, regras de numeração, formato de escrita, calendário de revisão D1–D30 e convenções de manutenção. |
| **Interface** | O recorte automático detecta os quatro cantos do papel e remove o fundo, preservando o contorno mesmo em fotos inclinadas. Se a detecção falhar, conserva a foto e avisa. |
| **Interface** | Com a IA configurada, a digitalização usa OCR para texto impresso e manuscrito. É possível editar, copiar ou baixar o resultado em TXT. Sem IA, há um atalho para as configurações. |
| **Interface** | O histórico apresenta resumo, destaques e cartões por categoria, com versões antigas recolhidas. O README do repositório usa tabelas e histórico expansível. |

### 2026-10-25 · Notas, digitalização e layout

**42 alterações · 5 grupos**

As 42 atualizações abrangem notas, importação e exportação, interface, entrada inteligente e navegação.

| Grupo | Atualização |
|---|---|
| **Notas** | Inserir texto ou imagem ativa a navegação e seleciona o objeto para mover ou redimensionar. A escrita à mão permite anotar sobre ele. |
| **Notas** | A digitalização inteligente recorta fotos ou imagens na proporção A4, realça o contraste e salva uma página de notas. |
| **Notas** | O índice mostra os nomes personalizados das páginas. Por padrão, a numeração segue Nota 1 / Nota 2. |
| **Notas** | A nota atual pode ser exportada em PNG ou PDF de uma página com o nome da nota. |
| **Notas** | A biblioteca reúne as capas numa grade, com busca por nome e ações de criar, digitalizar e importar. A capa abre o editor e o topo permite voltar à biblioteca. |
| **Notas** | Caneta esferográfica, caneta-tinteiro e pincel preservam a espessura e a opacidade próprias de cada traço. |
| **Notas** | O laço permite circundar traços e mover ou excluir o conjunto. Trocar de ferramenta desfaz a seleção. |
| **Notas** | Cada caderno abre apenas suas próprias páginas, sem concatenar todas as abas da disciplina. Criação e exclusão também são independentes. |
| **Importação e exportação** | Um botão Exportar permite escolher o caderno atual ou todos, PNG ou PDF e arquivo único ou separado por caderno. A exportação conjunta gera várias imagens PNG ou PDF de várias páginas. |
| **Importação e exportação** | Uma única ação permite selecionar simultaneamente várias imagens e vários PDFs. Cada página vira uma nota independente. |
| **Notas** | O modelo de dados passou a ser notebook → pages. Cada caderno admite várias páginas e as abas inferiores percorrem apenas o caderno atual. Notas antigas viram cadernos de uma página, preservando dados e cartões. |
| **Importação e exportação** | É possível marcar uma, várias ou todas as páginas atuais. Imagens são exportadas por página e PDFs podem ser reunidos ou separados por caderno ou página. |
| **Interface** | A tela de boas-vindas ganhou saudações mais acolhedoras conforme o horário e mensagens de incentivo. A saudação perdeu o ponto final e a vírgula deu lugar a um espaço. |
| **Notas** | As notas passaram a uma biblioteca global independente das disciplinas, acessível pela página inicial. O acesso às anotações de erros de cada disciplina continua igual. |
| **Notas** | O canto superior direito de cada caderno ganhou um botão de exclusão com confirmação. Também é possível marcar vários cadernos ou todos e excluí-los de uma vez. |
| **Interface** | A barra de notas deixou de repetir a volta ao início e a indicação de módulo independente. O título usa a fonte e o peso dos títulos das disciplinas. |
| **Notas** | O editor indica Salvar enquanto há alterações e Salvo após a gravação automática. Clique ou use Ctrl / ⌘ + S para salvar imediatamente. |
| **Interface** | A barra de notas adota a marca da página inicial, com selo, nome do caderno das quatro disciplinas e subtítulo “Várias páginas · Escrita à mão · Digitalização · Exportação”. |
| **Entrada inteligente** | É possível anexar uma resolução incorreta em texto ou imagem. Antes da solução de referência, a IA indica o passo incorreto, a dificuldade real, como corrigir e como evitar o erro. Sem anexo, o fluxo permanece igual. |
| **Navegação** | As notas ganharam atalhos para as quatro disciplinas e cada disciplina recebeu um atalho para a biblioteca de notas na barra superior. |
| **Notas** | Clique no título do editor para renomear. Há uma indicação ao lado do título e o botão da barra de páginas foi mantido. |
| **Interface** | A barra superior deixou de repetir o nome da tela. Filtros e criação de erros foram separados. A biblioteca de modelos ganhou índice de capítulos e cartões em duas colunas. As normas usam linhas mais curtas. |
| **Entrada inteligente** | Erros de escape no JSON, inclusive barras invertidas de LaTeX, são corrigidos automaticamente. Se o formato continuar inválido, há uma nova tentativa de geração. |
| **Notas** | A barra lateral mostra miniaturas e permite duplicar, mover para cima ou para baixo e excluir páginas. Também há temas de capa, ferramenta de reta e cópia com laço. |
| **Interface** | As quatro disciplinas compartilham índice geral, distribuição das causas de erro, índice por capítulo, itens recentes e método de revisão. As telas vazias e os acessos também seguem o mesmo padrão. |
| **Notas** | A digitalização de várias páginas inclui recorte automático e ajustável, filtros original, automático, realçado, cinza e preto e branco, rotação, captura contínua e exportação direta em PDF após salvar. |
| **Interface** | Digitalizar A4 passou a se chamar Digitalização inteligente nas páginas, botões, diálogos, títulos das notas e textos de exportação. |
| **Interface** | O cabeçalho do editor reúne cinco ações. A capa ficou na barra de páginas e a digitalização inteligente é o botão principal. No computador, o cabeçalho ocupa uma linha. |
| **Notas** | Renomear e Excluir ficam abaixo de cada caderno. É possível renomear sem abrir, com o nome atual já preenchido. |
| **Notas** | Barra lateral, abas inferiores, barra de páginas e seleção para exportação atualizam a numeração ao inserir, duplicar, mover, excluir ou digitalizar páginas. |
| **Notas** | A opção Trocar permite escolher duas páginas quaisquer, mesmo não adjacentes. A numeração é refeita e a página em uso continua selecionada. |
| **Interface** | Os atalhos da tela inicial e das quatro visões gerais abrem a biblioteca, mesmo vazia, em vez da última página editada. |
| **Notas** | A ação Capa troca a imagem sem abrir o caderno. No editor, o botão continua alterando o caderno atual. |
| **Notas** | A digitalização deixou de truncar lotes em 20 páginas. Lista, numeração e PDF usam a quantidade real. A exportação libera a memória da tela de desenho a cada página. |
| **Notas** | Capas personalizadas aceitam JPG ou PNG com recorte automático em 3:4. É possível visualizar, remover ou restaurar a capa padrão. Biblioteca e editor usam a mesma capa. |
| **Interface** | Nos diálogos, só o conteúdo rola e o fundo fica bloqueado. A lista de exportação perdeu a rolagem aninhada. Cada página mantém apenas uma barra vertical. |
| **Notas** | O editor de capas permite preencher o quadro com recorte ou mostrar a imagem inteira. Ajuste zoom, posição horizontal e vertical ou arraste a imagem, aplique e salve. |
| **Interface** | O índice de modelos usa duas colunas para distribuir os dez capítulos sem cartões isolados. No celular, diálogos em flex ocupam a tela inteira com corpo rolável e ações fixas no rodapé. |
| **Interface** | A rota de economia ocidental mudou de #/xifang para #/xijing na visão geral, nos erros, nos modelos, no banco e nas normas. Links antigos são redirecionados. |
| **Notas** | A chave interna passou a ser xijing. Dados locais, cópias JSON antigas, dados sincronizados e cadernos migram automaticamente. Não há novas gravações em xifang. |
| **Interface** | No celular, a barra de ferramentas do editor ocupa duas linhas horizontais e as ações do cabeçalho uma linha com rolagem horizontal. A área de escrita aparece mais cedo na tela. |
| **Interface** | A etiqueta de dispositivos nas boas-vindas passou a mostrar Celular / Tablet / Computador. |

### 2026-10-24 · Numeração, papel e dispositivos

**36 alterações · 8 grupos**

As 36 atualizações abrangem modelos de IA, imagens, notas, questões e modelos de solução, importação e cópias, interface, adaptação a telas e numeração.

| Grupo | Atualização |
|---|---|
| **Modelos de IA** | Compatibilidade com a API da OpenAI, DeepSeek, Anthropic, Google Gemini, xAI Grok, Qwen, Moonshot Kimi e DeepSeek Harness. Os modelos aparecem do lançamento mais recente ao mais antigo. |
| **Modelos de IA** | A entrada inteligente gera resolução de prova, explicação detalhada, resposta, modelo em quatro partes e variantes. Se faltar conteúdo obrigatório, bloqueia o arquivamento automático. |
| **Modelos de IA** | A lista conserva apenas modelos de conversa com geração de texto. Modelos indicados como indisponíveis pelo fornecedor são removidos e podem ser restaurados nas configurações. |
| **Importação de imagens** | No celular, é possível fotografar, usar a galeria do sistema ou escolher imagens salvas pelo WeChat. Há instruções específicas dentro do WeChat. |
| **Notas** | Cada disciplina ganhou um caderno com escrita à mão, marca-texto, borracha, gestão de páginas e importação de imagens e PDFs. A primeira importação de PDF precisa de conexão para carregar o leitor. |
| **Notas** | Notas e anotações de erros receberam 6 tipos de papel (branco, pautado, quadriculado, pontilhado, creme e kraft) e 8 cores de caneta (tinta escura, vermelho, laranja, amarelo, verde, ciano, azul e roxo). |
| **Notas** | Abaixo de cada erro, há espaço para texto e escrita na tela sensível ao toque. Ao salvar, é possível criar uma página com enunciado, resolução de prova, explicação detalhada, resposta de referência, anotação e horários do erro e da nota. |
| **Notas** | As páginas aceitam texto com tamanho e alinhamento ajustáveis e imagens coladas diretamente. Na navegação, arraste os objetos e clique duas vezes para editar o texto. |
| **Notas** | As folhas quadriculadas e pontilhadas repetem o padrão por toda a página com contraste maior, sem se limitar a um canto. |
| **Notas** | A área de escrita desativa seleção de texto, menu de cópia por toque longo e arraste para evitar interrupções ao usar a caneta digital. Os campos de texto mantêm a seleção. |
| **Notas** | A borracha ficou mais grossa, com controle deslizante em tempo real e círculo que indica a área apagada. O toque simples voltou a apagar. Nas anotações de erros, a borracha aumentou para cerca de 18px. |
| **Notas** | A espessura das notas vai até 24 e começa em 7. Para anotações de erros, há pontas fina, média, grossa e extragrossa, de aproximadamente 3–14px. |
| **Notas** | A borracha apaga a área indicada. Foram corrigidos o excesso de largura durante o arraste e o reaparecimento de traços ao voltar à caneta. Ao soltar, a página é redesenhada com a largura real. |
| **Notas** | Cada traço do marca-texto é composto de uma só vez, sem pontos escuros no início ou nas junções. Espessura e opacidade permanecem uniformes. |
| **Notas** | Na navegação, clique ou toque duas vezes em texto ou imagem para editar. É possível alterar conteúdo, tamanho e alinhamento do texto, substituir imagens ou excluir qualquer dos objetos. |
| **Notas** | Um clique no texto ou imagem mostra uma alça inferior direita para redimensionar proporcionalmente. A imagem conserva a proporção e o texto ajusta tamanho da fonte e largura juntos. |
| **Notas** | Escolher papel, caneta, marca-texto, cor, espessura, borracha ou largura da borracha ativa automaticamente a escrita. |
| **Notas** | Textos e imagens ampliados ficam dentro da página. A alça inferior direita permanece acessível após mover ou redimensionar. |
| **Notas** | A caixa de texto se ajusta ao conteúdo e quebra linhas ao atingir a largura da página, sem deixar uma caixa vazia excessiva. |
| **Notas** | O limite de arraste usa a largura visível, permitindo mover o texto ampliado para os lados. O tamanho da letra independe da largura máxima e pode aumentar até o limite da página. |
| **Notas** | A alça acompanha o mouse ou o toque na proporção 1:1. O texto considera a largura visível e a imagem usa o deslocamento horizontal do ponteiro. |
| **Notas** | A moldura acompanha a proporção da imagem sem faixas vazias. É possível ampliar até ocupar a página inteira. O arraste considera as dimensões visíveis. |
| **Questões e modelos** | Enunciados, títulos, quatro seções dos modelos, blocos e variantes usam Markdown e LaTeX. As fórmulas das questões e dos modelos foram convertidas para LaTeX e 3916 passaram na verificação de renderização pelo Temml. |
| **Importação e cópias** | Antes de importar JSON, a tela compara as quantidades locais e do arquivo. É possível mesclar ou substituir. Em conflitos de número, conteúdos iguais são ignorados. Se forem distintos, o sistema pode perguntar se deve renumerar por data de inclusão. |
| **Interface** | Desfazer, refazer e limpar nas notas e anotações de erros usam ícones com dicas ao passar o cursor e rótulos para leitores de tela. |
| **Interface** | A tela inicial perdeu a linha decorativa vertical à esquerda e manteve o papel e o brilho radial no canto superior direito. |
| **Interface** | A tela de erros vazia oferece Adicionar manualmente e Entrada inteligente. Os mesmos botões aparecem nas telas vazias de modelos, banco e visão geral. |
| **Adaptação a telas** | Nos tablets, a leitura usa 16px e altura de linha 1.9. Em telas horizontais estreitas de 901–1080px, como OPPO Pad Mini, a trilha de navegação fica oculta para dar espaço às abas e à busca. |
| **Interface** | A etiqueta CHANGELOG e a descrição superior saíram do histórico, que abre diretamente nas novidades recentes. |
| **Interface** | Ao expandir o histórico, apenas o conteúdo rola. Foi removida a barra extra do diálogo. |
| **Numeração** | Álgebra avançada usa A-001, geometria analítica G-001, economia ocidental E-001 e análise matemática mantém M-001. Ao carregar, números antigos são migrados por ordem de inclusão. |
| **Adaptação a telas** | A faixa de 320–1920px recebeu barra superior com quebra de linha no celular, diálogos em tela inteira e rolagem interna de tabelas e fórmulas longas. No computador, o texto ocupa até 1280px. |
| **Adaptação a telas** | Ajustes para iPhone Duo, iPad mini, HUAWEI Mate XT, OPPO Pad Mini e outros incluem início em duas colunas no tablet, barra compacta em telas estreitas na horizontal, margens de segurança e capa compacta em telas baixas. A faixa de 360–1280px ficou sem transbordamento horizontal. |
| **Adaptação a telas** | A tela externa Flip de 300–430px usa uma coluna compacta, a interna Fold de 600–900px usa duas e a TriFold de 1000–1200px usa layout largo. Foram contemplados Z Fold8 / Flip8 / TriFold, Find N6, Magic V6 / V Flip2 e Xiaomi 18 Fold. |
| **Interface** | As configurações na barra superior e no rodapé inicial usam engrenagens. O rodapé ganhou um link para o guia detalhado e um ícone do histórico. O diálogo de novidades perdeu o botão duplicado de fechar na base e passou a usar um cartão de atualizações recentes com itens agrupados. |
| **Interface** | Os botões repetidos de configurações e sincronização e de tema no fim da barra lateral deram lugar aos ícones do canto superior direito. |

### 2026-10-23 · Lançamento inicial

**5 alterações · 5 grupos**

A primeira versão trouxe 5 novidades em lançamento, conteúdo, revisão, dados e IA.

| Grupo | Atualização |
|---|---|
| **Lançamento** | Estreia do caderno de erros para álgebra avançada, análise matemática, geometria analítica e economia ocidental. |
| **Conteúdo** | Foram incluídos 118 modelos de resolução. Cada erro pode ter número, data, capítulo, modelo, dificuldade e conceitos essenciais. O banco de questões foi ampliado depois. |
| **Revisão** | Cada questão pode ser marcada como dominada ou ainda não dominada. Há busca, filtros, exportação e importação. |
| **Dados** | Segundo o histórico desta versão, os dados eram salvos por padrão no localStorage do navegador. O README menciona IndexedDB. Havia a opção de usar server.js localmente para sincronizar dispositivos. |
| **IA** | A entrada inteligente inclui uma fila de preenchimento automático após o registro. Fechar a página adia o processamento da fila. |
</details>


## Privacidade e limites

- As chaves de IA ficam no navegador; ao usar o seu próprio servidor local, a configuração fornecida é enviada a esse servidor. Chamadas diretas a partir de páginas estáticas dependem do CORS da API.
- O banco deixa vazios os campos sem dados, como <code>verification</code>, <code>relatedEntries</code> e, em análise matemática, <code>templateId</code>. A página oculta rótulos vazios. Consulte o livro e a resolução de referência quando precisar desses detalhes.
- No GitHub Pages, o banco é carregado por disciplina e armazenado no IndexedDB. Consulte os artefatos e o registro da versão para saber o tamanho exato. O arquivo único mantém o modo local independente.
- Modelos podem errar. Confira a resposta com o enunciado, o livro e as hipóteses dos teoremas. O site auxilia o estudo e não substitui o material didático, o professor nem as exigências da prova.

## Informações técnicas

- O GitHub Pages hospeda a interface; a compilação Pages divide o banco por disciplina. O arquivo autónomo offline não depende da nuvem.
- O marked interpreta Markdown e o Temml renderiza fórmulas.
- O HTML funciona sem um framework de interface em tempo de execução.
- O servidor Node local opcional fornece arquivos estáticos, sincronização de estado e um proxy de IA.
- O IndexedDB é o armazenamento principal de erros, notas, configurações e partes do banco. O localStorage conserva apenas uma pequena cópia auxiliar. A página permite migrar dados por exportação e importação.

## Código, compilação e licença

O [repositório público](https://github.com/lanzaihua/lanzaihua.github.io) usa a ramificação <code>main</code>. O código pode ser consultado, pesquisado e comparado diretamente. Devido ao tamanho do banco, o código completo para compilação acompanha a versão v2027.01.02. O GitHub Actions publica a ramificação principal no [GitHub Pages](https://lanzaihua.github.io). Veja o [procedimento de recuperação](docs/PAGES-RECOVERY.md).

### Repositório e licença

- A [licença MIT](LICENSE) permite estudar, modificar, distribuir e desenvolver derivados. Preserve os avisos de autoria e licença.
- O [source.zip da versão v2027.01.01](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip) contém <code>src/</code> com o banco em <code>src/data/</code>, <code>build.js</code>, <code>server.js</code>, <code>skills.js</code>, <code>tools/</code> e <code>Makefile</code>. Confira os arquivos com <code>sha256sum -c SHA256SUMS</code> usando a lista da mesma versão.
- O banco e os modelos ficam em <code>src/data/</code>. A página estática exportada pode ser hospedada sem Node.
- Use Issues para informar problemas ou fazer sugestões. Não envie alterações com dados pessoais de estudo, chaves ou digitalizações de livros sem autorização.
- Os recursos das quatro disciplinas ficam em [skills/](skills/) e o pacote completo em [skills/skills-full.zip](skills/skills-full.zip). Os materiais destinam-se ao estudo pessoal. Os direitos sobre livros de terceiros pertencem aos respectivos titulares.
- Contato: <3554833568@qq.com>.

### Estrutura do código

| Caminho | Conteúdo |
|---|---|
| <code>src/js/</code> | Banco, erros, modelos, Markdown, fórmulas, IA, notas, simulados, notificações e histórico |
| <code>src/styles.css</code> e <code>src/index.template.html</code> | Estilos e modelo da página |
| <code>build.js</code>, <code>server.js</code> e <code>skills.js</code> | Compilação, sincronização em rede local e índice de recursos |
| <code>tools/</code> | Verificação do banco e do site, compilação, pacotes didáticos, testes de interação e desempenho em 8 dimensões de tela, publicação e empacotamento |
| <code>tests/</code> | Regressões de proteção de dados, fórmulas, notificações, progresso, interface, simulados, alternativas de armazenamento, divisão do banco, falhas de IndexedDB, links diretos, fila de revisão e segurança das APIs |

O repositório atual inclui src/data/. É possível compilar uma cópia limpa de main; cada arquivo de publicação corresponde à sua tag.

### Compilação e execução local



    npm ci && npm test        # Instalar dependências e testar
    node build.js             # Gerar dist/index.html
    node build.js --pages     # Gerar a edição GitHub Pages
    node server.js            # Sincronização e proxy de IA em http://127.0.0.1:4173
    node server.js --lan      # Acesso pelo celular na mesma rede local

Erros, modelos, banco e notas funcionam sem configurar IA.

### Linguagens e ferramentas

O GitHub calcula as estatísticas com base no código-fonte. O arquivo gerado <code>index.html</code> recebe <code>linguist-generated=true</code> em <code>.gitattributes</code>. O modelo HTML, os módulos JavaScript e o CSS em <code>src/</code> continuam na contagem.

A auditoria independente do banco usa Python. O empacotamento prepara os arquivos de lançamento. O script de linguagens verifica seis categorias de código e falha se restar apenas HTML. O script de shell e o Makefile oferecem as mesmas verificações locais.

    python tools/audit_bank.py --strict-difficulty   # Auditar o banco
    node tools/check_repo_languages.js              # Conferir as linguagens
    python tools/package-source.py --all            # Gerar source.zip, site estático e SHA256SUMS
    bash tools/check.sh                             # Executar todas as verificações
    make check                                      # Executar pelo Makefile

## Sugestões e correções

Se encontrar problemas no layout, em questões, modelos ou respostas de IA, abra uma issue no repositório ou envie um e-mail para <3554833568@qq.com>. Também é possível corrigir sua cópia diretamente na página.

---

<div align="center"><sub>Guarde o que já resolveu para acertar na próxima vez.</sub></div>
