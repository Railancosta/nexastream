# NexaStream Universal Validator Network

> **Status honesto (zero primeiro): a mainnet NXST NÃO foi lançada.**
> Chain-id de produção aprovado pelo fundador: `nexastream-1`, mas o genesis
> ainda não foi criado. **0 voluntários confirmados, NXST = US$ 0**, sem
> listagem, sem pools, sem APY e sem recompensa prometida. Este pacote é a
> preparação verificável para a rede nascer com validadores independentes —
> não é a rede no ar.

Site oficial: https://nexastream.org/ · Validadores: https://nexastream.org/#validator
Repositório: https://github.com/Railancosta/nexastream

## O que é

Ferramentas multiplataforma para participar da NexaStream Chain
(Cosmos SDK + CometBFT, Proof of Stake, IBC, denom `unxst`,
1 NXST = 1.000.000 unxst, supply fixo de 1 bilhão) conforme a capacidade
real de cada máquina:

| Modalidade | Hardware | Papel real |
|---|---|---|
| **Light node** | Android/Termux, Raspberry Pi, pouca RAM | Monitorar, consultar, verificar, delegar. **Não é validador.** |
| **Full node** | PC, notebook, workstation, servidor doméstico | Sincronizar tudo, verificar independentemente, servir peers. |
| **Professional validator** | VPS, dedicado, bare metal 24/7 | Assinar blocos PoS, se tiver stake e estiver no conjunto ativo. |

Separação que nunca deve ser confundida: **validação PoS** (produz blocos) ≠
**mineração PoW SHA-256** (distribui a reserva de 100M NXST) ≠ **delegação**
(empresta poder de voto a um validador) ≠ **serviços P2P auxiliares**.

## Comece aqui

```sh
core/detect-hardware.sh            # classifica sua máquina (offline)
installer/install-linux.sh --check # verifica requisitos sem instalar
tests/run-tests.sh                 # suíte deste pacote
```

Documentação: [INSTALL](documentation/INSTALL.md) ·
[PARTICIPATE](documentation/PARTICIPATE.md) ·
[SECURITY](documentation/SECURITY.md) ·
[LIMITATIONS](documentation/LIMITATIONS.md)

## Mapa de módulos (seção 12 do prompt)

| Módulo | Conteúdo real |
|---|---|
| `core/` | Detector de hardware POSIX + PowerShell (JSON + classificação) |
| `installer/` | 6 instaladores com checksum fail-closed e `--check` |
| `dashboard/` | Dashboard web local somente-leitura, arquivo único, sem CDN |
| `monitoring/` | `check-node.sh` + guia de monitoramento/alertas |
| `security/` | Backup cifrado + guia anti-double-sign/firewall |
| `wallet/` `staking/` `mining/` `networking/` | Comandos reais verificados no `nxstd --help` v0.2.0 |
| `android/` `termux/` `desktop/` `windows/` `linux/` `macos/` `raspberry/` | Guias por plataforma apontando ao instalador certo |
| `tests/` | Suíte executável deste pacote |
| `documentation/` | Instalação, participação, segurança, limitações |
| `releases/` | Matriz de builds, SHA256SUMS, script de build reproduzível |

Nenhum módulo vazio ou fictício: onde algo ainda não existe (mainnet,
genesis, peers públicos, release de binários publicada), o texto diz isso.

## English summary

Pre-mainnet validator tooling for NexaStream Chain (Cosmos SDK + CometBFT
PoS, chain-id `nexastream-1` approved, genesis not yet created, 0 confirmed
volunteers, NXST = US$0, no APY promised). Hardware detector, six
checksum-verified installers with `--check` mode, read-only local dashboard,
security/monitoring guides, and real CLI references verified against the
frozen `nxstd` v0.2.0 binary. Light nodes are not validators; PoW mining is
not PoS block production.
