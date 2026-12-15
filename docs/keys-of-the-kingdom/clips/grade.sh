#!/bin/bash
# Gives a finished clip the light of its moment by scaling each colour channel, keeping every
# frame a keyframe (as clip.py does), and saves its last frame.
# Usage: grade.sh SRC DST R G B   e.g. 0.370 0.405 0.585 is the game's night light at the start of beat 1.
FF=/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe
cd /mnt/c/Users/b2mus/.simpligen-agent/clips || exit 1
"$FF" -hide_banner -loglevel error -y -i "$1.mp4" -vf "colorchannelmixer=rr=$3:gg=$4:bb=$5" -an \
  -c:v libx264 -preset slow -crf 18 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart "$2.mp4" </dev/null
"$FF" -hide_banner -loglevel error -y -sseof -0.3 -i "$2.mp4" -update 1 "$2-last.png" </dev/null
ls -la "$2.mp4" | awk '{print $5, $NF}'
