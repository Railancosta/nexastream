#!/bin/sh
# Monitor somente-leitura: status, peers, altura. Sem chaves.
# Uso: check-node.sh [RPC]  (padrao http://127.0.0.1:26657)
set -u
RPC="${1:-http://127.0.0.1:26657}"
command -v curl >/dev/null 2>&1 || { echo "curl ausente" >&2; exit 1; }
echo "RPC: $RPC"
if curl -fsS --max-time 5 "$RPC/status"; then echo; else
  echo "NO OFFLINE ou RPC inacessivel. Mainnet nao lancada; isto e esperado sem no local."; exit 1; fi
curl -fsS --max-time 5 "$RPC/net_info" | head -c 2000; echo
