// Gera as imagens nítidas usadas no site.
// Fotos: originais do Drive (pasta de fotos completas, fora do repositório) -> public/fotos-hd/*.webp
// Artes: ver o comentário no fim do arquivo.
// Uso: node scripts/make-hd.mjs "<pasta com as fotos do Drive>"
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const drive = process.argv[2];
mkdirSync("public/fotos-hd", { recursive: true });
mkdirSync("public/assets-hd", { recursive: true });

const fotos = [
  // [nº da foto no Drive, arquivo de saída, largura, altura, recorte opcional]
  [47, "musicos-na-roda", 1600, 1600],
  [60, "galera-sambando", 1200, 1440],
  [90, "galera-na-roda", 1200, 1440],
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
  // Destaques da galeria (paisagem; o quadro recorta em retrato, por isso a resolução alta)
  for (const [n, nome] of [[93, "espaco"], [100, "publico"]]) {
    await sharp(`${drive}/${n} Samba da Gente.jpg`).rotate().resize(2400, 1600, { fit: "cover", position: "attention" })
      .webp({ quality: 80 }).toFile(`public/galeria-destaque/${nome}.webp`);
    console.log("destaque", nome);
  }
}

// Artes (public/assets-hd/*.webp) NÃO são geradas aqui:
// - banner-sympla.webp: banner oficial do evento no Sympla (1680x945), recortado na proporção 516x278.
// - carrapicho, tem-fuzue-poster, faltam-5-dias, proximo-domingo: as originais só existem com ~280 px
//   (Instagram); foram ampliadas 4x com o modelo Real-ESRGAN x4plus (ONNX, em blocos de 128 px) e salvas em webp q90.
