// Faixa de texto em loop (template v6, linha 521). A animação sdg-marquee fica definida localmente.
const ITENS = [
  "Última do ano",
  "13.12",
  "AFUJUSCAR",
  "Grupo Tem Fuzuê",
  "Homenagem ao Grupo Sensação",
  "Dress code branco",
  "Pra lavar a alma",
];

function Grupo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5em", paddingRight: "0.5em" }}>
      {ITENS.flatMap((s, j) => [
        <span key={"a" + j} style={j % 2 ? { color: "transparent", WebkitTextStroke: "1.5px #F7EFE2" } : undefined}>
          {s}
        </span>,
        <span key={"b" + j} style={{ color: "#E5195E", fontSize: ".6em" }}>
          ✦
        </span>,
      ])}
    </div>
  );
}

export default function Marquee() {
  return (
    <div
      style={{
        borderTop: "1px solid rgba(247,239,226,.12)",
        borderBottom: "1px solid rgba(247,239,226,.12)",
        overflow: "hidden",
        padding: "18px 0",
        fontFamily: "var(--font-big),sans-serif",
        fontWeight: 900,
        fontSize: "clamp(28px,4vw,48px)",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: "#F7EFE2",
      }}
    >
      <style>{"@keyframes sdg-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}.sdg-marquee-faixa:hover{animation-play-state:paused}"}</style>
      <div className="sdg-marquee-faixa" style={{ display: "flex", width: "max-content", animation: "sdg-marquee 120s linear infinite" }}>
        <Grupo />
        <Grupo />
      </div>
    </div>
  );
}
