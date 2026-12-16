# Instalação — NexaStream Chain (pré-mainnet)

> Mainnet não lançada, 0 voluntários, NXST = US$ 0. A release de binários
> ainda **não foi publicada** no GitHub: os instaladores apontam para uma
> URL placeholder (`validator-v0.2.0`) e falham fechado sem binário +
> SHA256SUMS válidos. Alternativa hoje: compilar do fonte congelado
> (`releases/BUILD_MATRIX.md`).

## 1. Classifique a máquina

```sh
core/detect-hardware.sh          # Linux/macOS/Termux/Raspberry
.\core\detect-hardware.ps1       # Windows
```

Requisitos do programa de voluntários: RAM mínima 2 GB (4 GB confortável),
disco livre ≥ 50 GB (100–200 GB SSD ideal), CPU 1 vCPU mínima / 2
confortável, rede estável, relógio NTP. Validador exige ainda operação
24/7 — isso nenhum detector mede; é compromisso do operador.

## 2. Instale (sem sudo/admin por padrão)

| Plataforma | Comando |
|---|---|
| Android/Termux (sem root) | `installer/install-android.sh --check` depois sem `--check` |
| Linux (Ubuntu/Debian/Fedora/Arch) | `installer/install-linux.sh` |
| Windows 10/11 | `installer\install-windows.ps1 -Check` depois sem `-Check` |
| macOS | `installer/install-macos.sh` |
| Raspberry Pi (SO 64-bit) | `installer/install-raspberry.sh` |
| Servidor/VPS/bare metal | `installer/install-server.sh [--systemd]` |

Opções: `--release-base URL`, `--install-dir DIR`, `--home DIR`,
`--init-local-testnet --moniker NOME` (ensaio local descartável; **não**
inicializa mainnet, que não existe), `--systemd` (só servidor; cria unit de
usuário, não ativa sozinho).

Cada instalador: detecta SO/arquitetura, confere RAM/disco, baixa o binário
`nxstd-<os>-<arch>` e o `SHA256SUMS`, **recusa instalar se o hash não
conferir**, instala em diretório do usuário e roda `nxstd version`.
Nenhum instalador gera ou guarda chave privada; o `init` local opcional usa
o próprio binário e avisa sobre backup cifrado e double-sign.

## 3. Depois de instalar

- Dashboard local: abra `dashboard/index.html` (RPC padrão
  `http://127.0.0.1:26657`, REST `http://127.0.0.1:1317`). Sem nó rodando,
  ele mostra “offline / mainnet não lançada” — correto hoje.
- Ensaio local de 4 validadores: `documentation/PARTICIPATE.md`.
- Quando a mainnet nascer: genesis oficial + peers serão publicados em
  https://nexastream.org/#validator; só então `init` + genesis + `start`.
