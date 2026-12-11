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
}

const ESTADO_INICIAL: EstadoRoda = {
  p: 0,
  chap: 0,
  done: false,
  isTouch: false,
  wide: true,
  tall: true,
  chips: false,
  motionOn: false,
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
  { comecarPronto = false, onConcluir, onVerDeNovo },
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

  const { p, chap, isTouch, wide, chips, motionOn } = est;
  const introOp = 1 - cl((p - 0.02) / 0.09);
  const finOp = cl((p - 0.84) / 0.08);
  const capOp = cl((p - 0.12) / 0.04) * (1 - cl((p - 0.82) / 0.04));
  const barra = Math.round(cl((p - 0.14) / 0.66) * 100);
  const askMotion = isTouch && !motionOn;
  const cap = CENAS[chap];
  const rail = trilho(chap);

  const start = () => {
    void rodaRef.current?.iniciarMovimento();
  };

  return (
    <section
      id="topo"
      ref={heroRef}
      style={{ position: "relative", height: "100svh", minHeight: 560, background: "#1A0E06" }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100svh",
          minHeight: 560,
          overflow: "hidden",
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: introOp,
            pointerEvents: introOp > 0.5 ? "auto" : "none",
          }}
        >
          {chips &&
            CHIPS.map((c) => (
              <span
                key={c.texto}
                style={{ ...CHIP, top: c.y, ...(c.lado === "left" ? { left: c.x } : { right: c.x }) }}
              >
                {c.texto}
              </span>
            ))}
          <div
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
            <span style={{ fontWeight: 700, fontSize: 13, letterSpacing: ".2em", color: "#E39A3B" }}>
              O SAMBA DA GENTE APRESENTA
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "clamp(12px,3vw,28px)" }}>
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
            {askMotion && (
              <button
                type="button"
                onClick={start}
                style={{
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontWeight: 800,
                  fontSize: 16,
                  color: "#1A0E06",
                  background: "#E39A3B",
                  border: "none",
                  borderRadius: 999,
                  padding: "15px 24px",
                }}
              >
                Toque para ativar o balanço
              </button>
            )}
            <span style={{ fontWeight: 600, fontSize: 13, color: "rgba(247,239,226,.55)" }}>
              {isTouch ? "ou arraste o dedo pros lados" : "ou use ← → / A D no teclado"}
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
            opacity: capOp,
            pointerEvents: "none",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".18em", color: "#E39A3B" }}>
            CENA {cap.n} — {cap.label}
          </span>
          <span
            style={{
              fontFamily: "var(--font-instrument), serif",
              fontStyle: "italic",
              fontSize: "clamp(28px,3.6vw,48px)",
              lineHeight: 1.05,
              textShadow: "0 2px 24px rgba(0,0,0,.6)",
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
                  color: r.col,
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
            gap: 12,
            padding: "8px 8px 8px 18px",
            borderRadius: 999,
            background: "rgba(43,22,8,.55)",
            border: "1px solid rgba(247,239,226,.16)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            opacity: capOp,
            pointerEvents: capOp > 0.5 ? "auto" : "none",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".12em" }}>
            {isTouch ? "CHACOALHE ↔" : "MEXA PROS LADOS ↔"}
          </span>
          <div
            style={{
              width: "min(160px,28vw)",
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
                padding: "8px 12px",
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
                color: "#E39A3B",
                paddingRight: 10,
              }}
            >
              MIC
            </span>
          )}
        </div>

        <FinalScreen opacidade={finOp} interativo={finOp > 0.5} onVerDeNovo={onVerDeNovo} />
      </div>
    </section>
  );
});

export default IntroGame;
