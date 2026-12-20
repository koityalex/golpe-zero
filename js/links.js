(function () {
  "use strict";

  const DOMINIOS_FALLBACK = [
    { marca: "Banco do Brasil", dominios: ["bb.com.br"] },
    { marca: "Caixa", dominios: ["caixa.gov.br"] },
    { marca: "Bradesco", dominios: ["bradesco.com.br", "banco.bradesco"] },
    { marca: "Itaú", dominios: ["itau.com.br"] },
    { marca: "Santander", dominios: ["santander.com.br"] },
    { marca: "Nubank", dominios: ["nubank.com.br"] },
    { marca: "Inter", dominios: ["bancointer.com.br", "inter.co"] },
    { marca: "Mercado Pago", dominios: ["mercadopago.com.br", "mercadolivre.com.br"] },
    { marca: "Gov.br", dominios: ["gov.br"] },
    { marca: "Banco Central", dominios: ["bcb.gov.br"] },
    { marca: "Correios", dominios: ["correios.com.br"] },
    { marca: "Amazon", dominios: ["amazon.com.br"] },
    { marca: "Magalu", dominios: ["magazineluiza.com.br"] },
    { marca: "Shopee", dominios: ["shopee.com.br"] }
  ];

  const MARCAS_SLUGS = [
    { marca: "Itaú", slug: "itau", oficial: "itau.com.br" },
    { marca: "Bradesco", slug: "bradesco", oficial: "bradesco.com.br" },
    { marca: "Caixa", slug: "caixa", oficial: "caixa.gov.br" },
    { marca: "Banco do Brasil", slug: "bb", oficial: "bb.com.br" },
    { marca: "Santander", slug: "santander", oficial: "santander.com.br" },
    { marca: "Nubank", slug: "nubank", oficial: "nubank.com.br" },
    { marca: "Inter", slug: "inter", oficial: "bancointer.com.br" },
    { marca: "Mercado Pago", slug: "mercadopago", oficial: "mercadopago.com.br" },
    { marca: "Gov.br", slug: "gov", oficial: "gov.br" },
    { marca: "Banco Central", slug: "bcb", oficial: "bcb.gov.br" },
    { marca: "Correios", slug: "correios", oficial: "correios.com.br" }
  ];

  // Partes de endereço que não identificam marca nenhuma.
  const PARTES_GENERICAS = new Set(["www", "com", "br", "net", "org", "app", "online", "site", "shop", "store"]);

  let listaOficial = DOMINIOS_FALLBACK;

  fetch("data/dominios-oficiais.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((dados) => {
      if (Array.isArray(dados) && dados.length > 0) listaOficial = dados;
    })
    .catch(() => {});

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;

    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const custo = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + custo);
      }
    }
    return dp[m][n];
  }

  function extrairHosts(texto) {
    const matches = texto.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:\/[^\s]*)?/gi) || [];
    const hosts = [];
    for (const raw of matches) {
      const limpo = raw.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
      if (limpo && !hosts.includes(limpo)) hosts.push(limpo);
    }
    return hosts;
  }

  function ehDominioOficial(host) {
    for (const item of listaOficial) {
      const dominios = Array.isArray(item.dominios) ? item.dominios : [];
      for (const oficial of dominios) {
        if (host === oficial || host.endsWith("." + oficial)) return true;
      }
    }
    return false;
  }

  function analisarLinksImitacao(texto) {
    const hosts = extrairHosts(texto);
    const alertas = [];

    for (const host of hosts) {
      if (ehDominioOficial(host)) continue;

      const motivos = [];
      if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) motivos.push("IP no lugar de domínio");
      if (/(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|encurtador)/i.test(host)) motivos.push("encurtador");
      if (/\.(xyz|top|click|tk|ml|ga|cf)$/i.test(host)) motivos.push("TLD incomum");
      if ((host.match(/-/g) || []).length >= 2) motivos.push("muitos hífens");

      // A marca precisa aparecer como palavra inteira do endereço (separada por ponto ou hífen),
      // e não como pedaço de outra palavra: "hobbybrasil" não imita o "bb" do Banco do Brasil,
      // e "internacional" não imita o Inter. Erros de digitação ("bradescco", "nubamk") contam
      // só em marcas com 5 letras ou mais, para não confundir palavras curtas.
      let marcaImitada = null;
      const partesHost = host.split(/[.-]/).filter((p) => p && !PARTES_GENERICAS.has(p));

      for (const m of MARCAS_SLUGS) {
        const exata = partesHost.includes(m.slug);
        const limite = m.slug.length >= 7 ? 2 : m.slug.length >= 5 ? 1 : 0;
        const parecida = limite > 0 && partesHost.some((p) => Math.abs(p.length - m.slug.length) <= limite && levenshtein(p, m.slug) <= limite);
        if (exata || parecida) {
          marcaImitada = m;
          break;
        }
      }

      if (marcaImitada) {
        alertas.push({
          host,
          marca: marcaImitada.marca,
          oficial: marcaImitada.oficial,
          titulo: `Link parecido com marca (${marcaImitada.marca})`,
          explicacao: `Este link parece imitar: ${marcaImitada.marca}. O site oficial é: ${marcaImitada.oficial}.`
        });
      } else if (motivos.length > 0) {
        alertas.push({
          host,
          marca: null,
          oficial: null,
          titulo: `Domínio suspeito (${motivos.join(", ")})`,
          explicacao: `O endereço ${host} apresenta sinais comuns de fraude (${motivos.join(", ")}).`
        });
      }
    }

    return alertas;
  }

  window.analisarLinksImitacao = analisarLinksImitacao;
})();