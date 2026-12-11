import Experience from "@/components/Experience";
import Navbar from "@/components/Navbar";
import Marquee from "@/components/Marquee";
import NextEdition from "@/components/NextEdition";
import Tickets from "@/components/Tickets";
import Lineup from "@/components/Lineup";
import Videos from "@/components/Videos";
import Stats from "@/components/Stats";
import History from "@/components/History";
import Venues from "@/components/Venues";
import Gallery from "@/components/Gallery";
import Footer from "@/components/Footer";
import FloatingTickets from "@/components/FloatingTickets";
import { atracoes, evento, links } from "@/data/samba";
import { getGalleryImages } from "@/lib/gallery";

export default async function Home() {
  const images = await getGalleryImages();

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
      <Navbar />
      <main>
        <Marquee />
        <NextEdition />
        <Tickets />
        <Lineup />
        <Videos capas={images.slice(0, 3).map((i) => i.src)} />
        <Stats />
        <History />
        <Venues />
        <Gallery images={images} />
      </main>
      <Footer />
      <FloatingTickets />
    </Experience>
  );
}
