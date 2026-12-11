"use client";

import { useEffect, useRef } from "react";
import { evento, links } from "@/data/samba";
import { Roda } from "@/lib/roda/roda";

interface FinalScreenProps {
  onVerDeNovo?: () => void;
}

const dados = [
  { rotulo: "PRÓXIMA RODA", valor: evento.dataCurta },
  { rotulo: "HORÁRIO", valor: evento.horario },
  { rotulo: "LOCAL", valor: evento.local },
  { rotulo: "DRESS CODE", valor: evento.dressCode },
];

const botaoBase =
  "inline-flex min-h-11 items-center justify-center rounded-full px-6 font-sans text-sm font-bold transition hover:brightness-110 sm:text-base";

export default function FinalScreen({ onVerDeNovo }: FinalScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Roda ao fundo, sempre animada (sem caminhante e sem entrada por gestos).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const roda = new Roda({ modo: "ambiente" });
    roda.montar(canvas);
    return () => roda.destruir();
  }, []);

  return (
    <section
      id="inicio"
      className="relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-escuro px-5 pb-16 pt-20 sm:px-8"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-escuro/70 via-escuro/80 to-escuro" />

      <div className="relative flex w-full max-w-5xl flex-col items-center text-center">
        <p className="font-sans text-[11px] font-bold tracking-[0.25em] text-creme/80 sm:text-xs">
          {evento.kicker}
        </p>

        <h1 className="mt-5 flex flex-col items-center">
          <span className="font-serif text-3xl italic leading-none text-dourado sm:text-5xl">
            O grupo
          </span>
          <span className="mt-1 font-display text-[clamp(3.6rem,15vw,11rem)] uppercase leading-[0.9] text-creme">
            Samba
            <br />
            da gente
          </span>
        </h1>

        <dl className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-creme/15 bg-creme/10 text-left shadow-2xl shadow-black/40 backdrop-blur-md sm:grid-cols-4">
          {dados.map((d) => (
            <div key={d.rotulo} className="flex flex-col gap-1 bg-escuro/80 px-4 py-4">
              <dt className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-dourado">
                {d.rotulo}
              </dt>
              <dd className="font-sans text-sm font-semibold text-creme sm:text-base">{d.valor}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={links.sympla}
            target="_blank"
            rel="noopener noreferrer"
            className={`${botaoBase} bg-dourado text-escuro`}
          >
            Garantir ingresso
          </a>
          <a href="#ingressos" className={`${botaoBase} border border-creme/40 text-creme`}>
            Ingresso sem taxa
          </a>
          <a
            href={links.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className={`${botaoBase} border border-creme/25 text-creme`}
          >
            {links.instagramHandle}
          </a>
          <a href="#proxima" className={`${botaoBase} bg-creme text-escuro`}>
            Ver tudo ↓
          </a>
        </div>

        {onVerDeNovo && (
          <button
            type="button"
            onClick={onVerDeNovo}
            className="mt-6 min-h-11 px-4 font-sans text-xs font-semibold text-creme/60 underline underline-offset-4 transition hover:text-dourado"
          >
            Ver de novo
          </button>
        )}
      </div>
    </section>
  );
}
