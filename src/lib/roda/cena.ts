// Cena da roda (porte do desenho da v6). Partes estáticas e sprites ficam em canvas offscreen.
import type { Geo } from "./geo";
import { bola, desenharPessoa, desenharSentado, linha, type Aparencia, type Figura, type Musico, type Pose, type Ponto } from "./figuras";

export interface Confete {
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

export interface Fontes {
  serif: string;
  sans: string;
}

export interface Cena {
  geo: Geo;
  dpr: number;
  fontes: Fontes;
  pessoas: Figura[];
  banda: Musico[];
  confete: Confete[];
  notas: Nota[];
  fundo: HTMLCanvasElement; // parede, piso e poça (meia resolução)
  vinheta: HTMLCanvasElement; // escurecimento das bordas (meia resolução)
  neon: HTMLCanvasElement; // nome "Samba da Gente" com brilho, pronto para flicker por alpha
  neonAltura: number;
  brilho: HTMLCanvasElement; // glow das lâmpadas
  halo: HTMLCanvasElement; // glow em volta do caminhante
}

export interface Quadro {
  t: number;
  dt: number;
  p: number;
  disp: number;
  leanS: number;
  cheer: number;
  energia: number; // 0 = ninguém mexeu ainda / parou; 1 = sambando
  tDanca: number;
  fase: "intro" | "playing" | "win";
  dica: boolean;
}

interface Pinfo {
  headX: number;
  headY: number;
  hR: Ponto;
  s: number;
}

const CORES_CONFETE = ["#E39A3B", "#E5195E", "#F7EFE2", "#FFFFFF"];
const MEIA = 0.5;

function telaOffscreen(largura: number, altura: number): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.ceil(largura));
  cv.height = Math.max(1, Math.ceil(altura));
  return cv;
}

// Parede, piso e poça: nada disso muda com o tempo, então é pintado uma vez por tamanho.
export function criarFundo(G: Geo): HTMLCanvasElement {
  const { W, H, u, cx, wallB, micY } = G;
  const cv = telaOffscreen(W * MEIA, H * MEIA);
  const c = cv.getContext("2d");
  if (!c) return cv;
  c.setTransform(MEIA, 0, 0, MEIA, 0, 0);
  let gr = c.createLinearGradient(0, 0, 0, wallB);
  gr.addColorStop(0, "#1A0E06");
  gr.addColorStop(1, "#3A1C0A");
  c.fillStyle = gr;
  c.fillRect(0, 0, W, wallB);
  c.fillStyle = "rgba(255,255,255,.018)";
  for (let x = 0; x < W; x += 56 * u) c.fillRect(x, 0, 2 * u, wallB);
  gr = c.createLinearGradient(0, wallB, 0, H);
  gr.addColorStop(0, "#4A2810");
  gr.addColorStop(1, "#1A0E06");
  c.fillStyle = gr;
  c.fillRect(0, wallB, W, H - wallB);
  c.save();
  c.beginPath();
  c.rect(0, wallB, W, H - wallB);
  c.clip();
  c.strokeStyle = "rgba(227,154,59,.05)";
  c.lineWidth = 1;
  for (let i = -14; i <= 14; i++) {
    c.beginPath();
    c.moveTo(cx + i * W * 0.04, wallB);
    c.lineTo(cx + i * W * 0.2, H);
    c.stroke();
  }
  const pool = c.createRadialGradient(cx, micY, 0, cx, micY, W * 0.5);
  pool.addColorStop(0, "rgba(227,154,59,.22)");
  pool.addColorStop(1, "rgba(227,154,59,0)");
  c.fillStyle = pool;
  c.fillRect(0, wallB, W, H);
  c.restore();
  return cv;
}

export function criarVinheta(G: Geo): HTMLCanvasElement {
  const { W, H, cx } = G;
  const cv = telaOffscreen(W * MEIA, H * MEIA);
  const c = cv.getContext("2d");
  if (!c) return cv;
  c.setTransform(MEIA, 0, 0, MEIA, 0, 0);
  const vg = c.createRadialGradient(cx, H * 0.5, Math.min(W, H) * 0.3, cx, H * 0.5, Math.max(W, H) * 0.8);
  vg.addColorStop(0, "rgba(26,14,6,0)");
  vg.addColorStop(1, "rgba(26,14,6,.75)");
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);
  return cv;
}

// Nome do grupo em neon, desenhado uma vez (com o glow). Na cena, só muda o alpha (flicker).
export function criarNeon(G: Geo, dpr: number, serif: string): { cv: HTMLCanvasElement; altura: number } {
  const { W, H, u, cx } = G;
  const fs = Math.min(W * 0.12, 76 * u);
  const ty = H * 0.15 + fs * 0.6;
  const altura = Math.min(H, ty + fs * 0.3 + 40 * u);
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.ceil(W * dpr));
  cv.height = Math.max(1, Math.ceil(altura * dpr));
  const c = cv.getContext("2d", { willReadFrequently: true });
  if (!c) return { cv, altura };
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.font = `italic ${fs}px ${serif}`;
  c.fillStyle = "rgb(255,214,120)";
  c.shadowColor = "rgba(227,154,59,0.9)";
  c.shadowBlur = 28 * u;
  c.fillText("Samba da Gente", cx, ty);
  c.shadowBlur = 8 * u;
  c.fillText("Samba da Gente", cx, ty);
  return { cv, altura };
}

// Glow radial reutilizado: lâmpadas (64 px) e halo do caminhante (128 px).
function criarGlow(tamanho: number, cor: string, alfaCentro: number): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = tamanho;
  cv.height = tamanho;
  const c = cv.getContext("2d", { willReadFrequently: true });
  if (!c) return cv;
  const m = tamanho / 2;
  const gr = c.createRadialGradient(m, m, 0, m, m, m);
  gr.addColorStop(0, `rgba(${cor},${alfaCentro})`);
  gr.addColorStop(1, `rgba(${cor},0)`);
  c.fillStyle = gr;
  c.fillRect(0, 0, tamanho, tamanho);
  return cv;
}

export function criarBrilho(): HTMLCanvasElement {
  return criarGlow(64, "255,200,100", 1);
}

export function criarHalo(): HTMLCanvasElement {
  return criarGlow(128, "227,154,59", 0.35);
}

function desenharJogador(
  c: CanvasRenderingContext2D,
  cx: number,
  py: number,
  ps: number,
  t: number,
  won: boolean,
  leanS: number,
  halo: HTMLCanvasElement,
  ene: number,
  td: number,
): Pinfo {
  c.drawImage(halo, cx - 70 * ps, py - 110 * ps, 140 * ps, 140 * ps);
  const pp: Aparencia = { skin: "#A0662F", shirt: "#E39A3B", pants: "#1A0E06", hairC: "#1A1110", hair: 1, spd: 10, off: 0 };
  // Parado até o primeiro passo: braços, quique e balanço só com energia (vinda dos passos).
  const sw = won ? Math.sin(t * 8) * 0.5 : leanS * 1.2 + Math.sin(td * 6) * 0.08 * ene;
  const info = won
    ? desenharPessoa(c, cx, py, ps, pp, t, "mic", sw)
    : desenharPessoa(c, cx, py, ps, pp, td, "dance", sw, 1, ene, ene);
  return { headX: info.headX, headY: info.headY, hR: info.hR, s: ps };
}

export function desenharCena(c: CanvasRenderingContext2D, e: Cena, q: Quadro): void {
  const G = e.geo, { W, H, u, cx } = G, dpr = e.dpr;
  const { t, dt, p: P, disp, leanS, cheer, fase, energia, tDanca } = q;
  const won = fase === "win";
  const cl = (v: number) => Math.min(1, Math.max(0, v));
  const ease = (v: number) => v * v * (3 - 2 * v);
  const zt = ease(cl((P - 0.48) / 0.34)), z = 1 + 0.65 * zt;
  const fx = W / 2, fy = H / 2 + (G.micY - 34 * u - H / 2) * zt;
  const lightOn = cl((P - 0.02) / 0.1);
  const neonOn = P > 0.06 ? 1 : 0.08; // sem piscar aleatório antes de a pessoa entrar
  const cam = () => c.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - fx * z), dpr * (H / 2 - fy * z));

  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = "#1A0E06";
  c.fillRect(0, 0, W, H);
  cam();
  c.globalCompositeOperation = "source-over";
  c.drawImage(e.fundo, 0, 0, W, H);

  // Neon com flicker (o sprite já tem o glow).
  const flick = (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 3.1)) * neonOn;
  c.globalAlpha = flick;
  c.drawImage(e.neon, 0, 0, W, e.neonAltura);
  c.globalAlpha = 1;

  // Cabos e lâmpadas.
  for (let k = 0; k < 2; k++) {
    const y0 = H * (0.1 + k * 0.025), sag = H * 0.04, passo = 44 * u;
    const yAt = (x: number) => y0 + sag * 4 * (x / W) * (1 - x / W);
    c.strokeStyle = "rgba(0,0,0,.9)";
    c.lineWidth = 1.5;
    c.beginPath();
    for (let x = 0; x <= W; x += 8) {
      if (x === 0) c.moveTo(x, yAt(x));
      else c.lineTo(x, yAt(x));
    }
    c.stroke();
    let i = 0;
    for (let x = (k * passo) / 2 + 10; x < W; x += passo, i++) {
      const y = yAt(x) + 5 * u, a = (0.55 + 0.45 * Math.sin(t * 3 + i * 1.7 + k)) * lightOn;
      c.globalAlpha = 0.45 * a;
      c.drawImage(e.brilho, x - 20 * u, y - 20 * u, 40 * u, 40 * u);
      c.globalAlpha = 1;
      bola(c, x, y, 3.4 * u, `rgba(255,${200 + 40 * a},${120 + 60 * a},${0.25 + 0.75 * lightOn})`);
    }
  }

  // Banda sentada atrás da mesa.
  const ss = u * 0.85;
  for (const m of e.banda) desenharSentado(c, cx + m.fx * G.tw, G.tableY - 7 * u, ss, m, t);

  // Mesa.
  const th = Math.min(H * 0.06, 26 * u), tx = cx - G.tw / 2;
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
  c.fillStyle = "#E5195E";
  c.fillRect(tx, G.tableY + th - 7 * u, G.tw, 4 * u);
  c.fillStyle = "#1A0E06";
  c.fillRect(tx + 8 * u, G.tableY + th, 5 * u, 14 * u);
  c.fillRect(tx + G.tw - 13 * u, G.tableY + th, 5 * u, 14 * u);
  for (let i = 0; i < 7; i++) {
    const bx = tx + G.tw * (0.08 + i * 0.14), by = G.tableY - 4 * u;
    if (i % 3 === 0) {
      c.fillStyle = "#2E5E3A";
      c.fillRect(bx, by - 14 * u, 4 * u, 14 * u);
      c.fillRect(bx + 1 * u, by - 19 * u, 2 * u, 6 * u);
    } else {
      c.fillStyle = "rgba(227,154,59,.95)";
      c.fillRect(bx, by - 8 * u, 5 * u, 8 * u);
      c.fillStyle = "#fff";
      c.fillRect(bx, by - 9 * u, 5 * u, 2 * u);
    }
  }

  // Cantores ao lado do microfone.
  const singY = G.tableY + H * 0.08, singS = u * 0.8;
  const cantores: [number, string, string][] = [
    [-1, "#E5195E", "#1A1110"],
    [1, "#FFFFFF", "#3A2416"],
  ];
  cantores.forEach(([side, shirt, hairC], i) => {
    const sx = cx + side * (G.tw / 2 + 18 * singS);
    if (sx > 14 * singS && sx < W - 14 * singS) {
      desenharPessoa(
        c,
        sx,
        singY,
        singS,
        { skin: i ? "#8D5524" : "#5C3A21", shirt, pants: "#1A0E06", hairC, hair: i ? 2 : 0, skirt: !!i, spd: 9, off: i * 2 },
        t,
        "mic",
        undefined,
        0.5,
        0.5,
      );
    }
  });

  // Microfone.
  const ms = G.sc(G.micY);
  linha(c, [[cx, G.micY], [cx, G.micY - 56 * ms]], 2.5 * ms, "#555");
  c.fillStyle = "#333";
  c.beginPath();
  c.ellipse(cx, G.micY, 9 * ms, 2.5 * ms, 0, 0, Math.PI * 2);
  c.fill();
  if (!won) {
    linha(c, [[cx, G.micY - 56 * ms], [cx, G.micY - 62 * ms]], 3 * ms, "#444");
    bola(c, cx, G.micY - 65 * ms, 4 * ms, "#777");
    if (fase === "playing") {
      const a = 0.5 + 0.5 * Math.sin(t * 5);
      c.strokeStyle = `rgba(227,154,59,${a})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(cx, G.micY - 65 * ms, 10 * ms + a * 6 * ms, 0, Math.PI * 2);
      c.stroke();
    }
  }

  // Público e caminhante, na ordem de profundidade (y). Figuras são ordenadas por y na geração.
  const yInicio = H * 0.98, py = yInicio + (G.micY + 4 * u - yInicio) * disp, ps = G.sc(py);
  const ex = 1 + cheer * 0.6 + (won ? 0.8 : 0) + disp * 0.3;
  let pinfo: Pinfo | null = null;
  let jogadorFeito = false;
  for (const f of e.pessoas) {
    if (!jogadorFeito && f.y > py) {
      pinfo = desenharJogador(c, cx, py, ps, t, won, leanS, e.halo, energia, tDanca);
      jogadorFeito = true;
    }
    const s = G.sc(f.y);
    const pose: Pose = won && f.off > 3 ? "cheer" : "dance";
    // A galera só dança junto com o jogador (energia dos passos).
    const cf = won ? 1 : energia; // galera parada até a pessoa sambar
    desenharPessoa(c, f.x, f.y, s, f, t, pose, undefined, Math.min(1.4, f.amp * ex) * cf, Math.min(1.3, f.arm * ex) * cf, cf);
  }
  if (!jogadorFeito) pinfo = desenharJogador(c, cx, py, ps, t, won, leanS, e.halo, energia, tDanca);

  // Feixes de luz.
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = lightOn;
  const feixes: [number, string, number][] = [
    [0.18, "227,154,59", 0],
    [0.82, "229,25,94", 2],
    [0.5, "255,240,210", 4],
  ];
  for (const [fxF, cor, o] of feixes) {
    const sx = W * fxF, ang = Math.sin(t * 0.6 + o) * 0.35 + (fxF - 0.5) * -0.6;
    const len = H * 1.1, half = 0.13;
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
    c.lineTo(Math.tan(half) * len, len);
    c.lineTo(-Math.tan(half) * len, len);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  c.drawImage(e.vinheta, 0, 0, W, H);
  const escuro = 0.82 * (1 - cl(P / 0.15));
  if (escuro > 0.01) {
    c.fillStyle = `rgba(26,14,6,${escuro})`;
    c.fillRect(0, 0, W, H);
  }
  cam();

  // Balão com o nome do caminhante.
  if (pinfo && fase !== "intro") {
    const info: Pinfo = pinfo;
    const lx = info.headX, ly = info.headY - 20 * info.s - 10;
    c.font = `800 ${Math.max(11, 12 * u)}px ${e.fontes.sans}`;
    const rotulo = won ? "VOCÊ NO MIC!" : q.dica ? "PRO OUTRO LADO!" : "VOCÊ";
    const w = c.measureText(rotulo).width + 18, h = Math.max(22, 24 * u);
    c.fillStyle = "#E39A3B";
    c.beginPath();
    if (typeof c.roundRect === "function") c.roundRect(lx - w / 2, ly - h, w, h, h / 2);
    else c.rect(lx - w / 2, ly - h, w, h);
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
    if (won && Math.random() < dt * 5) {
      e.notas.push({ x: info.hR[0], y: info.hR[1] - 10, vx: (Math.random() - 0.5) * 40, vida: 0, ch: Math.random() < 0.5 ? "♪" : "♫" });
    }
  }

  // Notas musicais (após a vitória).
  c.font = `${24 * u}px serif`;
  c.textAlign = "center";
  e.notas = e.notas.filter((n) => (n.vida += dt) < 2.2);
  for (const n of e.notas) {
    n.y -= 50 * dt * u;
    n.x += n.vx * dt;
    c.fillStyle = `rgba(227,154,59,${1 - n.vida / 2.2})`;
    c.fillText(n.ch, n.x, n.y);
  }

  // Confete.
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  e.confete = e.confete.filter((k) => k.y < H + 30);
  for (const k of e.confete) {
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.r += k.vr * dt;
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.r);
    c.fillStyle = k.cor;
    c.fillRect(-k.w / 2, -k.w / 4, k.w, k.w / 2);
    c.restore();
  }
}

export function novoConfete(W: number, H: number): Confete[] {
  const lista: Confete[] = [];
  for (let i = 0; i < 160; i++) {
    lista.push({
      x: Math.random() * W,
      y: -20 - Math.random() * H * 0.6,
      vx: (Math.random() - 0.5) * 60,
      vy: 80 + Math.random() * 120,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 8,
      cor: CORES_CONFETE[i % CORES_CONFETE.length],
      w: 5 + Math.random() * 6,
    });
  }
  return lista;
}
