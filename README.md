# O Samba da Gente — site oficial

Landing page da roda de samba **O Samba da Gente** (São Carlos – SP). Feita com Next.js 15, TypeScript e Tailwind CSS.

Na entrada há uma animação sem som: a pessoa balança o celular (ou mexe o mouse, usa ← → / A D, a rodinha ou arrasta o dedo) até a personagem pegar o microfone. Depois aparecem a tela de apresentação e o resto do site.

## Rodar no computador

```bash
npm install
npm run dev      # http://localhost:3000
```

## Trocar a próxima edição

Edite **só** o arquivo `src/data/samba.ts`. Ele guarda data, horário, local, preços, links do Sympla e do WhatsApp, atrações, números, história e locais. A contagem regressiva usa `evento.inicioISO`.

### Vídeos

Os vídeos ficam em `public/videos/` (MP4 + capa `.webp` com o mesmo nome). Os títulos, views e durações ficam na lista `CARDS` de `src/components/Videos.tsx`. Para trocar um vídeo, substitua o `.mp4` e a capa mantendo o nome, ou adicione um item novo na lista.

## Fotos

O site segue o design aprovado (v6, em `../referencias/SITE-REFERENCIA-FINAL.html`). A galeria é um grid fixo de 7 fotos, definido em `src/components/Gallery.tsx`:

- `public/assets/`: imagens da referência (logo, pôster do Tem Fuzuê, artes, fotos da roda).
- `public/galeria-destaque/espaco.webp` e `publico.webp`: os dois blocos "espaço" e "público".
- `public/fotos/matheus.webp` e `pedro.webp`: fotos dos organizadores (caminho em `src/data/samba.ts`).

Todas as imagens do site são `.webp`. Para trocar uma foto, substitua o arquivo mantendo o mesmo nome. As fotos completas das rodas (Drive) ficam fora do site, em `../fotos-rodas/`.

A logo é gerada por `node scripts/make-logo.mjs`.

## Deploy

O projeto está ligado à Vercel pelo GitHub: cada `git push` na branch `main` publica o site sozinho.

```bash
git add -A
git commit -m "atualiza próxima edição"
git push
```

### Domínio próprio

Na Vercel, abra o projeto e vá em **Settings → Domains**. Adicione o domínio (ex.: `sambadagente.com.br`) e crie no registro do domínio (Registro.br etc.) os registros DNS que a Vercel mostrar. Depois, defina a variável `NEXT_PUBLIC_SITE_URL` com o novo endereço, para os links de compartilhamento usarem o domínio.
