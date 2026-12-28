# Opens the Start50 admin dashboard in your default browser.
# Reads START50_TEST_KEY from .env.local so the key is never typed or printed.
# Run from the repo root:  powershell -ExecutionPolicy Bypass -File scripts\open-admin.ps1
$line = Get-Content (Join-Path $PSScriptRoot '..\.env.local') | Where-Object { $_ -match '^START50_TEST_KEY=' } | Select-Object -First 1
if (-not $line) { Write-Host 'START50_TEST_KEY not found in .env.local'; exit 1 }
$key = $line -replace '^START50_TEST_KEY=', ''
Start-Process "https://start50.co/admin?key=$key"
Write-Host 'Opened the admin dashboard in your browser.'
