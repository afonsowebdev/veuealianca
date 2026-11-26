// Todos os textos visíveis do site, em pt-PT.
// Os componentes nunca têm texto escrito à mão: importam daqui.

export const pt = {
  marca: {
    nome: "Véu & Aliança",
    nomeLogo: "VÉU & ALIANÇA",
    monograma: "V&A",
    dominio: "veuealianca.pt",
    instagram: "@veuealianca",
    instagramUrl: "https://instagram.com/veuealianca",
    email: "ola@veuealianca.pt",
    // Número provisório: substituir pelo número real (formato internacional, só dígitos).
    whatsapp: "351900000000",
  },

  metadados: {
    titulo: "Véu & Aliança · Convites de casamento em papel e digitais",
    descricao:
      "Convites de casamento impressos ou digitais, com envelope, selo de cera, música, confirmação de presença e lista de presentes com MB Way. Feito em Portugal.",
  },

  header: {
    navegacao: [
      { rotulo: "Modelos", href: "#modelos" },
      { rotulo: "Experiência", href: "#experiencia" },
      { rotulo: "Preços", href: "#precos" },
    ],
    entrar: "Entrar",
    criarConvite: "Criar convite",
    abrirMenu: "Abrir menu",
    fecharMenu: "Fechar menu",
    inicio: "Véu & Aliança, página inicial",
    navegacaoPrincipal: "Navegação principal",
    entrarHref: "/entrar",
    criarHref: "/criar",
  },

  hero: {
    sobretitulo: "Convites de casamento digitais",
    titulo: "UM CONVITE QUE SE ABRE COMO UMA CARTA DE AMOR",
    texto:
      "Envelope com selo, a vossa música, confirmação de presença e lista de presentes. Enviado a cada convidado pelo seu nome.",
    botaoPrincipal: "Criar o nosso convite",
    botaoSecundario: "Ver a coleção",
    // Topo com o símbolo em partículas (components/HeroEscultura.tsx)
    dica: "Passe o cursor pelo símbolo",
    dicaToque: "Toque no símbolo",
    // Palavra gigante e muito clara por trás do símbolo. Vazio para esconder.
    palavraFundo: "SIM",
  },

  envelope: {
    descricao: "Exemplo de convite do modelo",
    saudacao: "Olá, Maria e João",
    convite: "convidam-vos para o seu casamento",
    as: "às",
    de: "de",
    lugares: "2 lugares reservados",
    abrir: "Abrir o convite",
    dica: "Toque no selo para abrir",
    fechar: "Fechar o convite",
  },

  inviteFan: {
    noivos: ["CAROLINA", "AFONSO"] as [string, string],
    descricao: "Três convites da coleção, abertos em leque",
  },

  experiencia: {
    etiqueta: "A EXPERIÊNCIA",
    titulo: "DO PRIMEIRO TOQUE AO GRANDE DIA",
    passos: [
      {
        palavra: "Abrir",
        titulo: "O envelope e a música",
        texto: "O convidado toca no selo, o envelope abre-se e começa a vossa música.",
      },
      {
        palavra: "Viver",
        titulo: "O vosso dia, ao detalhe",
        texto: "Programa, mapa, dress code, alojamento e contagem decrescente.",
      },
      {
        palavra: "Responder",
        titulo: "Presença e presentes",
        texto: "Confirmação com menu e alergias, e presentes por MB Way.",
      },
      {
        palavra: "Celebrar",
        titulo: "No próprio dia",
        texto: "Mesa de cada convidado e álbum de fotos partilhado por QR.",
      },
    ],
  },

  colecao: {
    etiqueta: "A COLEÇÃO",
    titulo: "SEIS ESTILOS, UM SÓ CUIDADO",
    verTodos: "Ver todos",
  },

  precos: {
    etiqueta: "PREÇOS",
    titulo: "PAGAMENTO ÚNICO POR CASAMENTO",
    porCasamento: "por casamento",
    porMes: "por mês",
    escolher: "Escolher",
    destaque: "O mais escolhido",
  },

  ctaFinal: {
    titulo: "ESCREVAM O VOSSO CONVITE HOJE",
    texto: "Grátis para criar e pré-visualizar.",
    botao: "Começar",
  },

  footer: {
    privacidade: "Privacidade",
    termos: "Termos",
    direitos: "© 2026 veuealianca.pt",
  },

  whatsapp: {
    rotulo: "Falar connosco por WhatsApp",
    mensagem: "Olá! Gostava de saber mais sobre os convites Véu & Aliança.",
  },

  // ------------------------------------------------------------------
  // Site com o visual "Overstory" (components/ovs/VeuSite.tsx)
  // ------------------------------------------------------------------
  site: {
    ui: {
      saltar: "Saltar para o conteúdo",
      navegacao: "Navegação principal",
      navegacaoMais: "Mais páginas",
      menu: "Menu",
      paraDia: "Mudar para o dia",
      paraNoite: "Mudar para o anoitecer",
      criar: "Criar convite",
      criarHref: "/criar",
      copiado: "Copiado",
      copiadoLongo: "Copiado para a área de transferência",
      sobConsulta: "Sob consulta",
      precos: "Preços",
      excertoAnterior: "Excerto anterior",
      excertoSeguinte: "Excerto seguinte",
      excertoN: (i: number, n: number) => `Excerto ${i} de ${n}`,
      introducao: "Introdução",
      sobre: "Sobre nós",
      voltarTopo: "Voltar ao início",
    },

    // À esquerda do logótipo: conhecer o produto (modelos, exemplos, preços, como funciona).
    // À direita: a marca, ajuda e orçamento, antes do botão "Criar convite".
    links: [
      { label: "Modelos", href: "/modelos" },
      { label: "Exemplos", href: "/exemplos" },
      { label: "Preços", href: "/precos" },
      { label: "Como funciona", href: "/como-funciona" },
      { label: "Sobre nós", href: "/sobre" },
      { label: "Ajuda", href: "/ajuda" },
      { label: "Pedir orçamento", href: "/orcamento" },
    ],
    // Quantas ligações ficam à esquerda do logótipo (as restantes ficam à direita).
    linksEsquerda: 4,
    // Ligação que no header aparece como botão de contorno, ao lado de "Criar convite".
    linkBotao: "/orcamento",
    linkBotaoTexto: "Orçamento",
    // Ícone ao lado do botão do tema
    conta: { label: "A minha conta", href: "/entrar" },

    hero: {
      lead: "Convites de casamento",
      words: ["românticos", "clássicos", "modernos", "lusófonos"],
      tail: "em papel ou no telemóvel.",
      trusted: "Impressos e entregues em casa, ou enviados por link a cada convidado",
      cue: "Deslizem para descobrir",
      acima: "O vosso convite",
    },

    // Funcionalidades mostradas por baixo do título (no lugar dos logótipos de clientes).
    destaques: [
      { name: "Impressão em papel", mark: "leaf", type: "serif" },
      { name: "Envelope e música", mark: "knot", type: "sans" },
      { name: "MB Way", mark: "slash", type: "heavy" },
      { name: "Confirmação", mark: "venn", type: "sans" },
      { name: "Dia do casamento", mark: "watch", type: "serif" },
    ],

    manifesto: {
      kicker: "Quem somos",
      text: "Somos uma casa portuguesa de convites de casamento, em papel e no telemóvel. [team] Do convite impresso com selo de cera ao link com a mesa de cada convidado, [chart] cuidamos de cada detalhe até ao grande dia.",
      iniciais: ["B&R", "I&T", "C&A"],
    },

    stats: [
      { value: 6, label: "modelos na coleção" },
      { value: 2, label: "línguas em cada convite: português e inglês" },
      { value: 0, label: "aplicações para os convidados instalarem" },
      { value: 12, suffix: " meses", label: "online depois do casamento" },
    ],

    servicos: {
      kicker: "O que está incluído",
      title: "Um só link para o convite, os convidados e o próprio dia.",
      text: "Escolham o plano que vos serve. Todos têm pré-visualização grátis e pagamento único.",
      items: [
        {
          title: "Convite com envelope",
          art: "brand",
          time: "Essencial",
          text: "O envelope com selo de cera abre-se, a vossa música começa e aparecem os vossos nomes. Em português e em inglês.",
          tags: ["Selo de cera", "Música de fundo", "Contagem decrescente", "Google Maps e Waze"],
        },
        {
          title: "Confirmação de presença",
          art: "product",
          time: "Essencial",
          text: "Cada convidado recebe um link pessoal com os lugares reservados e responde em segundos.",
          tags: ["Sim ou não", "Menu", "Alergias", "Pedido de música"],
        },
        {
          title: "Lista de presentes",
          art: "site",
          time: "Premium",
          text: "Presentes reservados sem repetidos e contribuições para a lua de mel por MB Way ou IBAN.",
          tags: ["MB Way", "IBAN", "Quotas de 25, 50 e 100 €", "Sem repetidos"],
        },
        {
          title: "Painel dos noivos",
          art: "system",
          time: "Premium",
          text: "Lista de convidados, envios por WhatsApp, SMS ou email, estatísticas e planta de mesas.",
          tags: ["Importar do Excel", "Lembretes automáticos", "Planta de mesas", "Exportar para PDF"],
        },
        {
          title: "Dia do casamento",
          art: "code",
          time: "Completo",
          text: "No dia, o mesmo link mostra o programa ao minuto, a mesa de cada convidado e avisos em direto.",
          tags: ["Check-in por QR", "Álbum partilhado", "Livro de mensagens", "Avisos em direto"],
        },
      ],
    },

    colecao: {
      kicker: "A coleção",
      title: "Seis modelos, um para cada casamento.",
      next: "O vosso convite, a seguir",
      nextBotao: "Escolher modelo",
      verModelo: "Ver modelo",
      exemplo: "Exemplo",
    },

    processo: {
      kicker: "Como funciona",
      title: "Do primeiro esboço ao grande dia, sem complicações.",
      steps: [
        {
          name: "Escolher",
          when: "2 minutos",
          title: "Escolham o modelo",
          text: "Vejam a coleção e escolham o estilo que conta a vossa história. Podem mudar de ideias quando quiserem.",
        },
        {
          name: "Personalizar",
          when: "Ao vosso ritmo",
          title: "Façam-no vosso",
          text: "Nomes, data, local, textos, cores, fotografias e música. A pré-visualização é grátis e mostra o convite como os convidados o vão ver.",
        },
        {
          name: "Enviar",
          when: "Um clique",
          title: "Enviem a cada convidado",
          text: "Escolham o plano, importem a lista de convidados e enviem por WhatsApp, SMS ou email, cada um com o seu link.",
        },
        {
          name: "Celebrar",
          when: "O grande dia",
          title: "Acompanhem tudo",
          text: "Vejam quem abriu e quem confirmou, organizem as mesas e, no dia, recebam os convidados com o QR à entrada.",
        },
      ],
    },

    // Excertos de texto dos convites de exemplo (não são testemunhos de clientes).
    excertos: {
      kicker: "Excertos da coleção",
      rotulo: "Excertos de convites de exemplo",
      items: [
        {
          quote: "Com a bênção dos nossos pais, temos a alegria de vos convidar para celebrar connosco o dia em que dizemos sim.",
          name: "Beatriz & Rodrigo",
          role: "Exemplo do modelo Marfim & Ouro · Sintra",
          mark: "leaf",
        },
        {
          quote: "Entre as vinhas e o rio, queremos ter por perto quem fez parte da nossa história. Guardem a data.",
          name: "Inês & Tiago",
          role: "Exemplo do modelo Blush Romântico · Douro",
          mark: "knot",
        },
        {
          quote: "Venham dançar connosco ao pôr do sol. A mesa está posta e só falta a vossa presença.",
          name: "Marta & Nuno",
          role: "Exemplo do modelo Terracota · Évora",
          mark: "venn",
        },
      ],
    },

    precos: {
      kicker: "Preços",
      title: "Pagamento único por casamento. Sem mensalidades.",
      text: "Criar e pré-visualizar é grátis. Só pagam quando quiserem enviar. O convite fica online até 12 meses depois do casamento.",
      porCasamento: "por casamento",
      porMes: "/mês",
      escolher: (nome: string) => `Escolher ${nome}`,
      destaque: "O mais escolhido",
      profissional: {
        kicker: "Para profissionais",
        title: "Organizadoras e quintas",
        botao: "Falar connosco",
      },
    },

    faq: {
      kicker: "Perguntas",
      title: "O que os noivos nos perguntam primeiro.",
      text: "Têm outra dúvida? Escrevam-nos. Respondemos a todos os emails.",
      items: [
        {
          q: "Os convidados têm de instalar alguma coisa?",
          a: "Não. O convite abre no telemóvel, como uma página normal, a partir do link pessoal que cada convidado recebe.",
        },
        {
          q: "Quanto custa?",
          a: "Criar e pré-visualizar é grátis. Só pagam quando quiserem enviar, com um pagamento único por casamento. Os valores de cada plano estão na página de preços.",
        },
        {
          q: "Como é que os convidados oferecem presentes?",
          a: "Podem reservar um presente da vossa lista, sem repetidos, ou contribuir para a lua de mel por MB Way ou por transferência bancária, com quotas de 25, 50 ou 100 €.",
        },
        {
          q: "O convite está em português e em inglês?",
          a: "Sim. Todos os convites podem ser mostrados em português e em inglês.",
        },
        {
          q: "Quanto tempo fica o convite online?",
          a: "Até 12 meses depois do casamento, para os convidados poderem rever o programa, as fotografias e o vosso agradecimento.",
        },
        {
          q: "Podemos partilhar o painel com a organizadora?",
          a: "Sim. Podem convidar coanfitriões e a equipa (organizadora, quinta), com permissão total ou só de leitura.",
        },
      ],
      // Perguntas extra que só aparecem na página de ajuda.
      mais: [
        {
          q: "Como enviamos o convite?",
          a: "Importam a lista de convidados do Excel ou dos contactos e enviam por WhatsApp, SMS ou email. Cada convidado recebe o seu link, com o nome e os lugares reservados.",
        },
        {
          q: "Sabemos quem já abriu o convite?",
          a: "Sim. No painel veem quem recebeu, quem abriu, quem confirmou e quem ainda falta, e podem ativar lembretes automáticos.",
        },
        {
          q: "Podemos mudar o convite depois de o enviar?",
          a: "Sim. As alterações aparecem logo no link que os convidados já receberam.",
        },
        {
          q: "Que formas de pagamento aceitam?",
          a: "Cartão, MB Way e Multibanco.",
        },
        {
          q: "O que é o modo Dia do casamento?",
          a: "No próprio dia, o mesmo link mostra o programa ao minuto, a mesa de cada convidado e avisos em direto. Faz parte do plano Completo.",
        },
        {
          q: "Como tratam os dados dos convidados?",
          a: "Usamos os dados só para o vosso convite e de acordo com o RGPD. Podem ler tudo na nossa política de privacidade.",
        },
      ],
    },

    cta: {
      title: "Vamos escrever o vosso convite.",
      text: "Criar e pré-visualizar é grátis. Só pagam quando estiverem prontos para enviar.",
      button: "Começar o convite",
      href: "/criar",
    },

    rodape: {
      newsletter: "Ideias para o vosso casamento, uma vez por mês.",
      placeholder: "o-vosso@email.pt",
      subscrever: "Subscrever",
      aEnviar: "A enviar",
      invalido: "Este email não parece correto.",
      erro: "Algo correu mal. Tentem outra vez?",
      feito: "Já está. A primeira carta chega no próximo mês.",
      columns: [
        {
          title: "Produto",
          links: [
            { label: "Modelos", href: "/modelos" },
            { label: "Como funciona", href: "/como-funciona" },
            { label: "Preços", href: "/precos" },
            { label: "Exemplos", href: "/exemplos" },
          ],
        },
        {
          title: "Apoio",
          links: [
            { label: "Ajuda", href: "/ajuda" },
            { label: "Contactos", href: "/contactos" },
            { label: "Instagram", href: "https://instagram.com/veuealianca" },
          ],
        },
        {
          title: "Legal",
          links: [
            { label: "Privacidade", href: "/privacidade" },
            { label: "Termos", href: "/termos" },
          ],
        },
      ],
      city: "Lisboa",
      timeZone: "Europe/Lisbon",
      note: "Feito em Portugal, de Bragança para todo o país.",
    },

    paginas: {
      modelos: {
        titulo: "Modelos de convite",
        descricao: "Seis modelos de convite de casamento, impressos ou digitais, com envelope e selo de cera.",
        kicker: "A coleção",
        title: "Seis modelos para o vosso convite.",
        text: "Todos têm envelope com selo de cera, música e todas as secções do convite. Escolham o estilo; as cores, os textos e as fotografias são vossos.",
      },
      modelo: {
        kicker: "Modelo",
        estilo: "Estilo",
        cores: "Cores",
        fundo: "Fundo",
        nome: "Nomes",
        moldura: "Moldura",
        exemplo: "Exemplo",
        inclui: "Em todos os modelos",
        incluiLista: [
          "Envelope com selo de cera e música",
          "Contagem decrescente, programa e mapa",
          "Confirmação de presença com menu e alergias",
          "Português e inglês",
        ],
        verPrecos: "Ver preços",
        escolher: "Escolher este modelo",
        outros: "Outros modelos",
      },
      comoFunciona: {
        titulo: "Como funciona",
        descricao: "Escolham o modelo, personalizem, enviem e acompanhem tudo até ao grande dia.",
        kicker: "Como funciona",
        title: "Do primeiro esboço ao grande dia.",
        text: "Quatro passos, sem instalar nada. Criar e pré-visualizar é grátis.",
      },
      precos: {
        titulo: "Preços",
        descricao: "Pagamento único por casamento: Essencial, Premium e Completo. Plano Profissional para organizadoras e quintas.",
        kicker: "Preços",
        title: "Paguem uma vez. Fica tudo incluído.",
        text: "Sem mensalidades nem surpresas. Criar e pré-visualizar é sempre grátis.",
      },
      exemplos: {
        titulo: "Exemplos",
        descricao: "Exemplos de convites de casamento criados com os modelos Véu & Aliança.",
        kicker: "Exemplos",
        title: "Vejam como fica cada convite.",
        text: "Nomes, datas e locais de exemplo, em cada um dos seis modelos.",
      },
      ajuda: {
        titulo: "Ajuda",
        descricao: "Respostas às perguntas mais frequentes sobre os convites Véu & Aliança.",
        kicker: "Ajuda",
        title: "Como podemos ajudar?",
        text: "As respostas às perguntas que mais nos fazem. Se faltar alguma, escrevam-nos.",
      },
      contactos: {
        titulo: "Contactos",
        descricao: "Falem com a equipa Véu & Aliança por email ou Instagram.",
        kicker: "Contactos",
        title: "Falem connosco.",
        text: "Respondemos a todas as mensagens, normalmente no próprio dia útil.",
        email: "Email",
        emailTexto: "Para dúvidas, pedidos especiais e parcerias.",
        instagram: "Instagram",
        instagramTexto: "Novos modelos, ideias e convites de noivos reais.",
        profissionais: "Organizadoras e quintas",
        profissionaisTexto: "Querem usar a Véu & Aliança com os vossos clientes? Falem connosco sobre o plano Profissional.",
        seguir: "Seguir",
      },
      criar: {
        titulo: "Criar convite",
        descricao: "Escolham entre convite digital ou impresso, o modelo e as informações do casamento. O preço aparece logo.",
        kicker: "Criar convite",
        title: "Vamos criar o vosso convite.",
        text: "Digital ou impresso: escolham o modelo e vejam o preço à medida que avançam.",
        passos: ["Formato", "Modelo", "Detalhes", "Informações", "Resumo"],
        passosLabel: "Passos para criar o convite",
        passoN: (n: number, total: number) => `Passo ${n} de ${total}`,
        voltar: "Voltar",
        continuar: "Continuar",
        alterar: "Alterar",
        obrigatorio: "obrigatório",
        formato: {
          h: "Como querem o convite?",
          digital: {
            nome: "Digital",
            texto: "Enviado por link a cada convidado, com envelope animado, música e confirmação de presença.",
          },
          impresso: {
            nome: "Impresso",
            texto: "Impresso em papel, com envelope incluído, e entregue na vossa morada.",
          },
          desde: "Desde",
          porConvite: "por convite",
          erro: "Escolham o formato para continuar.",
        },
        modelo: {
          h: "Escolham o modelo",
          estilo: "Estilo",
          ver: "Ver em detalhe",
          erro: "Escolham um modelo para continuar.",
        },
        impresso: {
          h: "Quantos convites?",
          quantidade: "Quantidade de convites",
          minimo: (n: number) => `Mínimo de ${n} convites. Envelope incluído.`,
          abaixo: (n: number) => `A quantidade mínima é de ${n} convites.`,
          rapidos: "Quantidades frequentes",
          escaloes: "Preço por convite neste estilo",
          aPartirDe: (n: number) => `A partir de ${n}`,
          proximo: (n: number, preco: string) => `Com ${n} convites, cada um passa a custar ${preco}.`,
          poupam: (n: number, dif: string) => `Com ${n} convites pagam menos ${dif} no total.`,
          cp: "Código postal de entrega",
          cpAjuda: (origem: string) => `Para calcular os portes. Os convites saem de ${origem}.`,
          cpInvalido: "Escrevam o código postal no formato 0000-000.",
          zona: "Zona de entrega",
        },
        digital: {
          h: "Plano e música",
          plano: "Plano",
          musica: "Música do convite",
          semCusto: "A música não tem custo.",
          tipos: { biblioteca: "Da nossa biblioteca", propria: "A nossa música", nenhuma: "Sem música" },
          biblioteca: "Escolham a música",
          emBreve: "amostra em breve",
          ouvir: "Ouvir amostra",
          carregar: "Ficheiro de áudio",
          formatos: (mb: number) => `MP3, M4A ou WAV, até ${mb} MB.`,
          ficheiroGrande: (mb: number) => `O ficheiro tem mais de ${mb} MB.`,
          ficheiroTipo: "Escolham um ficheiro de áudio.",
          direitos: "Confirmamos que temos o direito de usar esta música no convite.",
          tocarAoAbrir: "Tocar a música logo ao abrir o convite",
          tocarAjuda: "Se não, o convidado carrega no botão de música para a ouvir.",
          erroBiblioteca: "Escolham uma música da biblioteca.",
          erroPropria: "Carreguem o ficheiro e confirmem que podem usar a música.",
        },
        info: {
          h: "Informações do casamento",
          ajuda: "É isto que aparece no convite. Podem alterar tudo antes de enviar ou imprimir.",
          nomes: "Os vossos nomes",
          nome1: "Noiva ou noivo",
          nome2: "Noivo ou noiva",
          quando: "Quando",
          data: "Data do casamento",
          hora: "Hora da cerimónia",
          cerimonia: "Cerimónia",
          copo: "Copo-d'água",
          local: "Local",
          morada: "Morada",
          texto: "Texto do convite",
          textoAjuda: "Por exemplo, a frase de abertura e os nomes dos pais, se quiserem.",
          rsvp: "Confirmação de presença",
          rsvpData: "Confirmar até",
          rsvpContacto: "Contacto para confirmar",
          rsvpContactoAjuda: "Telemóvel ou email.",
          digitalExtra: "Só no convite digital",
          programa: "Programa do dia",
          programaAjuda: "Uma linha por momento, por exemplo 15h30 Cerimónia.",
          dress: "Dress code",
          alojamento: "Alojamento",
          fotos: "As fotografias são carregadas no editor, depois de criarem a conta.",
          erro: "Preencham os campos obrigatórios.",
        },
        resumo: {
          h: "Resumo",
          aside: "O vosso convite",
          vazio: "Escolham o formato para começar.",
          formato: "Formato",
          modelo: "Modelo",
          estilo: "Estilo",
          quantidade: "Quantidade",
          precoUn: "Preço por convite",
          subtotal: "Subtotal",
          portes: "Portes",
          portesPendente: "falta o código postal",
          plano: "Plano",
          musica: "Música",
          tocaAoAbrir: "toca ao abrir",
          tocaNoBotao: "toca no botão",
          total: "Total",
          casamento: "Casamento",
          pagar: "Seguir para pagamento",
          pagarEmBreve: "O pagamento online fica disponível em breve. Para encomendar já, enviem-nos o pedido por email.",
          enviarEmail: "Enviar pedido por email",
          assunto: (formato: string, modelo: string) => `Pedido de convite ${formato.toLowerCase()} · ${modelo}`,
        },
      },
      sobre: {
        titulo: "Sobre nós",
        descricao: "Quem está por trás da Véu & Aliança: convites de casamento impressos e digitais, feitos em Portugal.",
        kicker: "Sobre nós",
        title: "Convites feitos com tempo e cuidado.",
        text: "Uma marca portuguesa que junta o papel e o digital para que o vosso convite seja tão especial como o dia.",
        historia: {
          h: "A nossa história",
          paragrafos: [
            "A Véu & Aliança nasceu de uma ideia simples: o convite é a primeira coisa que os convidados recebem do vosso casamento, e merece ser bonito, pessoal e fácil.",
            "Por isso fazemos as duas coisas. Convites impressos em papel, com envelope e selo de cera, entregues em vossa casa. E convites digitais, que se abrem no telemóvel com a vossa música, confirmam presenças e acompanham-vos até ao próprio dia.",
          ],
        },
        valores: {
          kicker: "O que nos guia",
          itens: [
            { t: "Feito em Portugal", d: "Os convites saem de Bragança para todo o país, incluindo a Madeira e os Açores." },
            { t: "Papel e digital", d: "O mesmo modelo, em papel ou no telemóvel. Escolhem o que faz sentido para vocês e para os vossos convidados." },
            { t: "Preço claro", d: "Vêem o total antes de decidir. Sem mensalidades e sem surpresas." },
          ],
        },
        fundador: {
          kicker: "Quem está por trás",
          nome: "Francisco Afonso",
          papel: "Fundador",
          texto: "Programador de profissão, criou a Véu & Aliança para juntar o cuidado de um convite impresso à comodidade do digital.",
        },
        orcamento: "Pedir orçamento",
        criar: "Criar convite",
      },
      orcamento: {
        titulo: "Pedir orçamento",
        descricao: "Peçam um orçamento para convites de casamento impressos, digitais ou à medida. Respondemos normalmente no próprio dia útil.",
        kicker: "Pedir orçamento",
        title: "Contem-nos o que imaginam.",
        text: "Para quantidades grandes, papelaria completa ou um design à medida. Respondemos normalmente no próprio dia útil.",
        aside: {
          h: "Preferem ver o preço já?",
          texto: "Para os modelos da coleção, o preço aparece logo enquanto criam o convite.",
          botao: "Criar convite",
          prazo: "Respondemos normalmente no próprio dia útil.",
          email: "Ou escrevam-nos para",
        },
        campos: {
          contacto: "Os vossos contactos",
          nomes: "Nomes dos noivos",
          email: "Email",
          telemovel: "Telemóvel",
          casamento: "O casamento",
          data: "Data do casamento",
          local: "Localidade",
          formato: "O que procuram",
          formatos: { impresso: "Impresso", digital: "Digital", ambos: "Impresso e digital" },
          modelo: "Modelo",
          modeloNaoSei: "Ainda não sabemos",
          modeloMedida: "Design à medida",
          quantidade: "Quantidade aproximada de convites",
          notas: "Notas",
          notasAjuda: "Cores, papel, extras (cartão de confirmação, menus, marcadores de mesa) ou qualquer ideia.",
          rgpd: "Aceito que a Véu & Aliança use estes dados apenas para responder a este pedido.",
          privacidade: "Política de privacidade",
        },
        obrigatorio: "obrigatório",
        enviar: "Enviar pedido",
        erro: "Preencham os campos obrigatórios.",
        emailInvalido: "Este email não parece correto.",
        pronto: "O vosso email está pronto a enviar. Se não abriu, escrevam-nos para",
        assunto: (nomes: string) => `Pedido de orçamento · ${nomes}`,
      },
      entrar: {
        titulo: "Entrar",
        descricao: "Entrem na vossa conta Véu & Aliança para acompanhar o convite, aprovar a prova e ver as faturas.",
        kicker: "A minha conta",
        title: "Bem-vindos de volta.",
        text: "Entrem para acompanhar o vosso convite, aprovar a prova e ver as faturas.",
        email: "Email",
        palavraPasse: "Palavra-passe",
        mostrar: "Mostrar palavra-passe",
        esconder: "Esconder palavra-passe",
        esqueci: "Esqueci-me da palavra-passe",
        entrar: "Entrar",
        erro: "Escrevam o email e a palavra-passe.",
        emailInvalido: "Este email não parece correto.",
        emBreve: "O acesso à conta fica disponível em breve. Entretanto, vejam como vai ser o painel.",
        verPainel: "Ver o painel de exemplo",
        semConta: "Ainda não têm conta?",
        semContaTexto: "A conta é criada no fim do pedido, quando indicam o email e escolhem a palavra-passe.",
        criar: "Criar convite",
      },
      recuperar: {
        titulo: "Recuperar palavra-passe",
        descricao: "Recebam um link por email para criar uma nova palavra-passe.",
        kicker: "A minha conta",
        title: "Esqueceram-se da palavra-passe?",
        text: "Escrevam o email da conta e enviamos um link para criar uma nova.",
        email: "Email",
        enviar: "Enviar link",
        erro: "Este email não parece correto.",
        enviado: (email: string) => `Se existir uma conta com ${email}, vai receber um link nos próximos minutos. Vejam também a pasta de spam.`,
        voltar: "Voltar a entrar",
      },
      painel: {
        titulo: "A minha conta",
        descricao: "Acompanhem os vossos pedidos Véu & Aliança.",
        kicker: "A minha conta",
        title: (nomes: string) => `Olá, ${nomes}.`,
        text: "Aqui acompanham os vossos pedidos e tomam as decisões sobre o convite.",
        exemplo: "Pré-visualização com dados de exemplo. Quando as contas estiverem ativas, aparecem aqui os vossos pedidos.",
        pedidos: "Os vossos pedidos",
        pedidoDe: (data: string) => `Pedido de ${data}`,
        estadoAtual: "Estado",
        historico: "Estado do pedido",
        seguimento: "Seguimento",
        total: "Total",
        quantidade: (n: number) => `${n} convites`,
        prova: {
          h: "Prova do convite",
          texto: "Vejam a prova com atenção: nomes, datas, locais e textos. Depois de aprovarem, o convite segue para impressão e já não pode ser alterado.",
          aprovar: "Aprovar a prova",
          confirmar: "Confirmam que está tudo certo? Depois de aprovar já não é possível alterar.",
          sim: "Sim, aprovar",
          cancelar: "Cancelar",
          alterar: "Pedir alterações",
          comentarios: "O que querem alterar?",
          comentariosAjuda: "Indiquem a linha e o texto certo, por exemplo: hora da cerimónia 16h00.",
          enviarAlteracoes: "Enviar pedido de alterações",
          erroComentarios: "Escrevam o que querem alterar.",
          aprovada: "Prova aprovada. O convite segue para impressão.",
          alteracoesEnviadas: "Pedido de alterações enviado. Enviamos uma nova prova em breve.",
        },
        info: {
          h: "Informações do convite",
          nomes: "Noivos",
          data: "Data e hora",
          cerimonia: "Cerimónia",
          copo: "Copo-d'água",
          editar: "Editar informações",
          bloqueado: "A prova já foi aprovada, por isso as informações já não podem ser alteradas.",
          impresso: "Podem editar até aprovarem a prova.",
          digital: "No convite digital podem editar a qualquer momento; os convidados veem logo a versão nova.",
        },
        pagamentos: {
          h: "Pagamentos e faturas",
          data: "Data",
          descricao: "Descrição",
          valor: "Valor",
          estado: "Estado",
          pago: "Pago",
          porPagar: "Por pagar",
          fatura: "Fatura",
          descarregar: "Descarregar",
          pagar: "Pagar agora",
        },
        convidados: {
          h: "Convidados",
          confirmados: "Confirmaram",
          recusaram: "Não vão",
          semResposta: "Sem resposta",
          deTotal: (n: number, total: number) => `${n} de ${total} responderam`,
          gerir: "Gerir convidados",
          lembrete: "Lembrar quem falta",
        },
        acesso: {
          h: "Quem tem acesso",
          texto: "Os dois noivos veem tudo e podem decidir.",
          convidar: "Convidar o noivo ou a noiva",
          email: "Email",
          enviar: "Enviar convite",
          pendente: "Convite enviado",
          erro: "Este email não parece correto.",
        },
        emBreve: "Disponível quando as contas estiverem ativas.",
        sair: "Sair",
      },
      privacidade: {
        titulo: "Política de privacidade",
        descricao: "Como a Véu & Aliança recolhe, usa e protege os dados pessoais, de acordo com o RGPD.",
        kicker: "Legal",
        title: "Política de privacidade.",
        text: "Última atualização: 26 de novembro de 2026.",
        seccoes: [
          {
            h: "Quem somos",
            p: [
              "A Véu & Aliança (veuealianca.pt) é uma marca portuguesa de convites de casamento impressos e digitais. Somos responsáveis pelo tratamento dos dados pessoais descritos nesta política. Para qualquer questão sobre os vossos dados, escrevam para ola@veuealianca.pt.",
            ],
          },
          {
            h: "Que dados recolhemos",
            p: [
              "Dos noivos: nome, email, telefone, dados do casamento (data, local, programa), fotografias e música que carregam, e os dados de pagamento tratados pelos nossos parceiros de pagamento.",
              "Dos convidados: nome, contacto e lugares reservados, indicados pelos noivos, e as respostas que o convidado dá no convite (presença, número de pessoas, menu, alergias, pedido de música, mensagens e fotografias).",
            ],
          },
          {
            h: "Para que usamos os dados",
            p: [
              "Para criar, enviar e mostrar o convite; para gerir as confirmações de presença, os presentes e as mesas; para processar pagamentos; para enviar lembretes pedidos pelos noivos; e para responder a pedidos de apoio.",
              "Os dados sobre alergias são tratados apenas para informar os noivos e os seus fornecedores de catering.",
            ],
          },
          {
            h: "Com quem partilhamos",
            p: [
              "Com prestadores que nos ajudam a fornecer o serviço (alojamento, envio de emails e mensagens, pagamentos, armazenamento de ficheiros), sempre ao abrigo de contratos que protegem os dados. Os noivos podem partilhar listas com a sua equipa e fornecedores. Não vendemos dados pessoais.",
            ],
          },
          {
            h: "Durante quanto tempo",
            p: [
              "O convite e as respostas ficam disponíveis até 12 meses depois do casamento. Depois disso, apagamos ou anonimizamos os dados, exceto os que a lei nos obriga a guardar (por exemplo, dados de faturação).",
            ],
          },
          {
            h: "Os vossos direitos",
            p: [
              "Podem pedir acesso, retificação, apagamento, limitação, portabilidade ou opor-se ao tratamento dos vossos dados, escrevendo para ola@veuealianca.pt. Podem também apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD).",
            ],
          },
          {
            h: "Cookies",
            p: [
              "Neste momento usamos apenas cookies essenciais ao funcionamento do site. Se passarmos a usar cookies de análise, pediremos o vosso consentimento antes.",
            ],
          },
        ],
      },
      termos: {
        titulo: "Termos e condições",
        descricao: "Os termos e condições de utilização da Véu & Aliança.",
        kicker: "Legal",
        title: "Termos e condições.",
        text: "Última atualização: 26 de novembro de 2026.",
        seccoes: [
          {
            h: "O serviço",
            p: [
              "A Véu & Aliança permite encomendar convites de casamento impressos e criar, personalizar e enviar convites de casamento digitais, e gerir convidados, confirmações, presentes e mesas. Ao usar o site, aceitam estes termos.",
            ],
          },
          {
            h: "Conta",
            p: [
              "Para criar um convite precisam de uma conta. São responsáveis por manter os dados de acesso seguros e por tudo o que é feito com a vossa conta, incluindo pelos coanfitriões e pela equipa a quem derem acesso.",
            ],
          },
          {
            h: "Preços e pagamento",
            p: [
              "Criar e pré-visualizar é grátis. Para enviar o convite, escolhem um plano de pagamento único por casamento, exceto o plano Profissional, que é mensal. Os preços em vigor estão na página de preços.",
            ],
          },
          {
            h: "Os vossos conteúdos",
            p: [
              "Os textos, as fotografias e a música que carregam continuam a ser vossos. Garantem que têm o direito de os usar e dão-nos autorização para os guardar e mostrar aos vossos convidados, apenas para prestar o serviço.",
            ],
          },
          {
            h: "Duração",
            p: [
              "O convite fica online até 12 meses depois da data do casamento. Antes disso, podem exportar as listas de convidados e as respostas.",
            ],
          },
          {
            h: "Responsabilidade",
            p: [
              "Fazemos tudo para que o serviço esteja sempre disponível, mas não podemos garantir que nunca haverá interrupções. Não somos responsáveis pelos presentes e contribuições feitos diretamente entre convidados e noivos.",
            ],
          },
          {
            h: "Lei aplicável",
            p: [
              "Estes termos regem-se pela lei portuguesa. Em caso de litígio, podem recorrer a uma entidade de resolução alternativa de litígios de consumo ou ao Livro de Reclamações Eletrónico.",
            ],
          },
        ],
      },
    },
  },

  naoEncontrado: {
    titulo: "PÁGINA NÃO ENCONTRADA",
    texto: "Esta página não existe ou mudou de sítio.",
    voltar: "Voltar ao início",
  },

  imagens: {
    simbolo: "Símbolo Véu & Aliança: um véu dourado que envolve uma aliança",
  },
} as const;

export type Conteudo = typeof pt;
