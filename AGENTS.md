# NexaStream — Notas para agentes

## Produção oficial (leia primeiro)
- **Produção é GitHub Pages servindo a SPA da raiz** (`index.html` na raiz do repo) + páginas legais/suporte na raiz (`privacy.html`, `terms.html`, `child-safety.html`, `community-guidelines.html`, `delete-account.html`, `support.html`), domínio oficial `nexastream.org` (arquivo `CNAME` na raiz). Não é Cloudflare Pages, não é Vercel, não é `apps/web`.
- **`apps/web` está quebrado/arquivado**: é um cliente estático órfão (`index.html` + `app.js` puros, sem `app/`/`pages/`/`src/`/`next.config`), não builda como Next.js e não é o site oficial. O `package.json` dele só valida/copia os estáticos para `out/`; o `package-lock.json` dele está obsoleto (árvore Next antiga) e não deve ser usado com `npm ci` sem regenerar/remover em mudança revisada. Ver `apps/web/README.md`.
- **O Next.js completo está na raiz** (`src/` + `next.config.ts` + `package.json` da raiz): é um segundo produto, **não deployado** como site oficial. As notas de "Frontend"/"Sessão 2" abaixo descrevem esse app da raiz, não produção.
- Workflows de deploy Cloudflare/site/Vercel (`.github/workflows/deploy-*.yml`) estão **gated**: exigem aprovação manual expressa do dono antes de qualquer disparo. Nunca disparar deploy, nem tratar push como autorização de publicação.
- Ao publicar qualquer versão do site, preserve a tag do GoatCounter e as correções já ao vivo (ex.: abertura de `/watch`); nunca publique arquivo anterior a essas correções sem rebasear na versão ao vivo.

## Stack
- Backend: Node.js zero-dependências (`node:http` + `node:sqlite` DatabaseSync) em `services/*/server.js`. Core na porta 3002 exige `JWT_SECRET` no ambiente, senão aborta.
- Frontend oficial: SPA estática da raiz (HTML/JS puro) via GitHub Pages, sem build.
- Segundo produto (não deployado): Next.js 16 + Tailwind v4 na raiz (`src/`). Build dele é `npm run build` na raiz (STATIC_EXPORT=1 gera estático) — isso não publica nada sozinho.
- Transcoding: ffmpeg/ffprobe precisam estar no PATH (no sandbox, binário estático instalado em /usr/local/bin a partir de johnvansickle.com).

## Segredos e seed (regras duras)
- **Um `JWT_SECRET` vazou no histórico do repositório. Nunca reutilize esse valor** — nem em produção, nem em staging, nem em teste que toque dados reais. No primeiro deploy de qualquer backend, gere um segredo **novo, fora do repo** (ex.: gerador aleatório do provedor/cofre de segredos), injete só via ambiente/secret store e nunca o commite. Ver `SECURITY.md`.
- **Seed/demo nunca em produção**: dados de demonstração (ex.: `seed.sql` do Worker/D1, vídeos demo) são só para ambiente local/descartável. Nunca rode seed contra banco de produção, nunca apresente dado demo como dado real.
- `database/nano-treasury.json` contém SEED — gitignored, nunca commitar. O mesmo vale para qualquer chave privada/seed/senha: nunca no repo, nunca no chat.

## Feed inteligente
- `GET /api/feed?tab=all|shorts|videos&viewer=<id>` no core ranqueia por engajamento (likes*3 + completions*2), taxa de conclusão, log(views), decaimento de recência (~7d) e jitter determinístico por espectador/dia. Short = `is_short` (≤60s ou vertical, detectado via ffprobe no upload).
- Engajamento: `POST /api/videos/:id/like` e `POST /api/videos/:id/watch {seconds, completed}`.

## Frontend (app Next.js da raiz — não é produção)
- Base da API em `src/lib/api.ts` (`apiBase()`): same-origin por padrão; override via `?api=` ou localStorage `ns_api`. O `next.config.ts` faz rewrite de `/api/*` e `/storage/*` para `CORE_API_URL` (padrão localhost:3002).
- Tema é escuro fixo: regras de body ficam em `@layer base` em globals.css (CSS fora de camada sobrescreve utilities do Tailwind v4).
- Mobile: BottomNav (`md:hidden`) com botão central de upload; shorts em `/shorts` (snap vertical fullscreen); viewport exportado no layout.
- Páginas novas precisam de Suspense ao usar `useSearchParams` (ex.: `/shorts`, `/search`).
- tsconfig target é ES2020 (necessário p/ BigInt literals em `nano/page.tsx`).

## Gotchas
- Ao reiniciar `next start` (app da raiz), mate o processo `next-server` antigo (bind EADDRINUSE silencioso se o novo falhar).
- Remova `.next/` e `tsconfig.tsbuildinfo` após mudar tsconfig ou instalar deps de PostCSS (cache de build fica stale).
- Banco SQLite em `database/nexastream.db` (gitignored); migrações de colunas via ALTER TABLE com try/catch no boot do core.

## Sessão 2 (i18n + proxy + fixes) — app Next.js da raiz
- Proxy: next.config.ts roteia /api/<prefixo> para cada microsserviço (SERVICES_HOST/SVC_<porta>_URL). Nunca hardcodar URL absoluta em página — sempre same-origin.
- i18n: src/lib/i18n.ts (useI18n, translateTexts, detectLang). Idioma: localStorage nst_lang > /api/geo (CF-IPCountry) > navigator.language. Conteúdo traduz via TRANSLATE_URL (LibreTranslate) no core.
- Serviços com type:module + server.js CJS foram renomeados p/ server.cjs (moderation, kpi, live, analytics).
- nanocurrency v2 é ASYNC: await generateSeed()/deriveSecretKey(seed, 0); endereço via deriveAddress (prefixo xrb_ -> trocar p/ nano_).
