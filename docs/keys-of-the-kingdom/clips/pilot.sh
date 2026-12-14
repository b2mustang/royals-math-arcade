#!/bin/bash
# Story-clip pilot for Keys of the Kingdom, beats 1 to 3 of Chapter 1.
# Beats 1 and 2 start from composed frames and are asked for together; beat 3 starts
# from the last frame of beat 2 so the two clips join without a jump.
cd ~/sg
STYLE='Hand-drawn 2D cartoon animation style, storybook illustration, soft dawn colors.'
# Beat 1 was redone: in the first take the lambs walked at the camera, then beat 2 cut back to them
# small on the road. Now the shot is wider (the cottage shows) and they trot left toward the cottage,
# stopping where beat 2 picks them up.
P1="$STYLE The four small white lambs trot together to the left along the dirt road toward the thatched cottage, then slow down and stop in the middle of the road, just past the fence. Thin clouds drift slowly to the right across the pink sky and the flags on the castle towers flutter. Grass and wildflowers sway gently in the breeze. Fixed camera."
# Beat 2 was redone to match: its start frame puts the lambs where beat 1 leaves them, near the cottage,
# and beats 3 to 5 were remade after it so the chain still joins.
P2="$STYLE The lion cub in the white shirt and blue scarf opens his mouth in a big yawn and stretches both arms high above his head, then takes a few happy bouncy steps over to the four lambs and stops right beside them in the middle of the road, smiling down at them. The lambs lift their heads and look up at him. Grass sways in the breeze. Fixed camera."
P3="$STYLE The lion cub stops and stands in the middle of the road. The four lambs turn toward him and bleat happily with their mouths open wide, and two of them hop in place. The lion cub laughs and waves one paw at them. Grass and wildflowers sway in the breeze. Fixed camera."
WORK=/mnt/c/Users/b2mus/.simpligen-agent/clips
./clip.py ch1-b01 frames/ch1-b01-start.png "$P1" --seed 4242 > out/b01.log 2>&1 &
sleep 8
./clip.py ch1-b02 frames/ch1-b02-start.png "$P2" --seed 2024 > out/b02.log 2>&1
if [ -f "$WORK/ch1-b02-last.png" ]; then
  cp "$WORK/ch1-b02-last.png" frames/ch1-b03-start.png
  ./clip.py ch1-b03 frames/ch1-b03-start.png "$P3" > out/b03.log 2>&1
fi
wait
echo pilot finished
