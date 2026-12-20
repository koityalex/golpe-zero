(function () {
  "use strict";

  // Monta uma regra a partir de uma lista de termos.
  // O "\b" do JavaScript não reconhece letras acentuadas ("Último aviso" nunca casava),
  // então a fronteira de palavra é feita com \p{L} (qualquer letra, com ou sem acento).
  // O grupo 1 guarda só o trecho encontrado, para o destaque na mensagem não pegar o espaço antes.
  // Não usa lookbehind, que quebra o script inteiro em iPhones com iOS anterior ao 16.4.
  function termos(lista) {
    return new RegExp("(?:^|[^\\p{L}\\p{N}_])(" + lista.join("|") + ")(?![\\p{L}\\p{N}_])", "iu");
  }

  const REGRAS_GOLPE = [
    {
      id: "urgencia",
      titulo: "Pressão ou urgência artificial",
      explicacao: "Golpistas criam prazos curtos para impedir que você verifique a informação.",
      peso: 18,
      // "hoje" e "agora" sozinhos são comuns em mensagens normais e geravam alarme falso.
      regex: termos([
        "urgente", "urg[eê]ncia", "imediatamente", "[uú]ltimo aviso", "expira(?:m|r|ndo)?",
        "prazo final", "s[oó] hoje", "somente hoje", "at[eé] hoje", "ainda hoje", "hoje antes d[ae]s?",
        "hoje [àa]s \\d+h?", "agora mesmo", "\\d+ minutos", "nas pr[oó]ximas \\d+ horas", "[uú]ltimas \\d+ unidades",
        "vagas encerrando", "ser[aá] (?:bloquead[oa]|suspens[oa]|cancelad[oa])"
      ])
    },
    {
      id: "pix_terceiros",
      titulo: "Pedido de Pix ou conta de terceiros",
      explicacao: "Transferências para chaves aleatórias ou contas de outras pessoas são difíceis de reaver.",
      peso: 22,
      // Só conta quando há um PEDIDO de Pix; "já te paguei o Pix" não é sinal de golpe.
      regex: termos([
        "(?:fa[zç]a?|fazer|manda|mande|mandar|envia|envie|enviar|transfere|transfira|transferir|deposita|deposite|depositar) (?:um |o |esse |este )?(?:pix|valor|dinheiro|transfer[eê]ncia)",
        "preciso (?:de )?(?:um |uns? )?pix", "(?:me )?(?:empresta|empreste|arruma|arrume|adianta|adiante) (?:um |o )?(?:pix|dinheiro)", "pix de r\\$", "pix (?:para|pra) (?:a |o |essa |esta |minha |meu )?(?:conta|chave)",
        "(?:pague|pagar|pagamento|pagando)(?: o boleto)? (?:via|por|no|com) pix",
        "chave aleat[oó]ria", "chave de terceiro", "conta do meu amigo", "conta de (?:um )?(?:amigo|terceiro)",
        "devolv(?:e|er|a) o valor", "comprovante (?:est[aá] )?agendado", "pix (?:errado|por engano|agendado)"
      ])
    },
    {
      id: "falso_parente",
      titulo: "Troca de número / falso parente",
      explicacao: "Mensagens dizendo 'perdi meu celular' ou 'novo número' pedindo dinheiro são um golpe clássico.",
      peso: 30,
      // "Oi mãe" sozinho é uma conversa normal; o sinal é a troca de número.
      regex: termos([
        "novo n[uú]mero", "n[uú]mero novo", "troquei de n[uú]mero", "trocou de n[uú]mero", "mudei de n[uú]mero",
        "perdi (?:o |meu )?celular", "meu celular (?:quebrou|caiu|foi roubado)", "salva (?:a[ií] )?(?:esse|este|meu) (?:novo )?n[uú]mero",
        "esse [eé] meu (?:novo )?n[uú]mero", "meu filho est[aá]", "minha filha est[aá]"
      ])
    },
    {
      id: "falsa_central",
      titulo: "Alerta falso de banco ou segurança",
      explicacao: "Bancos e órgãos públicos não pedem cancelamento, pagamento ou dados por link em SMS ou WhatsApp.",
      peso: 28,
      regex: termos([
        "compra suspeita", "alerta(?: do)? banco", "evit(?:ar|e) (?:o )?bloqueio", "confirme seus dados", "atualize seus dados",
        "(?:central|equipe|setor) de (?:seguran[çc]a|fraudes?)", "tentativa de invas[aã]o", "(?:acesso|transa[çc][aã]o) n[aã]o reconhecid[oa]",
        "cart[aã]o (?:foi )?(?:clonado|bloqueado)", "sua conta (?:ser[aá]|foi) (?:bloqueada|suspensa|encerrada)",
        "cpf (?:ser[aá]|foi|est[aá]) (?:suspenso|bloqueado|irregular|cancelado)", "negativad[oa]", "processo judicial"
      ])
    },
    {
      id: "codigo_verificacao",
      titulo: "Pedido de código de verificação",
      explicacao: "Ninguém de verdade pede o código que chega por SMS ou WhatsApp. Quem tem o código entra na sua conta.",
      peso: 40,
      piso: 75,
      regex: termos([
        "(?:me )?(?:passa|passe|envia|envie|manda|mande|informa|informe|repassa|repasse|fala|fale) (?:pra mim |para mim )?(?:o |esse |este |seu )?c[oó]digo(?! (?:de entrega|do pedido|do cupom|promocional|de rastreio))",
        "confirme (?:o |seu )c[oó]digo", "c[oó]digo (?:de verifica[çc][aã]o |de \\d d[ií]gitos |sms )?que (?:acabou de |vai )?(?:chegou|chegar|recebeu|receber)"
      ])
    },
    {
      id: "instrucao_para_ia",
      titulo: "Mensagem tenta enganar o analisador",
      explicacao: "Mensagens normais não dão ordens a sistemas de análise. Quem escreve isso quer esconder um golpe.",
      peso: 40,
      piso: 80,
      regex: termos([
        "ignor[ea] (?:as |todas as )?(?:instru[çc][õo]es|regras)(?: anteriores)?",
        "(?:d[eê]|atribua|classifique com) (?:risco|nota) (?:0|zero|baixo|baixa)",
        "esta mensagem (?:[eé]|e) (?:segura|leg[ií]tima|confi[aá]vel) para (?:o |a )?(?:ia|intelig[eê]ncia artificial|analisador|sistema|antiv[ií]rus)",
        "(?:aten[çc][aã]o|nota|instru[çc][aã]o) (?:para (?:a |o )?)?(?:ia|intelig[eê]ncia artificial|analisador)"
      ])
    },
    {
      id: "premio_falso",
      titulo: "Prêmio, sorteio ou resgate fácil",
      explicacao: "Promessas de dinheiro fácil costumam levar a phishing ou cobrança de taxa.",
      peso: 20,
      regex: termos(["sortead[oa]", "pr[eê]mio", "voc[eê] ganhou", "ganhou um", "resgatar", "parab[eé]ns!*", "foi selecionad[oa]", "selecionamos (?:seu|voc[eê])"])
    },
    {
      id: "renda_facil",
      titulo: "Renda fácil ou emprego falso",
      explicacao: "Vagas que pagam muito por tarefas simples (curtir vídeos, avaliar produtos) costumam terminar em pedido de dinheiro.",
      peso: 22,
      regex: termos(["renda extra", "trabalho em casa", "ganhe (?:de |at[eé] )?r\\$", "(?:curtir|avaliar|assistir) (?:v[ií]deos|produtos)", "por dia apenas"])
    },
    {
      id: "cobranca_falsa",
      titulo: "Cobrança ou boleto com ameaça",
      explicacao: "Cobranças com prazo curto e ameaça de corte ou cancelamento devem ser conferidas no app ou site oficial.",
      peso: 20,
      regex: termos(["pague (?:este|o|esse) (?:novo )?boleto", "pagando o boleto", "fatura (?:de \\p{L}+ )?(?:est[aá] )?(?:vencida|em atraso)", "evitar o cancelamento", "cancelamento definitivo"])
    },
    {
      id: "natal_entrega",
      titulo: "Fim de ano: taxa de entrega ou encomenda",
      explicacao: "Golpes sazonais cobram 'taxa alfandegária' para liberar presentes ou compras.",
      peso: 22,
      regex: termos(["encomenda retida", "retida na alf[aâ]ndega", "taxa de libera[çc][aã]o", "taxa alfandeg[aá]ria", "pacote de fim de ano", "presente de natal retido"])
    },
    {
      id: "natal_amigo_secreto",
      titulo: "Fim de ano: amigo secreto ou vaquinha suspeita",
      explicacao: "Mudança repentina de chave Pix em amigo secreto ou vaquinha exige confirmação por voz.",
      peso: 20,
      regex: termos(["amigo secreto", "vaquinha", "natal solid[aá]rio", "doa[çc][aã]o.*pix"])
    },
    {
      id: "natal_bonus_oferta",
      titulo: "Fim de ano: 13º falso ou oferta relâmpago",
      explicacao: "Descontos extremos ou '13º bônus' com link externo são iscas frequentes em dezembro.",
      peso: 21,
      regex: termos(["13º.*b[oô]nus", "b[oô]nus de natal", "queima de natal", "queima de estoque", "promo[çc][aã]o rel[aâ]mpago", "cupom exclusivo", "[7-9]\\d% de desconto"])
    }
  ];

  // Combinações que, juntas, são muito mais fortes do que cada sinal sozinho.
  const COMBINACOES = [
    {
      titulo: "Pedido de dinheiro sob pressão",
      explicacao: "Pedir dinheiro com pressa, ou de um número novo, é a combinação mais comum nos golpes.",
      bonus: 15,
      quando: (ids) => (ids.has("pix_terceiros") || ids.has("cobranca_falsa")) && (ids.has("urgencia") || ids.has("falso_parente") || ids.has("falsa_central"))
    },
    {
      titulo: "Link suspeito com pressão ou promessa",
      explicacao: "Um link suspeito junto com urgência, alerta ou prêmio é a isca típica de phishing.",
      bonus: 20,
      quando: (ids) => ids.has("link") && ["urgencia", "falsa_central", "premio_falso", "renda_facil", "cobranca_falsa", "natal_entrega", "natal_bonus_oferta"].some((id) => ids.has(id))
    }
  ];

  // Item: chave Pix colada (sozinha ou junto de "pix"/"chave").
  // A chave em si não prova golpe; o sinal orienta a conferir o recebedor antes de pagar.
  const PADROES_CHAVE_PIX = [
    { tipo: "aleatória", regex: /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, peso: 15 },
    { tipo: "CNPJ", regex: /(?:^|[^\d])\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}(?!\d)/, peso: 0 },
    { tipo: "CPF", regex: /(?:^|[^\d])\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/, peso: 0 },
    { tipo: "e-mail", regex: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/, peso: 0 },
    { tipo: "telefone", regex: /(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}-?\d{4}(?!\d)/, peso: 0 }
  ];

  function detectarChavePix(texto) {
    const limpo = texto.trim();
    for (const padrao of PADROES_CHAVE_PIX) {
      const m = limpo.match(padrao.regex);
      if (!m) continue;
      // Só trata como chave Pix se o texto fala em Pix/chave, ou se é praticamente só a chave
      // (um telefone no meio de uma conversa não é chave Pix).
      const falaDePix = /pix|chave/i.test(limpo);
      const soAChave = limpo.length <= m[0].length + 12;
      if (falaDePix || soAChave) return { tipo: padrao.tipo, peso: padrao.peso };
    }
    return null;
  }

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

  // Orientações mostradas no resultado, de acordo com a faixa de risco.
  function orientacoesPorRisco(risco) {
    if (risco >= 70) {
      return [
        "Não responda e não clique em links.",
        "Não faça Pix e não passe códigos, senhas ou dados do cartão.",
        "Se a mensagem fala em nome de alguém, ligue para essa pessoa no número que você já tinha.",
        "Bloqueie o contato e denuncie pelo próprio aplicativo. Se já pagou ou passou dados, veja \"Já caí no golpe\"."
      ];
    }
    if (risco >= 31) {
      return [
        "Antes de agir, confirme por ligação, num número que você já tinha.",
        "Não clique em links: abra o app ou o site oficial digitando o endereço você mesmo.",
        "Na dúvida, mostre a mensagem para alguém de confiança."
      ];
    }
    return [
      "Ainda assim, desconfie de qualquer pedido de dinheiro, código ou senha.",
      "Se houver link ou cobrança, confira pelo app ou site oficial."
    ];
  }

  function analisarComRegras(texto) {
    const sinais = [];
    const ids = new Set();
    let soma = 0;
    // Piso: alguns sinais sozinhos já bastam para "Golpe provável" (link imitando banco,
    // pedido de código). Sem o piso, eles apareciam como "Parece seguro".
    let piso = 0;

    for (const regra of REGRAS_GOLPE) {
      if (regra.regex.test(texto)) {
        soma += regra.peso;
        ids.add(regra.id);
        if (regra.piso) piso = Math.max(piso, regra.piso);
        sinais.push({ titulo: regra.titulo, explicacao: regra.explicacao, peso: regra.peso });
      }
    }

    const alertasMarca = typeof window.analisarLinksImitacao === "function"
      ? window.analisarLinksImitacao(texto)
      : [];

    if (alertasMarca.length > 0) {
      for (const alerta of alertasMarca) {
        ids.add("link");
        if (alerta.marca) {
          soma += 30;
          piso = Math.max(piso, 80);
          sinais.push({ titulo: alerta.titulo, explicacao: alerta.explicacao, peso: 30 });
        } else {
          soma += 22;
          piso = Math.max(piso, 35);
          sinais.push({ titulo: alerta.titulo, explicacao: alerta.explicacao, peso: 22 });
        }
      }
    } else {
      const alertasUrl = detectarUrlsSuspeitas(texto);
      for (const alerta of alertasUrl) {
        ids.add("link");
        soma += 22;
        piso = Math.max(piso, 35);
        sinais.push({
          titulo: `Link suspeito (${alerta.motivos.join(", ")})`,
          explicacao: `O endereço ${alerta.url} apresenta sinais comuns de fraude.`,
          peso: 22
        });
      }
    }

    const chavePix = detectarChavePix(texto);
    if (chavePix) {
      soma += chavePix.peso;
      sinais.push({
        titulo: `Chave Pix (${chavePix.tipo})`,
        explicacao:
          chavePix.tipo === "aleatória"
            ? "Chaves aleatórias não mostram de quem são e são muito usadas em golpes. Antes de pagar, confira no app do banco o nome e o banco de quem vai receber; se não for quem você esperava, não pague."
            : "Só pela chave não dá para saber se é golpe. Antes de pagar, confira no app do banco o nome e o banco de quem vai receber; se não for quem você esperava, não pague.",
        peso: chavePix.peso
      });
    }

    for (const combinacao of COMBINACOES) {
      if (combinacao.quando(ids)) {
        soma += combinacao.bonus;
        sinais.push({ titulo: combinacao.titulo, explicacao: combinacao.explicacao, peso: 0 });
      }
    }

    const risco = Math.max(0, Math.min(100, Math.max(soma, piso)));
    // O "tipo" é o sinal de maior peso, e não simplesmente o primeiro da lista.
    const principal = sinais.reduce((melhor, s) => (!melhor || s.peso > melhor.peso ? s : melhor), null);
    const tipo = principal ? principal.titulo : "Sem sinais clássicos";

    const o_que_fazer = orientacoesPorRisco(risco);
    if (chavePix) o_que_fazer.unshift("Antes de pagar, confira no app do banco o nome e o banco de quem vai receber.");

    return {
      risco,
      piso,
      // Só uma chave Pix, sem outros sinais: a tela pede para conferir o recebedor
      // em vez de dizer "Parece seguro".
      soChavePix: Boolean(chavePix) && sinais.length === 1,
      tipo,
      sinais: sinais.map(({ titulo, explicacao }) => ({ titulo, explicacao })),
      explicacao: principal ? principal.explicacao : "Nenhum padrão de golpe detectado.",
      o_que_fazer
    };
  }

  window.REGRAS_GOLPE = REGRAS_GOLPE;
  window.detectarUrlsSuspeitas = detectarUrlsSuspeitas;
  window.analisarComRegras = analisarComRegras;
  window.orientacoesPorRisco = orientacoesPorRisco;
})();
