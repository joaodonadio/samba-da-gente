# O Samba da Gente — site oficial

Landing page da roda de samba **O Samba da Gente** (São Carlos – SP). Feita com Next.js 15, TypeScript e Tailwind CSS.

Na entrada há uma animação sem som: a pessoa balança o celular (ou mexe o mouse, usa ← → / A D, a rodinha ou arrasta o dedo) até a personagem pegar o microfone. Depois aparecem a tela de apresentação e o resto do site.

## Rodar no computador

```bash
npm install
npm run dev      # http://localhost:3000
```

## Trocar a próxima edição

Edite **só** o arquivo `src/data/samba.ts`. Ele guarda data, horário, local, preços, links do Sympla e do WhatsApp, atrações, vídeos, números, história e locais. A contagem regressiva usa `evento.inicioISO`.

### Vídeos do Instagram

Em `videos`, cole a URL do reel no campo `url` (ex.: `https://www.instagram.com/reel/ABC123/`). Com URL, o vídeo abre dentro do card ao clicar. Sem URL, o card leva ao perfil.

## Adicionar fotos na galeria

1. Solte as fotos (jpg, png, heic, webp) em `public/galeria/_raw/`. Essa pasta não vai para o GitHub.
2. Rode `npm run images`. As fotos são convertidas para `.webp` otimizado em `public/galeria/`.
3. Faça commit e push. A galeria lê a pasta sozinha.

Para separar a galeria por filtros, coloque no nome do arquivo `roda`, `galera`, `musicos`, `publico` ou `espaco` (ex.: `roda-01.webp`).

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
