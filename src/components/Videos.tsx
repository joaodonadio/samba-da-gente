"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { links, videos } from "@/data/samba";

// Seção #videos (template v6, linhas 618–646). Textos e capas literais do template.
// URL do reel vem de samba.ts (videos[i].url): com URL, o embed só carrega ao clicar; sem URL, o card leva ao perfil.
const extrairId = (url: string) => url.match(/\/reel\/([^/?#]+)/)?.[1] ?? null;

const CARDS = [
  {
    capa: "/fotos-hd/video-cantar-sorrir-dancar.webp",
    alt: "É pra cantar, sorrir, dançar…",
    titulo: "É pra cantar, sorrir, dançar…",
    views: "9,9 MIL VIEWS",
    destaque: true,
    duracao: "0:49",
    quando: "há 2 dias",
  },
  {
    capa: "/fotos-hd/video-mao-pro-alto.webp",
    alt: "Mão pro alto e cantando com o coração",
    titulo: "Mão pro alto e cantando com o coração",
    views: "5,4 MIL VIEWS",
    destaque: false,
    duracao: "0:14",
    quando: "há 1 mês",
  },
  {
    capa: "/fotos-hd/video-agora-e-oficial.webp",
    alt: "Alô, família! Agora é oficial",
    titulo: "Alô, família! Agora é oficial",
    views: "2,6 MIL VIEWS",
    destaque: false,
    duracao: "0:15",
    quando: "há 7 dias",
  },
];

const cardEstilo = {
  position: "relative" as const,
  aspectRatio: "9 / 15",
  borderRadius: 24,
  overflow: "hidden",
  background: "#3A2010",
  border: "1px solid rgba(247,239,226,.12)",
  color: "#F7EFE2",
  display: "block",
};
const hover = "hover:[transform:translateY(-4px)]";
const playEstilo = {
  position: "absolute" as const,
  left: "50%",
  top: "50%",
  transform: "translate(-50%,-50%)",
  width: 64,
  height: 64,
  borderRadius: "50%",
  background: "rgba(247,239,226,.18)",
  border: "1px solid rgba(247,239,226,.4)",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
  display: "grid",
  placeItems: "center",
  fontSize: 20,
  color: "#F7EFE2",
};

export default function Videos() {
  // Índice do vídeo cujo embed foi aberto pelo clique. Antes do clique, o iframe não é carregado.
  const [ativo, setAtivo] = useState<number | null>(null);

  return (
    <section
      id="videos"
      style={{
        padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)",
        maxWidth: 1320,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "clamp(28px,4vw,44px)",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 700, fontSize: 12, letterSpacing: ".18em", color: "#E39A3B" }}>
            <span style={{ width: 28, height: 1, background: "#E5195E" }} />
            EM ALTA NO INSTAGRAM
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-big),sans-serif",
              fontWeight: 900,
              fontSize: "clamp(52px,8vw,120px)",
              lineHeight: 0.85,
              textTransform: "uppercase",
            }}
          >
            Mão pro alto
          </h2>
        </div>
        <a
          href={links.instagram}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontWeight: 700, fontSize: 14, color: "#F7EFE2", border: "1px solid rgba(247,239,226,.25)", borderRadius: 999, padding: "12px 20px" }}
        >
          Ver todos os vídeos →
        </a>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 18 }}>
        {CARDS.map((c, i) => {
          const id = extrairId(videos[i]?.url ?? "");

          if (id && ativo === i) {
            return (
              <div key={c.titulo} style={cardEstilo}>
                <iframe
                  src={`https://www.instagram.com/reel/${id}/embed`}
                  title={`Vídeo: ${c.titulo}`}
                  loading="lazy"
                  allow="encrypted-media; autoplay; clipboard-write"
                  allowFullScreen
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                />
              </div>
            );
          }

          const play: ReactNode = id ? (
            <button
              type="button"
              onClick={() => setAtivo(i)}
              aria-label={`Reproduzir: ${c.titulo}`}
              style={{ ...playEstilo, cursor: "pointer", padding: 0 }}
            >
              ▶
            </button>
          ) : (
            <span aria-hidden="true" style={playEstilo}>
              ▶
            </span>
          );

          const corpo = (
            <>
              <Image src={c.capa} alt={c.alt} fill quality={90} sizes="(min-width: 768px) 33vw, 90vw" style={{ objectFit: "cover" }} />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg,rgba(26,14,6,.35) 0%,rgba(26,14,6,0) 30%,rgba(26,14,6,.1) 55%,rgba(26,14,6,.92) 100%)",
                }}
              />
              <div style={{ position: "absolute", top: 14, left: 14, right: 14, display: "flex", justifyContent: "space-between" }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: 11,
                    letterSpacing: ".1em",
                    padding: "6px 10px",
                    borderRadius: 999,
                    background: c.destaque ? "#E39A3B" : "rgba(26,14,6,.6)",
                    color: c.destaque ? "#1A0E06" : "#F7EFE2",
                  }}
                >
                  {c.views}
                </span>
                <span style={{ fontWeight: 700, fontSize: 12, padding: "6px 10px", borderRadius: 999, background: "rgba(26,14,6,.6)" }}>
                  {c.duracao}
                </span>
              </div>
              {play}
              <div style={{ position: "absolute", left: 18, right: 18, bottom: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontFamily: "var(--font-instrument),serif", fontStyle: "italic", fontSize: 28, lineHeight: 1.02 }}>
                  {c.titulo}
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.75 }}>{c.quando} · assistir no Instagram</span>
              </div>
            </>
          );

          return id ? (
            <div key={c.titulo} className={hover} style={cardEstilo}>
              {corpo}
            </div>
          ) : (
            <a
              key={c.titulo}
              href={links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={hover}
              style={cardEstilo}
            >
              {corpo}
            </a>
          );
        })}
      </div>
    </section>
  );
}
