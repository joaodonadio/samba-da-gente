// Desenho das pessoas (público, músicos, cantores) e geração do público.
import type { Geo } from "./geo";
import { criarRng } from "./rng";

export type Ctx = CanvasRenderingContext2D;
export type Ponto = [number, number];
export type Pose = "dance" | "mic" | "cheer";
export type Instrumento = "cavaco" | "pandeiro" | "tantan" | "banjo" | "repique";

export interface Pessoa {
  skin: string;
  shirt: string;
  pants: string;
  hairC: string;
  hair: number;
  hat?: boolean;
  skirt?: boolean;
  spd: number;
  off: number;
  amp: number;
  arm: number;
}

export interface Figura {
  x: number;
  y: number;
  p: Pessoa;
}

export interface Musico {
  inst: Instrumento;
  fx: number;
  p: Pessoa;
}

export interface Ancoras {
  headX: number;
  headY: number;
  hR: Ponto;
}

// Paleta quente: pele variada, roupas brancas/creme, calças escuras.
const PELES = ["#8D5524", "#C68642", "#E0AC69", "#5C3A21", "#F1C27D", "#3B2416", "#A0662F"];
const CAMISAS = ["#FFFFFF", "#F3EBDD", "#FFFFFF", "#EDE3D2", "#FFFFFF", "#FBF7EF"];
const CALCAS = ["#1B1410", "#2A1A10", "#3A2416", "#4A2E1A", "#1E1A17", "#DCD0BA"];
const CABELOS = ["#1A1110", "#2B1A12", "#3A2416", "#0E0A08"];
const CREME = "#F7EFE2";
const DOURADO = "#E39A3B";
const CARAMELO = "#B8621B";

function circulo(c: Ctx, x: number, y: number, r: number, cor: string): void {
  c.fillStyle = cor;
  c.beginPath();
  c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  c.fill();
}

function linha(c: Ctx, pts: Ponto[], w: number, cor: string): void {
  c.strokeStyle = cor;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
}

function cabeca(c: Ctx, x: number, y: number, s: number, p: Pessoa): void {
  if (p.hair === 1) circulo(c, x, y - 2 * s, 12 * s, p.hairC);
  if (p.hair === 2) {
    c.fillStyle = p.hairC;
    c.beginPath();
    c.ellipse(x, y + 3 * s, 10.5 * s, 13 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  circulo(c, x, y, 8.5 * s, p.skin);
  if (p.hair === 0 || p.hair === 2) {
    c.fillStyle = p.hairC;
    c.beginPath();
    c.arc(x, y - 1 * s, 9 * s, Math.PI * 1.05, Math.PI * 1.95);
    c.fill();
  }
  if (p.hat || p.hair === 3) {
    c.fillStyle = p.hat ? CREME : p.hairC;
    if (p.hat) {
      c.beginPath();
      c.ellipse(x, y - 6 * s, 14 * s, 3.5 * s, 0, 0, Math.PI * 2);
      c.fill();
      c.fillRect(x - 7 * s, y - 14 * s, 14 * s, 8 * s);
      c.fillStyle = "#120A04";
      c.fillRect(x - 7 * s, y - 9 * s, 14 * s, 2.5 * s);
    } else {
      c.beginPath();
      c.arc(x, y - 2 * s, 9 * s, Math.PI, Math.PI * 2);
      c.fill();
    }
  }
}

// Pessoa de pé. Com `pose` "mic" segura o microfone; retorna âncoras usadas pela cena.
export function desenharPessoa(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  p: Pessoa,
  t: number,
  pose: Pose,
  swForcado?: number,
): Ancoras {
  const ph = t * p.spd + p.off;
  const sw = swForcado ?? Math.sin(ph) * p.amp;
  const bounce = Math.abs(Math.sin(ph)) * 3 * s;
  c.fillStyle = "rgba(0,0,0,.35)";
  c.beginPath();
  c.ellipse(x, y, 17 * s, 4.5 * s, 0, 0, Math.PI * 2);
  c.fill();
  const hipX = x + sw * 7 * s;
  const hipY = y - 44 * s - bounce;
  const neckX = hipX - sw * 4 * s;
  const neckY = hipY - 30 * s;
  const headX = neckX - sw * 1.5 * s;
  const headY = neckY - 11 * s;
  const lift = swForcado ?? Math.sin(ph);
  const fL: Ponto = [x - 8 * s + sw * 2 * s, y - Math.max(0, -lift) * 6 * s];
  const fR: Ponto = [x + 8 * s + sw * 2 * s, y - Math.max(0, lift) * 6 * s];
  const kL: Ponto = [(hipX - 4 * s + fL[0]) / 2 - 3 * s + sw * 3 * s, (hipY + fL[1]) / 2];
  const kR: Ponto = [(hipX + 4 * s + fR[0]) / 2 + 3 * s + sw * 3 * s, (hipY + fR[1]) / 2];
  c.lineCap = "round";
  c.lineJoin = "round";
  linha(c, [[hipX - 4 * s, hipY], kL, fL], 8 * s, p.pants);
  linha(c, [[hipX + 4 * s, hipY], kR, fR], 8 * s, p.pants);
  if (p.skirt) {
    c.fillStyle = p.shirt;
    c.beginPath();
    c.moveTo(hipX - 8 * s, hipY - 4 * s);
    c.lineTo(hipX + 8 * s, hipY - 4 * s);
    c.lineTo(hipX + 15 * s + sw * 3 * s, hipY + 18 * s);
    c.lineTo(hipX - 15 * s + sw * 3 * s, hipY + 18 * s);
    c.closePath();
    c.fill();
  }
  linha(c, [[hipX, hipY], [neckX, neckY]], 17 * s, p.shirt);
  c.strokeStyle = "rgba(0,0,0,.18)";
  c.lineWidth = 2 * s;
  c.beginPath();
  c.moveTo(hipX + 7.5 * s, hipY);
  c.lineTo(neckX + 7.5 * s, neckY);
  c.stroke();
  const sL: Ponto = [neckX - 7 * s, neckY + 4 * s];
  const sR: Ponto = [neckX + 7 * s, neckY + 4 * s];
  let hL: Ponto;
  let hR: Ponto;
  if (pose === "mic") {
    hR = [headX + 7 * s, headY + 7 * s];
    hL = [sL[0] - 15 * s, sL[1] - 20 * s + Math.sin(ph) * 5 * s];
  } else if (pose === "cheer") {
    hL = [sL[0] - 10 * s + Math.sin(ph) * 4 * s, sL[1] - 28 * s];
    hR = [sR[0] + 10 * s - Math.sin(ph) * 4 * s, sR[1] - 28 * s];
  } else {
    const up1 = (Math.cos(ph) * 0.5 + 0.5) * p.arm;
    const up2 = (-Math.cos(ph) * 0.5 + 0.5) * p.arm;
    hL = [sL[0] - 13 * s, sL[1] + 12 * s - up1 * 32 * s];
    hR = [sR[0] + 13 * s, sR[1] + 12 * s - up2 * 32 * s];
  }
  const eL: Ponto = [(sL[0] + hL[0]) / 2 - 6 * s, (sL[1] + hL[1]) / 2 + 3 * s];
  const eR: Ponto = [(sR[0] + hR[0]) / 2 + 6 * s, (sR[1] + hR[1]) / 2 + 3 * s];
  linha(c, [sL, eL, hL], 6 * s, p.skin);
  linha(c, [sR, eR, hR], 6 * s, p.skin);
  cabeca(c, headX, headY, s, p);
  if (pose === "mic") {
    linha(c, [hR, [hR[0] - 3 * s, hR[1] - 7 * s]], 3.5 * s, "#222");
    circulo(c, hR[0] - 4 * s, hR[1] - 9 * s, 3.6 * s, "#444");
  }
  return { headX, headY, hR };
}

// Músico sentado atrás da mesa, tocando o instrumento indicado.
export function desenharMusico(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  p: Pessoa,
  t: number,
  inst: Instrumento,
): void {
  const ph = t * p.spd + p.off;
  const bob = Math.sin(ph * 2) * 1.2 * s;
  const nx = x;
  const ny = y - 26 * s + bob;
  c.lineCap = "round";
  c.lineJoin = "round";
  linha(c, [[x, y + 8 * s], [nx, ny]], 17 * s, p.shirt);
  const sL: Ponto = [nx - 7 * s, ny + 4 * s];
  const sR: Ponto = [nx + 7 * s, ny + 4 * s];
  const hit = Math.sin(ph * 4);
  let hL: Ponto;
  let hR: Ponto;
  if (inst === "pandeiro") {
    const px = x + 13 * s;
    const py = y - 24 * s + hit * 2 * s;
    hL = [px - 6 * s, py + 2 * s];
    hR = [px + 4 * s, py + 6 * s - Math.abs(hit) * 5 * s];
    linha(c, [sL, [x - 2 * s, y - 8 * s], hL], 5.5 * s, p.skin);
    c.fillStyle = "#F3E3C3";
    c.strokeStyle = "#B07A2A";
    c.lineWidth = 2.5 * s;
    c.beginPath();
    c.ellipse(px, py, 9 * s, 8 * s, -0.4, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    linha(c, [sR, [sR[0] + 8 * s, sR[1] + 10 * s], hR], 5.5 * s, p.skin);
  } else if (inst === "cavaco" || inst === "banjo") {
    const bx = x + 3 * s;
    const by = y - 8 * s;
    linha(c, [[bx, by], [x - 20 * s, y - 24 * s]], 3 * s, "#5A3416");
    if (inst === "banjo") {
      c.fillStyle = CREME;
      c.strokeStyle = "#8B7F70";
      c.lineWidth = 2 * s;
      c.beginPath();
      c.arc(bx, by, 8 * s, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else {
      c.fillStyle = CARAMELO;
      c.beginPath();
      c.ellipse(bx, by, 8 * s, 6.5 * s, -0.5, 0, Math.PI * 2);
      c.fill();
      circulo(c, bx - 1 * s, by - 1 * s, 2 * s, "#3A1F0C");
    }
    hL = [x - 15 * s, y - 21 * s];
    hR = [bx + 2 * s + hit * 2 * s, by - 1 * s + hit * 3 * s];
    linha(c, [sL, [sL[0] - 6 * s, sL[1] + 6 * s], hL], 5.5 * s, p.skin);
    linha(c, [sR, [sR[0] + 6 * s, sR[1] + 10 * s], hR], 5.5 * s, p.skin);
  } else {
    // tantã (grande) e repique (pequeno)
    const grande = inst === "tantan";
    const dw = grande ? 30 * s : 16 * s;
    const dh = grande ? 11 * s : 13 * s;
    const dx = x - dw / 2;
    const dy = y - 14 * s;
    c.fillStyle = grande ? CARAMELO : "#8C5A2B";
    c.fillRect(dx, dy, dw, dh);
    c.fillStyle = DOURADO;
    c.fillRect(dx, dy, dw, 2 * s);
    c.fillRect(dx, dy + dh - 2 * s, dw, 2 * s);
    c.fillStyle = CREME;
    c.beginPath();
    c.ellipse(dx + dw, dy + dh / 2, 2.5 * s, dh / 2, 0, 0, Math.PI * 2);
    c.fill();
    hL = [dx + dw * 0.3, dy - 2 * s - Math.max(0, hit) * 6 * s];
    hR = [dx + dw * 0.8, dy - 2 * s - Math.max(0, -hit) * 6 * s];
    linha(c, [sL, [sL[0] - 4 * s, sL[1] + 10 * s], hL], 5.5 * s, p.skin);
    linha(c, [sR, [sR[0] + 4 * s, sR[1] + 10 * s], hR], 5.5 * s, p.skin);
  }
  cabeca(c, nx, ny - 11 * s, s, p);
}

// Público em fileiras, com pessoas de branco/creme. Sem gente no corredor central.
export function criarPublico(g: Geo): Figura[] {
  const R = criarRng(7);
  const pick = <T,>(lista: T[]): T => lista[Math.floor(R() * lista.length)];
  const figuras: Figura[] = [];
  let y = g.crowdTop;
  while (y < g.H * 1.06) {
    const s = g.sc(y);
    const gap = 30 * s;
    let x = -10 + R() * gap;
    while (x < g.W + 20) {
      if (Math.abs(x - g.cx) > 24 * s) {
        figuras.push({
          x: x + (R() - 0.5) * 8 * s,
          y: y + (R() - 0.5) * 6 * s,
          p: {
            skin: pick(PELES),
            shirt: pick(CAMISAS),
            pants: pick(CALCAS),
            hairC: pick(CABELOS),
            hair: Math.floor(R() * 4),
            skirt: R() < 0.35,
            spd: Math.PI * 2 * (1.4 + R() * 0.4),
            off: R() * 6.28,
            amp: 0.6 + R() * 0.5,
            arm: 0.3 + R() * 0.8,
          },
        });
      }
      x += gap * (0.9 + R() * 0.5);
    }
    y += 24 * s;
  }
  // Celular/tela pequena: menos gente para manter 60fps.
  if (g.W < 768 && figuras.length > 120) {
    const passo = Math.ceil(figuras.length / 120);
    return figuras.filter((_, i) => i % passo === 0);
  }
  return figuras;
}

export function criarBanda(): Musico[] {
  const R = criarRng(3);
  const pick = <T,>(lista: T[]): T => lista[Math.floor(R() * lista.length)];
  const insts: Instrumento[] = ["cavaco", "pandeiro", "tantan", "banjo", "repique", "pandeiro"];
  return insts.map((inst, i) => ({
    inst,
    fx: -0.4 + i * 0.16,
    p: {
      skin: pick(PELES),
      shirt: i % 2 ? "#FFFFFF" : CREME,
      pants: "#1B1410",
      hairC: "#1A1110",
      hair: Math.floor(R() * 4),
      hat: R() < 0.4,
      spd: Math.PI * 2 * 1.6,
      off: R() * 6,
      amp: 0.5,
      arm: 0.5,
    },
  }));
}
