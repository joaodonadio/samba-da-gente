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
        <span key={"a" + j} className={j % 2 ? "sdg-mq-item sdg-marquee-vazado" : "sdg-mq-item"} style={j % 2 ? { color: "transparent", WebkitTextStroke: "1.5px #F7EFE2" } : undefined}>
          {s}
        </span>,
        <span key={"b" + j} className="sdg-mq-estrela" style={{ color: "#E5195E", fontSize: ".6em" }}>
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
        padding: "clamp(12px,2vw,18px) 0",
        fontFamily: "var(--font-big),sans-serif",
        fontWeight: 900,
        fontSize: "clamp(20px,4vw,48px)",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: "#F7EFE2",
      }}
    >
      <style>{"@keyframes sdg-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media (hover:hover){.sdg-marquee-faixa:hover{animation-play-state:paused}}"}</style>
      <div className="sdg-marquee-faixa" style={{ display: "flex", width: "max-content", animation: "sdg-marquee 45s linear infinite" }}>
        <Grupo />
        <Grupo />
      </div>
    </div>
  );
}
