"use client";

import Image from "next/image";
import { useState } from "react";
import { links, videos } from "@/data/samba";

// Extrai o ID de uma URL como https://www.instagram.com/reel/ABC123/
const extrairId = (url: string) => url.match(/\/reel\/([^/?#]+)/)?.[1] ?? null;

export default function Videos({ capas = [] }: { capas?: string[] }) {
  // Índice do vídeo cujo embed foi aberto pelo clique. Antes do clique, o iframe não é carregado.
  const [ativo, setAtivo] = useState<number | null>(null);

  return (
    <section id="videos" aria-labelledby="videos-titulo" className="bg-escuro py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">No Instagram</p>
        <h2 id="videos-titulo" className="mt-3 font-display text-5xl uppercase text-creme md:text-6xl">
          Vídeos em alta
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {videos.map((video, i) => {
            const id = extrairId(video.url);
            const capa = video.capa ?? capas[i];
            const tocando = ativo === i && id !== null;

            return (
              <article key={video.titulo} className="flex flex-col gap-4">
                <div className="relative aspect-[9/16] overflow-hidden rounded-3xl border border-creme/10 bg-marrom">
                  {tocando ? (
                    <iframe
                      src={`https://www.instagram.com/reel/${id}/embed`}
                      title={`Vídeo: ${video.titulo}`}
                      loading="lazy"
                      allow="encrypted-media; autoplay; clipboard-write"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  ) : (
                    <>
                      {capa ? (
                        <Image
                          src={capa}
                          alt={`Capa do vídeo: ${video.titulo}`}
                          fill
                          sizes="(min-width: 768px) 33vw, 90vw"
                          className="object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-b from-caramelo to-marrom bg-[radial-gradient(rgba(26,14,6,0.35)_1px,transparent_1.5px)] bg-[length:10px_10px]"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-escuro/90 via-transparent to-transparent" aria-hidden="true" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {id ? (
                          <button
                            type="button"
                            onClick={() => setAtivo(i)}
                            aria-label={`Reproduzir: ${video.titulo}`}
                            className="flex h-16 w-16 items-center justify-center rounded-full bg-dourado text-escuro shadow-lg transition hover:scale-105"
                          >
                            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </button>
                        ) : (
                          <a
                            href={links.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-12 items-center rounded-full bg-dourado px-6 font-semibold text-escuro transition hover:brightness-110"
                          >
                            Assistir no Instagram
                          </a>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <h3 className="font-serif text-xl italic leading-snug text-creme">{video.titulo}</h3>
                  <p className="mt-1 text-sm text-creme/60">
                    {video.duracao} · {video.views}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href={links.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-full border border-creme/30 px-7 font-semibold text-creme transition hover:border-dourado hover:text-dourado"
          >
            Ver tudo no Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
