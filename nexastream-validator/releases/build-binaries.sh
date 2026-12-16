#!/bin/sh
# Cross-compila nxstd do fonte congelado v0.2.0 para todas as plataformas.
# Uso: NXST_SOURCE=~/workspace/nexastream-chain-release/cosmos ./build-binaries.sh
# Requer Go 1.27.5 (toolchain da release). Saída em releases/bin/.
set -eu
SRC="${NXST_SOURCE:-$HOME/workspace/nexastream-chain-release/cosmos}"
OUT="$(cd "$(dirname "$0")" && pwd)/bin"; mkdir -p "$OUT"
command -v go >/dev/null 2>&1 || { echo "ERRO: Go não encontrado (release usa go1.27.5)." >&2; exit 1; }
echo "Go: $(go version)  Fonte: $SRC"
LD="-s -w -buildid= -X github.com/cosmos/cosmos-sdk/version.Name=nxst -X github.com/cosmos/cosmos-sdk/version.AppName=nxstd -X github.com/cosmos/cosmos-sdk/version.Version=v0.2.0 -X github.com/cosmos/cosmos-sdk/version.Commit=8f18f70892efc5bc1167c30bba5717c58b13af01"
cd "$SRC"
for t in "linux amd64 nxstd-linux-amd64" "linux arm64 nxstd-linux-arm64" \
         "windows amd64 nxstd-windows-amd64.exe" "darwin arm64 nxstd-darwin-arm64" \
         "android arm64 nxstd-android-arm64"; do
  set -- $t; echo "=== $1/$2"
  CGO_ENABLED=0 GOOS=$1 GOARCH=$2 GOTOOLCHAIN=local GOFLAGS="-mod=readonly -p=2" \
    go build -trimpath -buildvcs=false -ldflags "$LD" -o "$OUT/$3" ./cmd/nxstd
done
(cd "$OUT" && sha256sum nxstd-* > ../SHA256SUMS)
cat "$(dirname "$OUT")/SHA256SUMS"
