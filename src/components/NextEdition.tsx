import Image from "next/image";

// Seção #proxima (template v6, linhas 523–548)
const LINK_MAPS = "https://www.google.com/maps/search/?api=1&query=AFUJUSCAR+S%C3%A3o+Carlos+SP";

const celula = { background: "#1A0E06", padding: 18, display: "flex", flexDirection: "column" as const, gap: 6 };
const rotulo = { fontSize: 11, fontWeight: 700, letterSpacing: ".14em", color: "#E39A3B" };

export default function NextEdition() {
  return (
    <section
      id="proxima"
      style={{ position: "relative", overflow: "hidden", padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)" }}
    >
      <svg
        viewBox="0 0 120 200"
        style={{
          position: "absolute",
          right: -30,
          top: 40,
          width: "clamp(120px,16vw,220px)",
          transform: "rotate(18deg)",
          opacity: 0.5,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <path d="M60 200 C60 140 58 80 62 10" stroke="#B8621B" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path
          d="M61 150 C30 140 12 118 8 92 C34 98 52 118 61 150Z M60 112 C90 104 108 84 112 58 C86 62 68 82 60 112Z M61 80 C36 70 24 50 24 28 C46 36 58 56 61 80Z M62 52 C80 44 92 30 96 10 C78 16 66 30 62 52Z"
          fill="#B8621B"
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: ".18em",
            color: "#E39A3B",
          }}
        >
          <span style={{ width: 28, height: 1, background: "#E5195E" }} />
          PRÓXIMA EDIÇÃO
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))",
            gap: "clamp(28px,4vw,56px)",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontFamily: "var(--font-big),sans-serif",
                fontWeight: 900,
                fontSize: "clamp(110px,20vw,280px)",
                lineHeight: 0.78,
                letterSpacing: "-.02em",
                color: "#E39A3B",
              }}
            >
              13.12
            </div>
            <div
              style={{
                fontFamily: "var(--font-instrument),serif",
                fontStyle: "italic",
                fontSize: "clamp(36px,5vw,64px)",
                lineHeight: 1,
              }}
            >
              Última do ano — pra lavar a alma
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "clamp(16px,1.5vw,19px)",
                lineHeight: 1.6,
                color: "rgba(247,239,226,.82)",
                textWrap: "pretty",
                maxWidth: 560,
              }}
            >
              Chegou a hora de reunir a família pra celebrar tudo que vivemos em 2026. Gravação do audiovisual do Grupo
              Tem Fuzuê, roda cheia e o samba tocando do começo ao fim.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                gap: 1,
                background: "rgba(247,239,226,.14)",
                border: "1px solid rgba(247,239,226,.14)",
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              <div style={celula}>
                <span style={rotulo}>QUANDO</span>
                <span style={{ fontWeight: 700, fontSize: 17 }}>Domingo, 13 de dezembro</span>
              </div>
              <div style={celula}>
                <span style={rotulo}>HORÁRIO</span>
                <span style={{ fontWeight: 700, fontSize: 17 }}>Das 14h às 22h</span>
              </div>
              <div style={celula}>
                <span style={rotulo}>LOCAL</span>
                <a
                  href={LINK_MAPS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sdg-alvo-toque"
                  style={{
                    fontWeight: 700,
                    fontSize: 17,
                    color: "#F7EFE2",
                    textDecoration: "underline",
                    textUnderlineOffset: 4,
                  }}
                >
                  AFUJUSCAR · São Carlos
                </a>
              </div>
              <div style={celula}>
                <span style={rotulo}>DRESS CODE</span>
                <span style={{ fontWeight: 700, fontSize: 17 }}>Branco</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Image
              src="/assets-hd/banner-sympla.webp"
              alt="Arte oficial: Última edição do ano, dress code branco, 13 de dezembro"
              width={1680}
              height={905}
              quality={90}
              sizes="(min-width: 1024px) 560px, 90vw"
              style={{ width: "100%", height: "auto", borderRadius: 24, display: "block", border: "1px solid rgba(247,239,226,.14)" }}
            />
            <div
              style={{
                padding: 22,
                borderRadius: 22,
                background: "#2B1608",
                border: "1px solid rgba(247,239,226,.12)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <span style={rotulo}>POR QUE BRANCO?</span>
              <span style={{ fontFamily: "var(--font-instrument),serif", fontStyle: "italic", fontSize: 24, lineHeight: 1.25 }}>
                Não é celebração religiosa — é o branco como símbolo de paz, renovação e esperança pro ano que vem.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
