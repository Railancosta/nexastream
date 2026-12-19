# NEXASTREAM FUSION — Arquitetura Unificada e Plano de Migração (Fase 1)

**Data:** 19 de dezembro de 2026 · Base: `AUDITORIA_FUSION.md` e `MATRIZ_FUNCIONALIDADES.md` (mesma pasta).
**Restrições do dono:** custo zero de infraestrutura para o dono (sem servidor/CDN/banco pagos), núcleo P2P, 50/50 sem fundo de 10%, Premium US$ 2,50/mês, crypto-only no produto (conflito Play Billing a decidir), inglês/USD, 156 sistemas, NXST sem mainnet/listagem/liquidez (US$ 0), nunca simular dinheiro, nunca custodiar seed/chave privada, nada publicado/enviado sem autorização expressa.

---

## 1. Decisão de arquitetura: híbrido agora, nativo seletivo depois

**Recomendação: manter o híbrido (website como produto único + shell Android WebView) como plataforma oficial imediata, e adicionar nativo apenas onde o WebView comprovadamente não entrega (live WebRTC, notificações, mesh). Não reescrever nativo completo agora.**

Justificativa, a partir da auditoria:
- O website já concentra quase tudo que é visível (feed, Shorts, Studio, carteira, Premium, Marketplace, OS Universe, páginas legais) e é atualizado sem passar por revisão de loja. O app-website 2.2.0 já existe, compilado e verificado, com mesmo pacote/logo da ficha Play.
- O app antigo nativo concentra o que o site não tem: contas globais, live WebRTC, moderação server-side, Studio/Admin no backend. Mas seu código-fonte **não está no workspace** (só binários ofuscados da Rork) e sua monetização (AdMob/Play Billing/payout fiat) contradiz o modelo atual. Reconstruir nativo do zero, sem equipe e sem orçamento, repetiria meses de trabalho e duplicaria regras de negócio — exatamente o que a fusão deve eliminar.
- Custo zero: GitHub Pages (site) + backend Rork já existente (`/v1`, hoje só leitura pelo site) + P2P WebTorrent entre usuários. Nenhum componente novo pago é pré-requisito das fases 2–4.

**Arquitetura-alvo (camadas):**
1. **Cliente único:** SPA do nexastream.org (site + WebView Android + desktop), responsiva, mesma identidade/regras. Shell Android mínimo e auditado (permissões com trava de origem, file chooser, fullscreen, downloads, offline, deep links).
2. **Identidade e catálogo compartilhados:** backend `/v1` existente como fonte de contas/canais/vídeos/comentários/likes/inscrições/denúncias — o site passa a **escrever** nele (hoje só lê), com autenticação forte. Dados locais atuais migram por importação assistida (exportar do navegador → conta global), nunca por descarte silencioso.
3. **Mídia P2P:** WebTorrent/WebRTC para distribuição e replicação entre usuários (seed do criador, cache+seed de espectadores), com URL HTTP do backend como fallback de disponibilidade. Limites honestos mantidos: sem seeder online, sem playback; trackers públicos são de terceiros.
4. **Dinheiro executado, não anotado:** pagamentos cripto via carteira do usuário (nunca custódia, nunca seed no servidor); split 50/50 por duas transações ou contrato splitter auditado; ledger como espelho verificável por hash, não como fonte da verdade. Ads com liquidação real registrada (ExoClick/AdMob) antes de qualquer crédito a criador.
5. **Adaptadores blockchain:** NXST entra por adaptador quando houver rede real (validadores, genesis, deploy autorizados); até lá, NST/rewards permanecem rotulados teste, sem valor, sem saque. Nenhuma tela apresenta mainnet/pool/listagem como ativos antes de confirmação independente.
6. **Segurança/moderação:** denúncia com fila server-side monitorada (backend de reports já preparado localmente, não deployado), bloqueio sincronizado, admin real restrito ao dono, 18+ coerente, páginas oficiais já publicadas.

## 2. Segurança (requisitos por camada)

- Senhas com hash forte e salt no servidor (substituir SHA-256 sem salt local); sessões com expiração e revogação; rate limiting e bloqueio após tentativas (o app antigo já anuncia 5/15min — comprovar no backend).
- Validação de entrada e escape de saída em todo conteúdo de usuário (XSS), tokens anti-CSRF onde houver cookie, consultas parametrizadas (SQL injection) no backend.
- Carteiras: só endereços públicos e assinaturas do usuário; seed/chave privada nunca sai do aparelho do usuário nem é pedida. Prevenção de transação duplicada por idempotência (hash + nonce) no ledger.
- Shell Android: `onPermissionRequest` só para origem nexastream.org (corrigir — hoje concede sem conferir); hosts externos fora do app; cleartext desligado (já está).
- Admin fora do alcance de visitante: eliminar "admin = primeiro cadastro do navegador" e telas de deploy/configuração para não-dono.
- LGPD/privacidade: páginas já publicadas devem continuar verdadeiras após cada fase (GoatCounter, ExoClick, CoinGecko, trackers/peers e exposição de IP declarados); exclusão de conta local + servidor funcionando de ponta a ponta.
- Auditoria financeira: todo crédito a criador rastreável a receita real liquidada (hash on-chain ou relatório de ads), nunca a estimativa.

## 3. Plano de publicação (Google Play)

Estado em 19/12/2026: versão Rork 1793798623 (1.0) **publicada**, Produção 100%, 178 países/regiões, classificação 12 anos. App-website 2.2.0/1793798624 pronto e verificado, **upload recusado por certificado diferente** (chave ativa é da Rork; reset anterior foi cancelado para publicar no mesmo dia).

Caminho, nesta ordem:
1. **Decisão do dono: solicitar novo reset da upload key** para a chave própria. Efeito conhecido do episódio anterior: Google impõe espera da ordem de ~2 dias com uploads bloqueados; a versão publicada continua no ar durante a espera.
2. Durante a espera: corrigir o shell (trava de origem câmera/mic, upload múltiplo/câmera, download autenticado, offline/deep links), testar em aparelho real (Galaxy A17 do dono), revisar Data Safety, classificação etária (18+ × 12 anos atual), separação de conteúdo adulto e textos da ficha.
3. **Decisão do dono: Play Billing × crypto-only.** Opções honestas: (a) Premium/assinaturas dentro do app via Play Billing (taxa do Google, quebra crypto-only no app); (b) app sem venda de bens digitais dentro dele (Premium só no site, app apenas reconhece status — risco de política a validar); (c) manter Pro via Play e Premium crypto no site como produtos distintos e rotulados. Nenhuma opção deve ser implementada sem essa decisão registrada.
4. Com a chave ativa: upload do AAB (versionCode maior que qualquer já enviado), lançamento em Produção para os mesmos 178 países/regiões, notas de versão honestas, envio para revisão somente com autorização expressa. Aprovação e prazo são do Google — nunca prometer data.
5. Pós-publicação: monitorar crashes/reviews, confirmar que usuários do app antigo entendem a troca (contas/vídeos do backend continuam acessíveis pelo catálogo unificado — pré-requisito da Fase 3 antes de aposentar telas nativas).

## 4. Fases de implementação e critério de aceite

### Fase 2 — Ponte publicada e verdade no produto (imediata)
- Reset da upload key (decisão do dono) + correções do shell Android + teste em aparelho real.
- Correções de claims do site: assinatura de canal (construir ou retirar o claim), "no analytics" × GoatCounter, desktop "BLOCKED", "not on Google Play", caption 133→156, idade 18+ coerente.
- Denúncia: teste marcado recebido em founder@nexastream.org e rotina de monitoramento definida (responsável, backup, escalonamento CSAE).
- **Aceite:** app-website publicado na Play (ou recusa do Google documentada com motivo), nenhum claim central sem função correspondente, report de teste confirmado recebido.

### Fase 3 — Identidade e catálogo únicos
- Site escreve no backend `/v1` (conta global, canal, upload registrado, comentários, likes, inscrições, bloqueios, denúncias) com auth forte; importação assistida dos dados locais existentes.
- Canais do backend ganham página/inscrição no site; contadores únicos; categoria no payload; magnet/CID usados pelo player com fallback HTTP.
- Login social/SIWE/passkey configurados pelo dono no servidor, funcionais para visitante.
- **Aceite:** mesma conta e mesmo vídeo visíveis e interagíveis no site e no app, em dois dispositivos diferentes, com testes documentados; nenhum dado local existente perdido sem aviso.

### Fase 4 — Dinheiro executado
- Assinatura paga de canal com preço do criador e split 50/50 executado; gorjeta/Premium com split real (2 tx ou splitter); pool Premium distribuído por watch time real.
- Ads: liquidação ExoClick/AdMob integrada ou manual rotulada com relatório; remover unidade AdMob de teste; crédito a criador só após receita liquidada.
- Decisão Play Billing executada conforme Fase 2/§3.3; payout no trilho decidido, com histórico verificável.
- **Aceite:** transação de teste de ponta a ponta (pagar → split → saldo do criador → saque) com hashes conferíveis; receita de ads de um ciclo real creditada e auditável; nenhum saldo simulado exibido como real.

### Fase 5 — Live e nativo seletivo
- Live WebRTC real no cliente único (transmitir/assistir/chat/moderação), reaproveitando sinalização `/v1/lives/ice`; preview local aposentado.
- Notificações reais (push ou polling rotulado); deep links/App Links; mesh Wi-Fi apenas se houver demanda comprovada.
- Recomendações v1: ranking transparente (recência + engajamento real), medido, sem prometer paridade com YouTube/TikTok.
- **Aceite:** live entre dois aparelhos reais com chat e moderação testados; recomendação ordenando melhor que cronológico em teste cego simples documentado.

### Fase 6 — NXST quando houver rede
- Somente com validadores voluntários, genesis, chaves do dono e autorização de deploy: adaptador NXST para gorjetas/assinaturas/Premium, DEX e governança reais; NST de teste aposentado com comunicação clara.
- **Aceite:** mainnet independente confirmada (explorador, validadores de terceiros, transações reais) antes de qualquer tela dizer "ativo"; até lá, status honesto US$ 0.

## 5. Testes e validação (transversal)

Automatizar onde possível e registrar resultado por recurso com o status da matriz (testado / não testado / parcial / infra / externo / não implementado): cadastro/login/recuperação, navegação, playback (HTTP e P2P entre dois dispositivos), upload, Shorts, busca, comentários, likes, inscrições, Studio, carteira (só leitura + assinatura do usuário), pagamentos/split/saque, Premium/assinatura de canal, Marketplace, DAO rotulada, denúncia/bloqueio/exclusão, responsividade e aparelho Android de entrada, segurança (authz do Admin, isolamento entre usuários, XSS em conteúdo de usuário). Nenhuma proteção ou recurso é anunciado antes de exercitado de ponta a ponta.

## 6. Riscos e decisões pendentes do dono

1. Reset da upload key agora ou depois (bloqueia uploads durante a espera; sem ele, dependência permanente da Rork para publicar).
2. Play Billing × crypto-only (§3.3) — afeta Premium, assinatura de canal e Pro.
3. Backend Rork como fonte oficial de contas/catálogo (dependência de terceiro, custo e limites a confirmar) × manter local-first puro (sem sincronização, contra a fusão).
4. Trilho de payout a criadores (crypto-only × fiat manual existente no app).
5. Aposentar telas nativas do app antigo (Studio/Admin/NST/rewards) somente após paridade comprovada no cliente único — usuários atuais não podem perder acesso a contas/vídeos/saldos de teste sem comunicação.
6. Conteúdo adulto: separação comprovável na experiência Play e coerência 18+ em termos, cadastro, upload, comentários, live, monetização e classificação.
7. Moderação server-side: deploy do backend de denúncias já preparado exige decisão sobre conta/hostname, segredos, retenção e escalonamento legal.

## 7. Fase 2 recomendada (próximo passo único)

**Solicitar o reset da upload key e, em paralelo, corrigir shell + claims + teste de denúncia**, para publicar o app-website como a experiência oficial única na Play. É o passo que destrava todos os outros: sem chave própria, nenhuma atualização futura do produto unificado entra na loja sem depender da Rork; e sem claims verdadeiros, a revisão do Google e a confiança do usuário ficam expostas. As decisões §6.2–§6.4 devem ser registradas antes da Fase 4, não bloqueiam a Fase 2.
