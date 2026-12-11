import Experience from "@/components/Experience";
import Marquee from "@/components/Marquee";
import NextEdition from "@/components/NextEdition";
import Tickets from "@/components/Tickets";
import Lineup from "@/components/Lineup";
import Videos from "@/components/Videos";
import Stats from "@/components/Stats";
import History from "@/components/History";
import Gallery from "@/components/Gallery";
import Venues from "@/components/Venues";
import Footer from "@/components/Footer";
import { atracoes, evento, links } from "@/data/samba";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: evento.titulo,
    startDate: evento.inicioISO,
    endDate: evento.fimISO,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: "AFUJUSCAR",
      address: {
        "@type": "PostalAddress",
        addressLocality: "São Carlos",
        addressRegion: "SP",
        addressCountry: "BR",
      },
    },
    performer: { "@type": "MusicGroup", name: atracoes.destaque.nome },
    offers: {
      "@type": "Offer",
      price: "40.00",
      priceCurrency: "BRL",
      url: links.sympla,
      availability: "https://schema.org/LimitedAvailability",
      validThrough: "2026-12-12T23:59:00-03:00",
    },
    organizer: { "@type": "Organization", name: "Samba da Gente" },
  };

  return (
    <Experience>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <Marquee />
        <NextEdition />
        <Tickets />
        <Lineup />
        <Videos />
        <Stats />
        <History />
        <Gallery />
        <Venues />
      </main>
      <Footer />
    </Experience>
  );
}
