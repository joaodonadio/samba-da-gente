import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Imagens servidas exatamente como estão nos arquivos (sem recompressão nem conversão), como na referência.
    unoptimized: true,
  },
};

export default nextConfig;
