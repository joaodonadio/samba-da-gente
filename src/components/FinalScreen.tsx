"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { evento, links } from "@/data/samba";

interface FinalScreenProps {
  opacidade: number;
  interativo: boolean;
  onVerDeNovo?: () => void;
}

const dados = [
  { rotulo: "PRÓXIMA RODA", valor: evento.dataCurta },
  { rotulo: "HORÁRIO", valor: "14h às 22h" },
  { rotulo: "LOCAL", valor: evento.local },
  { rotulo: "DRESS CODE", valor: evento.dressCode },
];

const botao: CSSProperties = {
  fontWeight: 800,
  fontSize: 15,
  borderRadius: 999,
  padding: "14px 22px",
  textDecoration: "none",
  cursor: "pointer",
};

// Tela final da v6: sobreposta à cena (o fundo é a própria roda, escurecida).
export default function FinalScreen({ opacidade, interativo, onVerDeNovo }: FinalScreenProps) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 40%,rgba(26,14,6,.5) 0%,rgba(26,14,6,.92) 70%)",
        opacity: opacidade,
        // Invisível de verdade (fora do Tab e da árvore de acessibilidade) enquanto não aparece.
        visibility: opacidade > 0.05 ? "visible" : "hidden",
        pointerEvents: interativo ? "auto" : "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "clamp(14px,2.4vh,24px)",
        padding: "96px 20px 32px",
        textAlign: "center",
        overflow: "hidden",
        // Texto selecionável com o mouse e cursor de texto; links e botões têm cursor de ponteiro.
        userSelect: "text",
        WebkitUserSelect: "text",
        cursor: "text",
      }}
    >
      <Image
        src="/logo.webp"
        alt="Logo Samba da Gente"
        width={96}
        height={96}
        style={{
          width: "clamp(64px,9vh,96px)",
          height: "clamp(64px,9vh,96px)",
          borderRadius: "50%",
          boxShadow: "0 0 50px rgba(229,25,94,.45)",
        }}
      />
      <span style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".22em", color: "rgba(247,239,226,.7)" }}>
        RODA DE SAMBA · SÃO CARLOS (SP) · DESDE 2022
      </span>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontFamily: "var(--font-instrument), serif", fontStyle: "italic", fontSize: "clamp(34px,min(5vw,7vh),80px)", lineHeight: 1, color: "#E39A3B" }}>
          O grupo
        </span>
        <span
          style={{
            fontFamily: "var(--font-big), sans-serif",
            fontWeight: 900,
            fontSize: "clamp(60px,min(14vw,19vh),230px)",
            lineHeight: 0.82,
            textTransform: "uppercase",
            letterSpacing: "-.01em",
            textShadow: "0 0 60px rgba(227,154,59,.3)",
          }}
        >
          Samba
          <br />
          da Gente
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 1,
          width: "min(860px,100%)",
          background: "rgba(247,239,226,.14)",
          border: "1px solid rgba(247,239,226,.14)",
          borderRadius: 18,
          overflow: "hidden",
          textAlign: "left",
        }}
      >
        {dados.map((d) => (
          <div
            key={d.rotulo}
            style={{ background: "rgba(26,14,6,.75)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 4 }}
          >
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".16em", color: "#E39A3B" }}>{d.rotulo}</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>{d.valor}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
        <a
          href={links.sympla}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...botao, color: "#1A0E06", background: "#E39A3B" }}
        >
          Garantir ingresso
        </a>
        <a href="#ingressos" style={{ ...botao, color: "#F7EFE2", background: "#B8621B" }}>
          Ingresso sem taxa
        </a>
        <a
          href={links.instagram}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...botao, fontWeight: 700, color: "#F7EFE2", border: "1px solid rgba(247,239,226,.3)" }}
        >
          {links.instagramHandle}
        </a>
        <a href="#proxima" style={{ ...botao, color: "#1A0E06", background: "#F7EFE2" }}>
          Ver tudo ↓
        </a>
      </div>
      {onVerDeNovo && (
        <button
          type="button"
          onClick={onVerDeNovo}
          style={{
            cursor: "pointer",
            fontFamily: "inherit",
            background: "transparent",
            border: "none",
            color: "rgba(247,239,226,.6)",
            fontSize: 13,
            fontWeight: 600,
            textDecoration: "underline",
            textUnderlineOffset: 4,
            padding: "12px 16px",
            minHeight: 44,
          }}
        >
          Ver de novo
        </button>
      )}
    </div>
  );
}
