"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GalleryImage } from "@/lib/gallery";

const ORDEM = ["roda", "galera", "musicos", "publico", "espaco"] as const;
const ROTULOS: Record<string, string> = {
  roda: "Roda",
  galera: "Galera",
  musicos: "Músicos",
  publico: "Público",
  espaco: "Espaço",
};
const PLACEHOLDER_ASPECTOS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/4]", "aspect-square", "aspect-[4/5]"];

export default function Gallery({ images }: { images: GalleryImage[] }) {
  const [filtro, setFiltro] = useState<string>("todas");
  // Índice da foto aberta no lightbox, relativo à lista filtrada atual.
  const [aberta, setAberta] = useState<number | null>(null);
  const toqueX = useRef<number | null>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);

  // Só mostra os filtros de categorias que têm foto. "outros" aparece só em "Todas".
  const presentes = ORDEM.filter((c) => images.some((i) => i.categoria === c));

  const lista = useMemo(
    () => (filtro === "todas" ? images : images.filter((i) => i.categoria === filtro)),
    [images, filtro],
  );

  const total = lista.length;
  const mover = (direcao: number) =>
    setAberta((i) => (i === null || total === 0 ? null : (i + direcao + total) % total));

  useEffect(() => {
    if (aberta === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberta(null);
      else if (e.key === "ArrowRight") setAberta((i) => (i === null ? null : (i + 1) % total));
      else if (e.key === "ArrowLeft") setAberta((i) => (i === null ? null : (i - 1 + total) % total));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    botaoFechar.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [aberta, total]);

  const foto = aberta !== null ? lista[aberta] : null;

  return (
    <section id="galeria" aria-labelledby="galeria-titulo" className="bg-escuro py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">Rodas anteriores</p>
        <h2 id="galeria-titulo" className="mt-3 font-display text-5xl uppercase text-creme md:text-6xl">
          Galeria
        </h2>

        {images.length > 0 && (
          <div role="group" aria-label="Filtrar fotos por categoria" className="mt-8 flex flex-wrap gap-2">
            {["todas", ...presentes].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filtro === c}
                onClick={() => setFiltro(c)}
                className={`min-h-11 rounded-full border px-5 font-sans text-sm transition ${
                  filtro === c
                    ? "border-dourado bg-dourado font-semibold text-escuro"
                    : "border-creme/20 text-creme/80 hover:border-dourado hover:text-dourado"
                }`}
              >
                {c === "todas" ? "Todas" : ROTULOS[c]}
              </button>
            ))}
          </div>
        )}

        {images.length > 0 ? (
          <ul className="mt-10 columns-2 gap-3 md:columns-3 lg:columns-4">
            {lista.map((img, idx) => {
              const numero = images.indexOf(img) + 1;
              return (
                <li key={img.src} className="mb-3 break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => setAberta(idx)}
                    aria-label={`Ampliar foto ${numero}`}
                    className="group block w-full overflow-hidden rounded-2xl"
                  >
                    <Image
                      src={img.src}
                      alt={`Foto da roda do Samba da Gente ${numero}`}
                      width={img.width}
                      height={img.height}
                      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                      className="h-auto w-full transition duration-500 group-hover:scale-105"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            <ul className="mt-10 columns-2 gap-3 md:columns-3 lg:columns-4" aria-hidden="true">
              {PLACEHOLDER_ASPECTOS.map((aspecto, i) => (
                <li key={i} className="mb-3 break-inside-avoid">
                  <div className={`${aspecto} w-full rounded-2xl border border-creme/10 bg-gradient-to-br from-caramelo/40 to-marrom bg-[radial-gradient(rgba(227,154,59,0.18)_1px,transparent_1.5px)] bg-[length:12px_12px]`} />
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center font-serif text-lg italic text-creme/60">As fotos das rodas chegam em breve.</p>
          </>
        )}
      </div>

      {foto && aberta !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Foto ampliada"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-escuro/95 p-4 backdrop-blur-sm"
          onClick={() => setAberta(null)}
          onTouchStart={(e) => {
            toqueX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (toqueX.current === null) return;
            const dx = e.changedTouches[0].clientX - toqueX.current;
            toqueX.current = null;
            if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
          }}
        >
          <button
            ref={botaoFechar}
            type="button"
            onClick={() => setAberta(null)}
            aria-label="Fechar"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-creme/30 text-creme"
          >
            <span aria-hidden="true" className="text-2xl leading-none">×</span>
          </button>

          {lista.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  mover(-1);
                }}
                aria-label="Foto anterior"
                className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-creme/30 bg-escuro/60 text-2xl text-creme md:left-6"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  mover(1);
                }}
                aria-label="Próxima foto"
                className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-creme/30 bg-escuro/60 text-2xl text-creme md:right-6"
              >
                <span aria-hidden="true">›</span>
              </button>
            </>
          )}

          <div onClick={(e) => e.stopPropagation()} className="flex max-h-full max-w-full items-center justify-center">
            <Image
              key={foto.src}
              src={foto.src}
              alt={`Foto da roda do Samba da Gente ${images.indexOf(foto) + 1}`}
              width={foto.width}
              height={foto.height}
              sizes="100vw"
              className="max-h-[85vh] w-auto max-w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
