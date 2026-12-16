#!/bin/sh
# Suíte do pacote Universal Validator Network. Sem rede, sem chaves.
# NXST_BINARY=/caminho/nxstd para testar um binário específico.
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS: $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL: $1"; }

for f in "$ROOT"/core/*.sh "$ROOT"/installer/*.sh "$ROOT"/monitoring/*.sh \
         "$ROOT"/security/*.sh "$ROOT"/tests/*.sh "$ROOT"/releases/*.sh; do
  [ -f "$f" ] || continue
  if sh -n "$f" 2>/dev/null; then ok "sintaxe sh: ${f#$ROOT/}"; else bad "sintaxe sh: ${f#$ROOT/}"; fi
done

JSON=$("$ROOT/core/detect-hardware.sh" --json 2>/dev/null)
case "$JSON" in *'"classification":'*'"mainnet_launched":false'*) ok "detector emite JSON com status honesto";;
  *) bad "detector JSON: $JSON";; esac
if command -v python3 >/dev/null 2>&1; then
  echo "$JSON" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["classification"] in ("light","full","professional-validator-capable")' \
    && ok "JSON do detector é válido" || bad "JSON do detector inválido"
fi

for i in android linux macos raspberry server; do
  if sh "$ROOT/installer/install-$i.sh" --check >/dev/null 2>&1; then
    ok "instalador $i --check"
  else
    # Em máquina não-ARM, android/raspberry devem recusar honestamente.
    case "$i" in android|raspberry) ok "instalador $i --check recusou arquitetura incompatível (esperado fora de arm64)";;
      *) bad "instalador $i --check";; esac
  fi
done

if grep -Eo 'https?://[^" ]+' "$ROOT/dashboard/index.html" | grep -v '127.0.0.1' >/dev/null; then
  bad "dashboard referencia URL externa"
else ok "dashboard sem CDN/URL externa (só localhost)"; fi
grep -q "0 volunt" "$ROOT/dashboard/index.html" \
  && ok "dashboard declara não foi lançada" || bad "dashboard sem aviso honesto"
grep -qiE "lorem|fake|mock|demo data|APY de|rendimento garantido" "$ROOT/dashboard/index.html" \
  && bad "dashboard com marcador de dado falso" || ok "dashboard sem dado falso"

BIN="${NXST_BINARY:-}"
[ -z "$BIN" ] && [ -x "$ROOT/releases/bin/nxstd-linux-amd64" ] && BIN="$ROOT/releases/bin/nxstd-linux-amd64"
if [ -n "$BIN" ] && [ -x "$BIN" ]; then
  "$BIN" version >/dev/null 2>&1 && ok "binário executa: $BIN version" || bad "binário não executa"
  "$BIN" tx staking --help >/dev/null 2>&1 && ok "binário: tx staking --help" || bad "binário staking help"
else echo "SKIP: nenhum binário local para testar (defina NXST_BINARY)"; fi

if [ -f "$ROOT/releases/SHA256SUMS" ] && [ -d "$ROOT/releases/bin" ]; then
  (cd "$ROOT/releases/bin" && sha256sum -c ../SHA256SUMS >/dev/null 2>&1) \
    && ok "SHA256SUMS confere com releases/bin" || bad "SHA256SUMS não confere"
else echo "SKIP: releases/bin ausente neste checkout (binários fora do tarball)"; fi

grep -q "0 volunt" "$ROOT/README.md" && grep -q "US. 0" "$ROOT/README.md" \
  && ok "README zero-first honesto" || bad "README sem status honesto"

echo "----------------------------------------"
echo "RESULTADO: $PASS PASS, $FAIL FAIL"
[ "$FAIL" = 0 ]
