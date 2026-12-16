#!/bin/sh
# NexaStream Chain — detector de hardware (POSIX sh, sem dependencias).
# Uso: detect-hardware.sh [--json] [--rpc URL]
# Sem --rpc: nenhuma rede e acessada (offline-safe).
# Classificacao honesta: light / full / professional-validator-capable.
# Requisitos do programa de voluntarios: RAM min 2GB (4GB confortavel),
# disco livre >= 50GB, operacao 24/7 para validador (nao detectavel aqui).
set -u
JSON=0; RPC=""
while [ $# -gt 0 ]; do case "$1" in
  --json) JSON=1; shift;;
  --rpc) RPC="${2:-}"; shift 2;;
  -h|--help) echo "Uso: $0 [--json] [--rpc URL]"; exit 0;;
  *) echo "opcao desconhecida: $1" >&2; exit 2;;
esac; done

OS=$(uname -s 2>/dev/null || echo unknown)
ARCH_RAW=$(uname -m 2>/dev/null || echo unknown)
case "$ARCH_RAW" in
  x86_64|amd64) ARCH=amd64;;
  aarch64|arm64) ARCH=arm64;;
  armv7l|armv7*) ARCH=armv7;;
  armv6l) ARCH=armv6;;
  *) ARCH="$ARCH_RAW";;
esac
IS_ANDROID=0; IS_TERMUX=0
[ -n "${TERMUX_VERSION:-}" ] && IS_TERMUX=1
case "$(uname -o 2>/dev/null || true)" in Android) IS_ANDROID=1;; esac
[ -d /data/data/com.termux ] && { IS_ANDROID=1; IS_TERMUX=1; }

CORES=$(getconf _NPROCESSORS_ONLN 2>/dev/null || nproc 2>/dev/null || echo 0)
case "$CORES" in ''|*[!0-9]*) CORES=0;; esac

RAM_MB=0
if [ -r /proc/meminfo ]; then
  RAM_KB=$(awk '/^MemTotal:/{print $2}' /proc/meminfo 2>/dev/null || echo 0)
  RAM_MB=$(( ${RAM_KB:-0} / 1024 ))
elif [ "$OS" = Darwin ]; then
  RAM_B=$(sysctl -n hw.memsize 2>/dev/null || echo 0); RAM_MB=$(( ${RAM_B:-0} / 1048576 ))
fi

DISK_FREE_GB=$(df -Pk "${HOME:-/}" 2>/dev/null | awk 'NR==2{printf "%d", $4/1048576}')
case "$DISK_FREE_GB" in ''|*[!0-9]*) DISK_FREE_GB=0;; esac

BATTERY="unknown"
if command -v termux-battery-status >/dev/null 2>&1; then
  BATTERY=$(termux-battery-status 2>/dev/null | tr -d '\n' | sed 's/.*"percentage": *\([0-9]*\).*/\1%/')
elif [ -r /sys/class/power_supply/BAT0/capacity ]; then
  BATTERY="$(cat /sys/class/power_supply/BAT0/capacity 2>/dev/null)%"
elif [ "$OS" = Darwin ]; then
  BATTERY=$(pmset -g batt 2>/dev/null | grep -Eo '[0-9]+%' | head -1); [ -n "$BATTERY" ] || BATTERY="unknown"
fi

RPC_STATUS="not-checked"; RPC_LATENCY_MS=""
if [ -n "$RPC" ]; then
  if command -v curl >/dev/null 2>&1; then
    T=$(curl -s -o /dev/null -w '%{time_total} %{http_code}' --max-time 5 "$RPC/status" 2>/dev/null || echo "0 000")
    CODE=$(echo "$T" | awk '{print $2}'); SEC=$(echo "$T" | awk '{print $1}')
    RPC_LATENCY_MS=$(awk -v s="$SEC" 'BEGIN{printf "%d", s*1000}')
    if [ "$CODE" = 200 ]; then RPC_STATUS="reachable"; else RPC_STATUS="unreachable-http-$CODE"; fi
  else RPC_STATUS="curl-missing"; fi
fi

# Classificacao (regras publicadas; 24/7 e rede estavel sao do operador)
CLASS="light"; REASONS=""
add_reason() { REASONS="$REASONS$1; "; }
if [ "$IS_ANDROID" = 1 ]; then add_reason "Android: light node apenas (suspensao de processos/bateria/CGNAT)"; fi
if [ "$ARCH" = armv7 ] || [ "$ARCH" = armv6 ]; then add_reason "ARM 32-bit: sem binario oficial; viabilidade nao provada"; fi
if [ "$RAM_MB" -lt 2048 ]; then add_reason "RAM ${RAM_MB}MB < 2GB minimo"; fi
if [ "$DISK_FREE_GB" -lt 50 ]; then add_reason "disco livre ${DISK_FREE_GB}GB < 50GB"; fi
if [ "$IS_ANDROID" = 0 ] && [ "$RAM_MB" -ge 2048 ] && [ "$DISK_FREE_GB" -ge 50 ] && { [ "$ARCH" = amd64 ] || [ "$ARCH" = arm64 ]; }; then
  CLASS="full"
  if [ "$RAM_MB" -ge 4096 ] && [ "$CORES" -ge 2 ]; then
    CLASS="professional-validator-capable"
    add_reason "hardware compativel; validador exige ainda 24/7, rede estavel, stake e mainnet lancada"
  else add_reason "full node ok; para validador recomenda-se 4GB+ RAM e 2+ nucleos"; fi
fi
[ -z "$REASONS" ] && REASONS="abaixo dos requisitos de full node; "

if [ "$JSON" = 1 ]; then
  printf '{"os":"%s","arch":"%s","arch_raw":"%s","android":%s,"termux":%s,"cores":%s,"ram_mb":%s,"disk_free_gb":%s,"battery":"%s","rpc_status":"%s","rpc_latency_ms":"%s","classification":"%s","reasons":"%s","mainnet_launched":false,"volunteers":0,"nxst_usd":0}\n' \
    "$OS" "$ARCH" "$ARCH_RAW" "$IS_ANDROID" "$IS_TERMUX" "$CORES" "$RAM_MB" "$DISK_FREE_GB" "$BATTERY" "$RPC_STATUS" "$RPC_LATENCY_MS" "$CLASS" "$REASONS"
else
  echo "NexaStream Chain — deteccao de hardware"
  echo "AVISO: mainnet NAO lancada, 0 voluntarios, NXST = US\$ 0."
  echo "SO: $OS  Arch: $ARCH ($ARCH_RAW)  Android: $IS_ANDROID  Termux: $IS_TERMUX"
  echo "Nucleos: $CORES  RAM: ${RAM_MB} MB  Disco livre: ${DISK_FREE_GB} GB  Bateria: $BATTERY"
  echo "RPC: $RPC_STATUS ${RPC_LATENCY_MS:+(${RPC_LATENCY_MS} ms)}"
  echo "Classificacao: $CLASS"
  echo "Motivos: $REASONS"
fi
