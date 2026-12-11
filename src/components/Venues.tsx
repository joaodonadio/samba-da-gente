// Seção #locais (template v6, linhas 698–707). Links de mapa literais do template.
const LOCAIS = [
  {
    nome: "AFUJUSCAR",
    detalhe: "Casa da Última do Ano · 13.12",
    mapa: "https://www.google.com/maps/search/?api=1&query=AFUJUSCAR+S%C3%A3o+Carlos+SP",
  },
  {
    nome: "Bombar",
    detalhe: "Rua Victório Bonucci, 421 · Jardim Tangará",
    mapa: "https://www.google.com/maps/search/?api=1&query=Rua+Vict%C3%B3rio+Bonucci+421+S%C3%A3o+Carlos+SP",
  },
  {
    nome: "Teatro de Arena",
    detalhe: "Rua Marechal Deodoro, 1.726 · Centro",
    mapa: "https://www.google.com/maps/search/?api=1&query=Teatro+de+Arena+S%C3%A3o+Carlos",
  },
  {
    nome: "Sesc São Carlos",
    detalhe: "Roda gratuita em dezembro",
    mapa: "https://www.google.com/maps/search/?api=1&query=Sesc+S%C3%A3o+Carlos",
  },
  {
    nome: "Kombs Bar",
    detalhe: "Festa de 1 ano",
    mapa: "https://www.google.com/maps/search/?api=1&query=Kombs+Bar+S%C3%A3o+Carlos",
  },
];

export default function Venues() {
  return (
    <section
      id="locais"
      style={{
        padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)",
        maxWidth: 1320,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "clamp(28px,4vw,44px)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 700, fontSize: 12, letterSpacing: ".18em", color: "#E39A3B" }}>
          <span style={{ width: 28, height: 1, background: "#E5195E" }} />
          ONDE A RODA JÁ ACONTECEU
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
          Casas do samba
        </h2>
      </div>

      <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(247,239,226,.14)" }}>
        {LOCAIS.map((l) => (
          <a
            key={l.nome}
            href={l.mapa}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F7EFE2] hover:text-[#E39A3B]"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))",
              gap: "8px 24px",
              alignItems: "baseline",
              padding: "24px 4px",
              borderBottom: "1px solid rgba(247,239,226,.14)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-big),sans-serif",
                fontWeight: 900,
                fontSize: "clamp(36px,5vw,64px)",
                lineHeight: 0.95,
                textTransform: "uppercase",
              }}
            >
              {l.nome}
            </span>
            <span style={{ fontSize: 16, color: "rgba(247,239,226,.75)" }}>{l.detalhe}</span>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Abrir no mapa →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
