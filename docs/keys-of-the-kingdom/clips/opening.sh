#!/bin/bash
# The Chapter 1 opening film (four clips that play after the chapter title) and the new beat 1.
# Run on Panzer, a step at a time: each step's takes were checked with sheet.sh before the next.
# Kept takes are named here; the other takes stay on Panzer as -v1, -v2 and so on.
cd ~/sg
W=/mnt/c/Users/b2mus/.simpligen-agent/clips
FF=/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe
STYLE='Hand-drawn 2D cartoon animation style, storybook illustration, soft early morning colors.'
take() { ./clip.py "$1" "$2" "$STYLE $3" --seed "$4" > "out/$1.log" 2>&1; }
encode() { "$FF" -hide_banner -loglevel error -y "$@" -an -c:v libx264 -preset slow -crf 18 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart </dev/null; }

case "$1" in
places)
  # New rooms in the painting's style, made by moving the camera on from the farm. Wan adds
  # people late in these moves whatever the prompt says, so the plates are frames from before that.
  # Start close on the cottage: from the wider farm view the camera went to the barn's door instead.
  take ch1-intro-pan2-v1 frames/ch1-intro-pan2-start.png "The camera moves slowly forward toward the cottage's wooden front door. The front door swings open inward, and the camera glides through the open doorway into a cozy farmhouse kitchen with a stone hearth and a crackling fire, a wooden table, copper pots, and a wooden staircase leading up. No people or animals." 4242
  # Frame 36 is the open door from outside (shot 4); the last frame is the kitchen.
  "$FF" -hide_banner -loglevel error -y -i $W/ch1-intro-pan2-v1.mp4 -vf "select=eq(n\,36)" -vframes 1 $W/pan2v1-f36.png </dev/null
  cp $W/ch1-intro-pan2-v1-last.png frames/ch1-intro-kitchen.png
  # The whole kitchen (frame 30 is shot 3's room) and the way up to Leo's room (its last frame).
  take ch1-intro-pan3-v2 frames/ch1-intro-kitchen.png "The camera slowly pulls back and rises to show the whole cozy farmhouse kitchen: a crackling fire is lit in the stone hearth, the wooden table and chairs stand in the middle of the room, and the wooden staircase on the right leads up to the loft. No people or animals." 11
  "$FF" -hide_banner -loglevel error -y -i $W/ch1-intro-pan3-v2.mp4 -vf "select=eq(n\,30)" -vframes 1 $W/pan3v2-f30.png </dev/null
  take ch1-intro-pan4-v2 frames/ch1-intro-kitchen.png "The camera glides up the wooden staircase on the right, past the top step, into a cozy attic bedroom under a sloping wooden roof, with a small bed covered by a patchwork quilt, a little round window glowing with pale dawn light, and a tall wooden wardrobe. No people or animals." 11
  cp $W/ch1-intro-pan4-v2-last.png frames/ch1-intro-bedroom.png
  # A close look into the open wardrobe (shot 2's plate is its last frame, cleaned by wardrobe_plate.py).
  take ch1-intro-pan6-v1 frames/ch1-intro-bedroom.png "The doors of the tall wooden wardrobe swing open and the camera moves in close to look inside it, where a royal blue neckerchief hangs from a wooden peg next to a few folded cream shirts. Soft dawn light. No people or animals." 4242
  # Down to the floor by the bed (shot 1's plate is its last frame).
  take ch1-intro-pan5-v1 frames/ch1-intro-bedroom.png "The camera slowly moves down and forward to a close view of the worn wooden floorboards right beside the bed, with the edge of the bed and the patchwork quilt hanging down at the top of the frame and a small braided rag rug on the floor. Pale dawn light falls across the boards. No people or animals." 4242
  ;;
shots)
  # Start pictures come from compose_frames.py (ch1-intro-1-land, ch1-intro-2b-start, ch1-intro-3-start and
  # ch1-intro-4-start), copied to frames/.
  # Shot 1 is made backwards: the start picture has the paws planted on the rug, the clip lifts
  # them out of the frame, and finish plays it in reverse so it ends on the planted paws.
  # (An earlier legs cut-out clipped a toe, which the clip copied; leo-legs now keeps both paws whole.)
  take ch1-intro-1r-v4 frames/ch1-intro-1-land.png "Close-up. The lion cub hops up, and his bare paws lift off the rag rug and rise straight up out of the top of the frame, leaving the rug empty. Fixed camera." 4242
  # Shot 2: Leo's paw is in the start picture; asked to bring a paw in from off-screen, Wan drew a whole cub.
  take ch1-intro-2b-v1 frames/ch1-intro-2b-start.png "Close-up inside the wardrobe. The lion cub's furry golden paw reaches up, grabs the royal blue neckerchief hanging on the hanger, and pulls it down and out of the bottom of the frame. The shirts on their hangers sway gently. Fixed camera." 4242
  take ch1-intro-3-v2 frames/ch1-intro-3-start.png "The lion cub runs quickly down the wooden stairs, waving happily to his mother and father. His parents smile and wave back at him. A fire crackles in the stone hearth. Fixed camera." 11
  take ch1-intro-4-v2 frames/ch1-intro-4-start.png "The lion cub steps down from the doorstep onto the grass with a big happy smile and waves one paw. The four little lambs trot along the dirt path toward him, bleating happily, and gather around him. Grass sways gently in the breeze. Fixed camera." 11
  ;;
finish)
  cd $W
  # Shot 1: frames 10-69 backwards (from the empty rug to the planted paws), dimmed toward the
  # dim room of shot 2.
  encode -i ch1-intro-1r-v4.mp4 -vf "trim=start_frame=10:end_frame=70,setpts=PTS-STARTPTS,reverse,colorchannelmixer=rr=0.62:gg=0.60:bb=0.64" ch1-intro-1.mp4
  # Shot 2: ends once the paw has taken the neckerchief out of the frame.
  encode -i ch1-intro-2b-v1.mp4 -frames:v 64 ch1-intro-2.mp4
  cp ch1-intro-3-v2.mp4 ch1-intro-3.mp4
  # Shot 4 gets the game's night light, the light beat 1 starts in, so the cut into beat 1 matches.
  ~/sg/grade.sh ch1-intro-4-v2 ch1-intro-4 0.370 0.405 0.585
  # Beat 1 (pilot.sh): Leo drifts right after frame 56, and beat 2 starts with him in place.
  encode -i ch1-b01-v7.mp4 -frames:v 56 ch1-b01.mp4
  ;;
*) echo "usage: opening.sh places | shots | finish"; exit 1 ;;
esac
