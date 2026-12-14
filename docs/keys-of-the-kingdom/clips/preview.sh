#!/bin/bash
# Join the 24 Chapter 1 clips into one captioned preview (1248x720, H.264). Run on Panzer.
# Captions: preview-ch1.ass in this folder, copied to clips/preview/ch1.ass on Panzer, with georgiab.ttf and arialbd.ttf in clips/preview/fonts.
FF=/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe
cd /mnt/c/Users/b2mus/.simpligen-agent/clips || exit 1
IN=(-loop 1 -framerate 16 -t 3.5 -i ch1-b24-last.png)
FC="[0:v]scale=1248:720:flags=lanczos,gblur=sigma=5,eq=brightness=-0.2,setsar=1,format=yuv420p,fade=t=in:st=0:d=0.6[t];"
CAT="[t]"
for i in $(seq 1 24); do
  n=$(printf %02d $i); IN+=(-i ch1-b$n.mp4)
  FC+="[$i:v]scale=1248:720:flags=lanczos,setsar=1,format=yuv420p[v$i];"; CAT+="[v$i]"
done
FC+="${CAT}concat=n=25:v=1:a=0,fade=t=out:st=124.2:d=0.8,subtitles=preview/ch1.ass:fontsdir=preview/fonts[out]"
"$FF" -hide_banner -loglevel error -y "${IN[@]}" -filter_complex "$FC" -map "[out]" \
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -r 16 -movflags +faststart \
  preview/keys-ch1-preview.mp4 </dev/null 2>&1 | grep -v -i fontconfig | head -20
ls -la preview/keys-ch1-preview.mp4
