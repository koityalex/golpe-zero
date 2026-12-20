(function () {
  "use strict";

  const CHAVE_FONTE = "golpe_zero_escala_fonte";
  const NIVEIS_FONTE = [1, 1.125, 1.25];
  const DELAY_NAVEGACAO_MS = 1000;

  const PALAVRAS_SUGERIDAS = [
    "Cafune-42",
    "Girassol-19",
    "Brisa-77",
    "Porto-08",
    "Estrela-64",
    "Laranja-31",
    "Marinho-55",
    "Caminho-83"
  ];

  const inputPalavra = document.getElementById("input-palavra");
  const btnSortear = document.getElementById("btn-sortear-palavra");
  const btnBaixar = document.getElementById("btn-baixar-cartao");
  const btnCompartilhar = document.getElementById("btn-compartilhar-familia");
  const statusEl = document.getElementById("status-familia");
  const canvas = document.getElementById("canvas-cartao");

  const btnFonteMenos = document.getElementById("btn-fonte-menos");
  const btnFonteMais = document.getElementById("btn-fonte-mais");

  let indiceFonte = 1;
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

  document.querySelectorAll("a[data-navegar-1s]").forEach((link) => {
    link.addEventListener("click", (ev) => {
      const destino = link.getAttribute("data-navegar-1s") || link.getAttribute("href");
      if (!destino || ev.metaKey || ev.ctrlKey || ev.shiftKey || prefereMenosMovimento) return;
      ev.preventDefault();
      document.body.classList.add("trocando-titulo");
      setTimeout(() => { window.location.href = destino; }, DELAY_NAVEGACAO_MS);
    });
  });

  function desenharCartaoEmBranco() {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#F5F7FB";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#2B5CFF";
    ctx.fillRect(0, 0, w, 128);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 46px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Golpe Zero • Cartão da Família", w / 2, 80);

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#D7DFEC";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(64, 176, w - 128, h - 240, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#141B3C";
    ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
    ctx.fillText("Palavra-código combinada (preencher à mão):", w / 2, 255);

    ctx.strokeStyle = "#2B5CFF";
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(160, 355);
    ctx.lineTo(w - 160, 355);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#4B5563";
    ctx.font = "28px system-ui, -apple-system, sans-serif";
    ctx.fillText("Pediu Pix, boleto ou urgência por número novo? Confirme a palavra.", w / 2, 445);
    ctx.fillText("Guarde este cartão fora do celular. Nada fica salvo no app.", w / 2, 500);
    ctx.textAlign = "left";
  }

  function sortearPalavraSugerida() {
    const escolha = PALAVRAS_SUGERIDAS[Math.floor(Math.random() * PALAVRAS_SUGERIDAS.length)];
    if (inputPalavra) inputPalavra.value = escolha;
    if (statusEl) {
      statusEl.textContent = `Sugestão gerada na tela (${escolha}). Ela NÃO é impressa no cartão compartilhado.`;
    }
    desenharCartaoEmBranco();
  }

  function baixarCartaoPng() {
    if (!canvas) return;
    desenharCartaoEmBranco();
    const link = document.createElement("a");
    link.download = "cartao-familia-golpe-zero.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    if (statusEl) statusEl.textContent = "Cartão em branco baixado em PNG.";
  }

  async function compartilharCartao() {
    desenharCartaoEmBranco();
    const textoMsg = "Combinamos nossa palavra-código da família no Golpe Zero. Preencha o cartão à mão e guarde fora do celular.";
    try {
      if (navigator.canShare && canvas.toBlob) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (blob) {
          const arquivo = new File([blob], "cartao-familia-golpe-zero.png", { type: "image/png" });
          if (navigator.canShare({ files: [arquivo] })) {
            await navigator.share({ title: "Cartão da Família — Golpe Zero", text: textoMsg, files: [arquivo] });
            return;
          }
        }
      }
    } catch (_err) {}
    window.open("https://wa.me/?text=" + encodeURIComponent(textoMsg), "_blank", "noopener,noreferrer");
  }

  carregarFonteSalva();
  desenharCartaoEmBranco();

  if (btnFonteMenos) btnFonteMenos.addEventListener("click", () => aplicarEscalaFonte(indiceFonte - 1));
  if (btnFonteMais) btnFonteMais.addEventListener("click", () => aplicarEscalaFonte(indiceFonte + 1));
  if (btnSortear) btnSortear.addEventListener("click", sortearPalavraSugerida);
  if (btnBaixar) btnBaixar.addEventListener("click", baixarCartaoPng);
  if (btnCompartilhar) btnCompartilhar.addEventListener("click", compartilharCartao);
})();