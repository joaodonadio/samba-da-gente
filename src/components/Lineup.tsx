import Image from "next/image";
import { atracoes, evento } from "@/data/samba";

const { destaque, lineup, convidado } = atracoes;

export default function Lineup() {
  return (
    <section id="atracoes" aria-labelledby="atracoes-titulo" className="relative overflow-hidden bg-marrom py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">{evento.dataNumerica}</p>
        <h2 id="atracoes-titulo" className="mt-3 font-display text-5xl uppercase text-creme md:text-6xl">
          Atrações — {evento.dataNumerica}
        </h2>

        <article className="mt-12 flex flex-col gap-8 rounded-[2rem] border border-caramelo/50 bg-escuro/60 p-8 md:flex-row md:items-center md:p-12">
          <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full border-2 border-dourado bg-escuro md:h-44 md:w-44">
            <Image src={destaque.logo} alt={`Logo do ${destaque.nome}`} fill sizes="(min-width: 768px) 176px, 128px" className="object-contain p-4" />
          </div>
          <div className="flex-1">
            <p className="font-sans text-xs uppercase tracking-widest text-dourado">Destaque</p>
            <h3 className="mt-2 font-display text-4xl uppercase leading-none text-creme md:text-6xl">{destaque.nome}</h3>
            <p className="mt-2 text-sm text-creme/70">
              {destaque.handle} · {destaque.seguidores}
            </p>
            <p className="mt-5 max-w-xl font-serif text-xl italic leading-snug text-creme/90 md:text-2xl">{destaque.texto}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={destaque.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center rounded-full border border-creme/30 px-6 font-semibold text-creme transition hover:border-dourado hover:text-dourado"
              >
                Instagram
              </a>
              <a
                href={destaque.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center rounded-full bg-dourado px-6 font-semibold text-escuro transition hover:brightness-110"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </article>

        <div className="mt-12">
          <h3 className="font-sans text-xs uppercase tracking-[0.25em] text-creme/60">Line-up</h3>
          <ul className="mt-5 flex flex-wrap gap-3">
            {lineup.map((nome) => (
              <li key={nome} className="rounded-full border border-creme/20 px-5 py-2 font-display text-2xl uppercase tracking-wide text-creme md:text-3xl">
                {nome}
              </li>
            ))}
          </ul>
          <p className="mt-6 font-serif text-2xl italic text-dourado">Convidado especial: {convidado}</p>
        </div>
      </div>
    </section>
  );
}
