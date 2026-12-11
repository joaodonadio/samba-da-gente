import Image from "next/image";
import { evento, links } from "@/data/samba";

const botoes = [
  { label: "Instagram", href: links.instagram },
  { label: "Linktree", href: links.linktree },
  { label: "Sympla", href: links.sympla },
  { label: "WhatsApp Matheus", href: links.whatsMatheus },
  { label: "WhatsApp Pedro", href: links.whatsPedro },
];

export default function Footer() {
  return (
    <footer id="contato" aria-labelledby="contato-titulo" className="relative overflow-hidden border-t border-creme/10 bg-marrom pb-28 pt-20 md:pb-20">
      <svg viewBox="0 0 300 600" fill="none" aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-0 h-full w-72 text-caramelo opacity-20">
        <path d="M0 600 C70 480 100 380 150 300 C200 220 210 120 170 0" stroke="currentColor" strokeWidth="2" />
        <path d="M85 440 C50 400 10 402 0 412 C20 450 55 462 85 440Z" fill="currentColor" />
        <path d="M140 330 C180 300 220 302 240 316 C210 352 170 358 140 330Z" fill="currentColor" />
        <path d="M185 210 C150 180 110 178 95 188 C115 222 150 232 185 210Z" fill="currentColor" />
        <path d="M180 90 C210 60 240 62 255 74 C232 105 200 112 180 90Z" fill="currentColor" />
      </svg>

      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 text-center md:px-6">
        <Image src="/logo.png" alt="Samba da Gente" width={120} height={120} sizes="120px" className="h-28 w-28 rounded-full md:h-32 md:w-32" />
        <h2 id="contato-titulo" className="font-serif text-4xl italic leading-tight text-creme md:text-5xl">
          Vem cantar com o coração.
        </h2>

        <nav aria-label="Links de contato" className="flex flex-wrap justify-center gap-3">
          {botoes.map((b) => (
            <a
              key={b.label}
              href={b.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-creme/25 px-5 text-sm font-semibold text-creme transition hover:border-dourado hover:text-dourado"
            >
              {b.label}
            </a>
          ))}
        </nav>

        <div className="mt-6 flex flex-col gap-2 text-sm text-creme/60">
          <p>
            {evento.cidade} · Roda de samba desde 2022
          </p>
          <p className="text-xs text-creme/40">Feito pela galera da roda</p>
        </div>
      </div>
    </footer>
  );
}
