# Run this script in PowerShell as Administrator to map madar24.local to 127.0.0.1
$hostsPath = "$env:windir\System32\drivers\etc\hosts"
$entry = "127.0.0.1 madar24.local"

if (-not (Select-String -Path $hostsPath -Pattern "madar24.local" -Quiet)) {
    Add-Content -Path $hostsPath -Value "`r`n$entry"
    Write-Host "Added: $entry"
} else {
    Write-Host "madar24.local is already configured in hosts file."
}
Write-Host "Open in browser: http://madar24.local:3005"
