import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90 nas fotos e cartazes (texto e detalhes nítidos); 75 é o padrão do Next.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
