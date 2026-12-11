"use client";

import { useEffect, useState } from "react";

export default function FloatingTickets() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisivel(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href="#ingressos"
      tabIndex={visivel ? 0 : -1}
      aria-hidden={!visivel}
      className={`fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center rounded-full bg-dourado px-6 font-semibold text-escuro shadow-xl transition duration-300 md:hidden ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      Ingressos
    </a>
  );
}
