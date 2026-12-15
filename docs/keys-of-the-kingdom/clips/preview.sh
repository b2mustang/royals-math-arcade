#!/bin/bash
# Join the Chapter 1 opening film and its 24 beat clips into one captioned preview
# (1248x720, H.264). Run on Panzer.
# Captions: preview-ch1.ass in this folder, copied to clips/preview/ch1.ass on Panzer, with georgiab.ttf and arialbd.ttf in clips/preview/fonts.
# Beat 1 goes from the game's night light to its dawn light over the clip, as it does while the player types.
FF=/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe
cd /mnt/c/Users/b2mus/.simpligen-agent/clips || exit 1
IN=(-loop 1 -framerate 16 -t 3.5 -i ch1-b24-last.png)
FC="[0:v]scale=1248:720:flags=lanczos,gblur=sigma=5,eq=brightness=-0.2,setsar=1,format=yuv420p,fade=t=in:st=0:d=0.6[t];"
CAT="[t]"
NAMES=(ch1-intro-1 ch1-intro-2 ch1-intro-3 ch1-intro-4)
frames() { "$FF" -hide_banner -i "$1" -map 0:v -f null - </dev/null 2>&1 | grep -o "frame= *[0-9]*" | tail -1 | tr -dc 0-9; }
for i in $(seq 1 24); do NAMES+=(ch1-b$(printf %02d $i)); done
TOTAL=0
for i in "${!NAMES[@]}"; do
  f=$(frames ${NAMES[$i]}.mp4); TOTAL=$((TOTAL + f))
  k=$((i + 1)); n=${NAMES[$i]}; IN+=(-i $n.mp4)
  if [ "$n" = ch1-b01 ]; then
    FC+="[$k:v]scale=1248:720:flags=lanczos,setsar=1,format=gbrp,split[n$k][d$k];"
    FC+="[n$k]colorchannelmixer=rr=0.370:gg=0.405:bb=0.585[nn$k];[d$k]colorchannelmixer=rr=1:gg=0.919:bb=0.893[dd$k];"
    D1=$(python3 -c "print(round($f / 16, 4))")
    FC+="[nn$k][dd$k]blend=all_expr='A*(1-min(T/$D1\,1))+B*min(T/$D1\,1)',format=yuv420p[v$k];"
  else
    FC+="[$k:v]scale=1248:720:flags=lanczos,setsar=1,format=yuv420p[v$k];"
  fi
  CAT+="[v$k]"
done
N=$((${#NAMES[@]} + 1))
END=$(python3 -c "print(round(3.5 + $TOTAL / 16 - 0.8, 2))")
FC+="${CAT}concat=n=$N:v=1:a=0,fade=t=out:st=$END:d=0.8,subtitles=preview/ch1.ass:fontsdir=preview/fonts[out]"
"$FF" -hide_banner -loglevel error -y "${IN[@]}" -filter_complex "$FC" -map "[out]" \
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -r 16 -movflags +faststart \
  preview/keys-ch1-preview.mp4 </dev/null 2>&1 | grep -v -i fontconfig | head -20
ls -la preview/keys-ch1-preview.mp4
