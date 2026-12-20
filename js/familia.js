(function () {
  "use strict";

  const CHAVE_FONTE = "golpe_zero_escala_fonte";
  const NIVEIS_FONTE = [1, 1.125, 1.25];

  // A sugestão junta uma palavra desta lista com um número de 10 a 99, sorteados com crypto.getRandomValues.
  // São 156 palavras x 90 números = 14.040 combinações. Mesmo assim, o melhor é a família trocar por uma palavra só dela.
  const PALAVRAS_SUGERIDAS = [
    "Abacate", "Abacaxi", "Acerola", "Agulha", "Alecrim", "Algodao", "Ameixa", "Amendoa", "Ancora",
    "Antena", "Arara", "Areia", "Azeitona", "Bacia", "Balanco", "Baleia", "Bambu", "Banana",
    "Barco", "Baunilha", "Besouro", "Biscoito", "Boliche", "Bolinha", "Boneca", "Borboleta",
    "Bussola", "Cacau", "Cacto", "Caderno", "Cajueiro", "Camelo", "Canela", "Caneta", "Canoa",
    "Capivara", "Caqui", "Caracol", "Carambola", "Carretel", "Castanha", "Cavaco", "Cebola",
    "Cenoura", "Cereja", "Chaleira", "Chinelo", "Chocolate", "Cigarra", "Coqueiro", "Coruja",
    "Cristal", "Dado", "Damasco", "Domino", "Escada", "Esquilo", "Estrela", "Farol", "Feijao",
    "Figo", "Flauta", "Foguete", "Formiga", "Framboesa", "Gaivota", "Gaveta", "Girafa", "Girassol",
    "Goiaba", "Golfinho", "Grilo", "Guarana", "Guitarra", "Hortela", "Iate", "Igarape", "Ipe",
    "Jabuti", "Jabuticaba", "Jaca", "Janela", "Jangada", "Jasmim", "Joaninha", "Jujuba", "Lagarto",
    "Lampiao", "Lanterna", "Laranja", "Lavanda", "Leque", "Limao", "Lontra", "Lua", "Macaxeira",
    "Madeira", "Mamao", "Mandacaru", "Manga", "Maracuja", "Margarida", "Martelo", "Melancia",
    "Mexerica", "Mochila", "Moranga", "Morango", "Novelo", "Orquidea", "Ostra", "Paca", "Pacoca",
    "Palmito", "Pandeiro", "Panela", "Papagaio", "Passarinho", "Pepino", "Peteca", "Pinhao",
    "Pipa", "Pipoca", "Pirulito", "Pitanga", "Polvo", "Pomar", "Quiabo", "Quindim", "Rabanete",
    "Rapadura", "Relogio", "Rosquinha", "Sabia", "Sanfona", "Sapato", "Serrote", "Siri", "Sorvete",
    "Tamarindo", "Tambor", "Tapioca", "Tartaruga", "Tatu", "Teclado", "Tijolo", "Tomate", "Tucano",
    "Umbu", "Urubu", "Uva", "Vagalume", "Veleiro", "Violao", "Xicara", "Zabumba"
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

  let ultimaSugestao = "";

  function numeroAleatorio(max) {
    // Sorteio seguro quando o navegador permite; Math.random só como reserva.
    if (window.crypto && window.crypto.getRandomValues) {
      const limite = Math.floor(4294967296 / max) * max;
      const buf = new Uint32Array(1);
      do { window.crypto.getRandomValues(buf); } while (buf[0] >= limite);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function sortearPalavraSugerida() {
    const atual = inputPalavra ? inputPalavra.value.trim() : "";
    if (atual !== "" && atual !== ultimaSugestao &&
        !window.confirm("Trocar a palavra que você digitou por uma sorteada?")) {
      return;
    }
    const escolha = PALAVRAS_SUGERIDAS[numeroAleatorio(PALAVRAS_SUGERIDAS.length)] + "-" + (10 + numeroAleatorio(90));
    ultimaSugestao = escolha;
    if (inputPalavra) inputPalavra.value = escolha;
    if (statusEl) {
      statusEl.textContent = `Sugestão gerada na tela (${escolha}). Ela NÃO é impressa no cartão compartilhado. Se quiser, troque por uma palavra só da sua família.`;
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