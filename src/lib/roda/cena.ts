// Desenho de um quadro da roda: parede, neon, varal de lâmpadas, palco, mesa, público e holofotes.
import type { Geo } from "./geo";
import {
  desenharMusico,
  desenharPessoa,
  type Ancoras,
  type Ctx,
  type Figura,
  type Musico,
  type Pessoa,
} from "./figuras";

export interface Particula {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  cor: string;
  w: number;
}

export interface Nota {
  x: number;
  y: number;
  vx: number;
  vida: number;
  ch: string;
}

export interface Caminhante {
  mostrar: boolean; // desenha a personagem (intro)
  balao: boolean; // mostra o rótulo "VOCÊ" (depois que começou)
  disp: number; // 0 = entrada, 1 = microfone
  lean: number;
  cheer: number;
  venceu: boolean;
  dica: boolean;
}

export interface EstadoCena {
  geo: Geo;
  dpr: number;
  t: number;
  dt: number;
  progresso: number; // 0..1: acende luzes, liga neon e faz o zoom
  caminhante: Caminhante;
  publico: Figura[];
  banda: Musico[];
  confete: Particula[];
  notas: Nota[];
  fontes: { serif: string; sans: string };
  cache: CacheCena;
}

const CAMISA_CANTOR_ESQ: Pessoa = {
  skin: "#5C3A21",
  shirt: "#E5195E",
  pants: "#120A04",
  hairC: "#1A1110",
  hair: 0,
  spd: 9,
  off: 0,
  amp: 0.5,
  arm: 0.5,
};

const CAMISA_CANTOR_DIR: Pessoa = {
  skin: "#8D5524",
  shirt: "#F3EBDD",
  pants: "#120A04",
  hairC: "#3A2416",
  hair: 2,
  skirt: true,
  spd: 9,
  off: 2,
  amp: 0.5,
  arm: 0.5,
};

const PESSOA_CAMINHANTE: Pessoa = {
  skin: "#A0662F",
  shirt: "#E39A3B",
  pants: "#1B1410",
  hairC: "#1A1110",
  hair: 1,
  spd: 10,
  off: 0,
  amp: 1,
  arm: 1,
};

const cl = (v: number) => Math.min(1, Math.max(0, v));
const suave = (v: number) => v * v * (3 - 2 * v);

function caixaArredondada(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Sprites que so mudam no resize: fundo estatico, neon com brilho, halo das lampadas e vinheta.
export interface CacheCena {
  fundo: HTMLCanvasElement;
  neon: HTMLCanvasElement;
  neonY: number;
  neonH: number;
  halo: HTMLCanvasElement;
  vinheta: HTMLCanvasElement;
}

function telaFora(w: number, h: number, dpr: number): { cv: HTMLCanvasElement; c: Ctx } {
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.round(w * dpr));
  cv.height = Math.max(1, Math.round(h * dpr));
  return { cv, c: cv.getContext("2d", { willReadFrequently: true }) as Ctx };
}

export function criarCache(G: Geo, dpr: number, fontes: { serif: string; sans: string }): CacheCena {
  const { W, H, u, cx } = G;

  // Fundo: cor base, parede com listras, chao com pista e poca de luz.
  // Meia resolucao: sao gradientes suaves, e o raster em tela cheia era o maior custo do primeiro quadro.
  const { cv: fundo, c: f } = telaFora(W, H, dpr * 0.5);
  f.setTransform(dpr * 0.5, 0, 0, dpr * 0.5, 0, 0);
  let gr = f.createLinearGradient(0, 0, 0, G.wallB);
  gr.addColorStop(0, "#120A04");
  gr.addColorStop(1, "#2B1608");
  f.fillStyle = gr;
  f.fillRect(0, 0, W, G.wallB);
  f.fillStyle = "rgba(255,240,210,.018)";
  for (let x = 0; x < W; x += 56 * u) f.fillRect(x, 0, 2 * u, G.wallB);
  gr = f.createLinearGradient(0, G.wallB, 0, H);
  gr.addColorStop(0, "#2B1608");
  gr.addColorStop(1, "#120A04");
  f.fillStyle = gr;
  f.fillRect(0, G.wallB, W, H - G.wallB);
  f.save();
  f.beginPath();
  f.rect(0, G.wallB, W, H - G.wallB);
  f.clip();
  f.strokeStyle = "rgba(227,154,59,.06)";
  f.lineWidth = 1;
  for (let i = -14; i <= 14; i++) {
    f.beginPath();
    f.moveTo(cx + i * W * 0.04, G.wallB);
    f.lineTo(cx + i * W * 0.2, H);
    f.stroke();
  }
  const poca = f.createRadialGradient(cx, G.micY, 0, cx, G.micY, W * 0.5);
  poca.addColorStop(0, "rgba(227,154,59,.22)");
  poca.addColorStop(1, "rgba(227,154,59,0)");
  f.fillStyle = poca;
  f.fillRect(0, G.wallB, W, H);
  f.restore();

  // Neon "Samba da Gente" com brilho (o shadowBlur e caro, entao so roda uma vez).
  const fs = Math.min(W * 0.12, 76 * u);
  const ty = H * 0.15 + fs * 0.6;
  const neonY = Math.max(0, ty - fs - 40 * u);
  const neonH = Math.min(H, ty + fs * 0.4 + 40 * u) - neonY;
  const { cv: neon, c: n } = telaFora(W, neonH, dpr);
  n.setTransform(dpr, 0, 0, dpr, 0, -neonY * dpr);
  n.textAlign = "center";
  n.textBaseline = "alphabetic";
  n.font = `italic ${fs}px ${fontes.serif}`;
  n.shadowColor = "rgba(227,154,59,0.9)";
  n.shadowBlur = 28 * u;
  n.fillStyle = "rgba(255,214,150,1)";
  n.fillText("Samba da Gente", cx, ty);
  n.shadowBlur = 8 * u;
  n.fillText("Samba da Gente", cx, ty);

  // Halo de cada lampada (desenhado com a opacidade do quadro).
  const { cv: halo, c: h } = telaFora(40 * u, 40 * u, dpr);
  h.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rh = h.createRadialGradient(20 * u, 20 * u, 0, 20 * u, 20 * u, 20 * u);
  rh.addColorStop(0, "rgba(227,154,59,1)");
  rh.addColorStop(1, "rgba(227,154,59,0)");
  h.fillStyle = rh;
  h.fillRect(0, 0, 40 * u, 40 * u);

  // Vinheta por cima de tudo.
  const { cv: vinheta, c: v } = telaFora(W, H, dpr * 0.5);
  v.setTransform(dpr * 0.5, 0, 0, dpr * 0.5, 0, 0);
  const vg = v.createRadialGradient(cx, H * 0.5, Math.min(W, H) * 0.3, cx, H * 0.5, Math.max(W, H) * 0.8);
  vg.addColorStop(0, "rgba(26,14,6,0)");
  vg.addColorStop(1, "rgba(26,14,6,.75)");
  v.fillStyle = vg;
  v.fillRect(0, 0, W, H);

  return { fundo, neon, neonY, neonH, halo, vinheta };
}

export function desenharCena(c: Ctx, e: EstadoCena): void {
  const G = e.geo;
  const { W, H, u, cx } = G;
  const { t, dt, dpr, caminhante: car, fontes } = e;
  const P = e.progresso;

  const zt = suave(cl((P - 0.48) / 0.34));
  const z = 1 + 0.65 * zt;
  const fx = W / 2;
  const fy = H / 2 + (G.micY - 34 * u - H / 2) * zt;
  const luz = cl((P - 0.02) / 0.1);
  const neonLigado = P > 0.06 ? 1 : Math.random() < 0.04 ? 0.6 : 0.08;
  const camera = () => c.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - fx * z), dpr * (H / 2 - fy * z));

  // Fundo estatico (pre-renderizado) e neon em sprite com brilho: por quadro so a opacidade pisca
  camera();
  c.globalCompositeOperation = "source-over";
  c.drawImage(e.cache.fundo, 0, 0, W, H);

  const piscar = (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 3.1)) * neonLigado;
  c.globalAlpha = piscar;
  c.drawImage(e.cache.neon, 0, e.cache.neonY, W, e.cache.neonH);
  c.globalAlpha = 1;

  // Varal de lâmpadas (acendem com o progresso)
  for (let k = 0; k < 2; k++) {
    const y0 = H * (0.1 + k * 0.025);
    const sag = H * 0.04;
    const passo = 44 * u;
    const yAt = (x: number) => y0 + sag * 4 * (x / W) * (1 - x / W);
    c.strokeStyle = "rgba(0,0,0,.9)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, yAt(0));
    for (let x = 8; x <= W; x += 8) c.lineTo(x, yAt(x));
    c.stroke();
    for (let x = (k * passo) / 2 + 10, i = 0; x < W; x += passo, i++) {
      const y = yAt(x) + 5 * u;
      const a = (0.55 + 0.45 * Math.sin(t * 3 + i * 1.7 + k)) * luz;
      c.globalAlpha = 0.45 * a;
      c.drawImage(e.cache.halo, x - 20 * u, y - 20 * u, 40 * u, 40 * u);
      c.globalAlpha = 1;
      c.fillStyle = `rgba(255,${200 + 40 * a},${120 + 60 * a},${0.25 + 0.75 * luz})`;
      c.beginPath();
      c.arc(x, y, Math.max(0.1, 3.4 * u), 0, Math.PI * 2);
      c.fill();
    }
  }

  // Músicos atrás da mesa
  const ss = u * 0.85;
  for (const m of e.banda) desenharMusico(c, cx + m.fx * G.tw, G.tableY - 7 * u, ss, m.p, t, m.inst);

  // Mesa
  const th = Math.min(H * 0.06, 26 * u);
  const tx = cx - G.tw / 2;
  c.fillStyle = "#F7EFE2";
  c.beginPath();
  c.moveTo(tx + 10 * u, G.tableY - 8 * u);
  c.lineTo(tx + G.tw - 10 * u, G.tableY - 8 * u);
  c.lineTo(tx + G.tw, G.tableY);
  c.lineTo(tx, G.tableY);
  c.closePath();
  c.fill();
  c.fillStyle = "#D9CDB8";
  c.fillRect(tx, G.tableY, G.tw, th);
  c.fillStyle = "#B8621B";
  c.fillRect(tx, G.tableY + th - 7 * u, G.tw, 4 * u);
  c.fillStyle = "#120A04";
  c.fillRect(tx + 8 * u, G.tableY + th, 5 * u, 14 * u);
  c.fillRect(tx + G.tw - 13 * u, G.tableY + th, 5 * u, 14 * u);
  for (let i = 0; i < 7; i++) {
    const bx = tx + G.tw * (0.08 + i * 0.14);
    const by = G.tableY - 4 * u;
    if (i % 3 === 0) {
      c.fillStyle = "#4A2A12";
      c.fillRect(bx, by - 14 * u, 4 * u, 14 * u);
      c.fillRect(bx + 1 * u, by - 19 * u, 2 * u, 6 * u);
    } else {
      c.fillStyle = "rgba(227,154,59,.95)";
      c.fillRect(bx, by - 8 * u, 5 * u, 8 * u);
      c.fillStyle = "#FFFFFF";
      c.fillRect(bx, by - 9 * u, 5 * u, 2 * u);
    }
  }

  // Cantores ao lado da mesa, com microfone
  const singY = G.tableY + H * 0.08;
  const singS = u * 0.8;
  for (const [lado, p] of [
    [-1, CAMISA_CANTOR_ESQ],
    [1, CAMISA_CANTOR_DIR],
  ] as const) {
    const sx = cx + lado * (G.tw / 2 + 18 * singS);
    if (sx > 14 * singS && sx < W - 14 * singS) desenharPessoa(c, sx, singY, singS, p, t, "mic");
  }

  // Pedestal do microfone
  const ms = G.sc(G.micY);
  c.strokeStyle = "#555";
  c.lineWidth = 2.5 * ms;
  c.beginPath();
  c.moveTo(cx, G.micY);
  c.lineTo(cx, G.micY - 56 * ms);
  c.stroke();
  c.fillStyle = "#333";
  c.beginPath();
  c.ellipse(cx, G.micY, 9 * ms, 2.5 * ms, 0, 0, Math.PI * 2);
  c.fill();
  if (!car.venceu) {
    c.strokeStyle = "#444";
    c.lineWidth = 3 * ms;
    c.beginPath();
    c.moveTo(cx, G.micY - 56 * ms);
    c.lineTo(cx, G.micY - 62 * ms);
    c.stroke();
    c.fillStyle = "#777";
    c.beginPath();
    c.arc(cx, G.micY - 65 * ms, Math.max(0.1, 4 * ms), 0, Math.PI * 2);
    c.fill();
  }

  // Público + caminhante, ordenados pela profundidade (y)
  const yInicio = H * 0.98;
  const py = yInicio + (G.micY + 4 * u - yInicio) * car.disp;
  const ps = G.sc(py);
  const ex = 1 + car.cheer * 0.6 + (car.venceu ? 0.8 : 0) + car.disp * 0.3;
  const itens: { y: number; figura?: Figura }[] = e.publico.map((f) => ({ y: f.y, figura: f }));
  if (car.mostrar) itens.push({ y: py });
  itens.sort((a, b) => a.y - b.y);

  let ancoras: Ancoras | null = null;
  for (const it of itens) {
    if (!it.figura) {
      const halo = c.createRadialGradient(cx, py - 40 * ps, 0, cx, py - 40 * ps, 70 * ps);
      halo.addColorStop(0, "rgba(227,154,59,.35)");
      halo.addColorStop(1, "rgba(227,154,59,0)");
      c.fillStyle = halo;
      c.fillRect(cx - 70 * ps, py - 110 * ps, 140 * ps, 140 * ps);
      const sw = car.venceu ? Math.sin(t * 8) * 0.5 : car.lean * 1.2 + Math.sin(t * 6) * 0.08;
      ancoras = desenharPessoa(c, cx, py, ps, PESSOA_CAMINHANTE, t, car.venceu ? "mic" : "dance", sw);
    } else {
      const f = it.figura;
      const s = G.sc(f.y);
      const pose = car.venceu && f.p.off > 3 ? "cheer" : "dance";
      // Público anima mais forte quando a roda anima (torcida e reta final).
      const p: Pessoa = {
        ...f.p,
        amp: Math.min(1.4, f.p.amp * ex),
        arm: Math.min(1.3, f.p.arm * ex),
      };
      desenharPessoa(c, f.x, f.y, s, p, t, pose);
    }
  }

  // Holofotes
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = luz;
  const holofotes: [number, string, number][] = [
    [0.18, "227,154,59", 0],
    [0.82, "184,98,27", 2],
    [0.5, "255,240,210", 4],
  ];
  for (const [hx, cor, o] of holofotes) {
    const sx = W * hx;
    const ang = Math.sin(t * 0.6 + o) * 0.35 + (hx - 0.5) * -0.6;
    const len = H * 1.1;
    const meia = 0.13;
    c.save();
    c.translate(sx, -10);
    c.rotate(ang);
    const bg = c.createLinearGradient(0, 0, 0, len);
    bg.addColorStop(0, `rgba(${cor},.22)`);
    bg.addColorStop(1, `rgba(${cor},0)`);
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(4, 0);
    c.lineTo(Math.tan(meia) * len, len);
    c.lineTo(-Math.tan(meia) * len, len);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";

  // Vinheta (pre-renderizada)
  c.drawImage(e.cache.vinheta, 0, 0, W, H);

  // Escurecimento inicial (cena escura antes de começar)
  const escuro = 0.82 * (1 - cl(P / 0.15));
  if (escuro > 0.01) {
    c.fillStyle = `rgba(26,14,6,${escuro})`;
    c.fillRect(0, 0, W, H);
  }

  // Balão do caminhante
  camera();
  if (ancoras && car.balao) {
    const lx = ancoras.headX;
    const ly = ancoras.headY - 20 * ps - 10;
    c.font = `800 ${Math.max(11, 12 * u)}px ${fontes.sans}`;
    const rotulo = car.venceu ? "VOCÊ NO MIC!" : car.dica ? "PRO OUTRO LADO!" : "VOCÊ";
    const w = c.measureText(rotulo).width + 18;
    const h = Math.max(22, 24 * u);
    c.fillStyle = "#E39A3B";
    caixaArredondada(c, lx - w / 2, ly - h, w, h, h / 2);
    c.fill();
    c.beginPath();
    c.moveTo(lx - 5, ly);
    c.lineTo(lx + 5, ly);
    c.lineTo(lx, ly + 6);
    c.fill();
    c.fillStyle = "#1A0E06";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(rotulo, lx, ly - h / 2 + 1);
    c.textBaseline = "alphabetic";
    if (car.venceu && Math.random() < dt * 5) {
      e.notas.push({
        x: ancoras.hR[0],
        y: ancoras.hR[1] - 10,
        vx: (Math.random() - 0.5) * 40,
        vida: 0,
        ch: Math.random() < 0.5 ? "♪" : "♫",
      });
    }
  }

  // Notas musicais
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.font = `${24 * u}px ${fontes.sans}`;
  c.textAlign = "center";
  e.notas = e.notas.filter((n) => (n.vida += dt) < 2.2);
  for (const n of e.notas) {
    n.y -= 50 * dt * u;
    n.x += n.vx * dt;
    c.fillStyle = `rgba(227,154,59,${1 - n.vida / 2.2})`;
    c.fillText(n.ch, n.x, n.y);
  }

  // Confete
  e.confete = e.confete.filter((q) => q.y < H + 30);
  for (const q of e.confete) {
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.r += q.vr * dt;
    c.save();
    c.translate(q.x, q.y);
    c.rotate(q.r);
    c.fillStyle = q.cor;
    c.fillRect(-q.w / 2, -q.w / 4, q.w, q.w / 2);
    c.restore();
  }
}
