(function () {
  "use strict";

  const REGRAS_GOLPE = [
    {
      id: "urgencia",
      titulo: "Pressão ou urgência artificial",
      explicacao: "Golpistas criam prazos curtos para impedir que você verifique a informação.",
      peso: 18,
      regex: /\b(urgente|hoje|agora|último aviso|expira|bloqueio|imediatamente|15 minutos|até hoje)\b/i
    },
    {
      id: "pix_terceiros",
      titulo: "Pedido de Pix ou conta de terceiros",
      explicacao: "Transferências para chaves aleatórias ou contas de outras pessoas são difíceis de reaver.",
      peso: 24,
      regex: /\b(pix|chave aleatória|conta do meu amigo|transferência|devolve o valor|comprovante agendado)\b/i
    },
    {
      id: "falso_parente",
      titulo: "Troca de número / falso parente",
      explicacao: "Mensagens dizendo 'perdi meu celular' ou 'novo número' pedindo dinheiro são um golpe clássico.",
      peso: 25,
      regex: /\b(novo número|perdi meu celular|trocou de número|oi mãe|oi pai|meu filho está)\b/i
    },
    {
      id: "falsa_central",
      titulo: "Alerta falso de banco ou segurança",
      explicacao: "Bancos raramente pedem cancelamento imediato por link em SMS ou WhatsApp.",
      peso: 22,
      regex: /\b(compra suspeita|alerta banco|evitar bloqueio|código sms|confirme seus dados)\b/i
    },
    {
      id: "premio_falso",
      titulo: "Prêmio, sorteio ou resgate fácil",
      explicacao: "Promessas de dinheiro fácil costumam levar a phishing ou cobrança de taxa.",
      peso: 20,
      regex: /\b(sorteado|prêmio|ganhou|resgatar|parabens!!)\b/i
    },
    {
      id: "natal_entrega",
      titulo: "Fim de ano: taxa de entrega ou encomenda",
      explicacao: "Golpes sazonais cobram 'taxa alfandegária' para liberar presentes ou compras.",
      peso: 22,
      regex: /\b(encomenda retida|taxa de liberação|taxa alfandegária|pacote de fim de ano|presente de natal retido)\b/i
    },
    {
      id: "natal_amigo_secreto",
      titulo: "Fim de ano: amigo secreto ou vaquinha suspeita",
      explicacao: "Mudança repentina de chave Pix em amigo secreto ou vaquinha exige confirmação por voz.",
      peso: 20,
      regex: /\b(amigo secreto|vaquinha|natal solidário|doação.*pix|chave de terceiro)\b/i
    },
    {
      id: "natal_bonus_oferta",
      titulo: "Fim de ano: 13º falso ou oferta relâmpago",
      explicacao: "Descontos extremos ou '13º bônus' com link externo são iscas frequentes em dezembro.",
      peso: 21,
      regex: /\b(13º.*bônus|bônus de natal|queima de natal|promoção relâmpago|cupom exclusivo)\b/i
    }
  ];

  function detectarUrlsSuspeitas(texto) {
    const urls = texto.match(/https?:\/\/[^\s]+/gi) || [];
    const alertas = [];

    for (const url of urls) {
      const baixa = url.toLowerCase();
      const motivos = [];
      if (baixa.startsWith("http://")) motivos.push("sem HTTPS");
      if (/(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|encurtador)/i.test(baixa)) motivos.push("encurtador");
      if (/\.(xyz|top|click|tk|ml|ga|cf)(\/|$)/i.test(baixa)) motivos.push("TLD de risco");
      if (/[a-z0-9-]+-[a-z0-9-]+-[a-z0-9-]+\./i.test(baixa)) motivos.push("muitos hífens");

      if (motivos.length > 0) {
        alertas.push({ url, motivos });
      }
    }
    return alertas;
  }

  function analisarComRegras(texto) {
    const sinais = [];
    let soma = 0;

    for (const regra of REGRAS_GOLPE) {
      if (regra.regex.test(texto)) {
        soma += regra.peso;
        sinais.push({ titulo: regra.titulo, explicacao: regra.explicacao });
      }
    }

    const alertasMarca = typeof window.analisarLinksImitacao === "function"
      ? window.analisarLinksImitacao(texto)
      : [];

    if (alertasMarca.length > 0) {
      for (const alerta of alertasMarca) {
        soma += 26;
        sinais.push({ titulo: alerta.titulo, explicacao: alerta.explicacao });
      }
    } else {
      const alertasUrl = detectarUrlsSuspeitas(texto);
      for (const alerta of alertasUrl) {
        soma += 22;
        sinais.push({
          titulo: `Link suspeito (${alerta.motivos.join(", ")})`,
          explicacao: `O endereço ${alerta.url} apresenta sinais comuns de fraude.`
        });
      }
    }

    const risco = Math.max(0, Math.min(100, soma));
    const tipo = sinais.length === 0 ? "Sem sinais clássicos" : sinais[0].titulo;

    const o_que_fazer =
      risco >= 70
        ? ["Não faça Pix nem clique no link; bloqueie e denuncie no canal oficial."]
        : risco >= 31
        ? ["Confirme por ligação em um número antigo antes de agir."]
        : ["Ainda assim, confira pelos canais oficiais se houver pedido de dinheiro."];

    return {
      risco,
      tipo,
      sinais,
      explicacao: sinais.length > 0 ? sinais[0].explicacao : "Nenhum padrão de golpe detectado.",
      o_que_fazer
    };
  }

  window.REGRAS_GOLPE = REGRAS_GOLPE;
  window.detectarUrlsSuspeitas = detectarUrlsSuspeitas;
  window.analisarComRegras = analisarComRegras;
})();