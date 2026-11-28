$proj = "c:\Users\Hemanth Reddy\Downloads\LifeSync-AI New Version\frontend-react"
$outDir = "C:\Users\Hemanth Reddy\.gemini\antigravity\brain\991c8eeb-fed2-40d3-8be6-ebf9c8d52331"
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$profile = "$outDir\scratch\chrome-shot-student-v2"

Set-Location $proj
$port = 4599
$proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx vite preview --port $port --strictPort" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 4

$outFile = "$outDir\test_shot_out.png"
Write-Host "Invoking Chrome -> $outFile"
Start-Process -FilePath $chrome -ArgumentList "--headless=new --disable-gpu --hide-scrollbars --user-data-dir=`"$profile`" --virtual-time-budget=6000 --window-size=1440,960 --screenshot=`"$outFile`" http://localhost:$port/campus" -Wait

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Write-Host "File created? " (Test-Path $outFile)

