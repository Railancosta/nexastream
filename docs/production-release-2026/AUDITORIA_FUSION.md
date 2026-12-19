# NEXASTREAM FUSION — Auditoria Integral (Fase 1)

**Data:** 19 de dezembro de 2026 · **Escopo:** somente leitura. Nada foi modificado, publicado, enviado ou resetado nesta auditoria.
**Fontes:** website oficial https://nexastream.org/ (fetch de texto ao vivo + cópia local vigente), app Android publicado `com.rork.nexastream` versão Rork 1793798623 (1.0) — APK antigo local `~/workspace/user/files/MeshBrasil_1_fj1y.apk` e AABs locais inspecionados com aapt2/apksigner/strings do DEX —, fonte do app-website em `~/workspace/nexastream-android-app/` e memória do projeto.

**Regras do dono preservadas nesta auditoria:** domínio oficial nexastream.org; produto em inglês internacional e USD; divisão 50/50 sobre todos os lucros, sem fundo de 10%; Premium opcional US$ 2,50/mês, pagamentos crypto-only (conflito com Play Billing registrado); núcleo P2P de custo zero para o dono, com limites honestos; catálogo de 156 sistemas; NXST sem mainnet, sem listagem, sem liquidez, valor US$ 0; nunca simular saldo/pagamento como real; nunca pedir seed/chave privada; nenhum deploy/publicação/reset/upload sem autorização nova.

**Legenda:** `[REAL-EXT]` serviço externo real · `[BACKEND]` backend Rork `/v1` · `[LOCAL]` só neste navegador/aparelho · `[P2P]` WebRTC/WebTorrent · `[VISUAL]` texto/estático sem função por trás.

---

## 1. Veredito executivo

As duas fontes **não são duas versões da mesma plataforma**: são dois produtos quase independentes que compartilham nome, logo e a regra 50/50.

- O **website** é uma SPA de arquivo único (GitHub Pages), local-first: contas, canais, uploads, comentários, likes, inscrições, Premium e ledger vivem no `localStorage`/IndexedDB do navegador de cada visitante. Pagamentos cripto via carteira injetada são reais; o 50/50 fora do Marketplace é **contábil (ledger local)**, não executado on-chain. O feed do backend Rork é consumido somente-leitura.
- O **app antigo (publicado hoje na Play)** é nativo Kotlin/Jetpack Compose, totalmente acoplado ao backend `https://mesh-brasil-backend.rork.app` (contas globais, feed, live WebRTC, Studio, Admin, rewards), monetizado por **AdMob + assinatura Pro via Play Billing/RevenueCat + payout fiat manual** — o oposto do crypto-only do site. A única "cripto" dele é o NST de teste, sem valor. Ele **não conhece nexastream.org**.
- O **app-website 2.2.0/1793798624** (WebView do site, mesmo pacote/logo, já compilado e verificado localmente) é a ponte imediata, mas está **bloqueado pela upload key da Rork**: a tentativa de upload de 19/12/2026 foi recusada pelo Console por certificado diferente. Sem reset da chave (com espera imposta pelo Google), ele não entra na Play.

Lacunas estruturais que a fusão precisa resolver, nesta ordem: (1) identidade/contas e conteúdo não sincronizam entre site, app e dispositivos; (2) assinatura paga de canal — claim central do site — **não existe no código**; (3) 50/50 não é executado on-chain em gorjeta/Premium/Pro e receita de anúncios não é integrada (ledger de ads é sempre US$ 0); (4) conflito Play Billing × crypto-only; (5) incoerência etária (app antigo declara 13+, site/Play exige 18+); (6) login social do site inoperante para visitantes; (7) recomendações inexistentes (feed cronológico).

## 2. Inventário do website (nexastream.org)

**Cópia vigente:** `~/workspace/nexastream-play-safety-2026-12-19/repo/` (idêntica ao pacote publicado em 19/12/2026; `index.html` e `watch/index.html` idênticos, 811.343 bytes). A cópia `nexastream-remove-ai-2026-12-16/repo/` está desatualizada (sem as 6 páginas legais). O restante do repositório (Next.js, `apps/`, `contracts/`, `p2p/`, `services/`) **não é o que roda** em nexastream.org. Scripts externos: WebTorrent 2.2.1, SDK próprio, GoatCounter, Google Fonts.

**Persistência:** estado em `localStorage['nexastream_phase1_v1']`, blobs de vídeo em IndexedDB. **Nenhuma escrita no backend** em nenhum fluxo do site — só `GET /v1/feed`, `GET /v1/feed?kind=short` e `GET /v1/videos/:id`. Feed ao vivo verificado em 19/12/2026: 8 itens com `videoUrl/thumbUrl/magnetUrl/cid`; o site descarta magnet/CID/likes/comments e classifica tudo como "Entertainment" (payload sem categoria).

### 2.1 Navegação e chrome
- Sidebar com 32 itens (Home, Shorts, Upload, Subscriptions, Creator Studio, Pro, Premium, Revenue & Payouts, Go Live, Network, Blockchain, NXST Chain, Run a Validator, Wallet, Crypto prices, Explorer, Security, Mainnet, Developers, Marketplace, Ecosystem, Creator Plan, Global OS Universe, Guides, Press & Media Kit, Growth Engine, Compatibility, Notifications, My Channel, Moderation, Login providers, Profile). `[LOCAL]`
- Moderation/Login providers/Network/Mainnet ocultos para não-admin; **"admin" = primeiro usuário criado naquele navegador** — qualquer visitante é admin do próprio navegador. `[LOCAL]`
- Topbar com busca, Upload, idioma EN/PT/ES (i18n parcial; conteúdo longo só em inglês), sino, login/avatar. Bottom nav mobile. Card de download do APK e links das 6 páginas legais na sidebar.

### 2.2 Vídeos, Shorts, busca, categorias
- Home: landing estática `[VISUAL]` + chips de 11 categorias + seções "Your videos [Local]", "From the NexaStream network [Live]" `[BACKEND leitura]` e "Shared by viewers" `[P2P]`.
- Busca filtra só título/canal do que já está carregado; não consulta backend, descrição ou tags. `[LOCAL]`
- **Recomendações: não existem.** Feed por data decrescente; "Up next" = 10 mais recentes. Nenhum algoritmo estilo YouTube/TikTok no código.
- Watch: player nativo, like/share/report/block/delete (dono local), comentários, SHA-256/CIDv1 com "Copy CID" (só local), deep link `/watch?v=<id>` funcional, embed/oEmbed no cliente. Playback de blob local, URL do backend ou swarm P2P. Views só locais.
- Shorts: feed vertical com autoplay por IntersectionObserver, like/comentários/share/report — tudo `[LOCAL]`, mesmo em Short vindo do backend. Sem inscrição nem link de canal no Short.
- Upload: exige login+canal locais; chunks de 1 MB com SHA-256, CIDv1 real, <60s vira Short, blob no IndexedDB do próprio navegador. **Nada sobe para servidor**; outro visitante só vê se o nó P2P estiver semeando. Sem thumbnail customizada, transcodificação ou moderação prévia. `[LOCAL]`
- Likes/comentários/inscrições: `[LOCAL]`. Canal do backend não é inscrevível (sem página de canal, sem botão Subscribe). Canal próprio sem campo de preço de assinatura. Perfil com badges, bloqueados, reports e **Delete this local account** funcional (apaga dados locais + blobs).

### 2.3 Creator Studio, receita, Pro
- Studio: métricas de 14 dias a partir de eventos locais; editar título/descrição/categoria. `[LOCAL]`
- Revenue & Payouts: totais por fonte, pool Premium por watch time, pedidos de saque aprovados/pagos por registro manual com hash informado — **contabilidade local, não transferência executada**. `[LOCAL]`
- Pro: pagamento **real on-chain** (ETH/USDT/USDC/DAI) para a carteira do dono, valor livre; ativa badge local; ledger anota 50/50. Sem benefício funcional além do badge. `[REAL-EXT + LOCAL]`

### 2.4 Carteira, gorjetas, Premium, preços
- Pagamentos via `window.ethereum`, contratos ERC-20 reais (ETH/USDT/USDC/DAI); preços via CoinGecko, rotulado honestamente. `[REAL-EXT]`
- Gorjeta: paga **100% para uma carteira só**; o 50/50 é anotação no ledger, sem segunda transação nem split on-chain.
- Premium US$ 2,50/mês: constantes reais no código ($2.50 / $1.25 dono / $1.25 pool); pagamento único real, sem auto-renovação; ativa 30 dias no localStorage; benefícios reais: pula ads + badge + alocação contábil do pool. O texto admite split em ledger e payout manual.
- **Assinatura paga de canal: não implementada** (ver §5.1).
- Wallet: carteira injetada (saldo/envio reais via RPC público) + carteira do app gerada no navegador (BIP39/BIP32, chave cifrada PBKDF2+AES-GCM) com NST de testnet local e faucet. Blockchain/Explorer/Security são chain local no navegador, rotulada sem valor. `[LOCAL]`
- Crypto prices: top 1.000 via CoinGecko. `[REAL-EXT]`
- Mainnet (só admin local): dashboard Ethereum + fonte/ABI do RevenueSplitter + deploy via carteira injetada. Estado: **não deployado**.

### 2.5 Marketplace, P2P, DAO, Developers
- Marketplace: "promotion slot" em ETH; compra faz **duas transações reais 50/50** (único split on-chain do site) ou uma ao RevenueSplitter se deployado. Listagens vivem no localStorage — comprador e vendedor precisam do mesmo navegador. `[LOCAL + REAL-EXT]`
- Network/P2P Core: nó WebTorrent com trackers públicos de terceiros, semear vídeos locais/cacheados, auto-cache+seed de vídeo do backend, catálogo gossip, replicação com verificação SHA-256, sinalização manual copia/cola. Código real; descoberta depende de trackers e peers simultâneos; relay público de broadcast não deployado (o texto admite). `[P2P]`
- Ecosystem/DAO: propostas/votos ponderados por NST da chain local, voto assinado — tudo `[LOCAL]`, rotulado testnet. Partnerships: nenhum parceiro.
- Developers: docs `/v1/*`, playground chamando backend real, chaves de API locais (só hash), webhooks HMAC, embed/oEmbed, SDK JS. Gateway público com enforcement de chave não existe (admite).

### 2.6 Global OS Universe, contas, segurança infantil
- OS Center: catálogo conferido no código **156 exatos** (7+75+51+23), busca/autocomplete, categorias, detalhe com links oficiais, comparar, favoritos locais, recomendador rule-based, avisos de checksum/perda de dados e de que download gratuito nunca exige cripto. Diretório de links — não hospeda nem instala SO.
- Conta local: username+senha com SHA-256 **sem salt**, confirmação 18+ obrigatória, sessão local; recuperação com código exibido na própria tela (e-mail não conectado).
- Sign-in hub: SIWE/Ethereum e Passkey funcionam localmente; Google/Microsoft/X/Discord/Facebook/GitHub implementados, mas os client IDs ficam no localStorage de quem configurou — **para visitante comum, todo login social nasce "pending"**. Apple e Phone/SMS pendentes por desenho.
- Denúncia sem login (motivo Child safety/CSAE primeiro), protocolo `NXREP…`, cópia local + `mailto:` para founder@nexastream.org — entrega só se o usuário enviar no app de e-mail. Sem endpoint de denúncia. Bloqueio persistente local (conta+dispositivo). Moderação só sobre conteúdo local; admite não remover conteúdo do backend.
- 6 páginas legais/suporte de 19/12/2026 linkadas (child-safety, community-guidelines, privacy, terms, delete-account, support), contato founder@nexastream.org. NXST/Validator: texto honesto (sem mainnet/listagem/liquidez, 0 voluntários, NXST US$ 0), sem função transacional.
- Go Live: preview local com câmera + gravação + chat local, rotulado "not a public broadcast", viewers fixo em 0. Notificações locais, sem push server.
- Downloads: APK v2.0 (hash confere com o arquivo do repo; pacote `com.nexastream.app`, diferente do pacote Play) e Desktop Linux/Windows via GitHub Releases (não assinado, Windows não testado, sem macOS).
- Ads ExoClick (Site ID 1122964, zonas preroll/midroll/shorts/banner/native): requisições VAST reais, Premium pula breaks, fallback Marketplace/house promo rotulada; **impressão loga receita US$ 0** — sem integração com relatório/payout do ExoClick. GoatCounter ativo e declarado na Privacy.

## 3. Inventário do app Android antigo (publicado)

### 3.1 Identidade
- Pacote `com.rork.nexastream`, label NexaStream, minSdk 24, targetSdk 36, logo triangular colorido (foreground byte-idêntico ao do app-website; fundo `#0a0710`).
- APK antigo versionCode 1; AAB 1793798622 (recusado em 05/11/2026 por padrões de segurança infantil inválidos); **AAB 1793798623 publicado em 19/12/2026, Produção 100%, 178 países/regiões, classificação 12 anos/Linguagem Imprópria, 10+ downloads**.
- **Os três artefatos têm o `classes.dex` byte-idêntico**: a recompilação Rork só mudou o versionCode, não o app.
- Assinatura: `CN=Rork Kotlin Play Upload` (cert SHA-256 `bc082cb3…99c`) — a chave é da Rork, não do dono. Play App Signing ativo.
- Nativo Kotlin/Jetpack Compose, single-activity, deep link de auth do projeto Rork, código ofuscado (modelos `data.*` e estados de UI sobrevivem). WebRTC nativo (`libjingle_peerconnection_so.so`, 4 ABIs — maior parte dos 48 MB). Sem Firebase/FCM (notificações por polling/WorkManager — inferência).
- 17 permissões, incluindo câmera/mic, foreground service câmera/mic, multicast Wi-Fi, BILLING, AD_ID/AdServices. Componentes próprios: `MainActivity` e `LiveService`; resto é SDK (AdMob, Play Billing 8.3.0, RevenueCat, WorkManager, Room).

### 3.2 Telas e recursos (evidência: strings/modelos/endpoints no DEX)
Feed longo + Shorts vertical, busca (vídeos/canais/#tags), canal/inscrição, player (ExoPlayer; `videoUrl/thumbUrl/shareUrl/magnetUrl/cid`), comentários/curtidas, upload (textos divergentes "até 1 GB" × "Máx. 300 MB nesta fase"), **live WebRTC transmitir+assistir** com relay entre espectadores (inferência dos textos), chat/moderação de live, auth e-mail/senha + Google (bloqueio após 5 senhas erradas), perfil/exclusão de conta, notificações, denúncia/bloqueio/moderação (auto-hide com 3 denúncias), **Creator Studio** (métricas 14 dias), **ganhos do criador** com método de payout, **rewards em pontos**, **carteira NST de teste** (faucet, envio, blocos), **NexaStream Pro** (assinatura Google Play, "sem anúncios"), **Admin completo dentro do app** (usuários, vídeos, denúncias, receita, payouts, liquidação de ads, eventos/alertas), mesh P2P local Wi-Fi (multicast/NSD/Wi-Fi Direct, replicação com SHA-256), i18n remoto e consentimento de anúncios. Textos de roadmap (Fases 1–6, DAO, marketplace, desktop) são informativos, não funcionais.

### 3.3 Backend inferido
- Base única `https://mesh-brasil-backend.rork.app`; **nenhuma referência a nexastream.org**. Endpoints `/v1`: auth (register/login/google/forgot/reset/find-email/logout), me (+delete/blocks/subscriptions/notifications), videos/feed/channels/users/comments/reports, live/lives (+`/lives/ice` — ICE vem do backend), studio, earnings (+method), rewards, ads/impression, billing/sync, nst (wallet/status/faucet/send/link/blocks), config, i18n, events, diagnostics, health e admin completo. Auth por token Bearer; sem evidência de refresh token.
- **Real:** vídeos/canais/feed retornaram conteúdo real em verificação de 03/12/2026 (`/v1/lives` vazio; `/v1/config/app` "Rota não encontrada"). **Não reverificado nesta auditoria** além do feed lido pelo site.
- **Teste assumido:** NST ("token de teste… sem valor, nunca vendido", faucet 100/dia, 3 validadores nos servidores, mainnet bloqueada) e rewards ("pontos de teste, não são dinheiro, não podem ser sacados", 50/50 em pontos).
- **Ganhos/payout:** desenho real, execução manual — admin lança quanto o AdMob depositou no mês (`/v1/admin/ads/settle`) e só então 50% é dividido por impressões. Payout prometido via PayPal/Wise/Payoneer/banco/PIX/UPI/carteira móvel acima de mínimo. Sem evidência local de payout já pago.
- Admin no app do usuário, protegido presumivelmente por flag no backend (não verificável sem conta).

### 3.4 Monetização e conflito crypto-only
- AdMob real configurado (app ID e unidade do publisher no manifesto/DEX) **ao lado da unidade de teste do Google** — risco de anúncio de teste em produção ou vice-versa. Impressões marcadas como teste no backend.
- Play Billing + RevenueCat completos: produto "Assinatura NexaStream Pro (Google Play)", mensal/anual, cancelamento pela Play, sync em `/v1/billing/sync`. Painel RevenueCat em 06/12/2026: **0 assinaturas, US$ 0 MRR**. Preço do Pro vem da Play/RevenueCat — não é o Premium US$ 2,50 do site.
- **Conflito direto:** o binário publicado monetiza por trilhos fiat/Google (cartão via Play, AdMob, payout PIX/PayPal) enquanto o site declara crypto-only; e o app-website crypto-only esbarra na exigência de Play Billing para bens digitais dentro do app.

### 3.5 App-website 2.2.0/1793798624 (ponte pronta, bloqueada)
Shell WebView mínimo sobre https://nexastream.org/: mesmo pacote/logo, targetSdk 36, 6 permissões, upload/câmera via file chooser, fullscreen imersivo, downloads via DownloadManager, só nexastream.org fica no app, voltar preditivo, tela offline com Retry. Todo o resto é o site ao vivo — sempre atual, sem código duplicado (14 KB de DEX contra 10,5 MB do app antigo).
Limitações lidas no código: sem nada nativo do app antigo (live, AdMob, Billing, NST, rewards, Studio/Admin, push, mesh); **`onPermissionRequest` concede câmera/mic sem conferir a origem** (a trava documentada não existe no código); upload de câmera pode devolver URI da foto; seleção múltipla não tratada; download autenticado sem cookies; sem cache offline; sem deep links; estado não salvo em rotação/morte do processo. Riscos de política: WebView "só um site", Play Billing × crypto-only, UGC/moderação, separação de conteúdo adulto, Data Safety.

## 4. Exclusivos, duplicados e pontes

**Exclusivos do website:** Global OS Universe (156), NXST Chain/Run a Validator, Premium US$ 2,50 crypto, gorjetas crypto, carteira Web3 injetada + preços CoinGecko top 1.000, Marketplace de promotion slots com split on-chain, DAO local, Developers/SDK/embed, páginas legais 18+/child-safety de 19/12/2026, Desktop/APK downloads, P2P WebTorrent entre navegadores, denúncia sem login por e-mail.

**Exclusivos do app antigo:** contas globais no backend, live WebRTC nativa com relay, Studio/Admin/ganhos/rewards no backend, Pro via Play Billing/RevenueCat, AdMob nativo, payout fiat manual, mesh Wi-Fi local, notificações por polling, moderação server-side (auto-hide), exclusão de conta no servidor.

**Duplicados (mesmo conceito, implementações incompatíveis):** feed/Shorts/busca, upload, comentários/likes/inscrições, canal/perfil, Studio, "Pro/Premium", carteira (NST teste × Web3/NXST), denúncia/bloqueio, i18n, 50/50 (pontos/manual × ledger/on-chain parcial). **Não há ponte evidenciada**: contas, vídeos e saldos do app vivem no backend Rork; os do site, no navegador. Sem login compartilhado nem migração de conteúdo.

## 5. Quebrados, incompletos e claims não comprovados

1. **Assinatura paga de canal não existe** apesar de ser claim central do site ("cada criador define seu preço, 50% de toda assinatura"): sem campo de preço, checkout ou tipo no ledger. Único Subscribe é o gratuito local.
2. **50/50 não executado on-chain** em gorjeta/Premium/Pro (100% para uma carteira; split só no ledger) e **receita de ads nunca integrada** (ExoClick loga US$ 0; AdMob depende de lançamento manual). "Monetization from day one" é, no código, US$ 0 até liquidação externa.
3. **Conta/upload/comentário presos ao navegador** no site; upload "publicado" invisível para outros sem P2P com uploader online. Ressalva local-first só aparece em telas internas.
4. **Login social inoperante para visitantes**; Apple/SMS pendentes; senha local com SHA-256 sem salt; recuperação com código na tela; admin = primeiro cadastro do navegador (inclui tela de deploy de contrato).
5. **Incoerências de texto do site:** "no analytics tracker" × GoatCounter ativo; "desktop BLOCKED/não oferecido" × downloads na home; "not on Google Play" × produção ativa; caption "133-system" × 156 reais; Growth afirma ausência de sitemap/robots que existem.
6. **Backend subaproveitado pelo site:** canais remotos sem página/inscrição; likes/comments/views não sincronizam; categoria remota sempre "Entertainment"; magnet/CID ignorados.
7. **App antigo:** NST/rewards de teste sem saque; unidade AdMob de teste embutida; limite de upload divergente na UI; **idade mínima 13+** contra 18+ do site/Play; `/v1/config/app` 404 no teste de 03/12/2026; alegação embutida de "36 defesas confirmadas" é do próprio app, sem auditoria independente.
8. **App-website:** trava de origem de câmera/mic ausente; bugs de upload/download/offline do §3.5; nunca testado em aparelho real.
9. **Claims não verificáveis a partir das fontes:** smoke tests/DEX pesquisadas citados no site, binários desktop além do hash, fill/receita ExoClick, compra real do Pro, payout já pago a criador.

## 6. O que não foi verificado

Playback P2P entre dois navegadores/dispositivos reais; escrita/autenticação/moderação do backend Rork e estado atual de contas/saldos (última verificação ampla: 03/12/2026); live WebRTC, mesh Wi-Fi, upload/player do app em aparelho; compra/restauração do Pro; anúncios reais AdMob/ExoClick e receita; CoinGecko/RPCs/OAuth executando; downloads Desktop instalados; recebimento de reports em founder@nexastream.org; HTML ao vivo byte a byte contra a cópia local; segurança do backend (authz do Admin, isolamento, faucet). Auditoria foi leitura de código/artefatos + fetch de texto, sem executar clientes nem acessar o Play Console.

## 7. Regras confirmadas nas fontes

50/50 sem fundo de 10% (contábil no site, em pontos/manual no app, on-chain só no Marketplace do site); crypto-only no site (nenhum checkout fiat) e o oposto no app publicado; Premium US$ 2,50 real no código do site; inglês/USD como padrão do produto; NXST honesto (sem mainnet/listagem/liquidez, US$ 0, 0 validadores); 156 sistemas conferidos; 18+/child-safety no site e nas declarações Play, contra 13+ no binário antigo.
