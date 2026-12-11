import Image from "next/image";
import { ingressos } from "@/data/samba";

const { sympla, semTaxa } = ingressos;

export default function Tickets() {
  return (
    <section id="ingressos" aria-labelledby="ingressos-titulo" className="bg-escuro py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">Último lote</p>
        <h2 id="ingressos-titulo" className="mt-3 font-display text-5xl uppercase text-creme md:text-6xl">
          Ingressos
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <article className="flex flex-col rounded-3xl border border-caramelo bg-marrom p-7 md:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-creme/80">{sympla.titulo}</h3>
            </div>
            <p className="mt-6 font-display text-6xl leading-none text-dourado">{sympla.preco}</p>
            <p className="mt-3 text-sm text-creme/80">{sympla.taxa}</p>
            <p className="mt-1 text-sm text-creme/80">{sympla.parcelamento}</p>
            <p className="mt-1 text-sm text-creme/60">{sympla.vendasAte}</p>
            <span className="mt-5 inline-flex w-fit rounded-full border border-dourado/60 px-3 py-1 text-xs uppercase tracking-wider text-dourado">
              {sympla.selo}
            </span>
            <a
              href={sympla.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-dourado px-6 font-semibold text-escuro transition hover:brightness-110 md:mt-8"
            >
              Comprar no Sympla
            </a>
          </article>

          {semTaxa.map((item) => (
            <article key={item.nome} className="flex flex-col rounded-3xl border border-creme/10 bg-marrom p-7">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-caramelo">
                  <Image src={item.foto} alt={`Foto de ${item.nome}`} fill sizes="80px" className="object-cover" />
                </div>
                <div>
                  <h3 className="font-display text-2xl uppercase leading-tight text-creme">{item.titulo}</h3>
                </div>
              </div>
              <span className="mt-6 inline-flex w-fit rounded-full bg-dourado px-3 py-1 text-xs font-bold uppercase tracking-widest text-escuro">
                {item.selo}
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full border border-dourado px-6 font-semibold text-dourado transition hover:bg-dourado hover:text-escuro md:mt-8"
              >
                Chamar no WhatsApp
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
