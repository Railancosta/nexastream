# NexaStream Chain - detector de hardware (Windows PowerShell 5.1+)
# Uso: .\detect-hardware.ps1 [-Json] [-Rpc http://127.0.0.1:26657]
param([switch]$Json, [string]$Rpc = "")
$os = [System.Environment]::OSVersion.VersionString
$archRaw = $env:PROCESSOR_ARCHITECTURE
$arch = switch ($archRaw) { "AMD64" {"amd64"} "ARM64" {"arm64"} default {$archRaw} }
$cores = [System.Environment]::ProcessorCount
$ramMB = 0
try { $ramMB = [int]((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1MB) } catch {}
$diskGB = 0
try { $diskGB = [int]((Get-PSDrive -Name $env:SystemDrive.TrimEnd(':')).Free / 1GB) } catch {}
$battery = "unknown"
try { $b = Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1
      if ($b) { $battery = "$($b.EstimatedChargeRemaining)%" } } catch {}
$rpcStatus = "not-checked"; $latency = ""
if ($Rpc) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try { $r = Invoke-WebRequest -Uri "$Rpc/status" -TimeoutSec 5 -UseBasicParsing
        $rpcStatus = "reachable" } catch { $rpcStatus = "unreachable" }
  $sw.Stop(); $latency = [string]$sw.ElapsedMilliseconds
}
$class = "light"; $reasons = ""
if ($ramMB -lt 2048) { $reasons += "RAM ${ramMB}MB < 2GB minimo; " }
if ($diskGB -lt 50) { $reasons += "disco livre ${diskGB}GB < 50GB; " }
if ($ramMB -ge 2048 -and $diskGB -ge 50 -and ($arch -eq "amd64" -or $arch -eq "arm64")) {
  $class = "full"
  if ($ramMB -ge 4096 -and $cores -ge 2) {
    $class = "professional-validator-capable"
    $reasons += "hardware compativel; validador exige ainda 24/7, rede estavel, stake e mainnet lancada; "
  } else { $reasons += "full node ok; para validador recomenda-se 4GB+ RAM e 2+ nucleos; " }
}
if (-not $reasons) { $reasons = "abaixo dos requisitos de full node; " }
$result = [ordered]@{ os=$os; arch=$arch; arch_raw=$archRaw; android=0; termux=0; cores=$cores
  ram_mb=$ramMB; disk_free_gb=$diskGB; battery=$battery; rpc_status=$rpcStatus
  rpc_latency_ms=$latency; classification=$class; reasons=$reasons
  mainnet_launched=$false; volunteers=0; nxst_usd=0 }
if ($Json) { $result | ConvertTo-Json -Compress }
else {
  Write-Host "NexaStream Chain - deteccao de hardware"
  Write-Host "AVISO: mainnet NAO lancada, 0 voluntarios, NXST = US`$ 0."
  $result.GetEnumerator() | ForEach-Object { Write-Host "$($_.Key): $($_.Value)" }
}
