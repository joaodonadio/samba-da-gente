"use client";

import { useEffect, useState, type ReactNode } from "react";
import FinalScreen from "@/components/FinalScreen";
import IntroGame from "@/components/IntroGame";

const CHAVE_VISTO = "sdg-intro-visto";

type Fase = "checando" | "intro" | "final";

function jaViu(): boolean {
  try {
    return sessionStorage.getItem(CHAVE_VISTO) === "1";
  } catch {
    return false;
  }
}

function marcarVisto(): void {
  try {
    sessionStorage.setItem(CHAVE_VISTO, "1");
  } catch {
    // Modo privado sem storage: só não lembra da visita.
  }
}

// Intro obrigatória -> FinalScreen -> site (children). Children só aparecem depois da intro.
export default function Experience({ children }: { children: ReactNode }) {
  const [fase, setFase] = useState<Fase>("checando");
  const [revisita, setRevisita] = useState(false);

  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visto = jaViu();
    setRevisita(visto);
    setFase(reduzir || visto ? "final" : "intro");
  }, []);

  function concluir() {
    marcarVisto();
    window.scrollTo(0, 0);
    setFase("final");
  }

  // As seções ficam sempre no HTML (SEO / sem JS), mas escondidas até a intro acabar.
  const pronto = fase === "final";

  return (
    <>
      {fase === "checando" && <div className="fixed inset-0 z-[100] bg-escuro" aria-hidden="true" />}
      {fase === "intro" && <IntroGame onConcluir={concluir} />}
      {pronto && <FinalScreen onVerDeNovo={revisita ? () => setFase("intro") : undefined} />}
      <div hidden={!pronto}>{children}</div>
    </>
  );
}
