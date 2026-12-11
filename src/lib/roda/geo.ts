// Geometria da cena em pixels CSS (o canvas aplica o devicePixelRatio por fora).
export interface Geo {
  W: number;
  H: number;
  u: number;
  wallB: number;
  tableY: number;
  micY: number;
  crowdTop: number;
  cx: number;
  tw: number;
  sc: (y: number) => number;
}

export function criarGeo(W: number, H: number): Geo {
  const u = Math.min(W / 520, H / 700);
  const wallB = H * 0.4;
  const tableY = H * 0.34;
  const micY = H * 0.47;
  const sc = (y: number) =>
    u * (0.5 + 0.62 * Math.max(0, Math.min(1, (y - wallB) / (H - wallB))));
  return {
    W,
    H,
    u,
    wallB,
    tableY,
    micY,
    crowdTop: H * 0.53,
    cx: W / 2,
    tw: Math.min(W * 0.84, 600 * u),
    sc,
  };
}
