# MediFlow Structure Fix Script
# This script moves frontend to root and removes duplicates

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  MediFlow Structure Fix" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$rootPath = "C:\Users\Alok\MediFlow"
$nestedPath = "C:\Users\Alok\MediFlow\MediFlow"

# Check if nested folder exists
if (Test-Path $nestedPath) {
    Write-Host "✓ Found nested MediFlow folder" -ForegroundColor Green
    
    # Check if frontend exists at root
    if (!(Test-Path "$rootPath\frontend")) {
        Write-Host "→ Moving frontend to root level..." -ForegroundColor Yellow
        
        # Copy frontend from nested to root
        if (Test-Path "$nestedPath\frontend") {
            Copy-Item -Path "$nestedPath\frontend" -Destination "$rootPath\frontend" -Recurse -Force
            Write-Host "✓ Frontend moved successfully" -ForegroundColor Green
        } else {
            Write-Host "✗ Frontend not found in nested folder" -ForegroundColor Red
        }
    } else {
        Write-Host "✓ Frontend already exists at root" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Ready to delete nested MediFlow folder?" -ForegroundColor Yellow
    Write-Host "This will delete: $nestedPath" -ForegroundColor Red
    $confirmation = Read-Host "Type 'YES' to confirm deletion"
    
    if ($confirmation -eq 'YES') {
        Remove-Item -Path $nestedPath -Recurse -Force
        Write-Host "✓ Nested MediFlow folder deleted" -ForegroundColor Green
    } else {
        Write-Host "✗ Deletion cancelled. Nested folder still exists." -ForegroundColor Yellow
        Write-Host "  You can delete it manually later." -ForegroundColor Yellow
    }
} else {
    Write-Host "✓ No nested MediFlow folder found - structure is clean!" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Current Structure:" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Show current structure
Get-ChildItem -Path $rootPath -Directory | ForEach-Object {
    $checkmark = if ($_.Name -in @('backend', 'frontend', 'database')) { '✓' } else { '•' }
    Write-Host "$checkmark $($_.Name)" -ForegroundColor $(if ($checkmark -eq '✓') { 'Green' } else { 'Gray' })
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Next Steps:" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Close VSCode" -ForegroundColor White
Write-Host "2. Reopen: C:\Users\Alok\MediFlow" -ForegroundColor White
Write-Host "3. Follow QUICK_START.md" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
