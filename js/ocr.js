(function () {
  "use strict";

  const elInputPrint = document.getElementById("input-print");
  const elBtnEnviarPrint = document.getElementById("btn-enviar-print");
  const elOcrStatusWrap = document.getElementById("ocr-status-wrap");
  const elOcrStatusTexto = document.getElementById("ocr-status-texto");
  const elOcrBarra = document.getElementById("ocr-barra");
  const elTextoEntrada = document.getElementById("texto-entrada");
  const elBtnAnalisar = document.getElementById("btn-analisar");

  if (!elInputPrint || !elBtnEnviarPrint || !elTextoEntrada) return;

  const CDN_TESSERACT = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
  let scriptCarregando = null;

  function atualizarProgresso(mensagem, percentual) {
    if (elOcrStatusWrap) elOcrStatusWrap.hidden = false;
    if (elOcrStatusTexto) elOcrStatusTexto.textContent = mensagem;
    if (elOcrBarra) {
      const pct = Math.max(0, Math.min(100, Math.round(percentual)));
      elOcrBarra.style.width = `${pct}%`;
    }
  }

  function carregarTesseract() {
    if (window.Tesseract && typeof window.Tesseract.recognize === "function") {
      return Promise.resolve(window.Tesseract);
    }
    if (scriptCarregando) return scriptCarregando;

    scriptCarregando = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = CDN_TESSERACT;
      script.async = true;
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => {
        scriptCarregando = null;
        reject(new Error("Não foi possível carregar o leitor de imagem (Tesseract.js)."));
      };
      document.head.appendChild(script);
    });
    return scriptCarregando;
  }

  function traduzirStatus(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("loading tesseract core")) return "Preparando leitor de imagem…";
    if (s.includes("initializing tesseract")) return "Iniciando OCR no navegador…";
    if (s.includes("loading language traineddata")) return "Baixando idioma português…";
    if (s.includes("initializing api")) return "Preparando reconhecimento de texto…";
    if (s.includes("recognizing text")) return "Lendo texto do print…";
    return "Processando imagem localmente…";
  }

  async function processarImagem(arquivo) {
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) {
      atualizarProgresso("Escolha um arquivo de imagem válido (PNG, JPG ou WebP).", 0);
      return;
    }

    elBtnEnviarPrint.disabled = true;
    atualizarProgresso("Iniciando leitura do print (nada é enviado ao servidor)…", 5);

    try {
      const Tesseract = await carregarTesseract();
      const resultado = await Tesseract.recognize(arquivo, "por", {
        logger: (m) => {
          if (!m) return;
          const pct = typeof m.progress === "number" ? m.progress * 100 : 10;
          atualizarProgresso(`${traduzirStatus(m.status)} (${Math.round(pct)}%)`, pct);
        }
      });

      const textoExtraido = String(resultado?.data?.text || "").trim();
      if (!textoExtraido) {
        atualizarProgresso("Não foi possível ler texto nítido nesse print. Tente outra imagem ou digite manualmente.", 100);
        return;
      }

      elTextoEntrada.value = textoExtraido;
      elTextoEntrada.focus();
      atualizarProgresso("Texto extraído! Confira se está correto e clique em Analisar agora.", 100);

      if (elBtnAnalisar) {
        elBtnAnalisar.click();
      }
    } catch (_err) {
      atualizarProgresso("Erro ao processar o print. Verifique sua conexão para carregar o OCR e tente novamente.", 0);
    } finally {
      elBtnEnviarPrint.disabled = false;
      elInputPrint.value = "";
    }
  }

  elBtnEnviarPrint.addEventListener("click", () => elInputPrint.click());
  elInputPrint.addEventListener("change", (ev) => {
    const arquivo = ev.target.files && ev.target.files[0];
    processarImagem(arquivo);
  });
})();