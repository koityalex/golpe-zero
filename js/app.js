(function () {
  "use strict";

  const CHAVE_FONTE = "golpe_zero_escala_fonte";
  const NIVEIS_FONTE = [1, 1.125, 1.25];

  const elTexto = document.getElementById("texto-entrada");
  const elBtnAnalisar = document.getElementById("btn-analisar");
  const elConteudoBtnAnalisar = document.getElementById("conteudo-btn-analisar");
  const elBtnSortear = document.getElementById("btn-sortear");
  const elBtnLimpar = document.getElementById("btn-limpar");
  const elAvisoErro = document.getElementById("aviso-erro");
  const elStatus = document.getElementById("status-analise");
  const elCardsExemplos = document.querySelectorAll(".card-exemplo[data-exemplo-id]");
  const elBotoesNatal = document.querySelectorAll("[data-testar-natal]");

  const elBannerPwa = document.getElementById("banner-pwa");
  const elTextoBannerPwa = document.getElementById("texto-banner-pwa");
  const elBtnInstalarPwa = document.getElementById("btn-instalar-pwa");
  const elSecaoNatal = document.getElementById("modo-natal");

  const elBtnFonteMenos = document.getElementById("btn-fonte-menos");
  const elBtnFonteMais = document.getElementById("btn-fonte-mais");

  const elResultadoSecao = document.getElementById("resultado-secao");
  const elResultadoTopo = document.getElementById("resultado-topo");
  const elIconeResultado = document.getElementById("icone-resultado");
  const elTituloResultado = document.getElementById("titulo-resultado");
  const elSubtituloResultado = document.getElementById("subtitulo-resultado");
  const elNotaRisco = document.getElementById("nota-risco");
  const elQtdSinais = document.getElementById("qtd-sinais");
  const elBarraRisco = document.getElementById("barra-risco");
  const elMensagemMarcada = document.getElementById("mensagem-marcada");
  const elBlocoSinais = document.getElementById("bloco-sinais");
  const elListaSinais = document.getElementById("lista-sinais");
  const elBlocoOQueFazer = document.getElementById("bloco-o-que-fazer");
  const elListaOQueFazer = document.getElementById("lista-o-que-fazer");
  const elLinkJaCai = document.getElementById("link-ja-cai");
  const elBtnWhatsapp = document.getElementById("btn-whatsapp");
  const elBtnCopiarResumo = document.getElementById("btn-copiar-resumo");
  const elBtnOuvir = document.getElementById("btn-ouvir-resultado");

  let exemplosCache = null;
  let indiceExemplo = 0;
  let ultimoResumoCompartilhamento = "";
  let ultimoTextoParaLeitura = "";
  let lendoAgora = false;
  let indiceFonte = 1;
  let eventoInstalacaoPendente = null;

  const EXEMPLOS_FALLBACK = [
    { id: 1, tipo: "Falso parente", texto: "Oi mãe, perdi meu celular e esse é meu novo número. Salva aí! Preciso pagar um boleto urgente hoje antes das 16h e meu aplicativo travou, consegue fazer um Pix de R$ 850 pra conta do meu amigo? Amanhã te devolvo." },
    { id: 2, tipo: "Falsa central", texto: "ALERTA BANCO EXEMPLO: Compra suspeita de R$ 2.490,00 detectada agora no seu cartão. Caso não reconheça, clique imediatamente para cancelar e evitar bloqueio da conta: http://banco-seguro-alerta-br.xyz/cancelar" },
    { id: 3, tipo: "Taxa de entrega", texto: "Aviso de Entrega: sua encomenda está retida na alfândega. Pague a taxa de liberação de R$ 47,90 hoje para não perder o pacote. Último aviso! Gere a 2ª via em https://bit.ly/exemplo/taxa-pacote" },
    { id: 5, tipo: "Prêmio falso", texto: "PARABENS!! Você foi sorteado no aniversário da Rede Fictícia e ganhou um prêmio de R$ 15.000 no Pix! Para resgatar o valor agora, acesse http://resgate-premio-hoje.top e confirme seu código SMS." },
    { id: 6, tipo: "Pix agendado", texto: "Boa tarde! Fiz um Pix errado para sua conta por engano e o comprovante está agendado aqui. Você pode devolver o valor para essa outra chave aleatória urgente? Meu filho está no hospital, por favor me ajuda." },
    { id: 11, tipo: "Legítima", texto: "Olá! Aqui é da Clínica Saúde Fictícia. Lembrando que sua consulta com o Dr. Carlos está confirmada para amanhã, às 14h30. Caso precise remarcar, responda esta mensagem ou ligue na recepção." },
    { id: 21, tipo: "Natal: falsa entrega", texto: "Presente de Natal retido na transportadora! Pague a taxa alfandegária de R$ 39,90 até hoje às 18h para liberar seu pacote de fim de ano: http://entrega-natal-taxa.xyz" },
    { id: 22, tipo: "Natal: amigo secreto", texto: "Pessoal, o amigo secreto da firma mudou o Pix! Façam a vaquinha do presente de Natal de R$ 120 nessa chave aleatória agora para não atrasar a entrega." },
    { id: 23, tipo: "Natal: promoção relâmpago", texto: "QUEIMA DE NATAL: TV 55\" por R$ 499 só nos próximos 15 minutos! Garanta o cupom exclusivo antes que acabe em http://natal-relampago-oferta.click" },
    { id: 24, tipo: "Natal: 13º bônus", texto: "Você tem um 13º bônus de Natal liberado de R$ 1.850! Confirme seus dados e o código SMS agora em http://bonus-natal-gov.top para sacar." },
    { id: 25, tipo: "Natal: doação", texto: "Campanha Natal Solidário: ajude famílias carentes hoje com qualquer valor via Pix para esta chave de terceiro. Compartilhe com todos os grupos!" }
  ];

  const prefereMenosMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  function aplicarEscalaFonte(novoIndice) {
    indiceFonte = Math.max(0, Math.min(NIVEIS_FONTE.length - 1, novoIndice));
    document.documentElement.style.fontSize = `${NIVEIS_FONTE[indiceFonte] * 100}%`;
    try { localStorage.setItem(CHAVE_FONTE, String(indiceFonte)); } catch (_err) {}
  }

  function carregarFonteSalva() {
    try {
      const salvo = localStorage.getItem(CHAVE_FONTE);
      if (salvo !== null) {
        const parsed = Number(salvo);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed < NIVEIS_FONTE.length) {
          aplicarEscalaFonte(parsed);
          return;
        }
      }
    } catch (_err) {}
    aplicarEscalaFonte(1);
  }

  function pararLeitura() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    lendoAgora = false;
    if (elBtnOuvir) {
      elBtnOuvir.textContent = "Ouvir resultado";
      elBtnOuvir.setAttribute("aria-pressed", "false");
    }
  }

  function alternarLeitura() {
    if (!("speechSynthesis" in window) || !ultimoTextoParaLeitura) return;
    if (lendoAgora) return pararLeitura();
    pararLeitura();
    const fala = new SpeechSynthesisUtterance(ultimoTextoParaLeitura);
    fala.lang = "pt-BR";
    fala.rate = 0.98;
    fala.onend = pararLeitura;
    fala.onerror = pararLeitura;
    lendoAgora = true;
    if (elBtnOuvir) {
      elBtnOuvir.textContent = "Parar leitura";
      elBtnOuvir.setAttribute("aria-pressed", "true");
    }
    window.speechSynthesis.speak(fala);
  }

  function definirEstadoVisual(nota) {
    if (nota >= 70) return { classe: "golpe", titulo: "Golpe provável", subtitulo: "Não responda, não clique em links e não envie dinheiro, códigos ou senhas." };
    if (nota >= 31) return { classe: "suspeito", titulo: "Suspeito, desconfie", subtitulo: "Há sinais de atenção. Antes de fazer qualquer coisa, ligue para a pessoa ou empresa." };
    return { classe: "seguro", titulo: "Parece seguro", subtitulo: "Não encontramos sinais comuns de golpe. Na dúvida, confirme com a pessoa por um contato que você já tinha." };
  }

  function atualizarIconeResultado(classe) {
    if (!elIconeResultado) return;
    if (classe === "golpe") {
      elIconeResultado.innerHTML = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m14.5 9.5-5 5" /><path d="m9.5 9.5 5 5" />';
    } else if (classe === "suspeito") {
      elIconeResultado.innerHTML = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M12 8v4" /><path d="M12 16h.01" />';
    } else {
      elIconeResultado.innerHTML = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" />';
    }
  }

  function definirEstadoBotaoAnalisar(emAndamento) {
    if (!elBtnAnalisar || !elConteudoBtnAnalisar) return;
    elBtnAnalisar.disabled = emAndamento;
    elConteudoBtnAnalisar.innerHTML = emAndamento
      ? '<svg class="icone-girando" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg><span>Analisando…</span>'
      : '<span>Analisar agora</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>';
  }

  function renderizarMensagemMarcada(textoOriginal) {
    if (!elMensagemMarcada) return;
    elMensagemMarcada.textContent = "";
    const regras = Array.isArray(window.REGRAS_GOLPE) ? window.REGRAS_GOLPE : [];
    const alertasUrl = typeof window.detectarUrlsSuspeitas === "function" ? window.detectarUrlsSuspeitas(textoOriginal) : [];
    const intervalos = [];

    for (const regra of regras) {
      if (!regra.regex) continue;
      const flags = regra.regex.flags.includes("g") ? regra.regex.flags : regra.regex.flags + "g";
      const rx = new RegExp(regra.regex.source, flags);
      let m;
      while ((m = rx.exec(textoOriginal)) !== null) {
        // As regras guardam o termo no grupo 1 (o grupo 0 pode incluir o espaço antes dele).
        const trecho = m[1] || m[0];
        const inicio = m.index + (m[1] ? m[0].lastIndexOf(m[1]) : 0);
        if (trecho && trecho.length > 0) intervalos.push({ inicio, fim: inicio + trecho.length });
        if (m.index === rx.lastIndex) rx.lastIndex += 1;
      }
    }
    for (const a of alertasUrl) {
      const idx = textoOriginal.toLowerCase().indexOf(a.url.toLowerCase());
      if (idx !== -1) intervalos.push({ inicio: idx, fim: idx + a.url.length });
    }
    if (intervalos.length === 0) {
      elMensagemMarcada.textContent = textoOriginal;
      return;
    }

    intervalos.sort((a, b) => a.inicio - b.inicio || b.fim - a.fim);
    const mesclados = [intervalos[0]];
    for (let i = 1; i < intervalos.length; i += 1) {
      const atual = intervalos[i];
      const ultimo = mesclados[mesclados.length - 1];
      if (atual.inicio <= ultimo.fim) ultimo.fim = Math.max(ultimo.fim, atual.fim);
      else mesclados.push({ ...atual });
    }

    let cursor = 0;
    for (const inter of mesclados) {
      if (inter.inicio > cursor) elMensagemMarcada.appendChild(document.createTextNode(textoOriginal.slice(cursor, inter.inicio)));
      const mark = document.createElement("mark");
      mark.textContent = textoOriginal.slice(inter.inicio, inter.fim);
      elMensagemMarcada.appendChild(mark);
      cursor = inter.fim;
    }
    if (cursor < textoOriginal.length) elMensagemMarcada.appendChild(document.createTextNode(textoOriginal.slice(cursor)));
  }

  function normalizarSinais(sinais) {
    if (!Array.isArray(sinais)) return [];
    return sinais.map((item) => (typeof item === "string" ? { titulo: item, explicacao: "" } : item && typeof item === "object" ? { titulo: String(item.titulo || "Sinal identificado"), explicacao: String(item.explicacao || "") } : null)).filter(Boolean);
  }

  function faixa(nota) {
    return nota >= 70 ? 2 : nota >= 31 ? 1 : 0;
  }

  function escolherOrientacoes(regrasRes, iaRes, notaFinal) {
    const notaIa = Number(iaRes.risco);
    const daIa = Array.isArray(iaRes.o_que_fazer) ? iaRes.o_que_fazer.map(String).filter((t) => t.trim() !== "") : [];
    if (daIa.length > 0 && Number.isFinite(notaIa) && faixa(notaIa) === faixa(notaFinal)) return daIa;
    if (faixa(Number(regrasRes.risco) || 0) === faixa(notaFinal) && Array.isArray(regrasRes.o_que_fazer)) return regrasRes.o_que_fazer;
    return typeof window.orientacoesPorRisco === "function" ? window.orientacoesPorRisco(notaFinal) : regrasRes.o_que_fazer || [];
  }

  function combinarResultados(regrasRes, iaRes) {
    const notaRegras = Number(regrasRes.risco) || 0;
    const notaIa = Number(iaRes.risco);
    // Regra da nota final:
    // - se uma das duas análises (regras ou IA) vê "Golpe provável" (70+), vale a mais alta;
    //   assim a IA não "dilui" um golpe que as regras pegaram, nem o contrário, e um texto
    //   escrito para enganar a IA não consegue baixar a nota das regras;
    // - nos demais casos, média ponderada (40% regras + 60% IA);
    // - sinais críticos das regras (link imitando banco, pedido de código) têm nota mínima.
    let notaFinal = notaRegras;
    if (Number.isFinite(notaIa)) {
      const ia = Math.max(0, Math.min(100, notaIa));
      notaFinal = notaRegras >= 70 || ia >= 70 ? Math.max(notaRegras, ia) : Math.round(notaRegras * 0.4 + ia * 0.6);
    }
    notaFinal = Math.max(0, Math.min(100, Math.max(notaFinal, Number(regrasRes.piso) || 0)));
    const sinaisCombinados = [];
    const vistos = new Set();
    for (const s of [...normalizarSinais(iaRes.sinais), ...normalizarSinais(regrasRes.sinais)]) {
      const chave = s.titulo.toLowerCase().trim();
      if (chave && !vistos.has(chave)) {
        vistos.add(chave);
        sinaisCombinados.push(s);
      }
    }
    return {
      risco: notaFinal,
      soChavePix: Boolean(regrasRes.soChavePix) && notaFinal < 31,
      tipo: iaRes.tipo && String(iaRes.tipo).trim() !== "" ? String(iaRes.tipo).trim() : regrasRes.tipo,
      sinais: sinaisCombinados,
      // As orientações da IA só valem quando a nota final está na mesma faixa da nota da IA;
      // senão (por exemplo, as regras pegaram um golpe que a IA não viu), valem as da faixa final.
      o_que_fazer: escolherOrientacoes(regrasRes, iaRes, notaFinal)
    };
  }

  async function consultarProxyIA(texto) {
    if (window.location.protocol === "file:") throw new Error("file:// sem proxy PHP");
    const controller = new AbortController();
    // O PHP desiste da IA em 8 s; o navegador espera até 12 s para dar tempo de a resposta chegar.
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const resp = await fetch("api/analisar.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto }),
        signal: controller.signal
      });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const dados = await resp.json();
      clearTimeout(timer);
      if (!dados || typeof dados.risco === "undefined") throw new Error("JSON inválido");
      return dados;
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  function rolarParaResultadoSemCortarTopo() {
    const topoEl = document.querySelector(".topo");
    const alturaTopo = topoEl ? topoEl.getBoundingClientRect().height : 64;
    const alvo = elResultadoSecao || document.getElementById("area-resultado");
    if (!alvo) return;
    window.scrollTo({
      top: Math.max(0, alvo.getBoundingClientRect().top + window.scrollY - alturaTopo - 18),
      behavior: prefereMenosMovimento ? "auto" : "smooth"
    });
  }

  function renderizarResultado(res, textoAnalisado) {
    pararLeitura();
    const estado = definirEstadoVisual(res.risco);
    const sinais = normalizarSinais(res.sinais);
    if (res.soChavePix && estado.classe === "seguro") {
      estado.titulo = "Confira antes de pagar";
      estado.subtitulo = "Só pela chave Pix não dá para saber se é golpe. Veja abaixo como conferir quem vai receber.";
    }

    elResultadoTopo.className = "resultado-topo " + estado.classe;
    atualizarIconeResultado(estado.classe);
    elTituloResultado.textContent = estado.titulo;
    const complementoTipo = (estado.classe === "seguro" && sinais.length === 0) || res.soChavePix ? "" : ` (${res.tipo})`;
    elSubtituloResultado.textContent = `${estado.subtitulo}${complementoTipo}`;

    elNotaRisco.textContent = String(res.risco);
    elQtdSinais.textContent = `${sinais.length} ${sinais.length === 1 ? "sinal" : "sinais"}`;
    elBarraRisco.className = "barra-fill " + estado.classe;
    elBarraRisco.style.width = `${Math.max(4, Math.min(100, res.risco))}%`;

    renderizarMensagemMarcada(textoAnalisado);

    elListaSinais.innerHTML = "";
    if (sinais.length === 0) {
      elBlocoSinais.hidden = true;
    } else {
      elBlocoSinais.hidden = false;
      sinais.forEach((sinal) => {
        const li = document.createElement("li");
        const ponto = document.createElement("span");
        ponto.className = "ponto-sinal " + estado.classe;
        ponto.setAttribute("aria-hidden", "true");
        const corpo = document.createElement("span");
        const titulo = document.createElement("span");
        titulo.className = "sinal-titulo";
        titulo.textContent = sinal.titulo;
        corpo.appendChild(titulo);
        if (sinal.explicacao) {
          const desc = document.createElement("span");
          desc.className = "sinal-desc";
          desc.textContent = sinal.explicacao;
          corpo.appendChild(desc);
        }
        li.appendChild(ponto);
        li.appendChild(corpo);
        elListaSinais.appendChild(li);
      });
    }

    // Orientações do que fazer agora (antes só iam para o "Copiar resumo" e o WhatsApp).
    const orientacoes = Array.isArray(res.o_que_fazer) ? res.o_que_fazer.map(String).filter((t) => t.trim() !== "") : [];
    if (elListaOQueFazer && elBlocoOQueFazer) {
      elListaOQueFazer.textContent = "";
      orientacoes.forEach((texto) => {
        const li = document.createElement("li");
        li.textContent = texto;
        elListaOQueFazer.appendChild(li);
      });
      elBlocoOQueFazer.hidden = orientacoes.length === 0;
    }

    if (elLinkJaCai) elLinkJaCai.hidden = estado.classe === "seguro";

    const principaisSinais = sinais.slice(0, 3).map((s) => "• " + s.titulo).join("\n");
    const primeiraAcao = (Array.isArray(res.o_que_fazer) && res.o_que_fazer[0]) || estado.subtitulo;
    ultimoResumoCompartilhamento = `Golpe Zero – ${estado.titulo}\nRisco: ${res.risco}/100\n` + (principaisSinais ? `${principaisSinais}\n` : "") + `O que fazer: ${primeiraAcao}`;
    ultimoTextoParaLeitura = `${estado.titulo}. Nível de risco ${res.risco} de 100. ${estado.subtitulo}`;
    if (elBtnOuvir && !("speechSynthesis" in window)) elBtnOuvir.hidden = true;

    elResultadoSecao.hidden = false;
    requestAnimationFrame(rolarParaResultadoSemCortarTopo);
  }

  function mostrarErro(msg) {
    if (!elAvisoErro) return;
    elAvisoErro.textContent = msg;
    elAvisoErro.hidden = false;
  }

  function limparErro() {
    if (!elAvisoErro) return;
    elAvisoErro.textContent = "";
    elAvisoErro.hidden = true;
  }

  // Cada análise ganha um número. Se a pessoa começar outra (por exemplo, tocando em um cartão de exemplo)
  // antes de a primeira terminar, só a mais recente aparece, para o resultado bater com o texto do campo.
  let numeroAnalise = 0;

  async function executarAnalise() {
    const texto = (elTexto.value || "").trim();
    if (!texto) {
      mostrarErro("Cole ou escreva a mensagem primeiro.");
      elTexto.focus();
      return;
    }

    const minhaAnalise = ++numeroAnalise;
    limparErro();
    definirEstadoBotaoAnalisar(true);
    if (elStatus) {
      elStatus.hidden = false;
      elStatus.textContent = "Analisando sinais de golpe…";
    }

    const regrasRes = typeof window.analisarComRegras === "function" ? window.analisarComRegras(texto) : { risco: 0, tipo: "Análise local", sinais: [], o_que_fazer: [] };
    const atrasoMinimo = new Promise((resolve) => setTimeout(resolve, 450));

    try {
      const [iaRes] = await Promise.all([consultarProxyIA(texto), atrasoMinimo]);
      if (minhaAnalise !== numeroAnalise) return;
      renderizarResultado(combinarResultados(regrasRes, iaRes), texto);
      if (elStatus) elStatus.textContent = "Análise concluída (regras + IA).";
    } catch (_erro) {
      await atrasoMinimo;
      if (minhaAnalise !== numeroAnalise) return;
      renderizarResultado(regrasRes, texto);
      if (elStatus) elStatus.textContent = "Análise feita só pelas regras, sem a IA. Na dúvida, desconfie e confirme por outro canal.";
    } finally {
      if (minhaAnalise === numeroAnalise) definirEstadoBotaoAnalisar(false);
    }
  }

  async function carregarExemplos() {
    if (Array.isArray(exemplosCache) && exemplosCache.length > 0) return exemplosCache;
    if (window.location.protocol !== "file:") {
      try {
        const resp = await fetch("data/exemplos.json");
        if (resp.ok) {
          const json = await resp.json();
          if (Array.isArray(json) && json.length > 0) {
            exemplosCache = json;
            return exemplosCache;
          }
        }
      } catch (_err) {}
    }
    exemplosCache = EXEMPLOS_FALLBACK;
    return exemplosCache;
  }

  async function sortearExemploEstatico() {
    const lista = await carregarExemplos();
    indiceExemplo = lista.length === 1 ? 0 : (indiceExemplo + 1 + Math.floor(Math.random() * (lista.length - 1))) % lista.length;
    const escolhido = lista[indiceExemplo];
    limparErro();
    pararLeitura();
    if (elResultadoSecao) elResultadoSecao.hidden = true;
    if (elStatus) {
      elStatus.hidden = false;
      elStatus.textContent = `Exemplo sorteado (${escolhido.tipo}). Clique em "Analisar agora" quando quiser.`;
    }
    if (elTexto) elTexto.value = escolhido.texto;
  }

  async function testarExemploPorId(idBuscado, cardClicado) {
    const lista = await carregarExemplos();
    const encontrado = lista.find((item) => Number(item.id) === Number(idBuscado)) || EXEMPLOS_FALLBACK.find((item) => Number(item.id) === Number(idBuscado)) || lista[0];
    elCardsExemplos.forEach((c) => {
      c.classList.remove("expandido");
      c.setAttribute("aria-expanded", "false");
    });
    if (cardClicado) {
      cardClicado.classList.add("expandido");
      cardClicado.setAttribute("aria-expanded", "true");
    }
    limparErro();
    if (elTexto) elTexto.value = encontrado.texto;
    executarAnalise();
  }

  function limparTudo() {
    pararLeitura();
    if (elTexto) elTexto.value = "";
    if (elResultadoSecao) elResultadoSecao.hidden = true;
    if (elStatus) elStatus.hidden = true;
    elCardsExemplos.forEach((c) => {
      c.classList.remove("expandido");
      c.setAttribute("aria-expanded", "false");
    });
    ultimoResumoCompartilhamento = "";
    ultimoTextoParaLeitura = "";
    limparErro();
    if (elTexto) elTexto.focus();
  }

  function compartilharWhatsapp() {
    if (!ultimoResumoCompartilhamento) return;
    window.open("https://wa.me/?text=" + encodeURIComponent(ultimoResumoCompartilhamento), "_blank", "noopener,noreferrer");
  }

  async function copiarResumo() {
    if (!ultimoResumoCompartilhamento || !elBtnCopiarResumo) return;
    try {
      await navigator.clipboard.writeText(ultimoResumoCompartilhamento);
      const original = elBtnCopiarResumo.textContent;
      elBtnCopiarResumo.textContent = "Copiado!";
      setTimeout(() => { elBtnCopiarResumo.textContent = original; }, 1800);
    } catch (_err) {
      mostrarErro("Não foi possível copiar automaticamente neste navegador.");
    }
  }

  function ativarModoNatalSeVigencia() {
    if (!elSecaoNatal) return;
    const hoje = new Date();
    const mes = hoje.getMonth() + 1;
    const dia = hoje.getDate();
    const ativo = mes === 12 || (mes === 1 && dia <= 6);
    elSecaoNatal.hidden = !ativo;
  }

  function configurarPwaEShareTarget() {
    const ehArquivoLocal = window.location.protocol === "file:";
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || "");
    if (isIos && elBannerPwa && elTextoBannerPwa && elBtnInstalarPwa) {
      elTextoBannerPwa.textContent = "No iPhone, o compartilhamento direto não é suportado: copie e cole a mensagem aqui.";
      elBtnInstalarPwa.hidden = true;
      elBannerPwa.hidden = false;
    }

    if (!ehArquivoLocal) {
      window.addEventListener("beforeinstallprompt", (ev) => {
        ev.preventDefault();
        eventoInstalacaoPendente = ev;
        if (elBannerPwa && elBtnInstalarPwa) {
          elBtnInstalarPwa.hidden = false;
          elBannerPwa.hidden = false;
        }
      });

      if (elBtnInstalarPwa) {
        elBtnInstalarPwa.addEventListener("click", async () => {
          if (!eventoInstalacaoPendente) return;
          eventoInstalacaoPendente.prompt();
          await eventoInstalacaoPendente.userChoice.catch(() => {});
          eventoInstalacaoPendente = null;
          if (elBannerPwa) elBannerPwa.hidden = true;
        });
      }

    }

    const params = new URLSearchParams(window.location.search);
    const partes = [params.get("title"), params.get("text"), params.get("url")]
      .map((v) => (v ? v.trim() : ""))
      .filter(Boolean);
    if (partes.length > 0 && elTexto) {
      elTexto.value = partes.join("\n");
      // Tira a mensagem compartilhada do endereço da página, para ela não ficar no histórico do navegador.
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch (_e) {}
      executarAnalise();
    }
  }

  carregarFonteSalva();
  ativarModoNatalSeVigencia();
  carregarExemplos();
  configurarPwaEShareTarget();

  if (elBtnAnalisar) elBtnAnalisar.addEventListener("click", executarAnalise);
  if (elBtnSortear) elBtnSortear.addEventListener("click", sortearExemploEstatico);
  if (elBtnLimpar) elBtnLimpar.addEventListener("click", limparTudo);
  if (elBtnWhatsapp) elBtnWhatsapp.addEventListener("click", compartilharWhatsapp);
  if (elBtnCopiarResumo) elBtnCopiarResumo.addEventListener("click", copiarResumo);
  if (elBtnOuvir) elBtnOuvir.addEventListener("click", alternarLeitura);
  if (elBtnFonteMenos) elBtnFonteMenos.addEventListener("click", () => aplicarEscalaFonte(indiceFonte - 1));
  if (elBtnFonteMais) elBtnFonteMais.addEventListener("click", () => aplicarEscalaFonte(indiceFonte + 1));

  elCardsExemplos.forEach((card) => {
    card.addEventListener("click", () => testarExemploPorId(card.getAttribute("data-exemplo-id"), card));
  });

  elBotoesNatal.forEach((btn) => {
    btn.addEventListener("click", () => testarExemploPorId(btn.getAttribute("data-testar-natal"), null));
  });
})();