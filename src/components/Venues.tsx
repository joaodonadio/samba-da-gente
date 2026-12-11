import { locais } from "@/data/samba";

export default function Venues() {
  return (
    <section id="casas" aria-labelledby="casas-titulo" className="bg-marrom py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-dourado">Onde o samba acontece</p>
        <h2 id="casas-titulo" className="mt-3 font-display text-5xl uppercase text-creme md:text-6xl">
          Casas do samba
        </h2>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locais.map((local) => (
            <li key={local.nome} className="flex flex-col rounded-3xl border border-creme/10 bg-escuro/60 p-6">
              <h3 className="font-display text-3xl uppercase leading-none text-creme">{local.nome}</h3>
              <p className="mt-3 flex-1 text-sm text-creme/70">{local.endereco}</p>
              <a
                href={local.mapa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 w-fit items-center rounded-full border border-dourado/60 px-5 text-sm font-semibold text-dourado transition hover:bg-dourado hover:text-escuro"
              >
                Ver no mapa
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
