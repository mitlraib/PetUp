# Kills processes listening on common PetUp / Expo / Metro dev ports.
# Usage:
#   powershell -ExecutionPolicy Bypass -File ./scripts/kill-dev-ports.ps1
#   powershell -ExecutionPolicy Bypass -File ./scripts/kill-dev-ports.ps1 -Ports 3000,4000
param(
    [int[]]$Ports = @(5000, 8081, 8082, 8083, 19000, 19001, 19002)
)

$ErrorActionPreference = 'SilentlyContinue'
$killed = @{}

foreach ($port in $Ports) {
    $pids = @(
        Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    ) | Where-Object { $_ -and $_ -gt 0 }

    foreach ($procId in $pids) {
        if ($killed.ContainsKey($procId)) { continue }
        try {
            $p = Get-Process -Id $procId -ErrorAction Stop
            Write-Host ('Port {0}: stopping PID {1} ({2})' -f $port, $procId, $p.ProcessName)
            Stop-Process -Id $procId -Force -ErrorAction Stop
            $killed[$procId] = $true
        }
        catch {
            Write-Host ('Port {0}: could not stop PID {1} - {2}' -f $port, $procId, $_.Exception.Message)
        }
    }
}

if ($killed.Count -eq 0) {
    Write-Host ('No listening processes on ports: {0}' -f ($Ports -join ', '))
}
else {
    Write-Host 'Done. Processes on those ports were stopped.'
}
