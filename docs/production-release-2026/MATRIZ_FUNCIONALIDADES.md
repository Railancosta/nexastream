# NEXASTREAM FUSION — Matriz de Funcionalidades (Fase 1)

**Data:** 19 de dezembro de 2026 · Base: `AUDITORIA_FUSION.md` (mesma pasta). Somente leitura; nenhum recurso foi alterado.

**Status:** `TESTADO` implementado e testado · `IMPL` implementado, não testado nesta auditoria · `PARCIAL` parcialmente implementado · `INFRA` dependente de infraestrutura · `EXTERNO` bloqueado por serviço externo · `NÃO` não implementado.
**Destino:** `MANTER` · `UNIFICAR` (uma implementação para site+app) · `MIGRAR` (trazer da fonte para a plataforma única) · `CORRIGIR` · `APOSENTAR` (com justificativa) · `DECIDIR` (exige decisão do dono).

| Recurso | Fonte | Status | Evidência resumida | Destino na fusão |
|---|---|---|---|---|
| Feed principal (longos) | Site + App | IMPL | Site: local+backend leitura+P2P, cronológico. App: `/v1/feed`, `/v1/videos` | UNIFICAR — catálogo único (backend + P2P), mesma ordenação |
| Shorts verticais | Site + App | IMPL | Site local+`/v1/feed?kind=short`; app nativo | UNIFICAR |
| Player de vídeo | Site + App | IMPL | `<video>` / ExoPlayer; blob, URL backend ou swarm | UNIFICAR — mesmas fontes (HTTP + magnet/CID) |
| Upload de vídeo/Short | Site + App | PARCIAL | Site: só IndexedDB local. App: `POST /v1/videos`, limites divergentes na UI | UNIFICAR — publicação real visível a outros (backend e/ou P2P com seed), limite único |
| Busca | Site + App | PARCIAL | Site só título/canal carregado; app `/v1/videos?q=`, `/v1/channels?q=` | UNIFICAR — busca no catálogo completo |
| Categorias (11) | Site | IMPL | Filtro client-side; backend sem categoria → tudo "Entertainment" | MIGRAR — categoria no backend e no app |
| Recomendações | — | NÃO | Feed cronológico; "Up next" = recentes | DECIDIR/CONSTRUIR — ranking simples primeiro (recência+engajamento), sem prometer "algoritmo YouTube" |
| Curtidas | Site + App | PARCIAL | Site só local; app backend; contadores não sincronizam | UNIFICAR — contador único |
| Comentários/respostas | Site + App | PARCIAL | Site só local; app `/v1/comments/` | UNIFICAR |
| Compartilhamento/deep link | Site + App | IMPL | `/watch?v=`, embed/oEmbed; app `shareUrl` | UNIFICAR — App Links para nexastream.org |
| Histórico/favoritos | Site (parcial) | PARCIAL | Favoritos só no OS Center; sem histórico de vídeos global | CONSTRUIR na conta unificada |
| Inscrições gratuitas | Site + App | PARCIAL | Site só canal local; app `/v1/me/subscriptions` | UNIFICAR |
| Perfis/página de canal | Site + App | PARCIAL | Site só local; canal backend sem página no site | UNIFICAR |
| Creator Studio/métricas 14d | Site + App | PARCIAL | Site eventos locais; app `/v1/studio` | UNIFICAR — métricas do catálogo único |
| Gerenciar vídeos (editar) | Site + App | IMPL | Site local; app backend/Admin | UNIFICAR |
| Estatísticas de inscritos/engajamento | Site + App | PARCIAL | Locais × backend, sem fonte única | UNIFICAR |
| Carteira Web3 injetada (saldo/envio) | Site | IMPL | `window.ethereum`, RPC público, ETH/ERC-20 reais | MANTER — nunca custodiar seed/chave |
| Carteira do app (BIP39 local) + NST teste | Site + App | PARCIAL | Site: chain local. App: `/v1/nst/*`, faucet, sem valor | APOSENTAR como "dinheiro"; manter só rotulado teste até NXST real |
| Endereços públicos/histórico de transações | Site | PARCIAL | Ledger local; tx reais sem explorador integrado | UNIFICAR — histórico verificável por hash |
| Gorjetas cripto | Site | PARCIAL | 100% p/ uma carteira; 50/50 só ledger | CORRIGIR — split executado (2 tx ou splitter) |
| Assinatura paga de canal (preço do criador) | — (claim do site) | NÃO | Sem campo de preço/checkout/ledger | CONSTRUIR ou retirar o claim — DECIDIR prioridade |
| Premium US$ 2,50/mês | Site | PARCIAL | Pagamento real único, 30d local, sem auto-renovação; pool contábil | UNIFICAR + DECIDIR Play Billing × crypto-only |
| Pro (assinatura Google Play) | App | IMPL | Billing+RevenueCat, 0 assinaturas/US$ 0 MRR (06/12/2026) | DECIDIR — fundir com Premium ou aposentar |
| Ads ExoClick (site) | Site | PARCIAL | VAST real; receita loga US$ 0, sem integração | CORRIGIR — liquidação/reporte reais ou claim honesto |
| Ads AdMob (app) | App | PARCIAL | Unidade real + unidade de teste embutidas; divisão manual mensal | CORRIGIR — remover unidade de teste; automatizar ou manter manual rotulado |
| Divisão 50/50 | Site + App | PARCIAL | On-chain só Marketplace; resto ledger/pontos/manual | UNIFICAR — regra única executada e auditável |
| Revenue/payouts do criador | Site + App | PARCIAL | Site registro manual local; app payout fiat manual | DECIDIR trilho (crypto × fiat) + UNIFICAR |
| Marketplace promotion slots | Site | PARCIAL | Split on-chain real; listagens só no mesmo navegador | MIGRAR — catálogo compartilhado (backend/P2P) |
| P2P WebTorrent (navegador) | Site | IMPL | Trackers públicos, seed/cache/gossip; 2 dispositivos não testado | MANTER + TESTAR — núcleo zero-custo com limites honestos |
| Mesh Wi-Fi local/replicação | App | IMPL | Multicast/NSD/Wi-Fi Direct no DEX; não testado | DECIDIR — manter nativo ou aposentar |
| Live WebRTC (transmitir/assistir) | App | IMPL | `LiveService`, `/v1/lives/ice`, relay entre espectadores (inferência) | MIGRAR — live real também no site/app-website |
| Go Live preview local | Site | PARCIAL | Câmera+gravação locais, "not a public broadcast" | SUBSTITUIR pela live real migrada |
| Chat/moderação de live | App (+local no site) | IMPL | `LiveChat`, silenciar/remover/denunciar | MIGRAR junto com a live |
| DAO/governança | Site (local) | PARCIAL | Propostas/votos NST local, rotulado testnet | MANTER rotulado; real só com NXST |
| NXST Chain/Run a Validator | Site (texto) | INFRA | Sem mainnet/listagem/liquidez, 0 voluntários, US$ 0 | MANTER honesto; integração por adaptadores |
| RevenueSplitter Ethereum | Site (código) | NÃO | Não deployado; deploy só pelo dono | DECIDIR — deploy ou split por 2 tx |
| Global OS Universe (156) | Site | IMPL | Contagem conferida; diretório de links oficiais | MANTER — corrigir caption "133" |
| Conta e-mail/senha | Site + App | PARCIAL | Site local SHA-256 sem salt; app backend Bearer | UNIFICAR — conta global única, hash forte, sessão segura |
| Login Google/social | Site + App | PARCIAL | App: Google via deep link. Site: config local, visitante vê "pending" | UNIFICAR — config do dono no servidor, não no navegador |
| SIWE/passkey | Site | IMPL | Funcionam localmente | MIGRAR para a conta unificada |
| Recuperação de conta | Site + App | PARCIAL | Site código na tela; app `/v1/auth/forgot|reset` | UNIFICAR — e-mail real |
| Exclusão de conta | Site + App | PARCIAL | Site local + página/e-mail; app `/v1/me/delete` | UNIFICAR — local + servidor, página oficial |
| Denúncia (incl. CSAE, sem login) | Site + App | PARCIAL | Site mailto manual; app `/v1/reports` + auto-hide | UNIFICAR — fila server-side monitorada (backend preparado, não deployado) |
| Bloqueio de usuário | Site + App | PARCIAL | Site local persistente; app `/v1/me/blocks` | UNIFICAR |
| Moderação/Admin | Site + App | PARCIAL | Site só local (admin=1º cadastro); app Admin completo | UNIFICAR — admin real só do dono, fora do app público ou protegido |
| Notificações | Site + App | PARCIAL | Site locais; app polling WorkManager, sem FCM | UNIFICAR — push real ou polling rotulado |
| Crypto prices top 1.000 | Site | IMPL | CoinGecko rotulado | MANTER |
| Developers/API/SDK/embed | Site | PARCIAL | Playground real; gateway com enforcement não existe | MANTER honesto; gateway é INFRA |
| i18n EN/PT/ES | Site + App | PARCIAL | Site parcial; app remoto `/v1/i18n/` | UNIFICAR — inglês padrão do produto |
| Idade mínima/child safety | Site 18+ × App 13+ | PARCIAL | Páginas 19/12/2026 × binário antigo 13+ | CORRIGIR — 18+ coerente em tudo |
| App-website WebView 2.2.0 | Novo | EXTERNO | Compilado/verificado; upload recusado por certificado | PUBLICAR após reset da upload key (decisão do dono) |
| Upload key própria | — | EXTERNO | Chave ativa é da Rork; reset cancelado em 19/12/2026 | DECIDIR — novo reset + espera do Google |
| Desktop Linux/Windows | Site (links) | IMPL | Releases não assinadas; Windows não testado | MANTER com avisos; corrigir textos "BLOCKED" |
| APK sideload v2.0 (`com.nexastream.app`) | Site | IMPL | Hash confere; pacote ≠ Play | MANTER ou alinhar pacote — DECIDIR |

**Leitura da matriz:** nada relevante precisa ser descartado por incompatibilidade total, exceto NST/rewards como se fossem dinheiro (aposentar a apresentação, manter rotulado teste) e o preview local de live (substituído pela live real). O trabalho da fusão é sobretudo **unificar identidade, catálogo e dinheiro** — hoje cada fonte tem os seus — e **executar o que já é prometido**: assinatura de canal, split 50/50 real e receita de ads integrada.
