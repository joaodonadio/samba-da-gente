"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from "react";
import FinalScreen from "@/components/FinalScreen";
import { CENAS, trilho } from "@/lib/roda/cenas";
import { Roda, type EstadoRoda } from "@/lib/roda/roda";

export interface IntroGameHandle {
  pular: () => void;
}

interface IntroGameProps {
  comecarPronto?: boolean;
  onConcluir: () => void;
  onVerDeNovo?: () => void;
  onPular: () => void;
}

const ESTADO_INICIAL: EstadoRoda = {
  p: 0,
  passos: 0,
  chap: 0,
  done: false,
  isTouch: false,
  wide: true,
  tall: true,
  chips: false,
  motionOn: false,
  suporte: "nenhum",
  armado: false,
};

const cl = (v: number) => Math.min(1, Math.max(0, v));

const CHIP: CSSProperties = {
  position: "absolute",
  padding: "8px 14px",
  borderRadius: 999,
  background: "rgba(247,239,226,.06)",
  border: "1px solid rgba(247,239,226,.14)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
  fontWeight: 600,
  fontSize: 13,
  color: "rgba(247,239,226,.75)",
  whiteSpace: "nowrap",
};

// Etiquetas flutuantes (só em telas largas): lado, posição horizontal e vertical.
const CHIPS: { lado: "left" | "right"; x: string; y: string; texto: string }[] = [
  { lado: "left", x: "3%", y: "22%", texto: "Pandeiro" },
  { lado: "right", x: "3%", y: "24%", texto: "Cavaco" },
  { lado: "left", x: "5%", y: "42%", texto: "Família" },
  { lado: "right", x: "5%", y: "44%", texto: "Banjo" },
  { lado: "left", x: "3%", y: "62%", texto: "Tantã" },
  { lado: "right", x: "3%", y: "64%", texto: "Mão pro alto" },
  { lado: "left", x: "5%", y: "80%", texto: "Dress code branco" },
  { lado: "right", x: "5%", y: "80%", texto: "Domingo, 14h" },
];

// Seção de intro (section#topo) da v6: canvas da roda, legendas, trilho, HUD e tela final.
const IntroGame = forwardRef<IntroGameHandle, IntroGameProps>(function IntroGame(
  { comecarPronto = false, onConcluir, onVerDeNovo, onPular },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const rodaRef = useRef<Roda | null>(null);
  const concluirRef = useRef(onConcluir);
  const [est, setEst] = useState<EstadoRoda>(ESTADO_INICIAL);

  useEffect(() => {
    concluirRef.current = onConcluir;
  }, [onConcluir]);


  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const roda = new Roda({
      comecarPronto,
      aoMudar: setEst,
      aoConcluir: () => concluirRef.current(),
    });
    rodaRef.current = roda;
    roda.montar(canvas, hero);
    return () => {
      roda.destruir();
      rodaRef.current = null;
    };
    // A roda é criada uma vez por montagem; `comecarPronto` só vale no primeiro render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({ pular: () => rodaRef.current?.pular() }), []);

  const { p, passos, chap, done, isTouch, wide, chips, motionOn, suporte, armado } = est;
  const introOp = 1 - cl((p - 0.02) / 0.09);
  // Aviso de instrução: some só com 3 passos E 5 s (ou ao pular/terminar, ou ao chegar perto do fim).
  const avisoOp = !done && p < 0.8 && passos === 0 ? 1 : 0;
  // Texto de destaque: rosa da logo clareado, legível sobre a placa escura.
  const ROSA_TEXTO = "#FF4F8B";
  const placa = {
    background: "rgba(26,14,6,.88)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    borderRadius: 16,
    boxSizing: "border-box",
  } as const;
  const sombraTexto = "0 1px 2px rgba(0,0,0,.6)";
  // Tela final só depois da cena do microfone (o motor segura p em 0,86 por alguns segundos).
  const finOp = cl((p - 0.9) / 0.06);
  // Legenda/trilho só aparecem depois que o aviso inicial some (não disputam a tela com ele).
  const capOp = cl((p - 0.12) / 0.04) * (1 - cl((p - 0.82) / 0.04)) * (avisoOp ? 0 : 1);
  const barra = Math.round(cl((p - 0.14) / 0.66) * 100);
  // Depois de entrar: se o sensor ainda não ligou (permissão pendente/negada), oferece de novo.
  const askMotion = armado && isTouch && !motionOn && suporte === "permissao";
  const cap = CENAS[chap];
  const rail = trilho(chap);

  // Entrar na roda: só a partir daqui os passos contam (nada acontece sozinho ao abrir o site).
  const start = () => {
    rodaRef.current?.entrar();
  };
  const botaoPrincipal = {
    cursor: "pointer",
    fontFamily: "inherit",
    fontWeight: 800,
    fontSize: 17,
    color: "#1A0E06",
    background: "#E39A3B",
    border: "none",
    borderRadius: 999,
    padding: "16px 30px",
    minHeight: 52,
    boxShadow: "0 8px 30px rgba(229,25,94,.35)",
  } as const;

  return (
    <section
      id="topo"
      aria-label="Abertura: entre na roda"
      ref={heroRef}
      style={{ position: "relative", height: "100svh", minHeight: 320, background: "#1A0E06" }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100svh",
          minHeight: 320,
          overflow: "hidden",
          // Intro ativa: bloqueia seleção e toque (roda); depois do fim, volta ao normal.
          touchAction: done ? "auto" : "none",
          userSelect: done ? "auto" : "none",
          WebkitUserSelect: done ? "auto" : "none",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        />

        <div style={{ position: "absolute", inset: 0, opacity: introOp }}>
          {chips &&
            CHIPS.map((c) => (
              <span
                key={c.texto}
                style={{ ...CHIP, top: c.y, ...(c.lado === "left" ? { left: c.x } : { right: c.x }) }}
              >
                {c.texto}
              </span>
            ))}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: avisoOp,
            transition: done ? "none" : "opacity .6s ease",
            pointerEvents: avisoOp > 0.5 ? "auto" : "none",
          }}
        >
          {/* Escurece a cena atrás do aviso: a roda acende nos primeiros passos e o texto precisa continuar legível. */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 70% 60% at 50% 55%, rgba(26,14,6,.82) 0%, rgba(26,14,6,.6) 55%, rgba(26,14,6,.25) 100%)",
            }}
          />
          <div
            className="sdg-aviso"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              padding: "96px 20px 60px",
              textAlign: "center",
            }}
          >
            <span className="sdg-aviso-rotulo" style={{ fontWeight: 700, fontSize: 13, letterSpacing: ".2em", color: "#E39A3B" }}>
              O SAMBA DA GENTE APRESENTA
            </span>
            <div className="sdg-aviso-icones" style={{ display: "flex", alignItems: "center", gap: "clamp(12px,3vw,28px)" }}>
              <span style={{ fontSize: "clamp(28px,4vw,44px)", color: "#F7EFE2", animation: "sdg-nudgeL 1.1s ease-in-out infinite" }}>
                ←
              </span>
              <div
                style={{
                  width: "clamp(62px,9vw,84px)",
                  height: "clamp(62px,9vw,84px)",
                  borderRadius: "50%",
                  background: "rgba(247,239,226,.08)",
                  border: "1px solid rgba(247,239,226,.2)",
                  backdropFilter: "blur(10px)",
                  WebkitBackdropFilter: "blur(10px)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontSize: 30,
                    lineHeight: 1,
                    color: "#E39A3B",
                    fontFamily: "var(--font-big), sans-serif",
                    fontWeight: 900,
                    animation: "sdg-shake 1.1s ease-in-out infinite",
                  }}
                >
                  {isTouch ? "▯" : "◉"}
                </span>
              </div>
              <span style={{ fontSize: "clamp(28px,4vw,44px)", color: "#F7EFE2", animation: "sdg-nudgeR 1.1s ease-in-out infinite" }}>
                →
              </span>
            </div>
            <h1
              style={{
                margin: 0,
                fontFamily: "var(--font-big), sans-serif",
                fontWeight: 900,
                fontSize: "clamp(52px,min(10vw,14vh),150px)",
                lineHeight: 0.86,
                textTransform: "uppercase",
                maxWidth: 1000,
              }}
            >
              {isTouch ? "Chacoalhe" : "Mexa o mouse"}
              <br />
              <span
                style={{
                  fontFamily: "var(--font-instrument), serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  textTransform: "none",
                  color: "#E39A3B",
                }}
              >
                pros lados.
              </span>
            </h1>
            <p
              className="sdg-aviso-texto"
              style={{
                margin: 0,
                fontSize: "clamp(15px,1.5vw,19px)",
                lineHeight: 1.55,
                maxWidth: 500,
                color: "rgba(247,239,226,.82)",
                textWrap: "pretty",
              }}
            >
              Cada balanço é um passo de samba. Atravesse a roda, chegue na frente e pegue o microfone.
            </p>
            {!armado ? (
              <button type="button" onClick={start} style={botaoPrincipal}>
                Entrar na roda
              </button>
            ) : (
              askMotion && (
                <button type="button" onClick={start} style={botaoPrincipal}>
                  Toque para ativar o balanço
                </button>
              )
            )}
            <span style={{ fontWeight: 600, fontSize: 13, color: "rgba(247,239,226,.6)" }}>
              {isTouch
                ? armado && suporte === "nenhum"
                  ? "Sem sensor de movimento aqui: toque na tela para andar"
                  : armado
                    ? "Balance o celular ou toque na tela"
                    : suporte === "automatico"
                      ? "Balance o celular ou toque na tela"
                      : "Toque no botão e balance o celular (ou toque na tela)"
                : armado
                  ? "ou clique na tela / ← → / A D"
                  : "ou clique na tela / ← → / A D"}
            </span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: "clamp(18px,4vw,56px)",
            bottom: "clamp(76px,10vh,110px)",
            maxWidth: "min(520px,calc(100% - 36px))",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "14px 18px",
            ...placa,
            opacity: capOp,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: ".18em",
              color: ROSA_TEXTO,
              textShadow: sombraTexto,
            }}
          >
            <span style={{ width: 18, height: 2, borderRadius: 999, background: "#E5195E" }} />
            CENA {cap.n} — {cap.label}
          </span>
          <span
            style={{
              fontFamily: "var(--font-instrument), serif",
              fontStyle: "italic",
              fontSize: "clamp(28px,3.6vw,48px)",
              lineHeight: 1.05,
              color: "#F7EFE2",
              textShadow: sombraTexto,
            }}
          >
            {cap.text}
          </span>
        </div>

        {wide && (
          <div
            style={{
              position: "absolute",
              right: "clamp(18px,3vw,40px)",
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              padding: "14px 18px",
              ...placa,
              opacity: capOp,
              pointerEvents: "none",
            }}
          >
            {rail.map((r) => (
              <div
                key={r.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 10,
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: ".12em",
                  opacity: r.op,
                  color: r.col === "#E39A3B" ? ROSA_TEXTO : r.col,
                  textShadow: sombraTexto,
                }}
              >
                <span>{r.label}</span>
                <span style={{ fontFamily: "var(--font-big), sans-serif", fontSize: 18 }}>{r.n}</span>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 22,
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: "clamp(8px,2.5vw,12px)",
            padding: "6px 6px 6px clamp(12px,4vw,18px)",
            maxWidth: "calc(100vw - 16px)",
            borderRadius: 999,
            background: "rgba(26,14,6,.88)",
            border: "1px solid rgba(229,25,94,.65)",
            boxShadow: "0 0 0 4px rgba(229,25,94,.12), 0 8px 28px rgba(229,25,94,.3)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            opacity: capOp,
            pointerEvents: capOp > 0.5 ? "auto" : "none",
            whiteSpace: "nowrap",
            textShadow: sombraTexto,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 13, letterSpacing: ".12em", color: ROSA_TEXTO }}>
            {isTouch ? "CHACOALHE ↔" : "MEXA OU CLIQUE · A/D ↔"}
          </span>
          <div
            style={{
              width: "min(160px,22vw)",
              height: 5,
              background: "rgba(247,239,226,.15)",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <div style={{ height: "100%", width: `${barra}%`, background: "#E39A3B", borderRadius: 999 }} />
          </div>
          {askMotion ? (
            <button
              type="button"
              onClick={start}
              style={{
                cursor: "pointer",
                fontFamily: "inherit",
                fontWeight: 800,
                fontSize: 12,
                color: "#1A0E06",
                background: "#E39A3B",
                border: "none",
                borderRadius: 999,
                minHeight: 44,
                padding: "0 14px",
              }}
            >
              Ativar balanço
            </button>
          ) : (
            <span
              style={{
                fontFamily: "var(--font-big), sans-serif",
                fontWeight: 900,
                fontSize: 15,
                color: ROSA_TEXTO,
                paddingRight: 10,
              }}
            >
              MIC
            </span>
          )}
        </div>

        {!done && (
          <button
            type="button"
            onClick={onPular}
            className="sdg-pular"
            style={{
              position: "absolute",
              top: 92,
              right: "clamp(14px,3vw,28px)",
              zIndex: 5,
              cursor: "pointer",
              fontFamily: "inherit",
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: ".04em",
              color: "rgba(247,239,226,.78)",
              background: "rgba(26,14,6,.55)",
              border: "1px solid rgba(247,239,226,.22)",
              borderRadius: 999,
              minHeight: 40,
              padding: "0 16px",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            Pular intro ›
          </button>
        )}

        <FinalScreen opacidade={finOp} interativo={finOp > 0.5} onVerDeNovo={onVerDeNovo} />
      </div>
    </section>
  );
});

export default IntroGame;
