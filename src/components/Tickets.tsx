import Image from "next/image";
import { links, organizadores } from "@/data/samba";

// Seção #ingressos (template v6, linhas 550–580). Textos e links WhatsApp literais do template.
const WA_MATHEUS =
  "https://wa.me/5516991196757?text=Oi%20Matheus!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)";
const WA_PEDRO =
  "https://wa.me/5516991576032?text=Oi%20Pedro!%20Quero%20ingresso%20sem%20taxa%20pro%20Samba%20da%20Gente%20(13%2F12)";

const cardBase = {
  position: "relative" as const,
  display: "flex",
  flexDirection: "column" as const,
  gap: 16,
  padding: 26,
  borderRadius: 26,
  minHeight: "100%",
};
const botao = {
  marginTop: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  fontWeight: 800,
  fontSize: 15,
  padding: "15px 20px",
  borderRadius: 999,
};
const preco = { fontFamily: "var(--font-big),sans-serif", fontWeight: 900, fontSize: "clamp(40px,4.4vw,60px)", lineHeight: 0.9, textTransform: "uppercase" as const };
const texto = { fontSize: 15, lineHeight: 1.5, opacity: 0.85 };
const hover = "hover:[transform:translateY(-4px)]";

export default function Tickets() {
  const [foto1, foto2] = organizadores;

  return (
    <section
      id="ingressos"
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)",
        background: "#B8621B",
        color: "#100803", // ~#1A0E06, ajustado para contraste AA no caramelo
      }}
    >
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
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontWeight: 700,
                fontSize: 12,
                letterSpacing: ".18em",
                color: "#100803",
              }}
            >
              <span style={{ width: 28, height: 1, background: "#1A0E06" }} />
              INGRESSOS · ÚLTIMO LOTE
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
              Garanta o seu
              <br />
              <span
                style={{
                  fontFamily: "var(--font-instrument),serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  textTransform: "none",
                  color: "#F7EFE2",
                }}
              >
                sem taxa, direto com a gente
              </span>
            </h2>
          </div>
          <span
            style={{
              fontWeight: 800,
              fontSize: 13,
              letterSpacing: ".1em",
              padding: "10px 16px",
              borderRadius: 999,
              background: "#1A0E06",
              color: "#E39A3B",
            }}
          >
            ● POUCOS INGRESSOS DISPONÍVEIS
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
            gap: 18,
            alignItems: "stretch",
          }}
        >
          <a
            href={WA_MATHEUS}
            target="_blank"
            rel="noopener noreferrer"
            className={hover}
            style={{ ...cardBase, background: "#1A0E06", color: "#F7EFE2", border: "1px solid #1A0E06" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <Image
                src={foto1.foto}
                alt="Matheus Sousa"
                quality={90}
                width={104}
                height={104}
                style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid #E39A3B" }}
              />
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#E39A3B",
                  color: "#100803",
                }}
              >
                SEM TAXA
              </span>
            </div>
            <div style={preco}>Com o Matheus</div>
            <div style={texto}>R$ 40,00 sem taxa. Chama no WhatsApp: (16) 99119-6757.</div>
            <div style={{ ...botao, background: "#E39A3B", color: "#100803" }}>Comprar pelo WhatsApp</div>
          </a>

          <a
            href={WA_PEDRO}
            target="_blank"
            rel="noopener noreferrer"
            className={hover}
            style={{ ...cardBase, background: "#1A0E06", color: "#F7EFE2", border: "1px solid #1A0E06" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <Image
                src={foto2.foto}
                alt="Pedro Gomes"
                quality={90}
                width={104}
                height={104}
                style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid #E39A3B" }}
              />
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#E39A3B",
                  color: "#100803",
                }}
              >
                SEM TAXA
              </span>
            </div>
            <div style={preco}>Com o Pedro</div>
            <div style={texto}>R$ 40,00 sem taxa. Chama no WhatsApp: (16) 99157-6032.</div>
            <div style={{ ...botao, background: "#E39A3B", color: "#100803" }}>Comprar pelo WhatsApp</div>
          </a>

          <a
            href={links.sympla}
            target="_blank"
            rel="noopener noreferrer"
            className={hover}
            style={{ ...cardBase, background: "#F7EFE2", color: "#100803", border: "1px solid #F7EFE2" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <span style={{ fontFamily: "var(--font-big),sans-serif", fontWeight: 900, fontSize: 22, color: "#B8621B" }}>
                SYMPLA
              </span>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#1A0E06",
                  color: "#F7EFE2",
                }}
              >
                ATÉ 10X
              </span>
            </div>
            <div style={preco}>
              R$ 40 <span style={{ fontSize: ".5em" }}>+ R$ 4 taxa</span>
            </div>
            <div style={texto}>Último lote · parcele em até 10x no cartão · vendas até 12/12/2026.</div>
            <div style={{ ...botao, background: "#1A0E06", color: "#F7EFE2" }}>Comprar no Sympla</div>
          </a>
        </div>
      </div>
    </section>
  );
}
