"use client";

import { useEffect, useRef } from "react";
import { numeros } from "@/data/samba";

// Separador de milhar pt-BR ("7.185"), feito à mão para ser igual no servidor e no cliente.
const formatar = (n: number, semSeparador?: boolean) =>
  semSeparador ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

function Contador({ valor, semSeparador }: { valor: number; semSeparador?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || semSeparador) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let feito = false;
    const escrever = (n: number) => {
      el.textContent = formatar(n);
    };

    const io = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting || feito) return;
        feito = true;
        io.disconnect();
        const inicio = performance.now();
        const duracao = 1600;
        const tick = (t: number) => {
          const p = Math.min(1, (t - inicio) / duracao);
          const eased = 1 - Math.pow(1 - p, 3);
          escrever(Math.round(valor * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        escrever(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [valor, semSeparador]);

  return (
    <span ref={ref} className="font-display text-5xl tabular-nums text-creme md:text-7xl">
      {formatar(valor, semSeparador)}
    </span>
  );
}

export default function Stats() {
  return (
    <section aria-label="Números da roda" className="border-y border-creme/10 bg-marrom py-16 md:py-20">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-4 text-center md:grid-cols-4 md:px-6">
        {numeros.map((n) => (
          <li key={n.rotulo} className="flex flex-col items-center gap-2">
            <Contador valor={n.valor} semSeparador={n.semSeparador} />
            <span className="font-sans text-xs uppercase tracking-widest text-dourado">{n.rotulo}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
