$ErrorActionPreference = "Continue"

$proj = "c:\Users\Hemanth Reddy\Downloads\LifeSync-AI New Version\frontend-react"
$outDir = "C:\Users\Hemanth Reddy\.gemini\antigravity\brain\991c8eeb-fed2-40d3-8be6-ebf9c8d52331"
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$profile = "$outDir\scratch\chrome-shot-student-v2"

Set-Location $proj
Write-Host "Building production preview bundle..."
npm run build 2>&1 | Out-Null

$port = Get-Random -Minimum 4600 -Maximum 4700
$proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx vite preview --port $port --strictPort" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 4

function TakeShot($subUrl, $outFile) {
  Write-Host "Capturing: $subUrl -> $outFile"
  Start-Process -FilePath $chrome -ArgumentList "--headless=new --disable-gpu --hide-scrollbars --user-data-dir=`"$profile`" --virtual-time-budget=6000 --window-size=1440,960 --screenshot=`"$outDir\$outFile`" http://localhost:$port/campus$subUrl" -Wait
}

# 1. Seven Approved Reference Screens
TakeShot "?tab=Overview" "student_portal_overview_v2.png"
TakeShot "?tab=Profile" "student_portal_profile_v2.png"
TakeShot "?tab=Edit%20Profile" "student_portal_profile_edit_v2.png"
TakeShot "?tab=Attendance" "student_portal_attendance_v2.png"
TakeShot "?tab=My%20Learning&learningTab=My%20Courses" "student_portal_learning_v2.png"
TakeShot "?tab=Timetable&day=Wed" "student_portal_timetable_v2.png"
TakeShot "?tab=Academic%20Calendar" "student_portal_calendar_v2.png"

# 2. Separate Dedicated Edit Profile Screenshot
TakeShot "?tab=Edit%20Profile" "student_edit_profile_separate.png"

# 3. Six Individual My Learning Tabs
TakeShot "?tab=My%20Learning&learningTab=My%20Courses" "learning_tab1_my_courses.png"
TakeShot "?tab=My%20Learning&learningTab=Course%20Registration" "learning_tab2_course_registration.png"
TakeShot "?tab=My%20Learning&learningTab=Course%20Allotment" "learning_tab3_course_allotment.png"
TakeShot "?tab=My%20Learning&learningTab=Syllabus" "learning_tab4_syllabus.png"
TakeShot "?tab=My%20Learning&learningTab=Courseware" "learning_tab5_courseware.png"
TakeShot "?tab=My%20Learning&learningTab=Progress" "learning_tab6_progress.png"

# 4. Monday through Saturday Timetable Days
TakeShot "?tab=Timetable&day=Mon" "timetable_monday.png"
TakeShot "?tab=Timetable&day=Tue" "timetable_tuesday.png"
TakeShot "?tab=Timetable&day=Wed" "timetable_wednesday.png"
TakeShot "?tab=Timetable&day=Thu" "timetable_thursday.png"
TakeShot "?tab=Timetable&day=Fri" "timetable_friday.png"
TakeShot "?tab=Timetable&day=Sat" "timetable_saturday.png"

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue

Write-Host "=== All Quality Audit Screenshots Captured Successfully! ==="
Get-ChildItem "$outDir\*.png" | Where-Object { $_.LastWriteTime -gt (Get-Date).AddMinutes(-5) } | Select-Object Name, Length, LastWriteTime

