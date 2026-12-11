// Server only: lê public/galeria e usa sharp para obter as dimensões de cada foto.
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";

export type GalleryCategoria = "roda" | "galera" | "musicos" | "publico" | "espaco" | "outros";

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  categoria: GalleryCategoria;
};

const EXTENSOES = [".webp", ".jpg", ".jpeg", ".png"];

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function categoriaDe(nome: string): GalleryCategoria {
  const n = normalizar(nome);
  if (n.includes("roda")) return "roda";
  if (n.includes("galera")) return "galera";
  if (n.includes("musico")) return "musicos";
  if (n.includes("publico")) return "publico";
  if (n.includes("espaco")) return "espaco";
  return "outros";
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  const dir = path.join(process.cwd(), "public", "galeria");
  const entradas = await fs.readdir(dir, { withFileTypes: true }).catch(() => null);
  if (!entradas) return [];

  // Só arquivos diretos da pasta: a subpasta _raw fica de fora.
  const arquivos = entradas
    .filter((e) => e.isFile() && EXTENSOES.includes(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

  return Promise.all(
    arquivos.map(async (nome) => {
      const meta = await sharp(path.join(dir, nome)).metadata();
      return {
        src: `/galeria/${nome}`,
        width: meta.width ?? 1200,
        height: meta.height ?? 1600,
        categoria: categoriaDe(nome),
      };
    }),
  );
}
