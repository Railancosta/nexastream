# NEXASTREAM — Testes locais site/backend (Frente C)

**Data:** 19 de dezembro de 2026 · **Escopo:** cópia local de produção em
`~/workspace/nexastream-play-safety-2026-12-19/` (`repo/` = site publicado em
19/12/2026, `report-backend/` = backend de denúncias preparado, não deployado).
Nada foi publicado, nenhum push foi feito, nenhuma correção foi aplicada
(ver §4).

## ⚠️ Bloqueio de execução (leia primeiro)

Ao listar o conteúdo de `nexastream-play-safety-2026-12-19/`, o sistema
sinalizou esse resultado numa **verificação de risco de execução**. Por essa
regra, o código desse diretório **não pode ser executado/testado** (nem
`npm test`, nem `node --check` nos scripts extraídos, nem `test_package.py`,
nem `tests/smoke.sh`) sem aprovação expressa do dono para prosseguir mesmo
assim. Portanto:

- Os **21 testes do report-backend NÃO foram executados** nesta frente
  (confirmados estaticamente: 12 em `test/app.test.js` + 9 em
  `test/logic.test.js`).
- A sintaxe JS inline **não foi revalidada** com `node --check` nesta frente
  (os 20 scripts já extraídos em `scripts-check/0.js`–`19.js` de sessão
  anterior não foram executados nem checados aqui).
- Tudo o que foi feito foi **leitura estática** dos arquivos (hash, contagem,
  parsing de JSON/JSON-LD com parser próprio, conferência de links contra a
  árvore local) — nenhum código do repositório rodou.

**Para destravar**, basta o dono aprovar explicitamente rodar os comandos da
§3; eles levam segundos e não publicam nada.

## 1. Testes localizados no workspace

| Local | O que é | Executado? |
|---|---|---|
| `nexastream-play-safety-2026-12-19/report-backend/test/{app,logic}.test.js` | 21 testes Node (`node --test`), backend de denúncias não deployado | ❌ bloqueado (acima) |
| `nexastream-play-safety-2026-12-19/test_package.py` | Checks estáticos do pacote Play Safety (index≡watch, GoatCounter, 156, links legais, CSAE, idade, delete local) | ❌ bloqueado; checks equivalentes refeitos por leitura estática (§2) |
| `nexastream-play-safety-2026-12-19/repo/tests/smoke.sh` | Smoke antigo (estrutura, anti-fraud, gate mainnet, honestidade) — executa `monitoring/anti_fraud.py` | ❌ bloqueado |
| `nexastream-play-safety-2026-12-19/scripts-check/*.js` | 20 scripts inline extraídos do index para `node --check` | ❌ bloqueado |
| `nexastream-chain/tests/test_chain.py`, testes Go em `nexastream-chain/cosmos/` | Chain NXST — fora do escopo site/backend desta frente | Não rodados (outra frente) |
| `nexastream-validator-network/tests/run-tests.sh` | Validador — fora do escopo site/backend | Não rodado |
| `nexastream-android-app/`, `nexastream-desktop-app/` | Sem suíte de testes localizada (só build) | — |
| `repo/package.json` | Scripts só `dev/build/start/tunnel` (Next) — **sem script de teste do site** | — |

## 2. Verificações estáticas executadas (leitura, sem rodar código do repo)

Método: script Python próprio de leitura (hash SHA-256, regex, `json.loads`)
sobre os arquivos locais. Comando-base registrado:
`python3 - <<'PY' … pathlib/hashlib/re/json sobre repo/index.html … PY`
(três execuções, todas exit 0).

| Teste | Comando/método | Resultado | Evidência |
|---|---|---|---|
| index ≡ watch | SHA-256 de `repo/index.html` e `repo/watch/index.html` | ✅ PASS | Ambos 811.343 bytes, SHA-256 `1286a40d1955447347f1e3b27e36aa5f1a7c9f3f5aa1f40a2af1653d4d5b8940`, idênticos byte a byte |
| GoatCounter uma vez | Contagem de `nexastream.goatcounter.com/count`, `gc.zgo.at`, `data-goatcounter` no index | ✅ PASS | 1 ocorrência de cada (script nº 23, último da página) |
| 156 sistemas (texto) | Busca `156 operating systems` | ✅ PASS | Presente em meta/OG/hero/i18n EN·PT·ES (51 ocorrências de `156`) |
| 156 sistemas (catálogo real) | Contagem estática de entradas `OS_APPLE`+`OS_ROWS`+`OS_ROWS2`+`OS_ROWS3` | ✅ PASS | 7 + 75 + 51 + 23 = **156** entradas — o número anunciado bate com o catálogo |
| Páginas legais existem | Existência/tamanho dos 6 HTML | ✅ PASS | child-safety 9.203 B · community-guidelines 10.420 B · privacy 16.479 B · terms 14.507 B · delete-account 9.369 B · support 9.223 B |
| Páginas legais: canonical/dev/contato | Busca em cada página | ✅ PASS | 6/6 com canonical `https://nexastream.org/<página>`, `Ozix Play games` e `founder@nexastream.org` |
| Links legais no index | Busca das 6 URLs absolutas | ✅ PASS | 6/6 presentes no index |
| Links internos quebrados (óbvios) | Extrair `href/src` estáticos + URLs `nexastream.org/…` e conferir na árvore local | ✅ PASS | 66 refs (2 internas estáticas, 1 única); 10 caminhos absolutos (`/`, `/watch`, 6 legais, `/assets/nexastream-sdk.js`, `/nexastream-app.apk`) — **todos existem localmente, 0 quebrados** |
| Sitemap | Busca no `sitemap.xml` | ✅ PASS c/ observação | 6/6 páginas legais presentes; `/watch` ausente (esperado: é o mesmo SPA, canonical na raiz) |
| Sem oferta de venda | Regex `acquisition offer\|buy NexaStream\|US$ 250,000\|US$ 20,000` | ✅ PASS | Nenhuma ocorrência (venda cancelada em 16/12 não reapareceu) |
| Segurança Play no index | Busca de marcadores | ✅ PASS | Categoria `'Child safety / CSAE'`, checkbox `authAge`+`ageConfirmedAt`, `pfDeleteAccount`, parâmetro `?v=` do watch — todos presentes |
| JSON-LD válido | `json.loads` no bloco `application/ld+json` | ✅ PASS | Parse OK (`@context`, `@graph`) |
| manifest.json válido | `json.loads` | ✅ PASS | Parse OK (name, start_url, icons…) |
| Scripts inline (inventário) | Regex de `<script>` | ℹ️ INFO | 23 tags: 1 JSON-LD, 20 inline com corpo, 1 WebTorrent CDN, 1 GoatCounter. Sintaxe **não** checada (bloqueio acima) |
| IDs HTML duplicados | Contagem de `id="…"` | ⚠️ OBSERVAÇÃO | 448 ids; duplicados só dentro de templates JS (`shareLinkInput`, `shareSheetClose`, `cmtBox`, `osBack` ×2 cada, todos em `<script>`) — podem ou não coexistir no DOM; não é defeito comprovado |
| GoatCounter nas páginas legais | Contagem de `gc.zgo.at/count.js` nas 6 legais | ⚠️ OBSERVAÇÃO | 0/6 têm a tag (só o index tem). Pode ser intencional (privacidade, sobretudo child-safety); adicionar tracking é decisão do dono, **não** correção segura automática |
| Report-backend: nº de testes | Contagem estática de `test(` | ℹ️ INFO | `app.test.js` 12 + `logic.test.js` 9 = **21**, confere com o esperado. Execução bloqueada (§⚠️) |

## 3. Comandos pendentes (rodar só após aprovação do dono)

```bash
cd ~/workspace/nexastream-play-safety-2026-12-19/report-backend
npm run check   # node --check nos 6 arquivos src/
npm test        # node --test test/*.test.js  (21 testes)

cd ~/workspace/nexastream-play-safety-2026-12-19
python3 test_package.py
for f in scripts-check/*.js; do node --check "$f" || echo "FALHA $f"; done
bash repo/tests/smoke.sh   # atenção: executa monitoring/anti_fraud.py
```

## 4. Correções aplicadas

**Nenhuma.** Nenhum defeito seguro e comprovado foi encontrado na leitura
estática: index/watch idênticos, GoatCounter único, catálogo com exatamente
156 sistemas, páginas legais completas e linkadas, zero links internos
quebrados óbvios. As duas observações (IDs duplicados em templates JS;
GoatCounter ausente nas páginas legais) não são defeitos comprovados e
mexer nelas sem rodar o site/testes seria chute — ficam como decisão do dono
após a execução destravada da §3.

## 5. Lacunas honestas

- Sem execução: os 21 testes do backend, a sintaxe JS inline e o smoke
  **não têm resultado nesta frente** — qualquer afirmação de "testes
  passando" hoje seria inventada.
- Playback P2P entre dois navegadores continua não verificado (limite já
  conhecido; teste estático não cobre isso).
- Links externos (CDN WebTorrent, sites oficiais dos 156 SOs, ExoClick) não
  foram acessados — fora do escopo local.
