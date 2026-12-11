// Motor da roda: canvas, laço de animação, entrada por gestos/teclado e progresso da intro.
import { criarCache, desenharCena, type EstadoCena, type Particula } from "./cena";
import { criarBanda, criarPublico } from "./figuras";
import { criarGeo } from "./geo";

export type Modo = "intro" | "ambiente";
export type Direcao = 1 | -1;

export interface InfoRoda {
  barra: number; // 0..1 (progresso da intro)
  cena: number; // índice 0..3 da legenda
  comecou: boolean;
  venceu: boolean;
}

export interface OpcoesRoda {
  modo: Modo;
  passos?: number;
  aoMudar?: (info: InfoRoda) => void;
  aoConcluir?: () => void;
}

const PASSOS_PADRAO = 24;
const LIMIAR_MOVIMENTO = 4.5;
const INTERVALO_MOVIMENTO_MS = 150;
const DICA_MS = 700;
const TEMPO_APOS_MIC_MS = 2400;
const CORES_CONFETE = ["#B8621B", "#F7EFE2", "#E39A3B", "#E5195E"];
const FONTES_PADRAO = { serif: "Georgia, serif", sans: "system-ui, sans-serif" };

interface PermissaoMovimento {
  requestPermission?: () => Promise<"granted" | "denied">;
}

// iOS exige permissão explícita (chamada dentro de um clique).
export function precisaPermissaoMovimento(): boolean {
  if (typeof DeviceMotionEvent === "undefined") return false;
  const dm = DeviceMotionEvent as unknown as PermissaoMovimento;
  return typeof dm.requestPermission === "function";
}

// Lê as famílias de fonte reais (next/font) pelas classes Tailwind, para usar no canvas.
function resolverFontes(): { serif: string; sans: string } {
  const ler = (classe: string, padrao: string): string => {
    const el = document.createElement("span");
    el.className = classe;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    document.body.appendChild(el);
    const familia = getComputedStyle(el).fontFamily || padrao;
    el.remove();
    return familia;
  };
  return { serif: ler("font-serif", FONTES_PADRAO.serif), sans: ler("font-sans", FONTES_PADRAO.sans) };
}

export class Roda {
  private readonly modo: Modo;
  private readonly passos: number;
  private readonly aoMudar?: (info: InfoRoda) => void;
  private readonly aoConcluir?: () => void;

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private estado: EstadoCena | null = null;
  private fontes = FONTES_PADRAO;
  private ro: ResizeObserver | null = null;
  private timerAjuste = 0;
  private ultimoTam = "";
  private io: IntersectionObserver | null = null;
  private visivel = true; // canvas dentro da tela (IntersectionObserver)
  private ultimoQuadro = -Infinity;
  private rafId = 0;
  private intervalo = 0;
  private ultimoRaf = 0;
  private t0 = 0;
  private ultimo = 0;

  // Progresso do caminhante
  private prog = 0; // passos dados / total
  private disp = 0; // posição suavizada (0 = entrada, 1 = microfone)
  private pS = 0; // progresso da cena (luz, zoom)
  private comecou = false;
  private ultimaDir: 0 | Direcao = 0;
  private lean = 0;
  private leanS = 0;
  private cheer = 0;
  private dicaAte = 0;
  private venceuEm: number | null = null;
  private concluido = false;
  private ativo = false;
  private ultimaChave = "";

  // Entrada: pointer
  private mLast: number | null = null;
  private mAt = 0;
  private mDir: 0 | Direcao = 0;
  private mAcc = 0;
  private mDisparado = false;
  // Entrada: roda do mouse e swipe vertical
  private ultimoRoda = -Infinity;
  private toqueY: number | null = null;
  // Entrada: acelerômetro
  private gravX = 0;
  private movArmado = false;
  private movAt = -Infinity;
  private movOn = false;

  constructor(opcoes: OpcoesRoda) {
    this.modo = opcoes.modo;
    this.passos = Math.max(6, opcoes.passos ?? PASSOS_PADRAO);
    this.aoMudar = opcoes.aoMudar;
    this.aoConcluir = opcoes.aoConcluir;
  }

  // Liga canvas, redimensionamento, entrada (só na intro) e laço de animação.
  montar(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    if (!this.ctx) return;
    this.fontes = resolverFontes();
    this.t0 = performance.now();
    this.ultimo = this.t0;
    this.ultimoRaf = this.t0;

    // Redimensionar: agrupa rajadas de eventos (100 ms) e ignora quando o tamanho nao muda.
    this.ro = new ResizeObserver(() => {
      window.clearTimeout(this.timerAjuste);
      this.timerAjuste = window.setTimeout(() => this.ajustar(), 100);
    });
    this.ro.observe(canvas);
    this.ajustar();
    if (typeof IntersectionObserver !== "undefined") {
      this.io = new IntersectionObserver((entradas) => {
        this.visivel = entradas.some((en) => en.isIntersecting);
      });
      this.io.observe(canvas);
    }

    if (this.modo === "intro") {
      this.ativo = true;
      window.addEventListener("keydown", this.aoTecla);
      window.addEventListener("pointermove", this.aoPonteiro);
      window.addEventListener("wheel", this.aoRoda, { passive: false });
      window.addEventListener("touchmove", this.aoToque, { passive: false });
      window.addEventListener("touchend", this.aoFimToque);
      if (!precisaPermissaoMovimento()) void this.pedirMovimento();
    }

    this.rafId = requestAnimationFrame(this.laco);
    // Plano B: se o rAF não disparar por ~500ms (aba em segundo plano, navegador travado), usa setInterval.
    this.intervalo = window.setInterval(() => {
      const agora = performance.now();
      if (agora - this.ultimoRaf > 500) this.quadro(agora);
    }, 33);
  }

  // Pede permissão do acelerômetro (iOS) e liga o balanço. Chamar dentro de um clique.
  async pedirMovimento(): Promise<boolean> {
    if (typeof DeviceMotionEvent === "undefined") return false;
    if (precisaPermissaoMovimento()) {
      const dm = DeviceMotionEvent as unknown as PermissaoMovimento;
      try {
        const resposta = await dm.requestPermission?.();
        if (resposta !== "granted") return false;
      } catch {
        return false;
      }
    }
    window.removeEventListener("devicemotion", this.aoMovimento);
    window.addEventListener("devicemotion", this.aoMovimento);
    this.movOn = true;
    return true;
  }

  get movimentoAtivo(): boolean {
    return this.movOn;
  }

  // Pular: encerra a intro na hora.
  pular(): void {
    this.concluir();
  }

  destruir(): void {
    this.ativo = false;
    cancelAnimationFrame(this.rafId);
    window.clearInterval(this.intervalo);
    this.ro?.disconnect();
    this.ro = null;
    this.io?.disconnect();
    this.io = null;
    window.clearTimeout(this.timerAjuste);
    window.removeEventListener("keydown", this.aoTecla);
    window.removeEventListener("pointermove", this.aoPonteiro);
    window.removeEventListener("wheel", this.aoRoda);
    window.removeEventListener("touchmove", this.aoToque);
    window.removeEventListener("touchend", this.aoFimToque);
    window.removeEventListener("devicemotion", this.aoMovimento);
    this.canvas = null;
    this.ctx = null;
    this.estado = null;
  }

  // ---- Layout -------------------------------------------------------------

  private ajustar(): void {
    const cv = this.canvas;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const chave = `${r.width}x${r.height}x${dpr}`;
    if (chave === this.ultimoTam && this.estado) return;
    this.ultimoTam = chave;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    const geo = criarGeo(r.width, r.height);
    const anterior = this.estado;
    this.estado = {
      geo,
      dpr,
      t: 0,
      dt: 0,
      progresso: this.pS,
      caminhante: {
        mostrar: this.modo === "intro",
        balao: this.comecou,
        disp: this.disp,
        lean: this.leanS,
        cheer: this.cheer,
        venceu: this.venceuEm !== null,
        dica: false,
      },
      publico: criarPublico(geo),
      banda: criarBanda(),
      confete: anterior?.confete ?? [],
      notas: anterior?.notas ?? [],
      fontes: this.fontes,
      cache: criarCache(geo, dpr, this.fontes),
    };
  }

  // ---- Laço ---------------------------------------------------------------

  private laco = (): void => {
    this.rafId = requestAnimationFrame(this.laco);
    this.ultimoRaf = performance.now();
    this.quadro(this.ultimoRaf);
  };

  // Quadros por segundo: 30 na intro (depois do primeiro passo), 20 parado e no ambiente.
  private fpsAlvo(): number {
    if (this.modo === "ambiente") return 20;
    return this.comecou ? 30 : 20;
  }

  private quadro(agora: number): void {
    const e = this.estado;
    if (!e || !this.ctx) return;
    // Pausa com a aba oculta ou com o canvas fora da tela.
    if (!this.visivel || document.hidden) return;
    if (agora - this.ultimoQuadro < 1000 / this.fpsAlvo() - 4) return;
    this.ultimoQuadro = agora;
    const dt = Math.min(0.05, (agora - this.ultimo) / 1000);
    this.ultimo = agora;
    e.t = (agora - this.t0) / 1000;
    e.dt = dt;
    if (this.modo === "intro") {
      this.atualizar(e, agora, dt);
    } else {
      // Ambiente (tela final): luzes acesas, sem zoom e sem o caminhante.
      e.progresso = 0.35;
      e.caminhante = { ...e.caminhante, mostrar: false, balao: false, dica: false };
    }
    desenharCena(this.ctx, e);
    this.avisar();
  }

  private atualizar(e: EstadoCena, agora: number, dt: number): void {
    this.disp += (this.prog - this.disp) * Math.min(1, dt * 4);
    const chegou = this.prog >= 1 && this.disp > 0.97;
    if (chegou && this.venceuEm === null) {
      this.venceuEm = agora;
      this.explodirConfete(e);
    }

    const alvo = !this.comecou ? 0 : this.venceuEm !== null ? 1 : 0.14 + 0.66 * this.disp;
    this.pS += (alvo - this.pS) * Math.min(1, dt * (alvo === 1 ? 1.6 : 5));
    e.progresso = this.pS;

    this.lean *= Math.pow(0.15, dt);
    this.leanS += (this.lean - this.leanS) * Math.min(1, dt * 12);
    this.cheer *= Math.pow(0.15, dt);

    e.caminhante = {
      mostrar: true,
      balao: this.comecou,
      disp: this.disp,
      lean: this.leanS,
      cheer: this.cheer,
      venceu: this.venceuEm !== null,
      dica: agora < this.dicaAte,
    };

    if (this.venceuEm !== null && agora - this.venceuEm > TEMPO_APOS_MIC_MS) this.concluir();
  }

  private explodirConfete(e: EstadoCena): void {
    const G = e.geo;
    for (let i = 0; i < 160; i++) {
      const q: Particula = {
        x: Math.random() * G.W,
        y: -20 - Math.random() * G.H * 0.6,
        vx: (Math.random() - 0.5) * 60,
        vy: 80 + Math.random() * 120,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 8,
        cor: CORES_CONFETE[i % CORES_CONFETE.length],
        w: 5 + Math.random() * 6,
      };
      e.confete.push(q);
    }
  }

  // Avisa a interface só quando algo visível muda (barra, legenda, início, vitória).
  private avisar(): void {
    if (!this.aoMudar) return;
    const barra = this.venceuEm !== null ? 1 : Math.min(1, Math.max(0, this.disp));
    const cena = barra < 0.25 ? 0 : barra < 0.5 ? 1 : barra < 0.75 ? 2 : 3;
    const venceu = this.venceuEm !== null;
    const chave = `${Math.round(barra * 200)}|${cena}|${this.comecou}|${venceu}`;
    if (chave === this.ultimaChave) return;
    this.ultimaChave = chave;
    this.aoMudar({ barra, cena, comecou: this.comecou, venceu });
  }

  private concluir(): void {
    if (this.concluido) return;
    this.concluido = true;
    this.ativo = false;
    this.aoConcluir?.();
  }

  // ---- Passos -------------------------------------------------------------

  // Troca de direção = 1 passo. Repetir o mesmo lado mostra o balão "PRO OUTRO LADO!".
  // `alterna` (roda do mouse, swipe vertical): cada evento vira um passo do lado oposto.
  private passo(d: Direcao, alterna = false): void {
    if (!this.ativo || this.concluido || this.venceuEm !== null) return;
    const dir: Direcao = alterna ? (this.ultimaDir === 1 ? -1 : 1) : d;
    if (dir === this.ultimaDir) {
      this.dicaAte = performance.now() + DICA_MS;
      return;
    }
    this.ultimaDir = dir;
    this.lean = dir;
    this.cheer = 1;
    this.comecou = true;
    this.prog = Math.min(1, this.prog + 1 / this.passos);
  }

  private aoTecla = (ev: KeyboardEvent): void => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === "a" || k === "arrowleft") this.passo(-1);
    else if (k === "d" || k === "arrowright") this.passo(1);
  };

  // Mouse/dedo pros lados: conta depois de ~3,5% da largura numa direção.
  private aoPonteiro = (ev: PointerEvent): void => {
    if (!this.ativo) return;
    const x = ev.clientX;
    const agora = performance.now();
    if (this.mLast === null) {
      this.mLast = x;
      this.mAt = agora;
      return;
    }
    const dx = x - this.mLast;
    this.mLast = x;
    if (!dx) return;
    // Pausa longa = gesto novo (permite repetir o mesmo lado e ver a dica).
    if (agora - this.mAt > 300) {
      this.mAcc = 0;
      this.mDisparado = false;
    }
    this.mAt = agora;
    const d: Direcao = dx > 0 ? 1 : -1;
    if (d !== this.mDir) {
      this.mDir = d;
      this.mAcc = 0;
      this.mDisparado = false;
    }
    if (this.mDisparado) return;
    this.mAcc += Math.abs(dx);
    const W = this.estado?.geo.W ?? 0;
    if (this.mAcc > Math.max(28, W * 0.035)) {
      this.mDisparado = true;
      this.passo(d);
    }
  };

  private aoRoda = (ev: WheelEvent): void => {
    if (!this.ativo) return;
    ev.preventDefault();
    const agora = performance.now();
    if (agora - this.ultimoRoda < 90) return;
    this.ultimoRoda = agora;
    this.passo(1, true);
  };

  private aoToque = (ev: TouchEvent): void => {
    if (!this.ativo) return;
    ev.preventDefault();
    const toque = ev.touches[0];
    if (!toque) return;
    if (this.toqueY === null) {
      this.toqueY = toque.clientY;
      return;
    }
    if (Math.abs(toque.clientY - this.toqueY) > 26) {
      this.toqueY = toque.clientY;
      this.passo(1, true);
    }
  };

  private aoFimToque = (): void => {
    this.toqueY = null;
  };

  // Acelerômetro: borda de subida do limiar no eixo X, com intervalo mínimo entre passos.
  private aoMovimento = (ev: DeviceMotionEvent): void => {
    if (!this.ativo) return;
    let x: number | null = null;
    const linear = ev.acceleration;
    if (linear && linear.x != null) {
      x = linear.x;
    } else {
      const comGravidade = ev.accelerationIncludingGravity;
      if (comGravidade && comGravidade.x != null) {
        // Passa-alta simples para tirar a gravidade quando só há aceleração com ela.
        this.gravX = this.gravX * 0.85 + comGravidade.x * 0.15;
        x = comGravidade.x - this.gravX;
      }
    }
    if (x === null) return;
    const forte = Math.abs(x) > LIMIAR_MOVIMENTO;
    if (forte && !this.movArmado) {
      const agora = performance.now();
      if (agora - this.movAt > INTERVALO_MOVIMENTO_MS) {
        this.movAt = agora;
        this.passo(x > 0 ? 1 : -1);
      }
    }
    this.movArmado = forte;
  };
}
