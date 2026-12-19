# NEXASTREAM PRODUCTION RELEASE MISSION 2026 — Frente A: Auditoria do repositório real

**Data:** 19 de dezembro de 2026 · **Repo:** `Railancosta/nexastream` (público) · **HEAD auditado:** `5e15567` (2026-12-19, "Add official Play safety pages and reporting controls")
**Base:** `AUDITORIA_FUSION.md`, `MATRIZ_FUNCIONALIDADES.md`, `ARQUITETURA_E_PLANO_MIGRACAO.md` (mesma pasta).
**Método:** somente leitura. Nenhum push, merge, deploy, build, instalação ou execução de código do repo. Clone público em `/tmp` foi tentado e falhou no checkout por disco cheio do `/tmp` (99% usado; 220 arquivos zerados no checkout parcial — falha do ambiente, não do repo); a auditoria usou o clone local vigente `~/workspace/nexastream-play-safety-2026-12-19/repo` (424 arquivos, ~27 MB sem `.git`), cujo `index.html`/`watch/index.html` (811.343 bytes, SHA-256 `1286a40d…8940`, idênticos entre si) conferem com o pacote publicado em 19/12/2026 descrito na `AUDITORIA_FUSION.md`, e o histórico/branches obtidos do clone público. Status de execução (runs) dos workflows no GitHub **não** foi verificado — o estado abaixo é o que os arquivos de workflow determinam por construção.

---

## 1. Veredito executivo

O repositório **não é um produto único**: são pelo menos **quatro frontends e três backends** coexistindo sem uma fonte oficial declarada de forma consistente, e só um deles está em produção:

| Peça | O que é | Produção? |
|---|---|---|
| `index.html` + `watch/index.html` (raiz) | SPA monolítica de 7.403 linhas / 811 KB, local-first | **Sim** — é o nexastream.org via GitHub Pages (`CNAME`, `.nojekyll`) |
| `src/` + `package.json`/`next.config.ts` (raiz) | Next.js 16 (25 páginas: dao, nano, nft, swap, mainnet, studio…) apontando para o Worker Cloudflare (`src/lib/api.ts:4`) | Não evidenciado; é o alvo do `deploy-cloudflare.yml` |
| `apps/site/` | Next.js "portal" (6 páginas) + HTMLs estáticos antigos em `public/` (dapp/feed/nst/publish/watch) | Não; alvo parcial do `deploy-site.yml` |
| `apps/web/` | `package.json` Next.js **sem `src/`, sem `app/`, sem `next.config`** — só `app.js` (146 linhas) + `index.html` (28 linhas) + README padrão do create-next-app | **Quebrado por construção** (ver P0-2) |
| `workers/api/` | Cloudflare Worker + D1 + R2, 1.199 linhas TS, auth JWT/PBKDF2 | Deployável via workflow; estado real do deploy não verificado |
| `services/` (25 serviços) | Microsserviços Node (core/auth/videos/chain/live/nano/dao/swap…) portas 3001–3024 | Não; nenhum host de produção evidenciado |
| Backend Rork `/v1` | Contas/feed/live do app Play publicado | Sim, mas **o código não está neste repo** |

**Conclusão:** o que impede "production release" não é falta de código — é excesso de código contraditório. Publicar qualquer peça além da SPA atual, do jeito que os workflows estão, ou falha, ou sobrescreve o site oficial, ou injeta dados demo em produção, ou expõe claims falsos de mainnet. Os bloqueios P0 abaixo precisam ser resolvidos **antes** de qualquer release além do estado atual.

---

## 2. Bloqueios P0 — impedem produção / risco imediato

### P0-1. Workflows de deploy concorrentes podem sobrescrever o site oficial
- `.github/workflows/deploy-cloudflare.yml`: roda em **todo push na main**, builda o Next da raiz (`npx next build`, `STATIC_EXPORT=1`) e publica `./out` no Cloudflare Pages (projeto `nexastream`). Se o domínio estiver (ou vier a estar) ligado a esse projeto, o nexastream.org passa a servir o Next de `src/` — sem as 6 páginas legais de 19/12, sem a SPA, sem GoatCounter — quebrando as URLs já salvas no Play Console. Se os secrets Cloudflare não existirem, o workflow falha em todo push (ruído que mascara falhas reais).
- `.github/workflows/deploy-site.yml`: em push tocando `apps/site/**` ou `apps/web/**`, monta artefato só com `apps/site/out` + `apps/web/out/app` e publica via `actions/deploy-pages`. Se a fonte do Pages for "GitHub Actions", **um toque em `apps/` substitui o site inteiro** pelo portal Next, apagando SPA, páginas legais, `CNAME`, APK e sitemaps do artefato. Se a fonte for branch/raiz, o workflow é inútil e confuso. Em qualquer caso é uma armadilha.
- `.github/workflows/deploy-vercel.yml`: terceiro destino (Vercel SSR), hoje gated por `vars.VERCEL_ENABLED == 'true'` — o único deploy corretamente desligado.
- `apps/web/.github/workflows/deploy.yml`: workflow aninhado — o GitHub só lê `.github/workflows` da raiz, logo é **inerte** e induz a erro.
- **Correção:** declarar uma única rota oficial de publicação (hoje: GitHub Pages servindo a raiz), desativar/gatear `deploy-cloudflare` e `deploy-site` como o Vercel já está, e apagar o workflow aninhado.

### P0-2. `apps/web` não builda — CI e deploy-site quebrados por construção
`apps/web/package.json` declara `next build`, mas não há diretório `app/`/`pages/`/`src/` nem `next.config.*` em `apps/web/` (só `app.js`, `index.html`, `public/`, README boilerplate). O Next exige um diretório de rotas; o build falha. Isso atinge:
- `ci.yml` job `web` (`cd apps/web && npm ci && npm run build`) — CI vermelho estrutural, ou seja, o CI não protege nada porque já nasce falhando;
- `deploy-site.yml` (build de `apps/web` com `STATIC_EXPORT=1`).
O Next real e completo está na **raiz** (`src/app/…`, 41 arquivos) — `AGENTS.md` afirma o contrário ("Frontend: Next.js 16 … em `apps/web`"). **Correção:** decidir qual é o frontend Next oficial (raiz `src/` ou `apps/web`), mover/apagar o outro e apontar CI/deploy para ele.

### P0-3. Deploy do Worker injeta dados demo falsos em produção, a cada deploy
`.github/workflows/deploy-api.yml` roda, após cada `wrangler deploy` em push que toque `workers/api/**`: `schema.sql` **e `seed.sql`** no D1 remoto. O `workers/api/seed.sql` insere 5 usuários demo e vídeos com views/likes inventados (ex.: 45.230 views, 3.200 likes) e saldos NST fictícios (9.800–22.000). Isso viola a regra do dono de nunca simular dinheiro/métricas e polui o catálogo real repetidamente (`INSERT OR IGNORE` evita duplicar, mas nunca remove). O health-check final é `curl … || echo "Health check failed"` — **nunca falha o workflow**. **Correção:** remover o seed do pipeline de produção (seed só manual, em ambiente de teste), apagar os registros demo do D1 se já foram inseridos, e fazer o health-check falhar de verdade.

### P0-4. Código no repo afirma mainnet lançada e auditada — falso
- `blockchain/node/index.js:1,7,11,28,51`: "MAINNET (community-audited)", `network:'mainnet'`, `community_audited:true`, "Mainnet launched with community auditing", supply NST de **55.000.000**, cadeia em memória com 3 blocos minerados no boot.
- `services/chain/server.js:2,75,346,469` e `services/chain/explorer.js:2,72`: idem "MAINNET", gravando `network='mainnet'` no banco; `services/chain/test-chain.mjs` até **testa e exige** `network === 'mainnet'`.
- `services/mainnet/server.js:28`: genesis NST 55M, `chain:'nexastream-mainnet-1'`, ativável por `POST /api/mainnet/activate`.
Isso contradiz frontalmente o README (NXST 1 bilhão, mainnet **não** lançada, US$ 0, sem auditoria independente) e o `nexastream-validator/README.md` (honesto). Se qualquer um desses serviços for exposto publicamente, é claim financeiro falso. **Correção:** renomear/rotular tudo isso como testnet local experimental (ou arquivar), alinhar supply/chain-id ou apagar; nunca expor sem a mainnet real do plano NXST.

### P0-5. Segredo já vazado no histórico (não no HEAD) — rotação obrigatória antes de qualquer backend
No HEAD **não** foi encontrado segredo real (ver §5). Mas o histórico recente registra o vazamento: commit `a506afc` (2026-12-16) "security: remove committed JWT_SECRET from wrangler.toml (rotate required) + gitleaks config". Remover do HEAD não apaga do histórico de um repo público: qualquer clone antigo tem o valor. Conforme a memória do projeto, ele nunca foi usado em produção — **não reutilizar**; o primeiro deploy de Worker/serviço exige `JWT_SECRET` novo, gerado fora do repo. O mesmo vale para qualquer outro valor que tenha passado pelos workflows temporários de publicação (§7).

---

## 3. Bloqueios P1 — quebram ou degradam produção

1. **`DEPLOYMENT.md` descreve outra produção.** Afirma que o frontend oficial é Next.js → Cloudflare Pages com domínio nexastream.org e backend Worker v3.0/v3.1 com R2, e manda `git add -A && git push` disparando os deploys. Contradiz o README (GitHub Pages + SPA) e a realidade verificada na fusão. Quem seguir o guia publica a peça errada. Reescrever ou arquivar com aviso.
2. **`AGENTS.md` desatualizado/errado:** frontend em `apps/web` (inexistente), rewrites/proxy no `next.config.ts` (o arquivo atual só tem `output:'export'`, headers e imagens — sem rewrites, que aliás não funcionam em export estático), feed ranqueado no core (a SPA em produção é cronológica, sem recomendação — `AUDITORIA_FUSION.md` §2.2), LibreTranslate/`/api/geo` não evidenciados no site. Agentes futuros serão induzidos a erro.
3. **Scripts de boot quebrados:** `scripts/node-entry.sh` executa `node services/explorer/package.json` (JSON como código) e é o `CMD` do `Dockerfile`; `scripts/start-all.sh` (shebang Termux, `cd ~/nexastream`) chama `services/{live,moderation,kpi,analytics,explorer}/server.js`, mas esses são `server.cjs` ou nem têm servidor, e lista `nano` duas vezes. Docker/compose sobem um conjunto que falha parcialmente em silêncio (background + `wait`).
4. **Manifesto de serviços inconsistente:** de 23 `package.json`, 11 apontam `main`/`start`/`test` para arquivos inexistentes (`services/explorer`, `kpi`, `payments`, `search`, `users`: sem `index.js` nem `test.js`; `analytics`, `live`, `moderation`, `recommendations`: sem `test.js`; `database/orbitdb`, `p2p/webtorrent`, `scripts`: sem `index.js`). `contracts`, `p2p/webtorrent`, `database/orbitdb`, `scripts`, `services/nano` têm `"test": "echo Error: no test specified && exit 1"`. Não há workspace/monorepo (sem `workspaces` no `package.json` raiz), então cada pacote instala isolado e versões divergem (ex.: TypeScript `^7.0.2` na raiz/apps/web × `^5.8.3` em apps/site; `axios ^1.7.9` antigo na raiz e apps/web).
5. **Testes quase inexistentes no caminho crítico:** `tests/smoke.sh` é o único teste da raiz (grep de estrutura/frases + `monitoring/anti_fraud.py`) e **não roda em nenhum workflow**. O CI só faz `node --check` em 6 arquivos e roda `services/chain/test-chain.mjs` (que exige o claim falso de mainnet). Nada testa a SPA `index.html` (o produto real), o Worker, auth, pagamentos ou as páginas legais. `services/auth/test.js`, `services/videos/test.js`, `services/patronage/test.js`, `services/core/test-core.mjs` existem mas não são executados pelo CI.
6. **`security.yml` não bloqueia nada:** TruffleHog com `--only-verified` e action não fixada (`trufflesecurity/trufflehog@main`); `npm audit` e ESLint com `|| true`; checagens de CORS/rate-limit/SQL são só `echo` de aviso. Roda diariamente e em push/PR, mas nunca reprova. `.gitleaks.toml` existe, porém nenhum workflow roda gitleaks.
7. **CORS aberto no Worker e em serviços:** `workers/api/src/index.ts:37,55,1136` usa `Access-Control-Allow-Origin: *` com `Authorization` permitido; `services/content/server.js:18` idem. Para API com Bearer token isso é menos grave que com cookies, mas contraria o README ("restrictive CORS") e facilita abuso/scraping. O `services/core/server.js:98` faz allowlist corretamente — prova que o padrão certo já existe no repo.
8. **Auth do Worker fraca para produção:** senha mínima de 6 caracteres (`workers/api/src/index.ts:389`), JWT HS256 de 24h sem refresh/revogação evidenciados, `verifyPassword` com comparação `===` (não constant-time, linha 126), sem rate-limit de login evidenciado no Worker (o README do Worker promete "Rate Limiting"). PBKDF2 100k iterações com salt está correto (linhas 115–119).
9. **Peso e lixo servidos publicamente:** `nexastream-godaddy-live.html` tem **19,8 MB** na raiz publicada (cópia antiga do site, título e claims divergentes — "Earn from your first view"), consumindo a cota suave de ~100 GB/mês do GitHub Pages e confundindo SEO/usuários. `audit/` duplica o mesmo pacote duas vezes (`audit/20260818-180523/` e `audit/latest/`, 92 arquivos) com `secrets-scan.txt` vazio (0 bytes) nos dois. Thumbs `assets/*.webp` somam ~2,9 MB. `tsconfig.tsbuildinfo` (189 KB) versionado. Sem `.dockerignore`: o `Dockerfile` faz `COPY . .` incluindo `.git`, APK e o HTML de 19 MB.
10. **Headers de segurança não chegam ao site real:** `public/_headers` (CSP etc.) só vale no Cloudflare Pages; o GitHub Pages ignora `_headers`/`_redirects`. A CSP ali ainda permite `unsafe-inline`/`unsafe-eval` e domínios ngrok — resíduo de desenvolvimento. O README promete "security headers" que o site em produção não recebe por essa via.

## 4. Divergências README × código (além das já registradas na fusão)

| Claim | Realidade no repo |
|---|---|
| README: estrutura `apps/ services/ blockchain/…` como "wider codebase" | Omite `src/` (o Next completo), `nexastream-validator/`, `nexastream-godaddy-live.html` (19 MB), `audit/` duplicado e as 6 páginas legais na raiz |
| README: "JWT with expiration, password hashing, prepared statements, restrictive CORS, rate limiting, upload validation and security headers" | Verdadeiro só em partes de `services/core`/`auth`; Worker tem CORS `*`, senha ≥6, sem rate-limit evidenciado; headers não aplicados no Pages |
| README: assinatura de canal 50/50 na tabela de economia | Não implementada na SPA (fusão §5.1) nem evidenciada no Worker/serviços como checkout |
| README: APK v2.0 66.419 bytes, SHA-256 `a8da82ad…f13d`, `com.nexastream.app` | **Confere** com o arquivo do repo (verificado nesta auditoria) |
| README: `index.html`/`watch/index.html` byte-idênticos + GoatCounter | **Confere** (hash idêntico; tag presente na linha 7401) |
| README: "not on Google Play" (APK sideload) | O APK sideload não está, mas o produto está na Play desde 19/12/2026 (`com.rork.nexastream` 1793798623) — texto induz a erro; idem `index.html:620` |
| README/DEPLOYMENT: Node 18+/20, Worker v2.0/v3.0/v3.1 | `workers/api/package.json` diz `2.0.0`; DEPLOYMENT fala v3.0/v3.1; workflows usam Node 20 e 22 misturados; `wrangler` `^3.0.0` no pacote × `npm install -g wrangler` (última versão) no workflow |
| `apps/web/README.md` | Boilerplate do create-next-app (Geist/Vercel), sem relação com o projeto |
| `registry.json` | Catálogo demo de 2026-08-19 (Sintel etc.) servido na raiz e duplicado em `public/`, `apps/site/public/`, `apps/web/public/` |
| Licença | README admite não haver `LICENSE` — correto, mas `contracts/package.json` etc. declaram `"license":"ISC"` sem arquivo de licença: inconsistência jurídica menor |

## 5. Segredos expostos (sem reproduzir valores)

Varredura por padrões (chave privada PEM, AWS, GitHub token, JWT, atribuições `secret/password/token/api_key` com valor longo, Bearer hardcoded) em todo o HEAD, excluindo binários e lockfiles:

- **Nenhum segredo real encontrado no HEAD.** Achados foram: endpoints OAuth públicos (`index.html:4791-4794`), fixtures de teste (`services/auth/test.js`, já allowlisted no `.gitleaks.toml`), placeholder em `apps/site/src/app/api/page.tsx:72`.
- `.env.example`: `JWT_SECRET` é placeholder instrucional (57 chars, texto de "gere/troque"), não um valor utilizável — mas o formato convida a copiar e colar; melhor deixar vazio com comentário.
- `ngrok.yml`: `authtoken` é placeholder. `wrangler.toml` (raiz e `workers/api/`): sem segredo no HEAD; contêm identificadores de conta D1/R2 (normais em config pública, mas confirmam que o Worker foi provisionado).
- **Histórico:** o vazamento do commit `a506afc` (P0-5) permanece acessível no histórico público. Reescrever histórico de repo público já clonado não resolve; a mitigação é rotação/nunca reutilizar — já registrada na memória do projeto.
- `.gitignore` cobre `.env`, `contracts/.env`, carteiras Nano (`database/nano-treasury.json` etc.) e `.dev.vars` — bom; mas não cobre `*.pem`/`*.key`/`id_rsa*` nem `run/` de todos os serviços (cobre `run/` na raiz). `AGENTS.md` alerta que `database/nano-treasury.json` contém seed — confirmar que nunca foi commitada (não está no HEAD).

## 6. Inventário por área

- **Raiz/produção:** SPA + `watch/` + 6 páginas legais (`child-safety`, `community-guidelines`, `privacy`, `terms`, `delete-account`, `support`) + `CNAME` + `robots.txt` (Allow all + sitemap) + `sitemap.xml` (9 URLs) + `video-sitemap.xml` (14) + `manifest.json` (ícone aponta `/public/icon.svg`, caminho que no Pages resolve para a pasta `public/` do repo — verificar) + verificações Google/Bing + `.well-known/security.txt` (válido até 2027-12-16, contato via GitHub advisories) + `SECURITY.md` (bom, sem bug bounty prometido) + APK v2.0.
- **`apps/site` (23 arquivos):** portal Next exportável + HTMLs legados em `public/` que duplicam conceitos da SPA (dapp/feed/watch/nst/publish) com claims antigos ("em testnet", pt-BR). Não é o site oficial.
- **`apps/web` (20 arquivos):** quebrado (P0-2); `app.js`/`index.html` são um cliente estático órfão.
- **`src/` (41 arquivos):** Next completo da raiz (categorias, shorts, studio, dao, nano, nft, swap, mainnet, mod, kpi…) com Clerk (`src/components/ClerkProvider.tsx` lê `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`) e API no Worker. É um **segundo produto** com economia Nano/NFT/swap que contradiz o modelo atual (NXST, crypto-only EVM) — candidato a arquivamento, não a deploy.
- **`workers/api` (7 arquivos):** Worker+D1(13 tabelas)+R2, upload presigned/proxy com Range, recompensa NST por seeding (linha 813: "1 NST per 10MB") — token de teste com emissão por upload, sem teto global evidenciado; não expor como dinheiro.
- **`services/` (57 arquivos, 25 pastas):** core (512 linhas, o mais sério: allowlist CORS, rate-limit, JWT obrigatório), auth/videos (Express), chain/explorer (claim mainnet falso), content/social/reco/dao/nft/swap/bounty/mainnet/monitor (arquivo único cada), nano/nano-settle (Nano, fora do modelo atual), patronage/payments (ledger), live/moderation/kpi/analytics (`.cjs`), explorer/kpi/payments/search/users sem entrypoint. Portas 3001–3024 com colisões potenciais (3008 em blockchain/node e services/chain; 3013/3014/3018 repetidas).
- **`blockchain/` (2 arquivos, 85 linhas):** brinquedo em memória com claim de mainnet auditada (P0-4). Não é a NexaStream Chain Cosmos (que vive fora deste repo).
- **`p2p/` (6 arquivos):** `p2p.js` (76 linhas), seeder WebTorrent (15 linhas, sem dependência declarada), discovery Rust (41 linhas, `Cargo.toml` sem dependências). O P2P real do produto é o da SPA; isto é protótipo.
- **`sdk/` (6 arquivos):** JS (25 linhas), `nexastream.mjs` (42), Python (22) — wrappers finos para serviços locais (`/api/chain/mainnet-gate`), sem testes nem publicação evidenciada.
- **`contracts/`:** `NSTRegistry.sol` (30 linhas) + `dao.js`/`nft.js` mínimos; o RevenueSplitter citado no README/site não está aqui como artefato deployável auditado.
- **`database/`:** três schemas divergentes (`schema.sql`, `init.sql`, Worker `schema.sql`) + OrbitDB órfão. **`monitoring/`:** 3 scripts Python. **`infrastructure/`:** Dockerfile/compose duplicados dos da raiz. **`docs/`:** 20 documentos, vários de eras anteriores (Nano, bridge, DR drill, zero-cost 24x7) sem marcação de obsolescência. **`scripts/`:** 30 arquivos, incluindo geradores de milhares de páginas SEO (`generate-3500-pages.sh` etc.) — risco de spam de páginas se executados/publicados.
- **`nexastream-validator/` (37 arquivos):** a parte mais honesta e coerente do repo (status zero-primeiro, instaladores por plataforma, `SHA256SUMS` de binários `nxstd-*` que **não estão no repo** — hashes sem artefato correspondente aqui; conferir contra os releases).
- **Android:** nenhum `AndroidManifest.xml`, Gradle, Kotlin ou Java no repo. Só o binário `nexastream-app.apk` (v2.0 sideload). O fonte do app Play (Rork) e do app-website 2.2.0 **não estão neste repositório** — a fusão não pode ser executada a partir daqui.

## 7. Histórico git recente e processo

Últimos commits da main (clone público): `5e15567` (19/12, páginas Play safety) ← `a5a1707`/`a054506` (16/12, remoção da oferta de aquisição) ← `ffdaf0f`/`0365212`/`be15dfe`/`f65ac15`/`a66bb79` (publicação e remoção do aviso de venda via workflow temporário + `.tmp-publish/index.html.gz`) ← `ffa1fa0`/`59696c3`/`b805a70`/`9dc9910` (lote 1 de segurança via tarball + workflow temporário) ← `f53303b` (validator network) ← `a506afc` (remoção do JWT_SECRET vazado) ← workflows/tarballs temporários semelhantes.

Padrões preocupantes:
1. **Publicação por workflow temporário + tarball:** repetido pelo menos 4 vezes em 16/12. Cada workflow temporário com permissão de escrita é superfície de ataque e deixa o histórico ilegível; o conteúdo publicado não passa por PR/CI (que já está quebrado).
2. **14 branches remotas** (`master`, `phase-0-foundation`, `phase1/signaling-upload`, `feat/global-i18n-ollama`, `feat/mainnet-production-gate`, `production-hardening-2026-08`, `release/v1.0-brutal`, `rust-mainnet-setup`, `vibe/security-and-honest-financials-…` etc.) sem evidência de proteção de branch — a memória do projeto registra branch protection/CodeQL aguardando código sudo do dono. Sem isso, qualquer push direto na main publica no Pages.
3. Commits de "temp:" e uploads via web ("Add files via upload", `95082d9`) misturados com commits de segurança — sem convenção nem revisão evidenciada.

## 8. Ordem recomendada de correção (antes de qualquer release novo)

1. **Travar a rota de publicação:** gatear `deploy-cloudflare.yml` e `deploy-site.yml` (como o Vercel), apagar `apps/web/.github/`, declarar no README/DEPLOYMENT que a produção é GitHub Pages/raiz. Ativar branch protection quando o dono fornecer o código sudo.
2. **Remover o seed demo do pipeline** (`deploy-api.yml`) e limpar os registros demo do D1 se existirem; health-check que falha de verdade.
3. **Neutralizar claims falsos:** rotular `blockchain/`, `services/chain`, `services/mainnet`, `src/app/mainnet|nano|nft|swap` como experimento/testnet local ou mover para `archive/` fora do caminho de deploy; corrigir o teste que exige `mainnet`.
4. **Escolher um frontend Next ou nenhum:** arquivar `apps/web` quebrado e decidir `src/` × `apps/site`; CI passa a buildar o escolhido (ou só validar a SPA) e a rodar `tests/smoke.sh` + testes existentes.
5. **Reescrever `DEPLOYMENT.md` e `AGENTS.md`** para descrever a produção real; marcar docs Nano/bridge/DR como históricos.
6. **Higiene:** remover `nexastream-godaddy-live.html` (19 MB) e a duplicação de `audit/` do caminho publicado, `.dockerignore`, tirar `tsconfig.tsbuildinfo` do versionamento, fixar actions por SHA e fazer `security.yml` bloquear (gitleaks + audit sem `|| true`).
7. **Segredos:** `JWT_SECRET` novo fora do repo para qualquer backend; `.env.example` sem valor; nunca reutilizar o vazado.
8. Só então executar as fases da fusão (identidade/catálogo/dinheiro) sobre **uma** base declarada.

## 9. Não verificado nesta auditoria

Status real dos runs de Actions e das configurações do repo (Pages source, branch protection, secrets existentes); se o Worker/D1/R2 estão deployados e com seed aplicado; conteúdo byte a byte do site ao vivo contra este HEAD; binários `nxstd-*` dos releases contra `SHA256SUMS`; dependências vulneráveis (sem executar `npm audit`); comportamento em runtime de qualquer serviço (auditoria foi leitura de código, sem execução, por desenho e por segurança).
