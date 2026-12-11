// Converte as fotos de public/galeria/_raw para .webp otimizado em public/galeria/.
// Uso: npm run images
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW_DIR = path.join(ROOT, 'public', 'galeria', '_raw');
const OUT_DIR = path.join(ROOT, 'public', 'galeria');
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.heic', '.webp']);
const MAX_SIDE = 1800;
const QUALITY = 78;

// Slug: minúsculas, sem acento, só [a-z0-9] separados por hífen.
function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Lista arquivos de imagem recursivamente (retorna caminhos absolutos).
async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

async function isUpToDate(src, dest) {
  try {
    const [srcStat, destStat] = await Promise.all([fs.stat(src), fs.stat(dest)]);
    return destStat.mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false; // destino não existe
  }
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });
  const files = await walk(RAW_DIR);

  let converted = 0;
  let skipped = 0;
  let failed = 0;

  for (const src of files) {
    const relDir = path.relative(RAW_DIR, path.dirname(src));
    const baseSlug = slugify(path.basename(src, path.extname(src)));
    // Subpastas entram no nome para evitar colisão entre arquivos homônimos.
    const prefix = relDir ? slugify(relDir.split(path.sep).join('-')) + '-' : '';
    const name = `${prefix}${baseSlug}`;
    const dest = path.join(OUT_DIR, `${name}.webp`);

    if (await isUpToDate(src, dest)) {
      skipped++;
      continue;
    }

    try {
      await sharp(src)
        .rotate() // aplica orientação EXIF
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(dest);
      converted++;
      console.log(`✓ ${path.relative(ROOT, src)} -> ${path.relative(ROOT, dest)}`);
    } catch (err) {
      failed++;
      console.error(`✗ ${path.relative(ROOT, src)}: ${err.message}`);
    }
  }

  console.log(
    `Imagens convertidas: ${converted} (puladas: ${skipped}, com erro: ${failed}, encontradas: ${files.length})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
