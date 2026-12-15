#!/bin/bash
# Story-clip pilot for Keys of the Kingdom, beats 1 to 3 of Chapter 1.
# Beats 1 and 2 start from composed frames and are asked for together; beat 3 starts
# from the last frame of beat 2 so the two clips join without a jump.
cd ~/sg
STYLE='Hand-drawn 2D cartoon animation style, storybook illustration, soft dawn colors.'
# Beat 1 now follows the opening film (opening.sh): Leo and the lambs already stand on the road
# where beat 2 begins, and only the light changes (the game takes it from night to dawn as the
# player types). Leo must keep facing right for the cut into beat 2, so the prompt keeps him still;
# the kept take (seed 77) still drifts right after frame 56, so the game's clip is its first 56
# frames (3.5 s), cut by opening.sh.
P1="$STYLE The lion cub stands still on the road facing the lambs, smiling and blinking sleepily, his tail swishing slowly. The four lambs stand quietly on the road, flicking their ears. Thin clouds drift slowly to the right across the pink sky and the flags on the castle towers flutter. Grass and wildflowers sway gently in the breeze. Fixed camera."
# Beat 2 was redone to match: its start frame puts the lambs where beat 1 leaves them, near the cottage,
# and beats 3 to 5 were remade after it so the chain still joins.
P2="$STYLE The lion cub in the white shirt and blue scarf opens his mouth in a big yawn and stretches both arms high above his head, then takes a few happy bouncy steps over to the four lambs and stops right beside them in the middle of the road, smiling down at them. The lambs lift their heads and look up at him. Grass sways in the breeze. Fixed camera."
P3="$STYLE The lion cub stops and stands in the middle of the road. The four lambs turn toward him and bleat happily with their mouths open wide, and two of them hop in place. The lion cub laughs and waves one paw at them. Grass and wildflowers sway in the breeze. Fixed camera."
WORK=/mnt/c/Users/b2mus/.simpligen-agent/clips
./clip.py ch1-b01-v7 frames/ch1-b01-start.png "$P1" --seed 77 > out/b01.log 2>&1 &
sleep 8
./clip.py ch1-b02 frames/ch1-b02-start.png "$P2" --seed 2024 > out/b02.log 2>&1
if [ -f "$WORK/ch1-b02-last.png" ]; then
  cp "$WORK/ch1-b02-last.png" frames/ch1-b03-start.png
  ./clip.py ch1-b03 frames/ch1-b03-start.png "$P3" > out/b03.log 2>&1
fi
wait
echo pilot finished
