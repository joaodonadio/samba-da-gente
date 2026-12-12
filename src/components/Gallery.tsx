import Image from "next/image";

// Seção #galeria. Grid de 6 fotos: 3 colunas no computador, 2 no celular.
const FOTOS = [
  { src: "/assets/galera-1.webp", alt: "Galera sambando" },
  { src: "/assets/faltam-5-dias.webp", alt: "Faltam 5 dias" },
  { src: "/assets/nosso-encontro.webp", alt: "Nosso encontro está chegando", pos: "center top" },
  { src: "/assets/proximo-domingo.webp", alt: "No próximo domingo" },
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

      <div className="grid grid-cols-2 md:grid-cols-3" style={{ gridAutoRows: "clamp(220px,30vw,380px)", gap: 12 }}>
        {FOTOS.map((f, i) => (
          <div
            key={f.src}
            style={{
              position: "relative",
              borderRadius: 20,
              overflow: "hidden",
              background: "#3A2010",
            }}
          >
            <Image
              src={f.src}
              alt={f.alt}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              style={{ objectFit: "cover", objectPosition: "pos" in f ? f.pos : "center" }}
              priority={i === 0}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
