<#
.SYNOPSIS
  DevVault-FlyEnv Windows Companion: Health-check, System Env Var Sync, and Backup/Restore
  for centralized dev tools inside D:\Z-Fold\Dev (Flutter, Android SDK, vcpkg, Go, Java, PHP, Node, Python).
#>
param(
    [ValidateSet("status", "sync", "backup")]
    [string]$Action = "status",
    [string]$RegistryPath = "$PSScriptRoot\devvault_registry.json"
)

$reg = Get-Content $RegistryPath -Raw | ConvertFrom-Json

if ($Action -eq "backup") {
    $ts = Get-Date -Format "yyyy-MM-dd_HHmmss"
    $out = Join-Path $reg.vault_root "env_backup_$ts.json"
    @{
        User    = [Environment]::GetEnvironmentVariables("User")
        Machine = [Environment]::GetEnvironmentVariables("Machine")
    } | ConvertTo-Json -Depth 4 | Set-Content $out -Encoding UTF8
    Write-Host "[OK] Environment Variables backed up to $out" -ForegroundColor Green
    exit 0
}

if ($Action -eq "sync") {
    [Environment]::SetEnvironmentVariable("DEV_VAULT", $reg.vault_root, "Machine")
    $machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    $entries = [System.Collections.Generic.List[string]]::new()
    $seen = @{}
    foreach ($p in ($machinePath -split ';')) {
        if ($p -and $p.Trim()) {
            $k = $p.Trim().TrimEnd('\').ToLower()
            if (-not $seen.ContainsKey($k)) { $seen[$k] = $true; $entries.Add($p.Trim()) }
        }
    }
    foreach ($m in $reg.custom_modules) {
        if (Test-Path $m.default_path) {
            [Environment]::SetEnvironmentVariable($m.env_var, $m.default_path, "Machine")
            $bin = if ($m.bin_rel -eq ".") { $m.default_path } else { Join-Path $m.default_path $m.bin_rel }
            $k = $bin.TrimEnd('\').ToLower()
            if ((Test-Path $bin) -and -not $seen.ContainsKey($k)) {
                $seen[$k] = $true
                $entries.Add($bin)
            }
            Write-Host "[SYNCED] $($m.env_var) = $($m.default_path)" -ForegroundColor Cyan
        }
    }
    [Environment]::SetEnvironmentVariable("Path", ($entries -join ';'), "Machine")
    Write-Host "[OK] Global Machine PATH synchronized." -ForegroundColor Green
    exit 0
}

# Default: status health-check
Write-Host "=== DevVault-FlyEnv Health Check ($($reg.vault_root)) ===" -ForegroundColor Yellow
$allTools = @('flutter','dart','go','adb','java','php','python','node','npm','git','gh','docker','vcpkg')
foreach ($t in $allTools) {
    $cmd = Get-Command $t -ErrorAction SilentlyContinue
    if ($cmd) {
        Write-Host ("  [OK]      {0,-10} -> {1}" -f $t, $cmd.Source) -ForegroundColor Green
    } else {
        Write-Host ("  [MISSING] {0,-10}" -f $t) -ForegroundColor Red
    }
}
