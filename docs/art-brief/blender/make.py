# Makes Leo for the games from his painting: cuts the pieces, paints the parts it hides, hangs them on his skeleton in
# Blender, and packs the result. Writes dist/leo-skin.mjs and dist/assets/leo/lion.webp and suit-*.webp.
# Usage: python3 docs/art-brief/blender/make.py BLENDER_PYTHON [WORK_FOLDER]
# This Python needs numpy, opencv-python and pillow. BLENDER_PYTHON is one that has Blender in it (pip install bpy).
# WORK_FOLDER keeps the steps in between, to look at. Then `BLENDER_PYTHON rig.py` with LEO_WORK set to it saves leo.blend there.
import json, os, shutil, subprocess, sys, tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE+'/../cut')
import cv2, numpy as np
from parts import P, build
from atlas import bare
if len(sys.argv)<2: sys.exit('Usage: make.py BLENDER_PYTHON [WORK_FOLDER]')
WORK=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else tempfile.mkdtemp(); env={**os.environ,'LEO_WORK':WORK}
for d in ('parts','tex','face'): os.makedirs(WORK+'/'+d,exist_ok=True)
where={}
for n in P: a,where[n]=build(n,bare() if n=='head' else None); cv2.imwrite(f'{WORK}/parts/{n}.png',cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA))
json.dump(where,open(WORK+'/parts/where.json','w'))
# leo-face.mjs draws his feelings while the game runs, so the rig needs only the size of that picture.
cv2.imwrite(WORK+'/face/face-0001.png',np.zeros((540,480,4),np.uint8))
for i in range(4): shutil.copy(f'{HERE}/swords/{i}.png',f'{WORK}/tex/sword-{i}.png')
shutil.copy(HERE+'/swords/3.png',WORK+'/tex/sword.png')
for python,step in ((sys.executable,'paint.py'),(sys.argv[1],'export.py'),(sys.executable,'skin.py')): subprocess.run([python,HERE+'/'+step],env=env,check=True)
