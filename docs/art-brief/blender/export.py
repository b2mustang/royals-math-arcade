# Writes what the games need of the rig: his bones and his bending pieces with their weights. make.py runs it in Blender's Python.
import bpy, json, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import net, rig as R
from net import taken
R.FRAMES=1; net.COARSE=1.85; found={}
for suit,ranks in (('royal',(1,2,3)),('linen',(0,))):
    bpy.ops.wm.read_factory_settings(use_empty=True); ob=R.armature(); R.dress(ob,suit)
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        key=o.name; body=taken(o,'expression' if o.name=='expression' else o['pic'].split('-')[0]); v,faces=body['v'],body['f']
        on=[r for r in ranks if key not in ('cape','tabard') or r==3]
        if key in found and found[key]['v']==v and found[key]['f']==faces: found[key]['on']+=on
        elif key in found: found[key+'-linen']={**body,'on':on}
        else: found[key]={**body,'on':on}
json.dump(dict(bones=[[n,*a,p] for n,a,b,p in R.BONES],pieces=found),open(os.environ['LEO_WORK']+'/rig.json','w'))
print('pieces',len(found),'points',{r:sum(len(p['v']) for p in found.values() if r in p['on']) for r in range(4)},'faces',{r:sum(len(p['f']) for p in found.values() if r in p['on']) for r in range(4)})
for n,p in sorted(found.items(),key=lambda q:-q[1]['depth']): print(f"{n:16}{p['depth']:6} {p['pic']:10} on {p['on']} points {len(p['v'])} faces {len(p['f'])}")
