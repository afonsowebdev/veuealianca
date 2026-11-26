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
    titulo: "Véu & Aliança · Convites de casamento digitais",
    descricao:
      "Convites de casamento digitais com envelope, música, confirmação de presença e lista de presentes com MB Way. Feito em Portugal.",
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
