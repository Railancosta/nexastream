# NexaStream Chain - instalador Windows 10/11 (PowerShell 5.1+)
# Sem admin por padrao; checksum obrigatorio (fail closed);
# nunca gera/guarda chave privada; init somente com -InitLocalTestnet.
param(
  [switch]$Check,
  [string]$ReleaseBase = "https://github.com/Railancosta/nexastream/releases/download/validator-v0.2.0",
  [string]$InstallDir = "$env:LOCALAPPDATA\NexaStream\bin",
  [string]$NodeHome = "$env:USERPROFILE\.nxst",
  [switch]$InitLocalTestnet,
  [string]$Moniker = ""
)
Write-Host "=== NexaStream Chain (NXST) - instalador windows ==="
Write-Host "AVISO HONESTO: mainnet NAO lancada (chain-id aprovado: nexastream-1,"
Write-Host "genesis nao criado), 0 voluntarios, NXST = US`$ 0. Sem promessa de recompensa."
$arch = switch ($env:PROCESSOR_ARCHITECTURE) { "AMD64" {"amd64"} "ARM64" {"arm64"} default {$null} }
if (-not $arch) { Write-Error "Arquitetura nao suportada: $env:PROCESSOR_ARCHITECTURE"; exit 1 }
$asset = "nxstd-windows-$arch.exe"
Write-Host "Sistema: Windows/$arch  Binario: $asset"
Write-Host "Origem: $ReleaseBase/$asset"
Write-Host "Destino: $InstallDir\nxstd.exe  Node home: $NodeHome"
if ($Check) { Write-Host "MODO -Check: nada baixado/instalado. Requisitos verificados."; exit 0 }
$tmp = Join-Path $env:TEMP ("nxst-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force $tmp | Out-Null
try {
  Invoke-WebRequest "$ReleaseBase/$asset" -OutFile "$tmp\$asset" -UseBasicParsing
  Invoke-WebRequest "$ReleaseBase/SHA256SUMS" -OutFile "$tmp\SHA256SUMS" -UseBasicParsing
  $line = Get-Content "$tmp\SHA256SUMS" | Where-Object { $_ -match [regex]::Escape($asset) } | Select-Object -First 1
  if (-not $line) { Write-Error "$asset nao consta no SHA256SUMS; fail closed."; exit 1 }
  $expected = ($line -split '\s+')[0].ToLower()
  $actual = (Get-FileHash "$tmp\$asset" -Algorithm SHA256).Hash.ToLower()
  if ($expected -ne $actual) { Write-Error "SHA-256 nao confere. Esperado $expected, obtido $actual."; exit 1 }
  Write-Host "SHA-256 verificado: $actual"
  New-Item -ItemType Directory -Force $InstallDir | Out-Null
  Copy-Item "$tmp\$asset" "$InstallDir\nxstd.exe" -Force
  & "$InstallDir\nxstd.exe" version
  if ($LASTEXITCODE -ne 0) { Write-Error "Binario instalado nao executa."; exit 1 }
  Write-Host "Instalado: $InstallDir\nxstd.exe"
  if ($InitLocalTestnet) {
    if (-not $Moniker) { Write-Error "-InitLocalTestnet exige -Moniker."; exit 2 }
    Write-Host "Home LOCAL DE TESTE (nao e mainnet). Backup cifrado da chave;"
    Write-Host "nunca copie priv_validator_key.json para outra maquina ativa."
    & "$InstallDir\nxstd.exe" init $Moniker --home $NodeHome --chain-id nexastream-local-testnet --default-denom unxst
  } else {
    Write-Host "Node home NAO inicializado (padrao seguro). Mainnet nao existe ainda."
  }
} finally { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
Write-Host "Concluido. Leia documentation/PARTICIPATE.md e SECURITY.md."
