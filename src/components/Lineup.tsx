import Image from "next/image";

// Seção #atracoes (template v6, linhas 582–616)
const linhaBase = {
  display: "flex",
  alignItems: "baseline",
  gap: 20,
  padding: "18px 4px",
  borderBottom: "1px solid rgba(247,239,226,.14)",
};
const numero = { fontWeight: 700, fontSize: 13, color: "rgba(247,239,226,.5)" };
const nomeGrande = {
  fontFamily: "var(--font-big),sans-serif",
  fontWeight: 900,
  fontSize: "clamp(40px,5.4vw,80px)",
  lineHeight: 0.95,
  textTransform: "uppercase" as const,
};
const chipLink = {
  fontWeight: 700,
  fontSize: 14,
  color: "#F7EFE2",
  border: "1px solid rgba(247,239,226,.25)",
  borderRadius: 999,
  padding: "12px 18px",
};
const hoverCor = "text-[#F7EFE2] hover:text-[#E39A3B]";

export default function Lineup() {
  return (
    <section id="atracoes" style={{ padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px)", background: "#2B1608" }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", display: "flex", flexDirection: "column", gap: "clamp(28px,4vw,48px)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
            LINE-UP · 13.12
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
            Quem chega
            <br />
            <span
              style={{
                fontFamily: "var(--font-instrument),serif",
                fontStyle: "italic",
                fontWeight: 400,
                textTransform: "none",
                color: "#E5195E",
              }}
            >
              na roda
            </span>
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))",
            gap: "clamp(20px,3vw,36px)",
            alignItems: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              borderRadius: 28,
              overflow: "hidden",
              border: "1px solid rgba(247,239,226,.14)",
              aspectRatio: "3 / 4",
              // O pôster original só existe com 279×372: limitar a largura evita esticar e borrar.
              width: "100%",
              maxWidth: 340,
              justifySelf: "center",
            }}
          >
            <Image
              src="/assets/tem-fuzue-poster.webp"
              alt="Grupo Tem Fuzuê — gravação do audiovisual"
              fill
              sizes="340px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Image src="/tem-fuzue-logo.webp" alt="Logo Grupo Tem Fuzuê" width={72} height={72} style={{ width: 72, height: 72, borderRadius: "50%" }} />
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#E5195E",
                  color: "#FFFFFF",
                }}
              >
                ● GRAVAÇÃO AUDIOVISUAL
              </span>
            </div>
            <div
              style={{
                fontFamily: "var(--font-big),sans-serif",
                fontWeight: 900,
                fontSize: "clamp(56px,8vw,120px)",
                lineHeight: 0.85,
                textTransform: "uppercase",
              }}
            >
              Grupo Tem Fuzuê
            </div>
            <p style={{ margin: 0, fontSize: "clamp(16px,1.5vw,20px)", lineHeight: 1.55, color: "rgba(247,239,226,.85)", maxWidth: 520 }}>
              Gravação do audiovisual especial em homenagem ao{" "}
              <span style={{ fontFamily: "var(--font-instrument),serif", fontStyle: "italic", fontSize: "1.35em", color: "#E39A3B" }}>
                Grupo Sensação
              </span>{" "}
              — ao vivo, com a família Samba da Gente cantando junto.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a href="https://www.instagram.com/temfuzueoficial/" target="_blank" rel="noopener noreferrer" style={chipLink}>
                @temfuzueoficial · 12,7 mil
              </a>
              <a href="https://wa.link/fp5tlz" target="_blank" rel="noopener noreferrer" style={chipLink}>
                Contato do grupo
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))",
            gap: "clamp(20px,3vw,36px)",
            alignItems: "stretch",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(247,239,226,.14)" }}>
            <div className={hoverCor} style={linhaBase}>
              <span style={numero}>02</span>
              <span style={nomeGrande}>Lukinha</span>
            </div>
            <div className={hoverCor} style={linhaBase}>
              <span style={numero}>03</span>
              <span style={nomeGrande}>Lê Lopes</span>
            </div>
            <div className={hoverCor} style={linhaBase}>
              <span style={numero}>04</span>
              <span style={nomeGrande}>Lucas Vaz</span>
            </div>
            <div className={hoverCor} style={{ ...linhaBase, flexWrap: "wrap", gap: "4px 20px" }}>
              <span style={numero}>05</span>
              <span style={nomeGrande}>DJ Xandão</span>
              <span style={{ fontFamily: "var(--font-instrument),serif", fontStyle: "italic", fontSize: 24, color: "#E39A3B" }}>
                nos intervalos
              </span>
            </div>
          </div>

          <div
            style={{
              position: "relative",
              borderRadius: 24,
              overflow: "hidden",
              minHeight: 380,
              border: "1px solid rgba(247,239,226,.14)",
            }}
          >
            <Image
              src="/assets/carrapicho.webp"
              alt="Convidado especial Carrapicho Rangel"
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              style={{ objectFit: "cover" }}
            />
            <div
              aria-hidden="true"
              style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(26,14,6,0) 40%,rgba(26,14,6,.92) 100%)" }}
            />
            <div style={{ position: "absolute", left: 20, right: 20, bottom: 20, display: "flex", flexDirection: "column", gap: 8 }}>
              <span
                style={{
                  alignSelf: "flex-start",
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#E39A3B",
                  color: "#1A0E06",
                }}
              >
                CONVIDADO ESPECIAL
              </span>
              <span
                style={{
                  fontFamily: "var(--font-big),sans-serif",
                  fontWeight: 900,
                  fontSize: "clamp(40px,4.6vw,64px)",
                  lineHeight: 0.9,
                  textTransform: "uppercase",
                }}
              >
                Carrapicho Rangel
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
