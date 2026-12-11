"use client";

import Image from "next/image";
import { links } from "@/data/samba";

interface NavbarProps {
  concluido: boolean;
  onPular: () => void;
}

// Labels do template (o texto de data/samba.ts com acentos está com encoding duplo).
const ITENS: { href: string; label: string }[] = [
  { href: "#proxima", label: "Próxima" },
  { href: "#ingressos", label: "Ingressos" },
  { href: "#atracoes", label: "Atrações" },
  { href: "#videos", label: "Vídeos" },
  { href: "#historia", label: "História" },
  { href: "#galeria", label: "Galeria" },
  { href: "#contato", label: "Contato" },
];

// Nav fixa da v6. Durante a intro: logo + Pular + Ingressos. Depois da intro: também os links (telas > 1000 px).
export default function Navbar({ concluido, onPular }: NavbarProps) {
  return (
    <nav
      style={{
        position: "fixed",
        zIndex: 50,
        top: 14,
        left: 14,
        right: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "8px 8px 8px 10px",
        borderRadius: 999,
        background: "rgba(43,22,8,.5)",
        border: "1px solid rgba(247,239,226,.14)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
      }}
    >
      <a href="#topo" style={{ display: "flex", alignItems: "center", gap: 10, color: "#F7EFE2" }}>
        <Image
          src="/logo.webp"
          alt="Logo Samba da Gente"
          width={40}
          height={40}
          style={{ width: 40, height: 40, flex: "none", borderRadius: "50%" }}
        />
        <span
          className="sdg-nav-marca"
          style={{
            fontFamily: "var(--font-big), sans-serif",
            fontWeight: 900,
            fontSize: 20,
            letterSpacing: ".02em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          Samba da Gente
        </span>
      </a>

      <div
        className={concluido ? "hidden min-[1001px]:flex gap-1 text-sm font-semibold" : "hidden"}
      >
        {ITENS.map((item) => (
          <a key={item.href} href={item.href} className="sdg-link-nav rounded-full px-3.5 py-[9px] text-creme">
            {item.label}
          </a>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {!concluido && (
          <button
            type="button"
            onClick={onPular}
            style={{
              cursor: "pointer",
              flex: "none",
              fontFamily: "inherit",
              color: "#F7EFE2",
              background: "transparent",
              border: "none",
              fontWeight: 700,
              fontSize: 13,
              padding: "11px 14px",
              borderRadius: 999,
            }}
          >
            Pular
          </button>
        )}
        <a
          href={links.sympla}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            flex: "none",
            background: "#E39A3B",
            color: "#1A0E06",
            fontWeight: 800,
            fontSize: 14,
            padding: "11px 18px",
            borderRadius: 999,
          }}
        >
          Ingressos
        </a>
      </div>
    </nav>
  );
}
