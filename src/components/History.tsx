import Image from "next/image";
import { historia, organizadores } from "@/data/samba";

export default function History() {
  return (
    <section id="historia" aria-labelledby="historia-titulo" className="bg-escuro py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 md:grid-cols-2 md:px-6">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">Nossa história</p>
          <h2 id="historia-titulo" className="mt-3 font-display text-5xl uppercase leading-none text-creme md:text-6xl">
            {historia.titulo}
          </h2>
          <p className="mt-6 font-serif text-xl italic leading-relaxed text-creme/85">{historia.texto}</p>

          <h3 className="mt-14 font-sans text-xs uppercase tracking-[0.25em] text-creme/60">Organizadores</h3>
          <ul className="mt-6 flex flex-col gap-5">
            {organizadores.map((o) => (
              <li key={o.nome} className="flex flex-wrap items-center gap-4 rounded-3xl border border-creme/10 bg-marrom p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-caramelo">
                  <Image src={o.foto} alt={`Foto de ${o.nome}`} fill sizes="64px" className="object-cover" />
                </div>
                <p className="flex-1 font-display text-2xl uppercase text-creme">{o.nome}</p>
                <a
                  href={o.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-full bg-dourado px-5 text-sm font-semibold text-escuro transition hover:brightness-110"
                >
                  Chamar no WhatsApp
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ol className="relative self-start border-l border-caramelo/50 pl-8">
          {historia.linhaDoTempo.map((item) => (
            <li key={item.quando} className="relative pb-10 last:pb-0">
              <span aria-hidden="true" className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full bg-dourado ring-4 ring-escuro" />
              <p className="font-display text-2xl uppercase text-dourado">{item.quando}</p>
              <p className="mt-1 text-creme/85">{item.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
