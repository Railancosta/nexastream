#!/bin/sh
# NexaStream Chain — logica comum dos instaladores POSIX.
# Nao executar diretamente; use install-*.sh.
# Regras: sem sudo por padrao; checksum obrigatorio (fail closed);
# nunca gera nem guarda chave privada; init somente com flag explicita.
set -u
PLATFORM="${NXST_PLATFORM:-linux}"
# PLACEHOLDER: release de binarios ainda NAO publicada no GitHub.
# Quando o dono publicar, troque a tag ou passe --release-base URL.
RELEASE_BASE="https://github.com/Railancosta/nexastream/releases/download/validator-v0.2.0"
INSTALL_DIR="${HOME:-.}/.local/bin"
NODE_HOME="${HOME:-.}/.nxst"
CHECK=0; INIT_LOCAL=0; MONIKER=""; SYSTEMD=0; ASSET_OVERRIDE=""
while [ $# -gt 0 ]; do case "$1" in
  --check|--dry-run) CHECK=1; shift;;
  --release-base) RELEASE_BASE="$2"; shift 2;;
  --install-dir) INSTALL_DIR="$2"; shift 2;;
  --home) NODE_HOME="$2"; shift 2;;
  --asset) ASSET_OVERRIDE="$2"; shift 2;;
  --init-local-testnet) INIT_LOCAL=1; shift;;
  --moniker) MONIKER="$2"; shift 2;;
  --systemd) SYSTEMD=1; shift;;
  -h|--help) echo "Uso: $0 [--check] [--release-base URL] [--install-dir DIR] [--home DIR] [--init-local-testnet --moniker NOME] [--systemd]"; exit 0;;
  *) echo "opcao desconhecida: $1" >&2; exit 2;;
esac; done

echo "=== NexaStream Chain (NXST) — instalador $PLATFORM ==="
echo "AVISO HONESTO: mainnet NAO lancada (chain-id de producao aprovado:"
echo "nexastream-1, genesis ainda nao criado), 0 voluntarios, NXST = US\$ 0."
echo "Este instalador prepara a maquina; nao cria validador nem promete recompensa."

OS=$(uname -s 2>/dev/null || echo unknown)
case "$(uname -m 2>/dev/null)" in
  x86_64|amd64) ARCH=amd64;; aarch64|arm64) ARCH=arm64;;
  armv7l|armv7*) echo "ERRO: ARMv7 (32-bit) sem binario oficial; viabilidade nao provada." >&2; exit 1;;
  *) echo "ERRO: arquitetura nao suportada: $(uname -m)" >&2; exit 1;;
esac
case "$PLATFORM" in
  android|termux) ASSET="nxstd-android-arm64"; [ "$ARCH" = arm64 ] || { echo "ERRO: Android exige arm64." >&2; exit 1; };;
  raspberry) ASSET="nxstd-linux-arm64"; [ "$ARCH" = arm64 ] || { echo "ERRO: Raspberry oficial = SO 64-bit (arm64)." >&2; exit 1; };;
  macos) ASSET="nxstd-darwin-$ARCH";;
  *) ASSET="nxstd-linux-$ARCH";;
esac
[ -n "$ASSET_OVERRIDE" ] && ASSET="$ASSET_OVERRIDE"
echo "Sistema: $OS/$ARCH  Binario: $ASSET"
echo "Origem: $RELEASE_BASE/$ASSET"
echo "Destino: $INSTALL_DIR/nxstd  Node home: $NODE_HOME"

RAM_MB=0
[ -r /proc/meminfo ] && RAM_MB=$(( $(awk '/^MemTotal:/{print $2}' /proc/meminfo) / 1024 ))
DISK_GB=$(df -Pk "${HOME:-/}" 2>/dev/null | awk 'NR==2{printf "%d",$4/1048576}')
echo "RAM: ${RAM_MB} MB  Disco livre: ${DISK_GB:-0} GB (validador: 2GB min/4GB confortavel, 50GB+)"
[ "$RAM_MB" -gt 0 ] && [ "$RAM_MB" -lt 2048 ] && echo "AVISO: RAM abaixo do minimo de validador; considere light/full node."
[ "${DISK_GB:-0}" -lt 50 ] && echo "AVISO: disco livre abaixo de 50GB; historico da chain so cresce."

if [ "$CHECK" = 1 ]; then
  echo "MODO --check: nada foi baixado nem instalado. Requisitos verificados."
  echo "Proximo passo real: rode sem --check apos a release ser publicada,"
  echo "ou compile do fonte congelado (releases/BUILD_MATRIX.md)."
  exit 0
fi

command -v curl >/dev/null 2>&1 || command -v wget >/dev/null 2>&1 || {
  echo "ERRO: instale curl ou wget primeiro." >&2; exit 1; }
fetch() { if command -v curl >/dev/null 2>&1; then curl -fsSL -o "$2" "$1"; else wget -q -O "$2" "$1"; fi; }
sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}';
  elif command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}';
  else echo "ERRO: sha256sum/shasum ausente; recusando instalar sem verificar." >&2; exit 1; fi
}
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT INT TERM
echo "Baixando binario e SHA256SUMS..."
fetch "$RELEASE_BASE/$ASSET" "$TMP/$ASSET" || { echo "ERRO: download falhou (release publicada?)." >&2; exit 1; }
fetch "$RELEASE_BASE/SHA256SUMS" "$TMP/SHA256SUMS" || { echo "ERRO: SHA256SUMS ausente; fail closed." >&2; exit 1; }
EXPECTED=$(awk -v a="$ASSET" '$2==a || $2=="*"a {print $1}' "$TMP/SHA256SUMS" | head -1)
[ -n "$EXPECTED" ] || { echo "ERRO: $ASSET nao consta no SHA256SUMS; fail closed." >&2; exit 1; }
ACTUAL=$(sha256_of "$TMP/$ASSET")
[ "$EXPECTED" = "$ACTUAL" ] || { echo "ERRO: SHA-256 nao confere. Esperado $EXPECTED, obtido $ACTUAL." >&2; exit 1; }
echo "SHA-256 verificado: $ACTUAL"
mkdir -p "$INSTALL_DIR"
cp "$TMP/$ASSET" "$INSTALL_DIR/nxstd"; chmod +x "$INSTALL_DIR/nxstd"
"$INSTALL_DIR/nxstd" version || { echo "ERRO: binario instalado nao executa." >&2; exit 1; }
echo "Instalado: $INSTALL_DIR/nxstd (adicione $INSTALL_DIR ao PATH se preciso)"

if [ "$INIT_LOCAL" = 1 ]; then
  [ -n "$MONIKER" ] || { echo "ERRO: --init-local-testnet exige --moniker." >&2; exit 2; }
  echo "Inicializando home LOCAL DE TESTE (nao e mainnet; genesis local descartavel)."
  echo "Isto gera priv_validator_key.json NESTA maquina: faca backup cifrado,"
  echo "nunca copie para outra maquina ativa (double-sign = slash 5% + tombstone)."
  "$INSTALL_DIR/nxstd" init "$MONIKER" --home "$NODE_HOME" --chain-id nexastream-local-testnet --default-denom unxst
else
  echo "Node home NAO inicializado (padrao seguro). A mainnet nao existe ainda;"
  echo "para ensaio local: $0 --init-local-testnet --moniker SEU-NOME"
fi

if [ "$SYSTEMD" = 1 ]; then
  [ "$PLATFORM" = server ] || { echo "ERRO: --systemd somente no install-server.sh." >&2; exit 2; }
  UNIT_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"; mkdir -p "$UNIT_DIR"
  cat > "$UNIT_DIR/nxstd.service" <<EOF
[Unit]
Description=NexaStream Chain node (nxstd) - mainnet nao lancada
After=network-online.target
[Service]
ExecStart=$INSTALL_DIR/nxstd start --home $NODE_HOME
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
[Install]
WantedBy=default.target
EOF
  echo "Unit de usuario criada: $UNIT_DIR/nxstd.service"
  echo "Ative manualmente apos existir genesis/peers: systemctl --user daemon-reload && systemctl --user enable --now nxstd"
  echo "NUNCA rode a mesma chave de consenso em duas maquinas (double-sign)."
fi
echo "Concluido. Leia documentation/PARTICIPATE.md e SECURITY.md antes de operar."
