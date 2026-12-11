"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { nav } from "@/data/samba";

export default function Navbar() {
  const [aberto, setAberto] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-creme/10 bg-escuro/70 backdrop-blur-md">
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3 rounded-full">
          <Image src="/logo.png" alt="Samba da Gente" width={40} height={40} sizes="40px" className="h-10 w-10 rounded-full" priority />
          <span className="hidden font-display text-lg tracking-wide text-creme sm:block">SAMBA DA GENTE</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="flex min-h-11 items-center rounded-full px-3 text-sm text-creme/80 transition hover:text-dourado">
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="#ingressos"
            className="inline-flex min-h-11 items-center rounded-full bg-dourado px-5 text-sm font-semibold text-escuro transition hover:brightness-110"
          >
            Ingressos
          </a>
          <button
            type="button"
            aria-expanded={aberto}
            aria-controls="menu-mobile"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-creme/20 md:hidden"
          >
            <span className="flex w-5 flex-col gap-1.5" aria-hidden="true">
              <span className={`h-0.5 w-full bg-creme transition ${aberto ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`h-0.5 w-full bg-creme transition ${aberto ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-full bg-creme transition ${aberto ? "-translate-y-2 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      <div id="menu-mobile" hidden={!aberto} className="border-t border-creme/10 bg-escuro/95 md:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setAberto(false)}
                className="flex min-h-11 items-center font-display text-xl uppercase tracking-wide text-creme transition hover:text-dourado"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
