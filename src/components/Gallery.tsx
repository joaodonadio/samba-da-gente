import Image from "next/image";

// Seção #galeria (template v6, linhas 685–696). Grid fixo de 7 blocos; os 2 últimos são as fotos de destaque.
const FOTOS = [
  { src: "/fotos-hd/musicos-na-roda.webp", alt: "Músicos na roda", destaque: true },
  { src: "/fotos-hd/galera-sambando.webp", alt: "Galera sambando" },
  { src: "/assets-hd/faltam-5-dias.webp", alt: "Faltam 5 dias" },
  { src: "/fotos-hd/galera-na-roda.webp", alt: "Público na roda" },
  { src: "/assets-hd/proximo-domingo.webp", alt: "No próximo domingo" },
  { src: "/galeria-destaque/espaco.webp", alt: "O espaço da roda" },
  { src: "/galeria-destaque/publico.webp", alt: "O público da roda" },
];

export default function Gallery() {
  return (
    <section
      id="galeria"
      style={{
        padding: "clamp(64px,10vw,140px) clamp(18px,4vw,56px) 0",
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
          GALERIA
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
          A família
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
            em cada roda
          </span>
        </h2>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))",
          gridAutoRows: 240,
          gap: 12,
        }}
      >
        {FOTOS.map((f, i) => (
          <div
            key={f.src}
            style={{
              position: "relative",
              borderRadius: 20,
              overflow: "hidden",
              background: "#3A2010",
              ...(f.destaque ? { gridColumn: "span 2", gridRow: "span 2" } : {}),
            }}
          >
            <Image
              src={f.src}
              alt={f.alt}
              fill
              quality={90}
              sizes={f.destaque ? "(min-width: 768px) 40vw, 90vw" : "(min-width: 768px) 20vw, 90vw"}
              style={{ objectFit: "cover" }}
              priority={i === 0}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
