# Un seul commit propre + push --force (supprime l’historique qui contenait node_modules).
# Exécuter : cd vers ce dossier, puis : powershell -ExecutionPolicy Bypass -File .\reset-git-historique.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host ">>> Branche actuelle : $(git branch --show-current)" -ForegroundColor Cyan

Write-Host "`n>>> Branche orpheline (historique neuf)..." -ForegroundColor Cyan
git checkout --orphan temp-clean-main

Write-Host "`n>>> git add + commit..." -ForegroundColor Cyan
git add -A
git commit -m "chore: dépôt initial sans node_modules ni builds"

Write-Host "`n>>> Renommer en main..." -ForegroundColor Cyan
git branch -D main 2>$null
git branch -m main

Write-Host "`n>>> Push forcé origin main (écrase GitHub)" -ForegroundColor Yellow
git push -f origin main

Write-Host "`n>>> Terminé." -ForegroundColor Green
