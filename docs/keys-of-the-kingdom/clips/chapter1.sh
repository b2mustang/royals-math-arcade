#!/bin/bash
# Story clips for Chapter 1, beats 4 to 24 (beats 1 to 3 come from pilot.sh).
# A start of "after:NAME" begins from the last frame of clip NAME, so the two clips join.
# Beats 6 and 12 start from the last frame of the beat before, with the newcomer added, and
# beats 9 and 24 put everyone where the beat before leaves them (see compose_frames.py).
# Usage: chapter1.sh [BEAT ...]   with no beats, makes every beat listed below in order.
cd ~/sg
WORK=/mnt/c/Users/b2mus/.simpligen-agent/clips
S='Hand-drawn 2D cartoon animation style, storybook illustration.'
declare -A START PROMPT
ORDER=()
beat() { ORDER+=("$1"); START[$1]=$2; PROMPT[$1]="$S $3"; }

beat ch1-b04 after:ch1-b03 "The lion cub stands tall, puts both fists on his hips and smiles proudly, then gives a happy little hop. The lambs gather close around him and look up at him. Grass sways in the breeze. Fixed camera."
beat ch1-b05 after:ch1-b04 "The lion cub kneels down and holds out a big bundle of fresh green alfalfa in both arms. The hungry lambs crowd around him and nibble the alfalfa happily, their tails wiggling. Fixed camera."
beat ch1-b06 frames/ch1-b06-start.png "A column of knights in shining silver armor and blue capes marches down the winding dirt road from the barn, led by the big brown bear knight at the front, their blue banners waving. The lion cub jumps up, turns toward them and bounces with excitement, waving a small blue flag at them. The four lambs stay together beside him. Fixed camera."
beat ch1-b07 after:ch1-b06 "The lion cub waves his little blue flag high above his head, bouncing on his toes. The big bear knight turns his head toward the cub, smiles and raises one paw to wave back at him. Fixed camera."
beat ch1-b08 after:ch1-b07 "The knights turn away and march off up the winding road past the barn toward the distant mountains, getting smaller as they go. The lion cub swings his little blue flag through the air like a sword, slashing left and right with a big grin. The four lambs stay beside him. Fixed camera."
beat ch1-b09 frames/ch1-b09-start.png "Dark storm clouds roll quickly across the sky and cover the sun, and the light turns gray and gloomy. A strong wind bends the grass, the castle flags whip about and the little blue flag in the lion cub's paw flaps wildly. The four little lambs huddle together and the lion cub looks up at the sky in alarm. Fixed camera."
beat ch1-b10 after:ch1-b09 "Rain begins to pour. The frightened lambs scatter and run off in different directions. The lion cub drops his little flag on the grass and sprints after one of them across the wet grass. Strong wind bends the grass. Fixed camera."
beat ch1-b11 frames/ch1-b11-start.png "In the pouring rain, the lion cub sprints at full speed along the muddy road after the small lamb running ahead of him, his tail streaming behind him. He catches up and the lamb stops and turns to him. Tracking shot following them to the right."
beat ch1-b12 frames/ch1-b12-start.png "In the rain, the lion cub gently sets down the lamb he is holding, and it stays close beside him. Then he tiptoes toward the bush of wildflowers. The small frightened lamb by the bush peeks up, then trots to him and nuzzles his paw. The bushes shake in the wind. Fixed camera."
beat ch1-b13 frames/ch1-b13-start.png "In the rain, the three lambs trot toward the red barn while the lion cub waves them along with his paw. Then the cub stops, cups one paw behind his ear and listens, turning his head to the right. Fixed camera."
beat ch1-b18 frames/ch1-b18-start.png "In the light rain, the lion cub walks toward the barn carrying the small lamb in his arms. The three other lambs hop happily and run to meet them. Fixed camera."
beat ch1-b19 frames/ch1-b19-start.png "The rain stops and the gray clouds part as warm sunlight returns to the meadow. The big bear knight in silver armor smiles warmly at the lion cub and speaks to him, gesturing with one paw. The lion cub looks up at him with wide eyes. Fixed camera."
beat ch1-b20 after:ch1-b19 "The big bear knight kneels down on one knee in front of the lion cub and holds out a rolled parchment scroll tied with a red ribbon and a red wax seal. The lion cub's eyes go wide with wonder and he reaches out to take the scroll. Fixed camera."
beat ch1-b21 after:ch1-b20 "The lion cub hugs the scroll to his chest, then turns and runs happily along the road to the left, his tail bouncing. The bear knight stands up and watches him go, smiling. Fixed camera."
beat ch1-b22 frames/ch1-b22-start.png "Warm golden sunset light. The lion cub talks excitedly to his mother and father in front of the farmhouse, waving his arms. His mother wipes a happy tear from her eye and his father smiles and nods. Then the cub runs to them and they hug. Fixed camera."
beat ch1-b23 frames/ch1-b23-start.png "Purple evening twilight. The lion cub, holding his small blue flag, pushes its pole firmly into the ground beside the wooden fence, then lets go, steps back and looks at it proudly. The little flag flutters in the breeze and the first stars twinkle in the sky. Fixed camera."
beat ch1-b24 frames/ch1-b24-start.png "Night. Soft golden candlelight glows in the many small windows of the castle on the mountain and stars twinkle in the dark blue sky. The lion cub stands on the road beside his little blue flag, gazing up at the castle, his tail swishing slowly, and the flag flutters gently in the breeze. Fixed camera."
# The ravine (beats 14 to 17) starts from frames/ch1-b14-start.png once that frame exists.
beat ch1-b14 frames/ch1-b14-start.png "Heavy rain pours over the rocky ravine. The small lamb on the crumbling ledge trembles and bleats, and little stones crumble off the edge into the misty gorge. The lion cub stares at it with wide eyes. The camera slowly pushes in."
beat ch1-b15 frames/ch1-b15-start.png "The lion cub creeps forward along the narrow wet ledge toward the lamb, one careful step at a time, his arms stretched out for balance. Rain falls and small pebbles trickle down. Fixed camera."
beat ch1-b16 after:ch1-b15 "The lion cub lies flat on his belly on the ledge and stretches his paw out toward the trembling lamb, then gently pulls the lamb into his arms and hugs it. Rain falls. Fixed camera."
beat ch1-b17 after:ch1-b16 "The rock ledge cracks and chunks of stone crumble away into the gorge. The lion cub, hugging the lamb tightly, runs quickly back along the ledge to solid ground. Rain falls. Tracking shot following the cub."

run() {
  local name=$1 start=${START[$1]}
  if [[ $start == after:* ]]; then
    local prev=${start#after:}
    [ -f "$WORK/$prev-last.png" ] || { echo "$name: skipped, $prev has no last frame yet"; return; }
    cp "$WORK/$prev-last.png" "frames/$name-start.png"; start="frames/$name-start.png"
  fi
  [ -f "$start" ] || { echo "$name: skipped, no start frame $start"; return; }
  if ./clip.py "$name" "$start" "${PROMPT[$name]}" > "out/$name.log" 2>&1; then
    echo "$name: done $(grep -o 'finished in [0-9]* s' "out/$name.log")"
  else
    echo "$name: FAILED: $(tail -n 1 "out/$name.log")"
  fi
}

if [ $# -gt 0 ]; then for b in "$@"; do run "$b"; done; else for b in "${ORDER[@]}"; do run "$b"; done; fi
echo "chapter run finished"
