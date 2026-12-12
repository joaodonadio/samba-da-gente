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
  passos: number; // passos dados até agora (0..passos totais)
  chap: number; // capítulo 0..5
  done: boolean;
  isTouch: boolean;
  wide: boolean; // largura > 1000 px
  tall: boolean; // altura > 760 px
  chips: boolean; // etiquetas flutuantes (telas >= 1180 px)
  motionOn: boolean; // acelerômetro ativo
  armado: boolean; // a pessoa já clicou em "Entrar na roda" (ou apertou uma tecla); antes disso nada conta
  suporte: SuporteMovimento; // como o aparelho entrega o acelerômetro
}

export interface OpcoesRoda {
  passos?: number;
  comecarPronto?: boolean; // revisita / reduced motion: começa já no final
  aoMudar: (estado: EstadoRoda) => void;
  aoConcluir: () => void;
}

const PASSOS_PADRAO = 24;
// Força da sacudida (módulo da aceleração sem gravidade, nos 3 eixos): 3,5 m/s² é um balanço
// normal de mão; segurar o celular parado fica abaixo de 1.
const LIMIAR_MOVIMENTO = 3.5;
const INTERVALO_MOVIMENTO_MS = 180;
// Android (sem pedido de permissão): 2 sacudidas em até 900 ms já entram na roda, sem tocar no botão.
const JANELA_ENTRADA_MS = 900;
const AQUECIMENTO_MS = 300; // ignora o acelerômetro logo após ligar (evita passo falso)
const PAUSA_MOUSE_MS = 350; // sem movimento por esse tempo, o balanço do mouse recomeça
const DICA_MS = 700;
const PRAZO_MS = 500;
const SEGURA_MIC_MS = 1500; // ao chegar no palco, segura a cena do microfone antes da tela final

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

// "permissao": iOS (precisa de clique para pedir); "automatico": Android/Chrome; "nenhum": sem sensor.
export type SuporteMovimento = "permissao" | "automatico" | "nenhum";

export function suporteMovimento(): SuporteMovimento {
  if (typeof DeviceMotionEvent === "undefined") return "nenhum";
  // Chrome/Edge novos também têm requestPermission, mas o sensor já funciona sem pedir:
  // só iPhone/iPad (inclusive iPad que se diz "Macintosh") precisam do pedido no toque.
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios && temPedidoPermissao() ? "permissao" : "automatico";
}

function temPedidoPermissao(): boolean {
  const dm = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as PermissaoMovimento) : null;
  return !!dm && typeof dm.requestPermission === "function";
}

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
  private armado = false;
  private chegouEm = 0; // quando o jogador chegou no microfone
  private skipped = false;
  private done = false;
  private lastDir = 0;
  private lean = 0;
  private leanS = 0;
  private cheer = 0;
  private energia = 0; // 1 a cada passo, cai sozinha: sem passo, o jogador fica parado
  private tDanca = 0; // relógio da dança do jogador (só anda com energia)
  private hintAt = -9999;
  private lastStep = 0;
  private gx = 0;
  private gy = 0;
  private gz = 0;
  private gravIniciada = false;
  private sacudidaAntes = -Infinity;
  private permissaoPedida = false;
  private motionDesde = 0;
  private mLast: number | null = null;
  private mLastY: number | null = null;
  private mUltimo = 0;
  private mDir = 0;
  private mAcc = 0;
  private isTouch = false;
  private wide = false;
  private tall = false;
  private motionOn = false;
  private suporte: SuporteMovimento = "nenhum";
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
    // Celular/tablet: toque como entrada principal. Alguns celulares (modo "site para computador",
    // caneta, alguns navegadores) não dizem "pointer: coarse", então também vale tela de toque sem mouse fino.
    const mm = (q: string) => window.matchMedia(q).matches;
    this.isTouch = mm("(pointer: coarse)") || (navigator.maxTouchPoints > 0 && !mm("(pointer: fine)")) || (navigator.maxTouchPoints > 0 && !mm("(hover: hover)"));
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
    heroi.addEventListener("pointerleave", this.aoSairPonteiro);
    heroi.addEventListener("pointerdown", this.aoTocarTela);
    window.addEventListener("wheel", this.aoRoda, { passive: false });
    window.addEventListener("touchmove", this.aoToque, { passive: false });
    window.scrollTo(0, 0);

    // iPhone: o acelerômetro só liga no toque em "Entrar na roda" (precisa de permissão).
    // Android: já escuta desde o início; sacudir 2× entra na roda (parado, nada acontece).
    this.suporte = suporteMovimento();
    if (this.isTouch && this.suporte === "automatico" && !this.opcoes.comecarPronto) this.ligarMovimento();

    if (this.opcoes.comecarPronto) {
      this.armado = true;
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
    this.hero?.removeEventListener("pointerleave", this.aoSairPonteiro);
    this.hero?.removeEventListener("pointerdown", this.aoTocarTela);
    window.removeEventListener("wheel", this.aoRoda);
    window.removeEventListener("touchmove", this.aoToque);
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

  // "Entrar na roda": a partir daqui os passos contam, a roda acende e o acelerômetro liga
  // (com permissão, se o navegador pedir). Chamado no clique/tecla, dentro do gesto da pessoa.
  entrar(): void {
    if (this.done) return;
    if (!this.armado) {
      this.armado = true;
      this.started = true;
      this.publicar();
    }
    if (!this.isTouch || this.suporte === "nenhum") return;
    // Navegador com pedido de permissão: pede no toque (no Android já vem "granted" sem perguntar,
    // e se algum exigir de verdade o sensor só liga depois disso).
    if (temPedidoPermissao()) {
      if (!this.motionOn || !this.permissaoPedida) void this.iniciarMovimento();
    } else if (!this.motionOn) this.ligarMovimento();
  }

  // Balanço no celular: pede permissão do acelerômetro no clique; liga só se "granted".
  async iniciarMovimento(): Promise<void> {
    const dm = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as PermissaoMovimento) : null;
    if (!dm || typeof dm.requestPermission !== "function") return;
    this.permissaoPedida = true;
    try {
      if ((await dm.requestPermission()) !== "granted") return;
    } catch {
      return;
    }
    this.ligarMovimento();
  }

  // Registra o devicemotion e zera a calibração (aquecimento antes de contar passo).
  private ligarMovimento(): void {
    window.removeEventListener("devicemotion", this.aoMovimento);
    window.addEventListener("devicemotion", this.aoMovimento);
    this.motionDesde = performance.now();
    this.gravIniciada = false;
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
      passos: Math.round(this.prog * this.passos),
      chap: capitulo(this.p),
      done: this.done,
      isTouch: this.isTouch,
      wide: this.wide,
      tall: this.tall,
      chips: this.wide && this.tall && this.W >= 1180,
      motionOn: this.motionOn,
      suporte: this.suporte,
      armado: this.armado,
    };
    const a = this.publicado;
    const mudou =
      !a ||
      a.done !== estado.done ||
      a.armado !== estado.armado ||
      a.passos !== estado.passos ||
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
    const chegou = this.prog >= 1 && this.disp > 0.97;
    if (chegou && !this.chegouEm) this.chegouEm = agora;
    // Chegou: fica em 0,86 (zoom no palco, pose do microfone, confete, sem legendas) e só depois vai à tela final.
    const alvo = this.skipped ? 1 : !this.started ? 0 : chegou ? (agora - this.chegouEm > SEGURA_MIC_MS ? 1 : 0.86) : 0.14 + 0.66 * this.disp;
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
    this.energia *= Math.pow(0.3, dt);
    const ene = this.done || this.skipped || fase === "win" ? 1 : Math.min(1, this.energia);
    this.tDanca += dt * ene;
    this.publicar();

    const quadro: Quadro = {
      t,
      dt,
      p,
      disp: this.disp,
      leanS: this.leanS,
      cheer: this.cheer,
      energia: ene,
      tDanca: this.tDanca,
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
  private passo(d: number): void {
    if (!this.armado || !this.storyAtiva()) return;
    const agora = performance.now();
    if (d === this.lastDir) {
      this.hintAt = agora;
      return;
    }
    this.lastDir = d;
    this.lean = d;
    this.lastStep = agora;
    this.cheer = 1;
    this.energia = 1;
    this.started = true;
    // Conta em passos inteiros: somar 1/24 vinte e quatro vezes dá 0,9999… e travava antes do microfone.
    this.prog = Math.min(1, (Math.round(this.prog * this.passos) + 1) / this.passos);
  }

  private aoTecla = (ev: KeyboardEvent): void => {
    if (!this.storyAtiva()) return;
    const k = ev.key.toLowerCase();
    const lado = k === "a" || k === "arrowleft" ? -1 : k === "d" || k === "arrowright" ? 1 : 0;
    if (lado) {
      if (!this.armado) this.entrar();
      this.passo(lado);
      return;
    }
    // Enter/Espaço entram na roda (se o foco não estiver num botão/link, que já tratam sozinhos).
    if (!this.armado && (k === "enter" || k === " ") && !(ev.target instanceof Element && ev.target.closest("button, a, input"))) {
      ev.preventDefault();
      this.entrar();
    }
  };

  // Mouse pros lados: só conta um balanço deliberado (acúmulo de max(60 px, 8% da largura)
  // na mesma direção, sem pausa de 350 ms e com movimento mais horizontal que vertical).
  private aoPonteiro = (ev: PointerEvent): void => {
    if (!this.armado || !this.storyAtiva()) return;
    if (ev.pointerType === "touch") return;
    // Sobre botão/link (ex.: Pular) não conta passo.
    if (ev.target instanceof Element && ev.target.closest("button, a")) {
      this.mLast = null;
      this.mLastY = null;
      return;
    }
    const agora = performance.now();
    const x = ev.clientX;
    const y = ev.clientY;
    if (this.mLast == null || this.mLastY == null || agora - this.mUltimo > PAUSA_MOUSE_MS) {
      this.mLast = x;
      this.mLastY = y;
      this.mUltimo = agora;
      this.mAcc = 0;
      this.mDir = 0;
      return;
    }
    const dx = x - this.mLast;
    const dy = y - this.mLastY;
    this.mLast = x;
    this.mLastY = y;
    this.mUltimo = agora;
    if (Math.abs(dx) < Math.abs(dy)) return;
    const d = Math.sign(dx);
    if (!d) return;
    if (d !== this.mDir) {
      this.mDir = d;
      this.mAcc = 0;
    }
    this.mAcc += Math.abs(dx);
    if (this.mAcc > Math.max(60, this.W * 0.08)) {
      this.mAcc = -1e9;
      this.passo(d);
    }
  };

  // Toque/clique na tela: cada um é um passo (tocar várias vezes leva até o microfone).
  // O 1º toque também entra na roda (e, no iPhone, já pede a permissão do balanço). Botões/links não contam.
  private aoTocarTela = (ev: PointerEvent): void => {
    if (!this.storyAtiva()) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (ev.target instanceof Element && ev.target.closest("button, a")) return;
    if (!this.armado) this.entrar();
    this.passo(this.lastDir === 1 ? -1 : 1);
  };

  private aoSairPonteiro = (): void => {
    this.mLast = null;
    this.mLastY = null;
  };

  // Rodinha do mouse: não conta passo; só impede a página de rolar por baixo da intro.
  private aoRoda = (ev: WheelEvent): void => {
    if (!this.storyAtiva()) return;
    ev.preventDefault();
  };

  // Toque: não conta passo; só impede a página de rolar por baixo da intro.
  private aoToque = (ev: TouchEvent): void => {
    if (!this.storyAtiva()) return;
    ev.preventDefault();
  };

  // Acelerômetro: passo quando a aceleração lateral passa do limiar, com intervalo mínimo.
  // Aquecimento de 300 ms e, sem aceleração linear, passa-alta com grav iniciada na 1ª leitura.
  private aoMovimento = (ev: DeviceMotionEvent): void => {
    if (!this.storyAtiva()) return;
    const agora = performance.now();
    // "Pros lados" na tela: eixo x do aparelho em pé, eixo y deitado (paisagem).
    // Qualquer sacudida conta (em pé ou deitado, qualquer direção): usa o módulo nos 3 eixos.
    // Exigir troca de lado pelo sinal falhava muito: frear o braço dá o mesmo sinal que ir pro outro lado.
    let m: number;
    const a = ev.acceleration;
    if (a && a.x != null && a.y != null && a.z != null) {
      m = Math.hypot(a.x, a.y, a.z);
    } else {
      const g = ev.accelerationIncludingGravity;
      if (!g || g.x == null || g.y == null || g.z == null) return;
      if (!this.gravIniciada) {
        this.gx = g.x;
        this.gy = g.y;
        this.gz = g.z;
        this.gravIniciada = true;
      }
      this.gx = this.gx * 0.85 + g.x * 0.15;
      this.gy = this.gy * 0.85 + g.y * 0.15;
      this.gz = this.gz * 0.85 + g.z * 0.15;
      m = Math.hypot(g.x - this.gx, g.y - this.gy, g.z - this.gz);
    }
    if (agora - this.motionDesde < AQUECIMENTO_MS) return;
    if (m < LIMIAR_MOVIMENTO || agora - this.lastStep < INTERVALO_MOVIMENTO_MS) return;
    this.lastStep = agora;
    if (!this.armado) {
      // Antes do botão (só Android): 1 sacudida solta (pegar o celular) não basta; 2 seguidas entram.
      if (agora - this.sacudidaAntes > JANELA_ENTRADA_MS) {
        this.sacudidaAntes = agora;
        return;
      }
      this.armado = true;
      this.started = true;
    }
    // Cada sacudida é um passo, alternando o lado do gingado.
    this.passo(this.lastDir === 1 ? -1 : 1);
  };
}
