"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import IntroGame, { type IntroGameHandle } from "@/components/IntroGame";
import Navbar from "@/components/Navbar";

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

// Intro (section#topo) -> tela final -> site (children).
// A nav fica aqui: durante a intro tem o botão Pular; depois, os links completos.
// Children ficam sempre no HTML (SEO), mas escondidos até a intro terminar.
export default function Experience({ children }: { children: ReactNode }) {
  const [fase, setFase] = useState<Fase>("checando");
  const [visto, setVisto] = useState(false);
  const [versao, setVersao] = useState(0);
  const introRef = useRef<IntroGameHandle>(null);

  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jaVisto = jaViu();
    setVisto(jaVisto);
    setFase(reduzir || jaVisto ? "final" : "intro");
  }, []);

  // "Ver de novo" só aparece em quem volta ao site (visto no carregamento), não logo após a 1ª vez.
  const concluir = useCallback(() => {
    marcarVisto();
    setFase("final");
  }, []);

  const verDeNovo = useCallback(() => {
    setVersao((v) => v + 1);
    setFase("intro");
  }, []);

  const pronto = fase === "final";

  return (
    <div style={{ fontFamily: "var(--font-manrope), system-ui, sans-serif", color: "#F7EFE2", background: "#1A0E06" }}>
      <Navbar concluido={pronto} onPular={() => introRef.current?.pular()} />

      {fase === "checando" ? (
        <div aria-hidden="true" className="fixed inset-0 z-[100] bg-escuro" />
      ) : (
        <IntroGame
          key={versao}
          ref={introRef}
          comecarPronto={pronto}
          onConcluir={concluir}
          onVerDeNovo={visto ? verDeNovo : undefined}
        />
      )}

      <div hidden={!pronto}>{children}</div>
    </div>
  );
}
