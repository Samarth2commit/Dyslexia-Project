$ErrorActionPreference = "Stop"

Write-Host "1/3 Generating 2.7-min Edge-TTS narration (en-US-AndrewMultilingualNeural, -2%)..."
.\backend\.venv\Scripts\python.exe scripts\demo-video\generate_audio.py

Write-Host "2/3 Recording continuous 1080p walkthrough in Playwright..."
node scripts\demo-video\record_demo.mjs

Write-Host "3/3 Building demo_final_1080p.mp4 with FFmpeg..."
.\backend\.venv\Scripts\python.exe scripts\demo-video\build_video.py

Write-Host "Done! Output at scripts\demo-video\output\demo_final_1080p.mp4"
