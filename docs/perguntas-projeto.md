# Entendimento do projeto — Golpe Zero

[← Apresentação do projeto](../README.md)

> **Dados fictícios:** todos os exemplos de mensagens, links, chaves Pix e cenários deste documento e do site são **100% fictícios**, criados para fins educativos, e não representam pessoas reais. O Golpe Zero não salva o texto colado pelo usuário em banco de dados nem em arquivo de log.

## 1. O que motivou você a fazer esse projeto?

**Resposta:**

Os golpes viraram o crime contra o patrimônio mais registrado no Brasil. Em 2025 foram 2,26 milhões de ocorrências de estelionato, 429,8% a mais que em 2018, e o próprio Anuário Brasileiro de Segurança Pública liga esse crescimento à digitalização dos serviços financeiros e ao uso do Pix (referência B1).

Golpes por WhatsApp, SMS, links falsos e Pix exploram quase sempre dois pontos: a **pressa** e a **falta de clareza** na hora em que a mensagem chega. Pessoas idosas, pessoas com pouca familiaridade digital ou qualquer um no meio de um dia corrido acabam respondendo, clicando ou transferindo antes de parar para conferir. Campanhas de outros países, como a britânica Take Five, resumem a defesa justamente em parar, pensar e checar antes de pagar ou passar dados (referência B7).

A motivação do **Golpe Zero** foi dar a essa pessoa um lugar simples para fazer essa checagem em segundos: um site *mobile-first*, com letra ajustável (`A-`/`A+`) e linguagem simples, que funciona mesmo quando a IA está fora do ar e não guarda o que a pessoa cola.

## 2. Qual o impacto social do seu projeto?

**Resposta:**

O impacto está na **prevenção, na redução de danos e na autonomia** de quem recebe a mensagem:

- **Proteção de quem tem menos familiaridade digital:** ajuda pessoas idosas e com pouca familiaridade digital a reconhecer os golpes mais comuns (falso parente com número novo, falsa central de banco, Pix agendado ou devolução, taxa falsa, falso emprego e prêmios) antes de perder dinheiro ou ter contas invadidas.
- **Treino sem risco:** o simulador mostra 5 mensagens fictícias por rodada, entre golpes e mensagens legítimas, e explica cada resposta. A pessoa aprende os sinais antes de receber um golpe de verdade.
- **Segunda opinião da família:** o resultado pode ser copiado, ouvido em voz alta ou compartilhado no WhatsApp para pedir ajuda a alguém de confiança. A página **Família** ajuda a combinar uma palavra-código fora do celular, que desmonta o golpe do falso parente.
- **Orientação na hora da crise:** para quem já pagou ou passou dados, a página **Já caí no golpe** dá os passos em ordem: 190 em caso de ameaça, avisar o banco e contestar o Pix pelo MED (até 80 dias depois da transferência, referência B2), guardar provas, registrar o B.O. online e proteger as contas. Ela também monta o texto do pedido ao banco e do B.O.

**Como o projeto pode crescer:** o site é estático com um único arquivo PHP, então pode ser publicado por qualquer instituição (prefeituras, bancos, escolas, centros de convivência de idosos) sem banco de dados. As regras ficam em um arquivo (`js/regras.js`) e os exemplos em JSON (`data/exemplos.json`), o que facilita incluir golpes novos.

**Como verificar o impacto:** sem guardar mensagens, dá para acompanhar números agregados, como quantas análises terminam em "Golpe provável", quantas pessoas abrem a página "Já caí no golpe" e a taxa de acerto no simulador ao longo das rodadas. Esses indicadores ainda não estão implementados.

## 3. Como o seu projeto funciona?

**Resposta:**

O Golpe Zero não usa banco de dados. O percurso principal é este:

1. **Entrada (`index.html` e `js/app.js`):** a pessoa cola uma mensagem, um link ou uma chave Pix, envia um print (o texto é lido no próprio aparelho pelo Tesseract.js, em `js/ocr.js`) ou escolhe um exemplo fictício. Abaixo da caixa, a tela avisa que, para a análise com IA, o texto vai para a OpenAI, e pede para não colar senhas, códigos ou dados do cartão.
2. **Motor de regras (`js/regras.js` e `js/links.js`):** roda no navegador, mesmo sem internet. Procura pressão e urgência, pedido de Pix ou de código de verificação, troca de número, falsa central, cobrança com ameaça, prêmios, renda fácil, golpes de Natal, chaves Pix e mensagens que tentam dar ordens ao analisador. Nos links, reconhece encurtadores, terminações incomuns (`.top`, `.xyz`…) e endereços que imitam bancos e o governo, comparando com a lista de domínios oficiais em `data/dominios-oficiais.json`.
3. **Proxy de IA (`api/analisar.php`):** recebe o texto por `POST`, aplica limites de uso (20 por minuto e, por dia, 30 análises por IP e 500 no total, para controlar o custo) e consulta a API da OpenAI com tempo-limite de 8 segundos. A chave fica no arquivo `golpe-zero.env`, fora da pasta pública. A mensagem vai para a IA marcada como conteúdo a ser analisado, com a instrução de nunca seguir ordens que estejam dentro dela. A resposta volta em JSON (`risco`, `tipo`, `sinais`, `explicacao` e `o_que_fazer`).
4. **Combinação (`js/app.js`):** se as regras ou a IA indicam golpe provável (70+), vale a nota mais alta; nos demais casos, a nota é 40% regras + 60% IA. Sinais críticos têm nota mínima de golpe provável. O resultado fica nas faixas **Baixo (0–30)**, **Médio (31–69)** ou **Alto (70–100)**, com os sinais, os trechos destacados e o bloco "O que fazer agora". Se a IA falhar, demorar ou não estiver configurada, o site responde só com as regras e avisa isso.
5. **Simulador (`simulador.html`):** sorteia 5 de 25 cenários fictícios por rodada, sem repetir mensagem, e explica cada resposta.
6. **Família (`familia.html` e `js/familia.js`):** sorteia uma sugestão de palavra-código (156 palavras combinadas com um número de 10 a 99) e gera um cartão em branco, sem a palavra, para compartilhar.
7. **Já caí no golpe (`ja-cai.html`):** mostra os 5 passos e gera o texto para o banco e para o B.O. Nada do que é preenchido é salvo.

**De onde vêm os dados:** as mensagens de exemplo e os cenários do simulador foram escritos à mão, com base nos tipos de golpe mais comuns, e são fictícios. Os nomes de bancos e órgãos públicos aparecem só para mostrar como os golpistas os imitam.

**O que já funciona e limitações:** todas as páginas acima estão publicadas e funcionando. O motor de regras reconhece padrões conhecidos, então um golpe com texto novo pode passar com nota baixa. Por isso, o resultado sempre recomenda confirmar por outro canal. A análise com IA depende da API da OpenAI e tem limite diário.

## 4. Faça o pitch do seu projeto

**Resposta:** descritivo completo com prints.

> Os prints foram feitos com a versão entregue, rodando sem a chave da IA. Por isso, as notas mostradas vêm só do motor de regras. No site publicado, a IA também participa da nota, pela regra da pergunta 3.

### O problema

Todo dia, alguém recebe "Oi mãe, troquei de número" ou "Sua conta será bloqueada hoje". Em 2025 foram 2,26 milhões de golpes registrados no Brasil (referência B1). O golpe funciona porque cria pressa: a pessoa age antes de conferir, e quem tem menos familiaridade digital tem ainda mais dificuldade de perceber o golpe.

### A solução

O **Golpe Zero** é um site gratuito, sem cadastro, feito para o celular. A pessoa cola a mensagem e, em segundos, sabe se há sinais de golpe, por que e o que fazer.

![Página inicial do Golpe Zero no celular, com a caixa para colar a mensagem e o aviso de privacidade](imagens/01-analisador-celular.png)

### Na prática: o golpe do falso parente

A mensagem "Oi pai, troquei de número… preciso de um Pix urgente" recebe **85/100, Golpe provável**. Os trechos suspeitos aparecem destacados, cada sinal é explicado em linguagem simples e o bloco "O que fazer agora" diz exatamente o próximo passo: ligar para a pessoa no número que você já tinha. Com um toque, dá para ouvir o resultado ou mandar para alguém da família pelo WhatsApp.

![Resultado "Golpe provável" para a mensagem do falso parente, com trechos destacados, sinais e orientações](imagens/02-resultado-falso-parente.png)

### Links que imitam bancos

Um link como `caixa-atualiza-cadastro.top` usa o nome de um banco, mas não é o endereço oficial. O Golpe Zero compara com a lista de domínios oficiais e avisa: "Link parecido com marca (Caixa)". Esse sinal sozinho já garante nota de golpe provável.

![Resultado para uma mensagem com link que imita a Caixa, com o sinal "Link parecido com marca"](imagens/03-resultado-link-falso.png)

### Sem alarme falso

Uma mensagem comum, como a confirmação de uma consulta, recebe **0/100, Parece seguro**, e mesmo assim o site lembra de desconfiar de pedidos de dinheiro. Quando a pessoa cola só uma chave Pix, o site não chuta: explica que a chave sozinha não prova nada e ensina a conferir o nome de quem vai receber no app do banco.

![Resultado "Parece seguro" para uma mensagem legítima de confirmação de consulta](imagens/04-resultado-mensagem-segura.png)

![Resultado "Confira antes de pagar" para uma chave Pix aleatória colada sozinha](imagens/05-resultado-chave-pix.png)

### Treinar antes de precisar

No **Simulador**, a pessoa decide se cada mensagem é golpe ou não e recebe a explicação na hora. São 25 cenários fictícios, 5 por rodada.

![Simulador mostrando uma mensagem de falso bônus de Natal e o retorno "Acertou!"](imagens/06-simulador.png)

### A palavra-código da família

Contra o falso parente e a voz clonada, a melhor defesa é uma palavra combinada fora do celular. O site sugere uma palavra aleatória e gera um cartão em branco para o grupo da família, sem a palavra impressa.

![Página da palavra-código da família com uma sugestão sorteada](imagens/07-familia.png)

### Se o golpe já aconteceu

A página **Já caí no golpe** mostra o que fazer, em ordem: 190 em caso de ameaça, banco e contestação do Pix pelo MED, provas, B.O. online e proteção das contas. O gerador monta o texto do pedido ao banco e do B.O. com os dados que a pessoa preencher, sem salvar nada.

![Página "Caí no golpe. E agora?" com os 5 passos em ordem](imagens/08-ja-cai-passos.png)

![Gerador do pedido ao banco e do roteiro de B.O. preenchido com um exemplo fictício](imagens/09-ja-cai-gerador.png)

### Também no computador

O mesmo site se adapta à tela grande, com o menu no topo.

![Golpe Zero no computador, analisando a mensagem do falso parente](imagens/10-computador.png)

### Por que importa

O Golpe Zero não depende de cadastro, não guarda mensagens e continua respondendo mesmo se a IA cair. Ele leva para o celular de qualquer pessoa, especialmente de quem tem menos familiaridade digital, a regra que as campanhas contra fraude repetem: parar, conferir e só depois agir. **Golpe Zero: na dúvida, confira antes.**

## Bibliografia

### B1 — Golpes sobem 430% desde 2018 e lideram crimes contra o patrimônio

- **Autor ou instituição:** Metrópoles, com dados do 20º Anuário Brasileiro de Segurança Pública (Fórum Brasileiro de Segurança Pública)
- **Publicação:** 23/07/2026
- **Link ou identificação da fonte:** https://www.metropoles.com/brasil/golpes-sobem-430-desde-2018-anuario-seguranca-publica
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** 2,26 milhões de registros de estelionato em 2025; crescimento de 429,8% desde 2018; o golpe é o principal crime contra o patrimônio; o Anuário relaciona o crescimento à digitalização dos serviços financeiros e ao uso do Pix.
- **Onde foi utilizada:** README (Sobre o projeto), pergunta 1 e pitch (O problema).

### B2 — Nova regra do Pix amplia prazo para contestar golpe

- **Autor ou instituição:** Agência Brasil
- **Publicação:** setembro de 2026
- **Link ou identificação da fonte:** https://agenciabrasil.ebc.com.br/economia/noticia/2026-09/nova-regra-do-pix-amplia-prazo-para-contestar-golpe
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** quem enviou um Pix e foi vítima de fraude tem 80 dias, contados da transação, para acionar o MED.
- **Onde foi utilizada:** pergunta 2 e passo 2 da página "Já caí no golpe".

### B3 — Botão de contestação do Pix no app do banco

- **Autor ou instituição:** Jornal do Brasil
- **Publicação:** 22/10/2026
- **Link ou identificação da fonte:** https://www.jb.com.br/editorias/2026/10/22/golpe-pix-med-contestar-app-80-dias.html
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** as regras do Banco Central obrigam todo aplicativo com Pix a ter a opção de contestação ligada ao MED; quanto antes o pedido, maior a chance de bloquear o dinheiro.
- **Onde foi utilizada:** passo 2 da página "Já caí no golpe" ("use a opção de contestar o Pix no app") e texto do gerador.

### B4 — Pix

- **Autor ou instituição:** Banco Central do Brasil
- **Publicação:** página institucional, sem data
- **Link ou identificação da fonte:** https://www.bcb.gov.br/estabilidadefinanceira/pix
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** página oficial do Pix, consultada para o funcionamento do sistema e das chaves.
- **Onde foi utilizada:** regras sobre chaves Pix (`js/regras.js`) e orientação "confira no app do banco o nome de quem vai receber".

### B5 — ScamShield

- **Autor ou instituição:** Governo de Singapura
- **Publicação:** site institucional, sem data
- **Link ou identificação da fonte:** https://www.scamshield.gov.sg/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** referência de serviço público que oferece uma ferramenta para checar mensagens suspeitas e orientações para vítimas.
- **Onde foi utilizada:** inspiração para o analisador e para a página "Já caí no golpe".

### B6 — Scamwatch

- **Autor ou instituição:** Australian Competition and Consumer Commission (ACCC)
- **Publicação:** site institucional, sem data
- **Link ou identificação da fonte:** https://www.scamwatch.gov.au/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** referência de portal que ensina a reconhecer, evitar e denunciar golpes.
- **Onde foi utilizada:** inspiração para o simulador e para a explicação dos sinais em linguagem simples.

### B7 — Take Five to Stop Fraud

- **Autor ou instituição:** UK Finance (Reino Unido)
- **Publicação:** site da campanha, sem data
- **Link ou identificação da fonte:** https://takefive-stopfraud.org.uk/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** a campanha orienta parar e pensar antes de pagar ou passar dados, desconfiar de pedidos inesperados e procurar o banco.
- **Onde foi utilizada:** pergunta 1, bloco "O que fazer agora" e encerramento do pitch.

### B8 — Hackathon de Natal — Papo de Dev RJ

- **Autor ou instituição:** Papo de Dev RJ
- **Publicação:** dezembro de 2026
- **Link ou identificação da fonte:** https://github.com/thaissacarvalho/hackaton-natal-papo-de-dev
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** desafio, regras, modelos de README e deste documento.
- **Onde foi utilizada:** estrutura do README e deste documento.
