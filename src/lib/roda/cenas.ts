// Legendas e trilho lateral da intro (textos da v6). Índice = capítulo (0 a 5).
export interface CenaTexto {
  n: string;
  label: string;
  text: string;
}

export const CENAS: CenaTexto[] = [
  { n: "00", label: "Entrada", text: "" },
  { n: "01", label: "A CHEGADA", text: "Domingo, 14h. Já dá pra ouvir o pandeiro lá de fora." },
  { n: "02", label: "A RODA", text: "A mesa no centro: cavaco, pandeiro, banjo e tantã. É assim desde 2022." },
  { n: "03", label: "A GALERA", text: "Todo mundo de branco, mão pro alto, cantando com o coração." },
  { n: "04", label: "O MICROFONE", text: "Chegou a sua vez. Pega o mic." },
  { n: "05", label: "O GRUPO", text: "" },
];

// Trilho à direita (só em telas largas): item do capítulo atual fica em destaque.
export function trilho(chap: number) {
  return CENAS.slice(1).map((c, i) => ({
    n: c.n,
    label: c.label,
    op: i + 1 === chap ? 1 : 0.4,
    col: i + 1 === chap ? "#E39A3B" : "#F7EFE2",
  }));
}
