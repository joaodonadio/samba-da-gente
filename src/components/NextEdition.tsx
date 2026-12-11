"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { evento, links } from "@/data/samba";

const alvoInicio = new Date(evento.inicioISO).getTime();
const alvoFim = new Date(evento.fimISO).getTime();

const subscribeNoop = () => () => {};
// Falso no servidor e na hidratação; verdadeiro depois do mount. Evita hydration mismatch.
const useMontado = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

function useAgora() {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return agora;
}

function Tile({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div className="flex min-w-[4.5rem] flex-col items-center rounded-2xl border border-creme/10 bg-escuro/60 px-3 py-3">
      <span className="font-display text-4xl tabular-nums text-creme md:text-5xl">{valor}</span>
      <span className="font-sans text-[11px] uppercase tracking-widest text-creme/60">{rotulo}</span>
    </div>
  );
}

export default function NextEdition() {
  const montado = useMontado();
  const agora = useAgora();

  const fase = agora < alvoInicio ? "contagem" : agora < alvoFim ? "hoje" : "depois";
  const restante = Math.max(0, alvoInicio - agora);
  const pad = (n: number) => String(n).padStart(2, "0");
  const dias = Math.floor(restante / 86400000);
  const horas = pad(Math.floor(restante / 3600000) % 24);
  const minutos = pad(Math.floor(restante / 60000) % 60);
  const segundos = pad(Math.floor(restante / 1000) % 60);

  return (
    <section id="proxima" aria-labelledby="proxima-titulo" className="relative overflow-hidden bg-marrom py-20 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(184,98,27,0.22)_1px,transparent_1.5px)] bg-[length:14px_14px] opacity-60"
      />
      <svg viewBox="0 0 300 600" fill="none" aria-hidden="true" className="pointer-events-none absolute -right-16 top-0 h-full w-80 text-caramelo opacity-30">
        <path d="M300 600 C230 480 200 380 150 300 C100 220 90 120 130 0" stroke="currentColor" strokeWidth="2" />
        <path d="M215 440 C250 400 290 402 300 412 C280 450 245 462 215 440Z" fill="currentColor" />
        <path d="M160 330 C120 300 80 302 60 316 C90 352 130 358 160 330Z" fill="currentColor" />
        <path d="M115 210 C150 180 190 178 205 188 C185 222 150 232 115 210Z" fill="currentColor" />
        <path d="M120 90 C90 60 60 62 45 74 C68 105 100 112 120 90Z" fill="currentColor" />
        <path d="M195 150 C230 120 260 120 275 130 C255 160 225 170 195 150Z" fill="currentColor" />
      </svg>

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 md:grid-cols-[1.2fr_1fr] md:px-6">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">{evento.kicker}</p>
          <h2 id="proxima-titulo" className="mt-4 font-display text-5xl uppercase leading-none text-creme md:text-7xl">
            {evento.titulo}
          </h2>
          <p className="mt-6 font-display text-2xl uppercase text-creme md:text-3xl">{evento.dataLonga}</p>
          <p className="mt-1 text-lg text-creme/80">{evento.horario}</p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-creme/80">
            <span className="rounded-full border border-dourado/50 px-3 py-1 text-xs uppercase tracking-widest text-dourado">Evento presencial</span>
            <span>
              {evento.local} · {evento.cidade}
            </span>
          </p>

          <a
            href={links.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-dourado px-7 font-semibold text-escuro transition hover:brightness-110"
          >
            Como chegar
          </a>
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p className="mb-3 font-sans text-xs uppercase tracking-widest text-creme/60">
              {fase === "contagem" ? "Começa em" : fase === "hoje" ? evento.pos.hoje : evento.pos.depois}
            </p>
            <div className="flex flex-wrap gap-2" aria-live="off">
              {montado && fase === "contagem" ? (
                <>
                  <Tile valor={String(dias)} rotulo="dias" />
                  <Tile valor={horas} rotulo="horas" />
                  <Tile valor={minutos} rotulo="min" />
                  <Tile valor={segundos} rotulo="seg" />
                </>
              ) : (
                <>
                  <Tile valor="--" rotulo="dias" />
                  <Tile valor="--" rotulo="horas" />
                  <Tile valor="--" rotulo="min" />
                  <Tile valor="--" rotulo="seg" />
                </>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-caramelo/40 bg-escuro/50 p-6">
            <p className="font-sans text-xs uppercase tracking-widest text-dourado">Dress code</p>
            <p className="mt-2 font-display text-3xl uppercase text-creme">{evento.dressCode}</p>
            <p className="mt-3 text-sm leading-relaxed text-creme/75">{evento.dressCodeTexto}</p>
          </div>

          <p className="font-serif text-2xl italic leading-snug text-creme md:text-3xl">{evento.bio}</p>
        </div>
      </div>
    </section>
  );
}
