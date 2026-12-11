// Legendas da intro, uma por quarto do progresso (0–25%, 25–50%, 50–75%, 75–100%).
export interface CenaTexto {
  n: string;
  titulo: string;
  texto: string;
}

export const cenasTexto: CenaTexto[] = [
  { n: "01", titulo: "A CHEGADA", texto: "Domingo, 14h. Já dá pra ouvir o pandeiro lá de fora." },
  { n: "02", titulo: "A RODA", texto: "A mesa no centro: cavaco, pandeiro, banjo e tantã. É assim desde 2022." },
  { n: "03", titulo: "A GALERA", texto: "Todo mundo de branco, mão pro alto, cantando com o coração." },
  { n: "04", titulo: "O MICROFONE", texto: "Chegou a sua vez. Pega o mic." },
];
