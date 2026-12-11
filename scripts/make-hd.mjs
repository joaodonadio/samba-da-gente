// Gera as imagens nítidas usadas no site.
// Fotos: capas dos vídeos a partir dos originais do Drive -> public/fotos-hd/*.webp
// (a galeria usa as imagens da referência em public/assets e public/galeria-destaque)
// Artes: ver o comentário no fim do arquivo.
// Uso: node scripts/make-hd.mjs "<pasta com as fotos do Drive>"
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const drive = process.argv[2];
mkdirSync("public/fotos-hd", { recursive: true });
mkdirSync("public/assets-hd", { recursive: true });

const fotos = [
  // [nº da foto no Drive, arquivo de saída, largura, altura, recorte opcional]
  [94, "video-cantar-sorrir-dancar", 1080, 1920],
  [104, "video-mao-pro-alto", 1080, 1920],
  [34, "video-agora-e-oficial", 1080, 1920, { left: 1710, top: 0, width: 2052, height: 3648 }], // recorte no Pedro
];
if (drive) {
  for (const [n, nome, w, h, recorte] of fotos) {
    let img = sharp(`${drive}/${n} Samba da Gente.jpg`).rotate();
    if (recorte) img = sharp(await img.toBuffer()).extract(recorte);
    await img.resize(w, h, { fit: "cover", position: "attention" })
      .webp({ quality: 80 }).toFile(`public/fotos-hd/${nome}.webp`);
    console.log("foto", nome);
  }
}

// Artes: os cartazes (Tem Fuzuê, Carrapicho, faltam 5 dias, próximo domingo) usam os PNGs originais
// de public/assets, sem ampliação nem efeito. Só o banner (public/assets-hd/banner-sympla.webp) é o
// banner oficial do evento no Sympla (1680x945), recortado na proporção 516x278.
