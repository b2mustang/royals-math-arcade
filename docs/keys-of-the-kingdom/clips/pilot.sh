#!/bin/bash
# Story-clip pilot for Keys of the Kingdom, beats 1 to 3 of Chapter 1.
# Beats 1 and 2 start from composed frames and are asked for together; beat 3 starts
# from the last frame of beat 2 so the two clips join without a jump.
cd ~/sg
STYLE='Hand-drawn 2D cartoon animation style, storybook illustration, soft dawn colors.'
P1="$STYLE The four small white lambs on the dirt road nibble the grass, flick their ears and shuffle a step closer together. Thin clouds drift slowly to the right across the pink sky and the flags on the castle towers flutter. Grass and wildflowers sway gently in the breeze. The camera slowly pushes in."
P2="$STYLE The lion cub in the white shirt and blue scarf opens his mouth in a big yawn and stretches both arms high above his head, then bounces happily along the dirt road toward the lambs on the right, his tail swinging. The lambs lift their heads to watch him. Grass sways in the breeze. Fixed camera."
P3="$STYLE The lambs turn toward the lion cub and bleat happily with their mouths open wide, and two of them hop in place. The lion cub laughs and waves one paw at them. Grass and wildflowers sway in the breeze. Fixed camera."
WORK=/mnt/c/Users/b2mus/.simpligen-agent/clips
./clip.py ch1-b01 frames/ch1-b01-start.png "$P1" > out/b01.log 2>&1 &
sleep 8
./clip.py ch1-b02 frames/ch1-b02-start.png "$P2" > out/b02.log 2>&1
if [ -f "$WORK/ch1-b02-last.png" ]; then
  cp "$WORK/ch1-b02-last.png" frames/ch1-b03-start.png
  ./clip.py ch1-b03 frames/ch1-b03-start.png "$P3" > out/b03.log 2>&1
fi
wait
echo pilot finished
