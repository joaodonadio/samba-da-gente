// Motor da intro (porte da v6): estado da roda, controles (mouse, roda, toque, teclado, acelerômetro)
// e laço de animação com limite de quadros, pausa fora da tela e plano B com setInterval.
import type { MouseEvent as ReactMouseEvent } from "react";
import { criarBrilho, criarFundo, criarHalo, criarNeon, criarVinheta, desenharCena, novoConfete, type Cena, type Fontes, type Quadro } from "./cena";
import { criarBanda, criarPublico } from "./figuras";
import { criarGeo } from "./geo";

export type Fase = "intro" | "playing" | "win";

// Snapshot publicado para a interface (só quando algo visível muda).
export interface EstadoRoda {
  p: number; // progresso 0..1 (caminhada até o microfone)
  chap: number; // capítulo 0..5
  done: boolean;
  isTouch: boolean;
  wide: boolean; // largura > 1000 px
  tall: boolean; // altura > 760 px
  chips: boolean; // etiquetas flutuantes (telas >= 1180 px)
  motionOn: boolean; // acelerômetro ativo
}

export interface OpcoesRoda {
  passos?: number;
  comecarPronto?: boolean; // revisita / reduced motion: começa já no final
  aoMudar: (estado: EstadoRoda) => void;
  aoConcluir: () => void;
}

const PASSOS_PADRAO = 24;
const LIMIAR_MOVIMENTO = 4.5;
const INTERVALO_MOVIMENTO_MS = 150;
const DICA_MS = 700;
const PRAZO_MS = 500;

function capitulo(p: number): number {
  return p < 0.14 ? 0 : p < 0.32 ? 1 : p < 0.5 ? 2 : p < 0.66 ? 3 : p < 0.82 ? 4 : 5;
}

// Famílias reais das fontes do next/font, resolvidas pelas variáveis CSS (canvas não lê var()).
function resolverFontes(): Fontes {
  const ler = (familia: string, padrao: string): string => {
    const el = document.createElement("span");
    el.style.fontFamily = familia;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    document.body.appendChild(el);
    const resolvida = getComputedStyle(el).fontFamily || padrao;
    el.remove();
    return resolvida;
  };
  return {
    serif: ler("var(--font-instrument), Georgia, serif", "Georgia, serif"),
    sans: ler("var(--font-manrope), system-ui, sans-serif", "system-ui, sans-serif"),
  };
}

// Links externos: mesma lógica do template (abre em nova aba; sem janela, navega a aba atual).
export function abrirExterno(e: ReactMouseEvent<HTMLAnchorElement>): void {
  const href = e.currentTarget.getAttribute("href");
  e.preventDefault();
  if (!href) return;
  let janela: Window | null = null;
  try {
    janela = window.open(href, "_blank", "noopener,noreferrer");
  } catch {
    janela = null;
  }
  if (!janela) {
    try {
      (window.top ?? window).location.href = href;
    } catch {
      window.location.href = href;
    }
  }
}

type PermissaoMovimento = { requestPermission?: () => Promise<string> };

export class Roda {
  private readonly opcoes: OpcoesRoda;
  private readonly passos: number;

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private hero: HTMLElement | null = null;
  private cena: Cena | null = null;
  private fontes: Fontes = { serif: "Georgia, serif", sans: "system-ui, sans-serif" };
  private W = 0;
  private H = 0;
  private dpr = 1;
  private chaveTam = "";
  private ro: ResizeObserver | null = null;
  private timerAjuste = 0;
  private io: IntersectionObserver | null = null;
  private visivel = true;
  private ultimoQuadro = -Infinity;
  private ultimaChecagem = 0;
  private raf = 0;
  private intervalo = 0;
  private ultimoRaf = 0;
  private t0 = 0;
  private ultimo = 0;
  private ativo = false;

  // Estado do caminhante (v6)
  private prog = 0; // passos dados / total
  private disp = 0; // posição suavizada
  private pS = 0; // progresso da cena (zoom, luz, fase)
  private p = 0;
  private fase: Fase = "intro";
  private started = false;
  private skipped = false;
  private done = false;
  private lastDir = 0;
  private lean = 0;
  private leanS = 0;
  private cheer = 0;
  private hintAt = -9999;
  private lastStep = 0;
  private grav = 0;
  private wheelAt = 0;
  private touchY: number | null = null;
  private mLast: number | null = null;
  private mDir = 0;
  private mAcc = 0;
  private isTouch = false;
  private wide = false;
  private tall = false;
  private motionOn = false;
  private publicado: EstadoRoda | null = null;

  constructor(opcoes: OpcoesRoda) {
    this.opcoes = opcoes;
    this.passos = Math.max(6, opcoes.passos ?? PASSOS_PADRAO);
  }

  // Liga canvas, redimensionamento, entradas e o laço de animação.
  montar(canvas: HTMLCanvasElement, heroi: HTMLElement): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    this.canvas = canvas;
    this.ctx = ctx;
    this.hero = heroi;
    this.ativo = true;
    this.fontes = resolverFontes();
    this.isTouch = window.matchMedia("(pointer: coarse)").matches;
    this.t0 = performance.now();
    this.ultimo = this.t0;
    this.ultimoRaf = this.t0;

    this.ajustar();
    // Fontes do next/font podem chegar depois: refaz o neon com a família certa.
    void document.fonts?.ready.then(() => {
      if (!this.ativo) return;
      this.fontes = resolverFontes();
      this.chaveTam = "";
      this.ajustar();
    });

    // Redimensionar: agrupa rajadas de eventos (100 ms).
    this.ro = new ResizeObserver(() => {
      window.clearTimeout(this.timerAjuste);
      this.timerAjuste = window.setTimeout(() => this.ajustar(), 100);
    });
    this.ro.observe(canvas);
    if (typeof IntersectionObserver !== "undefined") {
      this.io = new IntersectionObserver((entradas) => {
        this.visivel = entradas.some((en) => en.isIntersecting);
      });
      this.io.observe(canvas);
    }

    window.addEventListener("keydown", this.aoTecla);
    heroi.addEventListener("pointermove", this.aoPonteiro);
    window.addEventListener("wheel", this.aoRoda, { passive: false });
    window.addEventListener("touchmove", this.aoToque, { passive: false });
    window.addEventListener("touchend", this.aoFimToque);
    window.scrollTo(0, 0);

    if (this.opcoes.comecarPronto) {
      this.started = true;
      this.prog = 1;
      this.disp = 1;
      this.skipped = true;
      this.finalizar();
    }
    this.publicar();

    this.raf = requestAnimationFrame(this.laco);
    // Plano B: se o rAF parar por ~500 ms (aba em segundo plano, navegador travado), usa setInterval.
    this.intervalo = window.setInterval(() => {
      const agora = performance.now();
      if (agora - this.ultimoRaf > PRAZO_MS) this.quadro(agora);
    }, 33);
  }

  destruir(): void {
    this.ativo = false;
    cancelAnimationFrame(this.raf);
    window.clearInterval(this.intervalo);
    window.clearTimeout(this.timerAjuste);
    this.ro?.disconnect();
    this.ro = null;
    this.io?.disconnect();
    this.io = null;
    window.removeEventListener("keydown", this.aoTecla);
    this.hero?.removeEventListener("pointermove", this.aoPonteiro);
    window.removeEventListener("wheel", this.aoRoda);
    window.removeEventListener("touchmove", this.aoToque);
    window.removeEventListener("touchend", this.aoFimToque);
    window.removeEventListener("devicemotion", this.aoMovimento);
    this.canvas = null;
    this.ctx = null;
    this.hero = null;
    this.cena = null;
  }

  // Pular: encerra a intro e rola até as seções.
  pular(): void {
    this.started = true;
    this.prog = 1;
    this.disp = 1;
    this.skipped = true;
    this.finalizar();
    window.setTimeout(() => {
      const el = document.getElementById("proxima");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
    }, 50);
  }

  // Balanço no celular: pede permissão do acelerômetro (iOS exige clique) e liga o devicemotion.
  async iniciarMovimento(): Promise<void> {
    try {
      const dm = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as PermissaoMovimento) : null;
      if (dm && typeof dm.requestPermission === "function") await dm.requestPermission();
    } catch {
      // Sem permissão: o botão some mesmo assim, como no template.
    }
    window.removeEventListener("devicemotion", this.aoMovimento);
    window.addEventListener("devicemotion", this.aoMovimento);
    this.motionOn = true;
    this.publicar();
  }

  // ---- Layout -----------------------------------------------------------------

  private ajustar(): void {
    const cv = this.canvas;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const chave = `${r.width}x${r.height}x${dpr}`;
    if (chave === this.chaveTam) return;
    this.chaveTam = chave;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    this.W = r.width;
    this.H = r.height;
    this.dpr = dpr;
    this.wide = r.width > 1000;
    this.tall = r.height > 760;

    const G = criarGeo(r.width, r.height);
    const neon = criarNeon(G, dpr, this.fontes.serif);
    const anterior = this.cena;
    this.cena = {
      geo: G,
      dpr,
      fontes: this.fontes,
      pessoas: criarPublico(G),
      banda: criarBanda(),
      confete: anterior?.confete ?? [],
      notas: anterior?.notas ?? [],
      fundo: criarFundo(G),
      vinheta: criarVinheta(G),
      neon: neon.cv,
      neonAltura: neon.altura,
      brilho: anterior?.brilho ?? criarBrilho(),
      halo: anterior?.halo ?? criarHalo(),
    };
    this.publicar();
  }

  // Avisa a interface só quando algo visível muda (progresso com folga de 0,008, capítulo, flags).
  private publicar(): void {
    const estado: EstadoRoda = {
      p: this.p,
      chap: capitulo(this.p),
      done: this.done,
      isTouch: this.isTouch,
      wide: this.wide,
      tall: this.tall,
      chips: this.wide && this.tall && this.W >= 1180,
      motionOn: this.motionOn,
    };
    const a = this.publicado;
    const mudou =
      !a ||
      a.done !== estado.done ||
      a.isTouch !== estado.isTouch ||
      a.wide !== estado.wide ||
      a.tall !== estado.tall ||
      a.chips !== estado.chips ||
      a.motionOn !== estado.motionOn ||
      a.chap !== estado.chap ||
      Math.abs(a.p - estado.p) > 0.008;
    if (!mudou) return;
    this.publicado = estado;
    this.opcoes.aoMudar(estado);
  }

  // ---- Laço ---------------------------------------------------------------------

  private laco = (): void => {
    this.raf = requestAnimationFrame(this.laco);
    this.ultimoRaf = performance.now();
    this.quadro(this.ultimoRaf);
  };

  // Quadros por segundo: 30 na intro depois do primeiro passo; 20 antes dele e no estado final.
  private quadro(agora: number): void {
    if (!this.ctx || !this.cena) return;
    if (!this.visivel || document.hidden) return;
    const fps = this.done ? 20 : this.started ? 30 : 20;
    if (agora - this.ultimoQuadro < 1000 / fps - 4) return;
    this.ultimoQuadro = agora;
    this.tick(agora);
  }

  private tick(agora: number): void {
    const cv = this.canvas;
    const cena = this.cena;
    if (!cv || !cena || !this.ctx) return;
    // Checagem de tamanho a cada 500 ms (cobre mudanças que o ResizeObserver não pegou).
    if (agora - this.ultimaChecagem > PRAZO_MS) {
      this.ultimaChecagem = agora;
      const r = cv.getBoundingClientRect();
      if (r.width && (Math.abs(r.width - this.W) > 1 || Math.abs(r.height - this.H) > 1)) this.ajustar();
    }
    if (!this.W || !this.H || !cv.width || !this.cena) return;

    const dt = Math.min(0.05, (agora - this.ultimo) / 1000);
    this.ultimo = agora;
    const t = (agora - this.t0) / 1000;

    this.disp += (this.prog - this.disp) * Math.min(1, dt * 4);
    const alvo = this.skipped ? 1 : !this.started ? 0 : this.prog >= 1 && this.disp > 0.97 ? 1 : 0.14 + 0.66 * this.disp;
    this.pS += (alvo - this.pS) * Math.min(1, dt * (alvo === 1 ? 1.6 : 5));
    const p = this.pS;
    this.p = p;
    const fase: Fase = p < 0.14 ? "intro" : p < 0.8 ? "playing" : "win";
    if (fase === "win" && this.fase !== "win" && !this.skipped) this.comemorar();
    this.fase = fase;
    if (p > 0.9 && !this.done) this.finalizar();

    this.lean *= Math.pow(0.15, dt);
    this.leanS += (this.lean - this.leanS) * Math.min(1, dt * 12);
    this.cheer *= Math.pow(0.15, dt);
    this.publicar();

    const quadro: Quadro = {
      t,
      dt,
      p,
      disp: this.disp,
      leanS: this.leanS,
      cheer: this.cheer,
      fase,
      dica: agora - this.hintAt < DICA_MS,
    };
    desenharCena(this.ctx, cena, quadro);
  }

  private comemorar(): void {
    if (!this.cena) return;
    this.cena.confete.push(...novoConfete(this.W, this.H));
  }

  private finalizar(): void {
    if (this.done) return;
    this.done = true;
    this.publicar();
    this.opcoes.aoConcluir();
  }

  // ---- Passos -------------------------------------------------------------------

  private storyAtiva(): boolean {
    return !this.done && this.fase !== "win";
  }

  // Troca de direção = 1 passo. Repetir o mesmo lado mostra o balão "PRO OUTRO LADO!".
  private passo(d: number, motion = false): void {
    if (!this.storyAtiva()) return;
    const agora = performance.now();
    if (d === this.lastDir) {
      if (!motion) this.hintAt = agora;
      return;
    }
    this.lastDir = d;
    this.lean = d;
    this.lastStep = agora;
    this.cheer = 1;
    this.started = true;
    this.prog = Math.min(1, this.prog + 1 / this.passos);
  }

  private aoTecla = (ev: KeyboardEvent): void => {
    const k = ev.key.toLowerCase();
    if (k === "a" || k === "arrowleft") this.passo(-1);
    else if (k === "d" || k === "arrowright") this.passo(1);
  };

  // Mouse/dedo pros lados: conta depois de ~3,5% da largura numa mesma direção.
  private aoPonteiro = (ev: PointerEvent): void => {
    if (!this.storyAtiva()) return;
    const x = ev.clientX;
    if (this.mLast == null) {
      this.mLast = x;
      return;
    }
    const dx = x - this.mLast;
    this.mLast = x;
    const d = Math.sign(dx);
    if (!d) return;
    if (d !== this.mDir) {
      this.mDir = d;
      this.mAcc = 0;
    }
    this.mAcc += Math.abs(dx);
    if (this.mAcc > Math.max(28, this.W * 0.035)) {
      this.mAcc = -1e9;
      this.passo(d);
    }
  };

  private aoRoda = (ev: WheelEvent): void => {
    if (!this.storyAtiva()) return;
    ev.preventDefault();
    const agora = performance.now();
    if (agora - this.wheelAt < 90) return;
    this.wheelAt = agora;
    this.passo(this.lastDir ? -this.lastDir : 1);
  };

  private aoToque = (ev: TouchEvent): void => {
    if (!this.storyAtiva()) return;
    ev.preventDefault();
    const toque = ev.touches[0];
    if (!toque) return;
    if (this.touchY == null) {
      this.touchY = toque.clientY;
      return;
    }
    if (Math.abs(toque.clientY - this.touchY) > 26) {
      this.touchY = toque.clientY;
      this.passo(this.lastDir ? -this.lastDir : 1);
    }
  };

  private aoFimToque = (): void => {
    this.touchY = null;
  };

  // Acelerômetro: passo quando a aceleração lateral passa do limiar, com intervalo mínimo.
  private aoMovimento = (ev: DeviceMotionEvent): void => {
    if (!this.storyAtiva()) return;
    let x: number;
    const linear = ev.acceleration;
    if (linear && linear.x != null) {
      x = linear.x;
    } else {
      const comGravidade = ev.accelerationIncludingGravity;
      if (!comGravidade || comGravidade.x == null) return;
      this.grav = this.grav * 0.85 + comGravidade.x * 0.15;
      x = comGravidade.x - this.grav;
    }
    if (Math.abs(x) > LIMIAR_MOVIMENTO) {
      const agora = performance.now();
      if (agora - this.lastStep > INTERVALO_MOVIMENTO_MS) this.passo(Math.sign(x), true);
    }
  };
}
