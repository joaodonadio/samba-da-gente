// Gerador pseudoaleatório determinístico: mesma semente, mesma roda.
export type Rng = () => number;

export function criarRng(semente: number): Rng {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
