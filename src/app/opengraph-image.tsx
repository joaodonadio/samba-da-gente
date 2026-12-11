import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const alt = "Samba da Gente — Última do Ano, 13.12 em São Carlos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function logoDataUrl(): Promise<string | null> {
  try {
    const buf = await readFile(path.join(process.cwd(), "public", "logo.png"));
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const logo = await logoDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #1A0E06 0%, #2B1608 100%)",
          color: "#F7EFE2",
          fontFamily: "sans-serif",
        }}
      >
        <svg
          width="560"
          height="630"
          viewBox="0 0 560 630"
          style={{ position: "absolute", right: 0, top: 0 }}
        >
          <path d="M560 630 C470 500 430 400 350 290 C280 190 240 100 280 0" stroke="#B8621B" strokeWidth="5" fill="none" opacity="0.7" />
          <path d="M455 480 C500 440 550 444 575 460 C540 505 490 515 455 480Z" fill="#B8621B" opacity="0.6" />
          <path d="M360 350 C310 318 262 320 240 336 C272 378 320 384 360 350Z" fill="#B8621B" opacity="0.6" />
          <path d="M290 220 C340 186 386 186 404 198 C380 236 336 246 290 220Z" fill="#B8621B" opacity="0.6" />
          <path d="M270 110 C235 74 196 76 180 90 C205 124 244 132 270 110Z" fill="#B8621B" opacity="0.6" />
          <path d="M380 130 C420 100 460 102 478 116 C452 150 414 158 380 130Z" fill="#B8621B" opacity="0.5" />
        </svg>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", gap: 14 }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} width={110} height={110} alt="" style={{ borderRadius: 55 }} />
          ) : null}
          <div style={{ display: "flex", fontSize: 96, fontWeight: 900, lineHeight: 1, letterSpacing: -1 }}>
            SAMBA DA GENTE
          </div>
          <div style={{ display: "flex", fontSize: 52, color: "#E39A3B", fontStyle: "italic" }}>Última do Ano</div>
          <div style={{ display: "flex", fontSize: 30, color: "#F7EFE2", opacity: 0.85 }}>
            13.12 · AFUJUSCAR · São Carlos
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
