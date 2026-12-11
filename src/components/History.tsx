import Image from "next/image";
import { organizadores } from "@/data/samba";

// Seção #historia (template v6, linhas 657–683)
const LINHA_DO_TEMPO = [
  { quando: "2022", titulo: "A primeira roda", texto: "Edições na Afujuscar com 4 Goles de Samba, Família Macabu e Luciano Bom Cabelo." },
  { quando: "1 ano", titulo: "Festa no Kombs Bar", texto: "Com Chega pra Sambar, roda SDG e DJ Evandro Pimentel." },
  { quando: "Set 26", titulo: "Circuito Arena", texto: "Show no Teatro de Arena, na programação cultural da cidade." },
  { quando: "Dez 26", titulo: "4 anos de roda", texto: "Sesc São Carlos e a Última do Ano na AFUJUSCAR." },
];

const cartao = {
  background: "rgba(247,239,226,.05)",
  border: "1px solid rgba(247,239,226,.12)",
  borderRadius: 20,
  padding: 24,
  display: "flex",
  flexDirection: "column" as const,
  gap: 10,
};
const organizacao = {
  display: "flex",
  alignItems: "center",
  gap: 16,
  padding: 14,
  borderRadius: 24,
  background: "rgba(247,239,226,.05)",
  border: "1px solid rgba(247,239,226,.12)",
  flexWrap: "wrap" as const,
};
const botaoWhats = {
  fontWeight: 800,
  fontSize: 14,
  color: "#1A0E06",
  background: "#E39A3B",
  borderRadius: 999,
  padding: "12px 18px",
};

export default function History() {
  return (
    <section
      id="historia"
      style={{ position: "relative", overflow: "hidden", padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)", background: "#2B1608" }}
    >
      <svg
        viewBox="0 0 120 200"
        style={{
          position: "absolute",
          left: -40,
          bottom: 30,
          width: "clamp(120px,16vw,220px)",
          transform: "rotate(-20deg)",
          opacity: 0.35,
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
          gap: "clamp(32px,5vw,64px)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))",
            gap: "clamp(24px,4vw,56px)",
            alignItems: "end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 700, fontSize: 12, letterSpacing: ".18em", color: "#E39A3B" }}>
              <span style={{ width: 28, height: 1, background: "#E5195E" }} />
              NOSSA HISTÓRIA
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
              Mais do que
              <br />
              <span
                style={{
                  fontFamily: "var(--font-instrument),serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  textTransform: "none",
                  color: "#E39A3B",
                }}
              >
                uma roda de samba
              </span>
            </h2>
          </div>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-instrument),serif",
              fontStyle: "italic",
              fontSize: "clamp(22px,2.2vw,30px)",
              lineHeight: 1.3,
              textWrap: "pretty",
            }}
          >
            “Samba da Gente é encontro, é celebração e é pertencimento. Um espaço onde o batuque do pandeiro, do tantã e do
            cavaco se mistura com vozes que cantam histórias de luta, amor e alegria.”
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 12 }}>
          {LINHA_DO_TEMPO.map((l) => (
            <div key={l.quando} style={cartao}>
              <span style={{ fontFamily: "var(--font-big),sans-serif", fontWeight: 900, fontSize: 44, lineHeight: 1, color: "#E39A3B" }}>
                {l.quando}
              </span>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{l.titulo}</span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: "rgba(247,239,226,.7)" }}>{l.texto}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: 18 }}>
          <div style={organizacao}>
            <Image
              src={organizadores[0].foto}
              alt="Matheus Sousa"
              quality={90}
              width={168}
              height={168}
              style={{ width: 84, height: 84, flex: "none", borderRadius: "50%", objectFit: "cover", border: "2px solid #E39A3B" }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 140 }}>
              <span style={{ fontFamily: "var(--font-big),sans-serif", fontWeight: 900, fontSize: 30, textTransform: "uppercase", lineHeight: 1 }}>
                Matheus Sousa
              </span>
              <span style={{ fontSize: 14, color: "rgba(247,239,226,.7)" }}>Organização · O Samba da Gente</span>
            </div>
            <a
              href="https://wa.me/5516991196757?text=Oi%20Matheus!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)"
              target="_blank"
              rel="noopener noreferrer"
              style={botaoWhats}
            >
              WhatsApp
            </a>
          </div>
          <div style={organizacao}>
            <Image
              src={organizadores[1].foto}
              alt="Pedro Gomes"
              quality={90}
              width={168}
              height={168}
              style={{ width: 84, height: 84, flex: "none", borderRadius: "50%", objectFit: "cover", border: "2px solid #E39A3B" }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 140 }}>
              <span style={{ fontFamily: "var(--font-big),sans-serif", fontWeight: 900, fontSize: 30, textTransform: "uppercase", lineHeight: 1 }}>
                Pedro Gomes
              </span>
              <span style={{ fontSize: 14, color: "rgba(247,239,226,.7)" }}>Organização · O Samba da Gente</span>
            </div>
            <a
              href="https://wa.me/5516991576032?text=Oi%20Pedro!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)"
              target="_blank"
              rel="noopener noreferrer"
              style={botaoWhats}
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
