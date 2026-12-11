// Gera public/logo.svg, public/logo.png, src/app/icon.png e src/app/apple-icon.png.
// Uso: node scripts/make-logo.mjs
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <circle cx="256" cy="256" r="252" fill="#2A2FD0"/>
  <circle cx="256" cy="256" r="222" fill="#E5195E"/>
  <g fill="#FFFFFF" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle">
    <text x="256" y="246" font-size="104" letter-spacing="-4" textLength="330" lengthAdjust="spacingAndGlyphs">SAMBA</text>
    <text x="256" y="276" font-size="26" letter-spacing="1">DA</text>
    <text x="256" y="368" font-size="104" letter-spacing="-4" textLength="330" lengthAdjust="spacingAndGlyphs">GENTE</text>
  </g>
</svg>`;

await writeFile("public/logo.svg", svg);
const png = await sharp(Buffer.from(svg), { density: 300 }).resize(512, 512).png().toBuffer();
await writeFile("public/logo.png", png);
await writeFile("src/app/icon.png", png);
const small = await sharp(png).resize(150, 150).toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#1A0E06" } })
  .composite([{ input: small, left: 15, top: 15 }])
  .png()
  .toFile("src/app/apple-icon.png");
console.log("logo gerada");
