#!/bin/sh
# Backup CIFRADO do home do no (inclui priv_validator_key.json se existir).
# Uso: backup-node.sh [NODE_HOME] [DESTINO.tar.gz.gpg]
# Exige gpg; senha digitada interativamente, nunca em argumento/log.
set -eu
NODE_HOME="${1:-$HOME/.nxst}"; OUT="${2:-$HOME/nxst-backup-$(date +%Y%m%d-%H%M%S).tar.gz.gpg}"
[ -d "$NODE_HOME" ] || { echo "home inexistente: $NODE_HOME" >&2; exit 1; }
command -v gpg >/dev/null 2>&1 || { echo "gpg ausente; recusando backup sem cifra." >&2; exit 1; }
echo "AVISO: pare o no antes do backup para consistencia do priv_validator_state."
echo "Nunca restaure a mesma chave em duas maquinas ativas (double-sign)."
tar -czf - -C "$(dirname "$NODE_HOME")" "$(basename "$NODE_HOME")" \
  | gpg --symmetric --cipher-algo AES256 -o "$OUT"
chmod 600 "$OUT"; echo "Backup cifrado: $OUT"
echo "Restaurar: gpg -d $OUT | tar -xzf - -C <diretorio-pai>"
