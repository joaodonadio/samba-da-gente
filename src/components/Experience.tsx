"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import IntroGame, { type IntroGameHandle } from "@/components/IntroGame";
import Navbar from "@/components/Navbar";

type Fase = "intro" | "final";

// Intro (section#topo) -> tela final -> site (children).
// A intro aparece em toda visita (inclusive ao recarregar) e só anda quando a pessoa entra na roda.
// A nav fica aqui: durante a intro só logo + Ingressos; depois, os links completos.
// Children ficam sempre no HTML (SEO), mas escondidos até a intro terminar.
export default function Experience({ children }: { children: ReactNode }) {
  const [fase, setFase] = useState<Fase>("intro");
  const [versao, setVersao] = useState(0);
  const introRef = useRef<IntroGameHandle>(null);
  const timerRef = useRef<number | undefined>(undefined);

  // Ao recarregar, o navegador não devolve a página rolada no meio: sempre começa na intro.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Libera as seções só depois que a tela final terminou de aparecer: mostrar o site inteiro de uma vez
  // no meio da animação dava uma travadinha.
  const concluir = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFase("final"), 800);
  }, []);

  // Pular: libera na hora (a intro rola até a próxima seção logo em seguida).
  const pular = useCallback(() => {
    window.clearTimeout(timerRef.current);
    setFase("final");
    introRef.current?.pular();
  }, []);

  const verDeNovo = useCallback(() => {
    window.clearTimeout(timerRef.current);
    setVersao((v) => v + 1);
    setFase("intro");
  }, []);

  const pronto = fase === "final";

  return (
    <div style={{ fontFamily: "var(--font-manrope), system-ui, sans-serif", color: "#F7EFE2", background: "#1A0E06" }}>
      <Navbar concluido={pronto} />

      <IntroGame key={versao} ref={introRef} comecarPronto={pronto} onConcluir={concluir} onVerDeNovo={verDeNovo} onPular={pular} />

      <div hidden={!pronto}>{children}</div>
    </div>
  );
}
