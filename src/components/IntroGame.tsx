"use client";

import { useEffect, useRef, useState } from "react";
import { cenasTexto } from "@/lib/roda/cenas";
import { Roda, precisaPermissaoMovimento, type InfoRoda } from "@/lib/roda/roda";

// Keyframes das setas e do aparelho (sem som, só movimento).
const ESTILO = `
@keyframes sdg-seta-esq{0%,100%{transform:translateX(0);opacity:.35}50%{transform:translateX(-12px);opacity:1}}
@keyframes sdg-seta-dir{0%,100%{transform:translateX(0);opacity:.35}50%{transform:translateX(12px);opacity:1}}
@keyframes sdg-chacoalha{0%,100%{transform:translateX(-8px) rotate(-10deg)}50%{transform:translateX(8px) rotate(10deg)}}
@keyframes sdg-bolinha{0%,100%{transform:translateX(-8px)}50%{transform:translateX(8px)}}
`;

interface IntroGameProps {
  onConcluir: () => void;
}

export default function IntroGame({ onConcluir }: IntroGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rodaRef = useRef<Roda | null>(null);
  const concluirRef = useRef(onConcluir);
  const [info, setInfo] = useState<InfoRoda>({ barra: 0, cena: 0, comecou: false, venceu: false });
  const [toque, setToque] = useState(false);
  const [pedeBotao, setPedeBotao] = useState(false);
  const [movOn, setMovOn] = useState(false);

  useEffect(() => {
    concluirRef.current = onConcluir;
  }, [onConcluir]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setToque(coarse);
    setPedeBotao(coarse && precisaPermissaoMovimento());

    const roda = new Roda({
      modo: "intro",
      aoMudar: setInfo,
      aoConcluir: () => concluirRef.current(),
    });
    rodaRef.current = roda;
    roda.montar(canvas);
    return () => {
      roda.destruir();
      rodaRef.current = null;
    };
  }, []);

  async function ativarMovimento() {
    const ok = await rodaRef.current?.pedirMovimento();
    if (ok) {
      setMovOn(true);
      setPedeBotao(false);
    }
  }

  const legenda = cenasTexto[info.cena];
  const pct = Math.round(info.barra * 100);
  const instrucao = toque ? "Chacoalhe pros lados." : "Mexa o mouse pros lados.";
  const dica = toque ? "ou arraste o dedo pros lados" : "ou use ← → / A D no teclado";

  return (
    <div className="fixed inset-0 z-[100] touch-none select-none overflow-hidden bg-escuro text-creme">
      <style>{ESTILO}</style>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Animação da roda de samba: a personagem de camisa dourada caminha pelo público até o microfone conforme você mexe pros lados."
        className="absolute inset-0 h-full w-full"
      />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
        <p className="font-sans text-[11px] font-bold tracking-[0.3em] text-creme/80 sm:text-xs">
          O SAMBA DA GENTE APRESENTA
        </p>
        <button
          type="button"
          onClick={() => rodaRef.current?.pular()}
          className="min-h-11 min-w-11 rounded-full border border-creme/30 bg-escuro/60 px-5 font-sans text-sm font-semibold text-creme backdrop-blur transition hover:border-dourado hover:text-dourado"
        >
          Pular
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 bg-gradient-to-t from-escuro via-escuro/85 to-transparent px-5 pb-8 pt-28 sm:pb-10">
        <div aria-live="polite" className="w-full max-w-2xl text-center">
          {!info.comecou ? (
            <>
              <div aria-hidden="true" className="mb-5 flex items-center justify-center gap-5 text-dourado">
                <span
                  className="text-4xl"
                  style={{ animation: "sdg-seta-esq 1.1s ease-in-out infinite" }}
                >
                  ←
                </span>
                {toque ? (
                  <span
                    className="relative block h-14 w-9 rounded-[10px] border-2 border-dourado"
                    style={{ animation: "sdg-chacoalha 1.1s ease-in-out infinite" }}
                  >
                    <span className="absolute inset-x-2 bottom-2 h-1 rounded-full bg-dourado/70" />
                  </span>
                ) : (
                  <span
                    className="relative block h-10 w-6 rounded-full border-2 border-dourado"
                    style={{ animation: "sdg-chacoalha 1.1s ease-in-out infinite" }}
                  >
                    <span
                      className="absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded-full bg-dourado"
                      style={{ animation: "sdg-bolinha 1.1s ease-in-out infinite" }}
                    />
                  </span>
                )}
                <span
                  className="text-4xl"
                  style={{ animation: "sdg-seta-dir 1.1s ease-in-out infinite" }}
                >
                  →
                </span>
              </div>
              <p className="font-display text-4xl uppercase leading-none tracking-wide text-creme sm:text-6xl">
                {instrucao}
              </p>
              <p className="mt-3 font-sans text-sm text-creme/70 sm:text-base">{dica}</p>
              {pedeBotao && !movOn && (
                <button
                  type="button"
                  onClick={ativarMovimento}
                  className="mt-5 min-h-11 rounded-full bg-dourado px-6 font-sans text-sm font-bold text-escuro transition hover:brightness-110"
                >
                  Toque para ativar o balanço
                </button>
              )}
            </>
          ) : (
            <>
              <p className="font-sans text-xs font-bold tracking-[0.3em] text-dourado">
                {legenda.n} · {legenda.titulo}
              </p>
              <p className="mt-2 font-serif text-2xl italic leading-snug text-creme sm:text-3xl">
                {legenda.texto}
              </p>
            </>
          )}
        </div>

        <div className="flex w-full max-w-xl items-center gap-3">
          <div
            role="progressbar"
            aria-label="Progresso até o microfone"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-creme/15"
          >
            <div
              className="h-full rounded-full bg-dourado transition-[width] duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-dourado">MIC</span>
        </div>
      </div>
    </div>
  );
}
