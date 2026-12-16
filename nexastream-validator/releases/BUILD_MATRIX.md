# Matriz de builds — nxstd v0.2.0 (2026-12-16)

Fonte congelada: `nexastream-chain-release` commit
`8f18f70892efc5bc1167c30bba5717c58b13af01` (tag v0.2.0), Cosmos SDK
v0.53.6 + CometBFT v0.38.21 + ibc-go v10.4.0, Go 1.27.5,
`CGO_ENABLED=0 -trimpath -buildvcs=false`, ldflags da release.

| Alvo | Arquivo | Bytes | SHA-256 | Estado |
|---|---|---:|---|---|
| linux/amd64 | nxstd-linux-amd64 | 113.516.668 | `1e718648…bea2` | ✅ compila, executa (`version` = v0.2.0) e é **byte-idêntico** ao binário da release v0.2.0 (reprodutível) |
| linux/arm64 | nxstd-linux-arm64 | 106.299.516 | `7c5b4934…4ba2` | ✅ compila (ELF aarch64 estático); não executado em ARM real |
| darwin/arm64 | nxstd-darwin-arm64 | 109.131.570 | `b36b9b40…0082` | ✅ compila (Mach-O arm64); não testado em Mac real, sem assinatura/notarização |
| android/arm64 | nxstd-android-arm64 | 116.392.194 | `4a84a218…065f` | ✅ compila (ELF aarch64, linker /system/bin/linker64); não testado em aparelho real |
| windows/amd64 | nxstd-windows-amd64.exe | 115.555.328 | `1681a3ef…6fd6` | ⚠️ compila (PE32+ x86-64) somente com `-mod=mod` numa cópia: o `go.mod` congelado não lista 3 dependências indiretas só-Windows (`Microsoft/go-winio v0.6.2`, `danieljoos/wincred v1.2.1`, `inconshreveable/mousetrap v1.1.0`). Com `-mod=readonly` o build Windows **falha**. Não testado em Windows real, sem assinatura |

Hashes completos em `SHA256SUMS`. Reproduzir: `./build-binaries.sh`
(Windows exige o ajuste acima até o `go.mod` ser atualizado numa próxima
release — decisão do dono, pois muda o freeze).

## Por que os binários NÃO vão no tarball nem no repositório

Cada binário tem 106–116 MB: acima do limite de 100 MB por arquivo do
GitHub e pesado demais para o pacote. Eles ficam em `releases/bin/` nesta
máquina de build e devem ser publicados como **assets de GitHub Release**
(tag sugerida `validator-v0.2.0`, ainda não publicada) junto do
`SHA256SUMS` — é de lá que os instaladores baixam, com verificação de hash
fail-closed. O tarball `nexastream-validator-network-v0.1.0.tar.gz`
contém código/docs/scripts/dashboard/testes, sem os binários.
