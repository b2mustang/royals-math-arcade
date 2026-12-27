# Makes Leo's friends for the games: cuts their pieces from the paintings, hangs them on their skeletons in Blender, and packs
# the result into dist/WHO-skin.mjs and dist/assets/crew/WHO.webp. Everyone is made at the same time.
# Usage: python3 docs/art-brief/blender/make_crew.py BLENDER_PYTHON [WORK_FOLDER] [WHO ...]
# This Python needs numpy, opencv-python and pillow. BLENDER_PYTHON is one that has Blender in it (pip install bpy).
import os, subprocess, sys, tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); ALL=['dot','tally','fennel','marigold','gosling','cub']
if len(sys.argv)<2: sys.exit('Usage: make_crew.py BLENDER_PYTHON [WORK_FOLDER] [WHO ...]')
WORK=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else tempfile.mkdtemp(); who=sys.argv[3:] or ALL; env={**os.environ,'CREW_WORK':WORK}
for steps in ((sys.executable,'crew_pack.py','cut'),(sys.argv[1],'crew.py'),(sys.executable,'crew_pack.py','pack')):
    runs=[subprocess.Popen([steps[0],HERE+'/'+steps[1],*steps[2:],n],env=env) for n in who]
    if any([p.wait() for p in runs]): sys.exit('Something went wrong in '+steps[1])
