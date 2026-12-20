# Golpe Zero – Detector de Golpes Digitais

**Hackathon de Natal — Papo de Dev RJ · 2026**  
**Tema:** Segurança Pública  
**Participante:** Koity Sakaguchi  
**Área de atuação:** Full Stack  
**Formato da entrega:** Aplicação web (site publicado na HostGator)  
**Pitch:** descritivo com prints no [documento complementar](docs/perguntas-projeto.md#4-faça-o-pitch-do-seu-projeto)  
**Perfil para divulgação em caso de premiação:** https://www.linkedin.com/in/koity-sakaguchi/ Instagram: @koity_sakaguchi

> **Dados fictícios e privacidade:** todos os exemplos de mensagens, links, chaves Pix e cenários deste repositório são **100% fictícios**, criados para fins educativos, e não representam pessoas reais. O Golpe Zero **não salva** o texto colado pelo usuário em banco de dados nem em arquivo de log. Para a análise com IA, o texto é enviado à API da OpenAI, e a tela avisa isso antes da análise.

## Sobre o projeto

Os golpes viraram o crime contra o patrimônio mais registrado no Brasil: foram 2,26 milhões de ocorrências de estelionato em 2025, segundo o Anuário Brasileiro de Segurança Pública (referência B1 do [documento complementar](docs/perguntas-projeto.md#bibliografia)). Falso parente, falsa central de banco, boleto falso, falso emprego, prêmios e Pix agendado funcionam do mesmo jeito: criam pressa para a pessoa agir antes de conferir.

O **Golpe Zero** é um site *mobile-first*, pensado para quem tem pouca familiaridade digital, como pessoas idosas. A pessoa cola a mensagem, o link, o print ou a chave Pix e recebe na hora uma nota de risco, os sinais que chamaram atenção explicados em linguagem simples e o que fazer agora. O site também treina o olhar com um simulador, ajuda a família a combinar uma palavra-código contra o golpe do falso parente e orienta quem já caiu no golpe.

## Acesso à entrega

- **Site publicado na HostGator:** https://golpe-zero-rj.com.br/
- **Código-fonte:** https://github.com/koityalex/golpe-zero

## Versão entregue

**Identificação da versão:** tag [`v1.0-entrega`](https://github.com/koityalex/golpe-zero/tree/v1.0-entrega) do repositório. O link do commit correspondente vai no e-mail de submissão.

O site publicado corresponde a essa versão. O repositório e o site ficam acessíveis, sem alterações, de 21 a 25/12/2026, inclusive.

## Funcionalidades e resultados

- **Analisador** (`index.html`): recebe texto, link, chave Pix ou print (o texto do print é lido no próprio aparelho). Mostra:
  - nota de risco de 0 a 100, nas faixas **Baixo (0–30)**, **Médio (31–69)** e **Alto (70–100)**;
  - tipo provável do golpe e os sinais encontrados, com os trechos suspeitos destacados na mensagem;
  - o bloco **"O que fazer agora"**, com 2 a 4 orientações de acordo com o risco;
  - botões para ouvir o resultado em voz alta, copiar o resumo e compartilhar no WhatsApp para pedir a opinião de alguém de confiança.
- **Análise híbrida com resiliência:** um motor de regras roda no navegador e uma IA é consultada por um proxy PHP. Se uma das duas indica golpe provável (70+), vale a nota mais alta; nos demais casos, a nota é 40% regras + 60% IA. Sinais críticos, como link imitando banco ou governo, pedido de código de verificação ou mensagem tentando dar ordens ao analisador, têm nota mínima de golpe provável. Se a IA falhar, demorar ou não estiver configurada, o site responde só com as regras.
- **Simulador** (`simulador.html`): 25 cenários fictícios, 5 por rodada, com golpes e mensagens legítimas, explicação de cada resposta e placar. Funciona com o mouse e com as teclas 1 e 2.
- **Palavra-código da família** (`familia.html`): sugere uma palavra-código aleatória e gera um cartão em branco para compartilhar no grupo da família, sem a palavra impressa.
- **Já caí no golpe** (`ja-cai.html`): os 5 passos imediatos em ordem (190 em caso de ameaça, banco e contestação do Pix pelo MED, provas, B.O. online e proteção das contas) e um gerador do texto para o banco e para o B.O., com cópia, impressão e compartilhamento.
- **Modo Natal:** de 01/12 a 06/01, a página inicial mostra exemplos de golpes de fim de ano.
- **Acessibilidade:** botões `A-`/`A+` para o tamanho da letra (com 44×44 px), link "Pular para o conteúdo", contorno de foco visível, navegação por teclado, contraste adequado e versão para impressão.
- **Proteções do servidor:** chave da API guardada fora da pasta pública, limite de uso por minuto e por dia (controle de custo) e proteção contra mensagens que tentam dar ordens à IA.

## Tecnologias utilizadas

- HTML5, CSS3 e JavaScript sem frameworks.
- PHP 7.1 ou mais recente, com a extensão cURL (proxy da IA em `api/analisar.php`).
- API da OpenAI (modelo `gpt-4o-mini` por padrão).
- Tesseract.js 5, carregado do jsDelivr, para ler o texto dos prints no navegador.
- Web App Manifest (o site pode ser instalado na tela inicial do celular).
- HostGator (hospedagem com PHP e Apache).
- Revisão de código e da documentação com apoio de IA (Claude, da Anthropic).

## Como executar e testar

Requisitos: PHP 7.1+ com cURL. A chave da OpenAI é opcional: sem ela, o site funciona só com o motor de regras.

```bash
git clone https://github.com/koityalex/golpe-zero.git
cd golpe-zero
cp .env.example .env    # opcional: coloque a sua chave em OPENAI_API_KEY
php -S localhost:8000
```

Depois, abra http://localhost:8000 no navegador.

Para testar sem PHP, dá para servir a pasta com qualquer servidor estático (por exemplo, `python3 -m http.server 8000`). Nesse caso, a análise usa só o motor de regras.

## Percurso para avaliação

Todos os exemplos são fictícios.

1. Abra https://golpe-zero-rj.com.br/ e cole: `Oi pai, troquei de número. Esse é o meu novo. Preciso de um Pix urgente hoje, depois te explico.` Toque em **Analisar agora**. O resultado esperado é **Golpe provável**, com os trechos suspeitos destacados e o bloco "O que fazer agora".
2. Cole uma mensagem comum, como `Olá! Sua consulta está confirmada para quinta-feira às 14h.`, e veja o resultado **Parece seguro**.
3. Toque em um dos cartões de "Ou teste com um exemplo" para analisar outros golpes (falsa central, Pix agendado, taxa de entrega).
4. Abra o **Simulador** e jogue uma rodada de 5 mensagens.
5. Abra **Família** e toque em "Sortear palavra-código".
6. Abra **Já caí** e preencha o gerador para ver o texto do pedido ao banco e do B.O.

## Configuração e variáveis de ambiente

As variáveis ficam no arquivo `golpe-zero.env` (veja o modelo em `.env.example`). Nenhuma credencial real está no repositório.

| Variável | Obrigatória? | Para que serve |
| --- | --- | --- |
| `OPENAI_API_KEY` | Só para a análise com IA | Chave da API da OpenAI. Sem ela, o site usa só o motor de regras. Crie a sua em https://platform.openai.com/api-keys. |
| `OPENAI_MODEL` | Não (padrão: `gpt-4o-mini`) | Modelo usado na análise. |
| `GZ_LIMITE_DIARIO_IP` | Não (padrão: 30) | Análises com IA por dia para cada IP. |
| `GZ_LIMITE_DIARIO_TOTAL` | Não (padrão: 500) | Análises com IA por dia no site todo. |

**Na hospedagem:**

1. Envie os arquivos do repositório para a pasta do site (a pasta `.git` não precisa ir).
2. Copie o `.env.example`, coloque a sua chave e salve com o nome **`golpe-zero.env` na pasta acima da pasta do site**. Por exemplo: se o site fica em `/home/usuario/golpe-zero-rj.com.br`, o arquivo vai em `/home/usuario/golpe-zero.env`. Assim, ninguém consegue baixar a chave pelo navegador. Um `.env` dentro da pasta do site também funciona e é bloqueado pelo `.htaccess`, mas fica como segunda opção.
3. Defina também um teto de gasto mensal no painel da OpenAI. Quando o limite diário do site é atingido, ele continua respondendo só com o motor de regras.

## Organização do projeto

```text
README.md
index.html            Analisador (página inicial)
simulador.html        Simulador "É golpe ou não?"
familia.html          Palavra-código da família
ja-cai.html           O que fazer depois de cair no golpe
manifest.json         Dados para instalar o site no celular
.htaccess             Bloqueia arquivos de configuração e a listagem de pastas
.env.example          Modelo das variáveis de ambiente
api/
  analisar.php        Proxy da IA (OpenAI), com limites de uso
css/
  style.css           Estilos de todas as páginas
js/
  app.js              Tela do analisador e combinação regras + IA
  regras.js           Motor de regras (roda no navegador)
  links.js            Análise de links (encurtadores, terminações incomuns, imitação de marcas)
  ocr.js              Leitura do texto de prints (Tesseract.js)
  familia.js          Palavra-código e cartão da família
data/
  exemplos.json       Mensagens fictícias de exemplo
  dominios-oficiais.json  Domínios oficiais de bancos e do governo
img/
  og-golpe-zero.jpg   Imagem da prévia do link no WhatsApp
docs/
  perguntas-projeto.md
  imagens/            Prints do pitch
```

## Documentação complementar

Consulte o documento de [entendimento do projeto](docs/perguntas-projeto.md), com as respostas às quatro perguntas obrigatórias (motivação, impacto social, funcionamento e pitch), além da bibliografia com as fontes que fundamentam as informações apresentadas.

## Limitações e próximos passos

**Limitações atuais:**

- O motor de regras reconhece padrões conhecidos. Um golpe com texto novo pode passar com nota baixa, por isso o resultado sempre recomenda confirmar por outro canal.
- A análise com IA depende da API da OpenAI e tem limite diário de uso.
- A leitura de prints depende do Tesseract.js, carregado da internet na primeira vez.
- O site funciona em português e foi pensado para golpes comuns no Brasil.

**Próximos passos:**

- Atualizar as regras com novos golpes a partir de fontes públicas, como alertas de bancos e da polícia.
- Permitir que a pessoa avise quando o resultado errou, sem guardar a mensagem, para melhorar as regras.
- Adicionar mais cenários ao simulador, organizados por tipo de golpe.
