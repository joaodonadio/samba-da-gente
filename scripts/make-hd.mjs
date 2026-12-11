// Gera as imagens nítidas usadas no site.
// Fotos: originais do Drive (pasta de fotos completas, fora do repositório) -> public/fotos-hd/*.webp
// Artes (só existem em baixa resolução, recortadas do Instagram) -> ampliadas 3x com lanczos + nitidez -> public/assets-hd/*.webp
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

for (const nome of ["faltam-5-dias", "proximo-domingo", "tem-fuzue-poster", "banner-sympla", "carrapicho"]) {
  const img = sharp(`public/assets/${nome}.png`);
  const { width } = await img.metadata();
  await img.resize({ width: width * 3, kernel: "lanczos3" })
    .sharpen({ sigma: 0.8, m1: 0.6, m2: 2.2 })
    .webp({ quality: 88 }).toFile(`public/assets-hd/${nome}.webp`);
  console.log("arte", nome);
}
