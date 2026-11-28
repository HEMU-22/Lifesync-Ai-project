$ErrorActionPreference = "Continue"

$proj = "c:\Users\Hemanth Reddy\Downloads\LifeSync-AI New Version\frontend-react"
$campusFile = "$proj\src\pages\Campus.jsx"
$outDir = "C:\Users\Hemanth Reddy\.gemini\antigravity\brain\991c8eeb-fed2-40d3-8be6-ebf9c8d52331"
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$profile = "$outDir\scratch\chrome-shot-final"

Set-Location $proj

function CapturePage($pageName, $outFile) {
  Write-Host "Capturing $pageName -> $outFile"
  
  $content = Get-Content $campusFile -Raw
  $content = $content -replace 'const \[activePage, setActivePage\] = useState\("[^"]+"\);', "const [activePage, setActivePage] = useState(`"$pageName`");"
  Set-Content -Path $campusFile -Value $content -NoNewline
  
  npm run build 2>&1 | Out-Null
  $port = Get-Random -Minimum 4401 -Maximum 4500
  $proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx vite preview --port $port --strictPort" -PassThru -WindowStyle Hidden
  Start-Sleep -Seconds 5
  Start-Process -FilePath $chrome -ArgumentList "--headless=new --disable-gpu --hide-scrollbars --user-data-dir=`"$profile`" --virtual-time-budget=6000 --window-size=1440,960 --screenshot=`"$outDir\$outFile`" http://localhost:$port/campus" -Wait
  Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}

# 1. Screen 1: Overview (Dashboard)
CapturePage "Overview" "student_overview_final.png"

# 2. Screen 2: Student Profile (Profile View)
CapturePage "Profile" "student_profile_final.png"

# 3. Screen 3: Edit Profile
CapturePage "Edit Profile" "student_edit_profile_final.png"

# 4. Screen 4: Attendance
CapturePage "Attendance" "student_attendance_final.png"

# 5. Screen 5: My Learning
CapturePage "My Learning" "student_learning_final.png"

# 6. Screen 6: Timetable (Monday to Saturday)
CapturePage "Timetable" "student_timetable_final.png"

# 7. Screen 7: Academic Calendar
CapturePage "Academic Calendar" "student_calendar_final.png"

# Restore Overview as default
$content = Get-Content $campusFile -Raw
$content = $content -replace 'const \[activePage, setActivePage\] = useState\("[^"]+"\);', 'const [activePage, setActivePage] = useState("Overview");'
Set-Content -Path $campusFile -Value $content -NoNewline
npm run build 2>&1 | Out-Null

Write-Host "All 7 screens successfully captured!"
Get-ChildItem "$outDir\student_*_final.png" | Select-Object Name, Length, LastWriteTime
