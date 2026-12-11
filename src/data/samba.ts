// Todos os dados do site ficam aqui. Para a próxima edição, edite só este arquivo.

const wa = (numero: string, nome: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(
    `Oi ${nome}! Quero ingresso sem taxa pro Samba da Gente — Última do Ano (13/12)`,
  )}`;

const mapa = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const links = {
  sympla: "https://www.sympla.com.br/evento/samba-da-gente-ultima-do-ano/3631904",
  instagram: "https://www.instagram.com/osambadagenteoficial/",
  instagramHandle: "@osambadagenteoficial",
  linktree: "https://linktr.ee/samba.dagente",
  whatsMatheus: wa("5516991196757", "Matheus"),
  whatsPedro: wa("5516991576032", "Pedro"),
  maps: mapa("AFUJUSCAR São Carlos SP"),
  temFuzueInstagram: "https://www.instagram.com/temfuzueoficial/",
  temFuzueWhats: "https://wa.link/fp5tlz",
};

export const evento = {
  titulo: "Samba da Gente | Última do Ano",
  kicker: "RODA DE SAMBA · SÃO CARLOS (SP) · DESDE 2022",
  inicioISO: "2026-12-13T14:00:00-03:00",
  fimISO: "2026-12-13T22:00:00-03:00",
  dataCurta: "Dom, 13 de dezembro",
  dataLonga: "Domingo, 13 de dezembro de 2026",
  dataNumerica: "13.12",
  horario: "14h às 22h",
  local: "AFUJUSCAR",
  cidade: "São Carlos – SP",
  dressCode: "Branco",
  dressCodeTexto:
    "Não se trata de uma celebração religiosa, mas de uma escolha simbólica: o branco como símbolo de paz, renovação e esperança para o ano que vem.",
  bio: "O maior encontro de samba de São Carlos! 13 de dezembro, pra lavar a alma ✨",
  pos: { hoje: "É hoje!", depois: "Obrigado, família! Até 2027" },
};

export const marquee = [
  "ÚLTIMA DO ANO",
  "13.12",
  "AFUJUSCAR",
  "GRUPO TEM FUZUÊ",
  "HOMENAGEM AO GRUPO SENSAÇÃO",
  "DRESS CODE BRANCO",
  "PRA LAVAR A ALMA",
];

export const organizadores = [
  { nome: "Matheus Sousa", foto: "/fotos/matheus-sousa.png", whatsapp: links.whatsMatheus },
  { nome: "Pedro Gomes", foto: "/fotos/pedro-gomes.png", whatsapp: links.whatsPedro },
];

export const ingressos = {
  sympla: {
    titulo: "Sympla — Último lote",
    preco: "R$ 40,00",
    taxa: "+ R$ 4,00 de taxa",
    parcelamento: "Parcele em até 10x",
    vendasAte: "Vendas até 12/12/2026",
    selo: "Poucos ingressos disponíveis",
    url: links.sympla,
  },
  semTaxa: organizadores.map((o) => ({
    titulo: `Sem taxa com o ${o.nome}`,
    nome: o.nome,
    foto: o.foto,
    url: o.whatsapp,
    selo: "SEM TAXA",
  })),
};

export const atracoes = {
  destaque: {
    nome: "Grupo Tem Fuzuê",
    handle: "@temfuzueoficial",
    seguidores: "~12,7 mil seguidores",
    logo: "/tem-fuzue-logo.png",
    texto: "Gravação do audiovisual especial em homenagem ao Grupo Sensação.",
    instagram: links.temFuzueInstagram,
    whatsapp: links.temFuzueWhats,
  },
  lineup: ["Lukinha", "Lê Lopes", "Lucas Vaz", "DJ Xandão"],
  convidado: "Carrapicho Rangel",
};

export type Video = { titulo: string; duracao: string; views: string; url: string; capa?: string };

// Cole aqui a URL do reel (ex.: https://www.instagram.com/reel/ABC123/). Vazio = card leva ao perfil.
export const videos: Video[] = [
  { titulo: "É pra cantar, sorrir, dançar…", duracao: "0:49", views: "9,9 mil visualizações", url: "" },
  { titulo: "É mão pro alto e cantando com o coração!", duracao: "0:14", views: "5,4 mil visualizações", url: "" },
  { titulo: "Alô, família Samba da Gente! Agora é oficial", duracao: "0:15", views: "2,6 mil visualizações", url: "" },
];

export const numeros = [
  { valor: 7185, rotulo: "seguidores" },
  { valor: 131, rotulo: "posts" },
  { valor: 4, rotulo: "anos de roda" },
  { valor: 2022, rotulo: "desde", semSeparador: true },
];

export const historia = {
  titulo: "Mais do que uma roda de samba",
  texto:
    "Samba da Gente é mais do que uma roda de samba: é encontro, é celebração e é pertencimento. Um espaço onde o batuque do pandeiro, do tantã e do cavaco se mistura com vozes que cantam histórias de luta, amor e alegria.",
  linhaDoTempo: [
    { quando: "2022", texto: "Primeiras rodas na Afujuscar, com 4 Goles de Samba, Família Macabu e Luciano Bom Cabelo." },
    { quando: "1 ano", texto: "Festa no Kombs Bar, com Chega pra Sambar e DJ Evandro Pimentel." },
    { quando: "2 anos", texto: "Celebração dos 2 anos de roda." },
    { quando: "Set/2026", texto: "Circuito Arena, no Teatro de Arena (Rua Marechal Deodoro, 1.726)." },
    { quando: "Dez/2026", texto: "Sesc São Carlos e a Última do Ano na AFUJUSCAR, celebrando 4 anos." },
  ],
};

export const locais = [
  { nome: "AFUJUSCAR", endereco: "São Carlos – SP", mapa: mapa("AFUJUSCAR São Carlos SP") },
  { nome: "Bombar", endereco: "Rua Victório Bonucci, 421, Jd. Tangará", mapa: mapa("Rua Victório Bonucci, 421, Jardim Tangará, São Carlos SP") },
  { nome: "Teatro de Arena", endereco: "Rua Marechal Deodoro, 1.726", mapa: mapa("Teatro de Arena, Rua Marechal Deodoro 1726, São Carlos SP") },
  { nome: "Sesc São Carlos", endereco: "São Carlos – SP", mapa: mapa("Sesc São Carlos SP") },
  { nome: "Kombs Bar", endereco: "São Carlos – SP", mapa: mapa("Kombs Bar São Carlos SP") },
];

export const nav = [
  { href: "#proxima", label: "Próxima" },
  { href: "#ingressos", label: "Ingressos" },
  { href: "#atracoes", label: "Atrações" },
  { href: "#videos", label: "Vídeos" },
  { href: "#historia", label: "História" },
  { href: "#galeria", label: "Galeria" },
  { href: "#contato", label: "Contato" },
];
