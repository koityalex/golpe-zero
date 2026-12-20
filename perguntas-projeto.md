# Documentação do Projeto – Golpe Zero (Hackathon de Natal – Papo de Dev RJ)

> **Aviso importante:** Todos os exemplos de mensagens, links, chaves Pix e cenários apresentados neste documento e no aplicativo são **100% FICTÍCIOS** para fins educativos e de demonstração. O **Golpe Zero** não salva em banco de dados ou arquivo de log o conteúdo colado pelo usuário para análise.

---

## 1. Qual foi a motivação para criar esse projeto?
Golpes digitais via WhatsApp, SMS, links falsos e pagamentos instantâneos via Pix cresceram de forma acelerada e costumam explorar exatamente dois pontos críticos: a **pressa/urgência** e a **falta de clareza técnica** na hora em que a mensagem chega. Pessoas idosas, pessoas com menor familiaridade digital ou usuários no meio de um dia corrido acabam respondendo, clicando em links ou transferindo valores antes de conseguir parar para checar.

A motivação do **Golpe Zero** foi criar uma ferramenta direta, acolhedora e confiável — pensada no formato *mobile-first*, com fonte legível, alto contraste, ajuste de tamanho de letra (`A-` / `A+`) e linguagem simples — que funcione mesmo em cenários de instabilidade de rede ou indisponibilidade de API externa, combinando um motor de regras offline (`40%`) com análise semântica por IA via proxy PHP (`60%`), sem armazenar os dados colados pelo usuário.

---

## 2. Qual é o impacto social do projeto?
O impacto social do **Golpe Zero** está na **prevenção ativa, na redução de danos e na autonomia do cidadão**:
- **Proteção de grupos mais vulneráveis:** ajuda especialmente idosos e pessoas menos familiarizadas com golpes digitais a reconhecerem padrões clássicos (falso parente com número novo, falsa central de banco, Pix agendado/devolução, taxa falsa, falso emprego e prêmios falsos) antes de perder dinheiro ou ter contas invadidas.
- **Educação prática pelo exemplo:** com o simulador interativo de 10 mensagens fictícias e feedback imediato em linguagem acessível, o usuário treina o olhar crítico sem risco real.
- **Apoio intergeracional ("neto ajuda a avó"):** o resumo estruturado com botão de compartilhamento no WhatsApp facilita pedir a segunda opinião de um familiar ou amigo de confiança antes de agir.
- **Orientação em momento de crise:** quando a pessoa já enviou dinheiro, Pix ou dados, a seção *"O que fazer se já caí no golpe"* reúne passos claros e imediatos (acionar o banco, pedir o MED do Pix, registrar B.O. online e ligar 190 em caso de ameaça ou perigo imediato).

---

## 3. Como o projeto funciona? (Arquitetura e funcionamento)
O **Golpe Zero** foi construído sem banco de dados externo, priorizando simplicidade, privacidade e resiliência:

1. **Entrada e privacidade (`index.html` e `js/app.js`):** o usuário cola uma mensagem, link ou chave Pix (ou escolhe um cenário fictício rápido / sorteia um exemplo de `data/exemplos.json`). O texto é processado para análise e **não é gravado** em banco nem em log.
2. **Motor de regras offline (`js/regras.js` — peso de 40%):** executa diretamente no navegador, mesmo sem internet ou com a IA fora do ar, avaliando padrões de urgência, pedidos de Pix/código/senha, troca de número/falso parente, falsa central, links encurtados ou suspeitos, taxas/prêmios/renda extra, Pix agendado/devolução, ameaças/pressão emocional e excesso de caixa alta.
3. **Proxy de IA em PHP (`api/analisar.php` — peso de 60%):** recebe o texto via `POST`, aplica rate limit simples, lê `OPENAI_API_KEY` e `OPENAI_MODEL` exclusivamente das variáveis de ambiente / `.env` no servidor (protegido via `.htaccess`), consulta a API com timeout de 10 segundos e retorna um JSON estruturado (`risco`, `tipo`, `sinais`, `explicacao` e `o_que_fazer`).
4. **Combinação híbrida e fallback automático (`js/app.js`):** quando a IA responde dentro do prazo, calcula a nota final de `0` a `100` (`40% regras + 60% IA`), classifica em **Baixo (0–30)**, **Médio (31–69)** ou **Alto (70–100)** e exibe sinais, ações recomendadas e botão de compartilhamento no WhatsApp. Se a IA falhar, não estiver configurada ou exceder 10 segundos, o sistema faz **fallback automático** para o motor de regras offline sem travar a experiência.
5. **Simulador educativo (`simulador.html`):** apresenta 10 mensagens fictícias (golpes variados e mensagens legítimas), com barra de progresso, destaque visual verde ao acertar e vermelho ao errar, explicação do porquê de cada resposta e placar final.

---

## 4. Pitch (roteiro para o vídeo de até 90 segundos)
- **Link do vídeo pitch (até 90s):** `[PREENCHER_LINK_DO_VIDEO_PITCH]`

### Roteiro sugerido (90 segundos)
- **00s–15s | O gancho e o problema:** *"Todo dia milhares de pessoas caem em golpes por mensagem ou Pix no calor da pressa — especialmente quem tem menos familiaridade digital. Na dúvida, clicar ou transferir pode custar caro."*
- **15s–35s | A solução Golpe Zero:** *"Eu criei o **Golpe Zero** para o Hackathon de Natal do Papo de Dev RJ. É um detector mobile-first, com fonte ajustável e alto contraste, que não salva os dados do usuário e funciona mesmo se a internet ou a IA falharem."*
- **35s–60s | Demonstração ao vivo:** *"Basta colar uma mensagem — ou testar um exemplo fictício, como o falso parente com número novo ou o Pix agendado. O sistema combina regras offline com IA via proxy PHP, mostra o nível de risco de 0 a 100, explica os sinais em linguagem simples e permite compartilhar no WhatsApp para pedir ajuda a alguém de confiança."*
- **60s–78s | Simulador e pós-golpe:** *"Além do analisador, o simulador treina o usuário em 10 casos fictícios com feedback visual e explicação, e a seção 'Já caí no golpe' orienta sobre banco, MED do Pix, B.O. online e 190."*
- **78s–90s | Encerramento:** *"Menos pressa, mais clareza e resiliência de verdade. **Golpe Zero**: segurança digital simples para quem mais precisa."*

---

## Bibliografia e referências
- **ScamShield** (Government of Singapore / Open Government Products) – referência internacional de combate a golpes por SMS e chamadas. Disponível em: `https://www.scamshield.gov.sg/`
- **Scamwatch** (Australian Competition and Consumer Commission – ACCC) – portal educativo de alerta e prevenção a golpes digitais. Disponível em: `https://www.scamwatch.gov.au/`
- **Take Five to Stop Fraud** (UK Finance / Reino Unido) – campanha de conscientização para parar, pensar e checar antes de compartilhar dados ou transferir dinheiro. Disponível em: `https://takefive-stopfraud.org.uk/`
- **Banco Central do Brasil – Pix e Mecanismo Especial de Devolução (MED)** – diretrizes oficiais sobre segurança no Pix e procedimentos de contestação/devolução. Disponível em: `https://www.bcb.gov.br/estabilidadefinanceira/pix`
- **Repositório oficial do Hackathon de Natal – Papo de Dev RJ:** `https://github.com/thaissacarvalho/hackaton-natal-papo-de-dev`