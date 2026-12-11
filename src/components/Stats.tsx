// Faixa de números (template v6, linhas 648–655)
const numeros = [
  { valor: "7.185", rotulo: "SEGUIDORES NO INSTA" },
  { valor: "131", rotulo: "POSTS DE RODA" },
  { valor: "4 anos", rotulo: "DE SAMBA EM 2026" },
  { valor: "2022", rotulo: "A PRIMEIRA RODA" },
];

export default function Stats() {
  return (
    <section
      style={{
        borderTop: "1px solid rgba(247,239,226,.12)",
        borderBottom: "1px solid rgba(247,239,226,.12)",
        padding: "clamp(36px,5vw,56px) clamp(18px,4vw,56px)",
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))",
          gap: 24,
        }}
      >
        {numeros.map((n) => (
          <div key={n.rotulo} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span
              style={{
                fontFamily: "var(--font-big),sans-serif",
                fontWeight: 900,
                fontSize: "clamp(56px,6vw,88px)",
                lineHeight: 0.9,
                color: "#E39A3B",
              }}
            >
              {n.valor}
            </span>
            <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: ".08em" }}>{n.rotulo}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
