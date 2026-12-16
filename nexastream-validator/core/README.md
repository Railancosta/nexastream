# Core

- `detect-hardware.sh` — POSIX sh: SO, arquitetura, núcleos, RAM, disco
  livre, bateria (Termux/sysfs/pmset), latência opcional a um RPC
  configurável (`--rpc URL`; sem ele, nenhuma rede é acessada).
  Saída humana ou `--json`. Classifica `light` / `full` /
  `professional-validator-capable` com motivos (RAM ≥2GB/4GB, disco ≥50GB,
  Android sempre light, ARM 32-bit sem binário oficial).
- `detect-hardware.ps1` — equivalente Windows PowerShell.

O binário do nó é o `nxstd` do fonte congelado v0.2.0 (Cosmos SDK
v0.53.6 + CometBFT v0.38.21 + ibc-go v10.4.0); ver `../releases/`.
