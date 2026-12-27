# Writes what the games need of the rig: his bones and his bending pieces with their weights. make.py runs it in Blender's Python.
import bpy, json, sys, os, math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import rig as R
from rig import S
R.FRAMES=1; R.COARSE=1.85; found={}
for suit,ranks in (('royal',(1,2,3)),('linen',(0,))):
    bpy.ops.wm.read_factory_settings(use_empty=True); ob=R.armature(); R.dress(ob,suit)
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        w,h=o['size']; uv=o.data.uv_layers[0].data; px={}
        for l in o.data.loops: u=uv[l.index].uv; px[l.vertex_index]=(round(u[0]*w),round((1-u[1])*h))
        names={g.index:g.name for g in o.vertex_groups}
        v=[]; ws=[]
        for q in o.data.vertices:
            v.append([*px[q.index],round(q.co.x/S,2),round(-q.co.z/S,2)]); g=sorted(((names[k.group],k.weight) for k in q.groups),key=lambda k:-k[1])[:5]; t=sum(k[1] for k in g); ws.append([(n,k/t) for n,k in g if k/t>.004])
        faces=[list(p.vertices) for p in o.data.polygons]; key=o.name; pic=o['pic'].split('-')[0]; pic='expression' if o.name=='expression' else pic
        body=dict(pic=pic,depth=round(o.location.y,3),tint=round(o['tint'],3),v=v,w=ws,f=faces,size=[w,h])
        on=[r for r in ranks if key not in ('cape','tabard') or r==3]
        if key in found and found[key]['v']==v and found[key]['f']==faces: found[key]['on']+=on
        elif key in found: found[key+'-linen']={**body,'on':on}
        else: found[key]={**body,'on':on}
json.dump(dict(bones=[[n,*a,p] for n,a,b,p in R.BONES],pieces=found),open(os.environ['LEO_WORK']+'/rig.json','w'))
print('pieces',len(found),'points',{r:sum(len(p['v']) for p in found.values() if r in p['on']) for r in range(4)},'faces',{r:sum(len(p['f']) for p in found.values() if r in p['on']) for r in range(4)})
for n,p in sorted(found.items(),key=lambda q:-q[1]['depth']): print(f"{n:16}{p['depth']:6} {p['pic']:10} on {p['on']} points {len(p['v'])} faces {len(p['f'])}")
