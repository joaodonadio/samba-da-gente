import { marquee } from "@/data/samba";

export default function Marquee() {
  return (
    <div className="relative overflow-hidden bg-caramelo py-3 text-escuro">
      <div className="flex w-max whitespace-nowrap" style={{ animation: "marquee 40s linear infinite" }}>
        {[0, 1].map((copia) => (
          <div key={copia} aria-hidden={copia === 1} className="flex shrink-0 items-center font-display text-2xl uppercase tracking-wide sm:text-3xl">
            {marquee.map((texto) => (
              <span key={texto} className="flex items-center">
                <span className="px-5">{texto}</span>
                <span className="px-1 text-creme" aria-hidden="true">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
