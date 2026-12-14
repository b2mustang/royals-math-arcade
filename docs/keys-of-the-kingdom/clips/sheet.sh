#!/bin/bash
# Contact sheet of a clip: 6 frames spread across it, 3 by 2. Usage: sheet.sh NAME
FF=/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe
W='C:\Users\b2mus\.simpligen-agent\clips'
cd /mnt/c && "$FF" -hide_banner -loglevel error -y -i "$W\\$1.mp4" \
  -vf "select='not(mod(n\,16))',scale=416:-1,tile=3x2:padding=4" \
  -frames:v 1 -update 1 "$W\\$1-sheet.jpg" </dev/null 2>&1 | head -5
ls -la "/mnt/c/Users/b2mus/.simpligen-agent/clips/$1-sheet.jpg" 2>/dev/null | awk '{print $5}'
