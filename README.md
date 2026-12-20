# Golpe Zero – Detector de Golpes Digitais

Projeto individual desenvolvido para o **Hackathon de Natal – Papo de Dev RJ** (Tema: **Segurança Pública**).

> **Aviso de dados e privacidade:** Todos os exemplos de mensagens, links, chaves Pix e cenários incluídos neste repositório são **100% FICTÍCIOS** para fins educativos e de demonstração. O aplicativo **não salva** em banco de dados ou arquivo de log o conteúdo colado pelo usuário para análise.

## O problema
O estelionato digital é uma das modalidades criminosas que mais crescem no Brasil, atingindo em especial pessoas idosas e usuários de pagamentos instantâneos via Pix — com fraudes como falso parente, falsa central bancária, boleto falso, falso emprego, falsas promoções, prêmios/sorteios e golpes envolvendo Pix agendado ou devolução. Muitas vítimas só percebem o risco quando já clicaram em links ou transferiram valores.

## A solução
O **Golpe Zero** é um web app *mobile-first*, com ajuste de fonte (`A-`/`A+`) e alto contraste, onde o usuário cola uma mensagem, link ou chave Pix e recebe:
- **Nota de risco de 0 a 100** dividida nas faixas **Baixo (0–30)**, **Médio (31–69)** e **Alto (70–100)**.
- **Classificação provável do golpe** e **sinais identificados**, explicados em linguagem simples.
- **Orientações práticas do que fazer agora** — incluindo a aba **Já caí no golpe** (`ja-cai.html`), com gerador automático de texto para **MED do Pix**, roteiro de **B.O. online**, checklist rápido, copiar e compartilhar no WhatsApp.
- **Simulador interativo** (`simulador.html`) com banco de **25 cenários fictícios** (sorteando 5 por rodada), navegação entre perguntas, reinício e **desafio compartilhável no WhatsApp**.
- **Arquitetura híbrida com resiliência:** combina motor de regras offline (`40%`) + análise via proxy PHP (`60%`, timeout de 10s), com *fallback* automático para o modo offline caso a API falhe ou não esteja configurada.
- **Acessibilidade:** botões `A-`/`A+` e modo **alto contraste** salvos no `localStorage` (com `try/catch`), navegação por teclado e atributos `aria`.

## Como integrar (API e Widget)

### 1. API Pública (`POST /api/analisar.php`)
Documentação completa disponível em `dev.html`.
- **Entrada:** JSON `{"texto": "mensagem para triagem"}`
- **Saída:** `{"risco":"alto|medio|baixo","score":0,"tipo":"...","sinais":[],"explicacao":"...","o_que_fazer":[]}`
- **Rate limit:** 20 requisições por minuto por IP em arquivo temporário (o texto analisado não é salvo).

### 2. Widget embutível
Adicione o contêiner e o script em qualquer site parceiro (veja a demonstração em `demo-widget.html`):
```html
<div id="golpe-zero"></div>
<script src="https://SEUDOMINIO/widget.js"></script>