import Image from "next/image";
import { links } from "@/data/samba";

// Rodapé #contato (template v6, linhas 709–728). Links literais do template (texto WhatsApp em URL-encode).
const botaoEscuro = {
  fontWeight: 800,
  fontSize: 15,
  color: "#F7EFE2",
  background: "#1A0E06",
  borderRadius: 999,
  padding: "14px 20px",
};
const botaoBorda = {
  fontWeight: 700,
  fontSize: 15,
  color: "#100803",
  border: "1.5px solid #1A0E06",
  borderRadius: 999,
  padding: "14px 20px",
};

export default function Footer() {
  return (
    <footer
      id="contato"
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "clamp(48px,8vw,96px) clamp(18px,4vw,56px) 28px",
        background: "#B8621B",
        color: "#100803", // ~#1A0E06, ajustado para contraste AA no caramelo
      }}
    >
      <svg
        viewBox="0 0 120 200"
        style={{
          position: "absolute",
          right: -20,
          top: -10,
          width: "clamp(120px,16vw,220px)",
          transform: "rotate(160deg)",
          opacity: 0.35,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <path d="M60 200 C60 140 58 80 62 10" stroke="#1A0E06" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path
          d="M61 150 C30 140 12 118 8 92 C34 98 52 118 61 150Z M60 112 C90 104 108 84 112 58 C86 62 68 82 60 112Z M61 80 C36 70 24 50 24 28 C46 36 58 56 61 80Z M62 52 C80 44 92 30 96 10 C78 16 66 30 62 52Z"
          fill="#1A0E06"
        />
      </svg>

      <div
        style={{
          position: "relative",
          maxWidth: 1320,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "clamp(28px,4vw,48px)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Image src="/logo.webp" alt="Logo Samba da Gente" width={88} height={88} style={{ width: 88, height: 88, borderRadius: "50%" }} />
            <div
              style={{
                fontFamily: "var(--font-instrument),serif",
                fontStyle: "italic",
                fontSize: "clamp(32px,4.5vw,60px)",
                lineHeight: 1,
                maxWidth: 560,
              }}
            >
              Vem cantar com o coração.
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a href={links.sympla} target="_blank" rel="noopener noreferrer" style={botaoEscuro}>
              Ingressos
            </a>
            <a href={links.instagram} target="_blank" rel="noopener noreferrer" style={botaoBorda}>
              Instagram
            </a>
            <a href={links.linktree} target="_blank" rel="noopener noreferrer" style={botaoBorda}>
              Linktree
            </a>
            {/* Celular: os dois WhatsApp numa linha só, lado a lado (sdg-whats-par em globals.css). */}
            <div className="sdg-whats-par">
              <a
                href="https://wa.me/5516991196757?text=Oi%20Matheus!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)"
                target="_blank"
                rel="noopener noreferrer"
                style={botaoBorda}
              >
                WhatsApp Matheus
              </a>
              <a
                href="https://wa.me/5516991576032?text=Oi%20Pedro!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)"
                target="_blank"
                rel="noopener noreferrer"
                style={botaoBorda}
              >
                WhatsApp Pedro
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: "var(--font-big),sans-serif",
            fontWeight: 900,
            fontSize: "clamp(36px,12.5vw,230px)",
            lineHeight: 0.8,
            textTransform: "uppercase",
            letterSpacing: "-.01em",
            color: "#100803",
            whiteSpace: "nowrap",
          }}
        >
          Samba da Gente
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, fontSize: 13, fontWeight: 600 }}>
          <span>@osambadagenteoficial · São Carlos – SP</span>
          <span>Roda de samba desde 2022</span>
        </div>
      </div>
    </footer>
  );
}
