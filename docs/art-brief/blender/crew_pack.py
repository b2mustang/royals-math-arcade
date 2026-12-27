# Packs one of Leo's friends for the games, or cuts the pieces for the rig first. make_crew.py runs it.
# Usage: crew_pack.py cut WHO, then crew.py in Blender, then crew_pack.py pack WHO. Writes dist/WHO-skin.mjs and dist/assets/crew/WHO.webp.
import json, os, sys, importlib, numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE+'/../cut')
from PIL import Image
from brush import trim
STEP,WHO=sys.argv[1:3]; W=os.environ['CREW_WORK']+'/'+WHO; DIST=HERE+'/../../../dist'; os.makedirs(W,exist_ok=True); FINE=8
if STEP=='cut':
    module,part={'fennel':('folk','fennel'),'marigold':('folk','marigold')}.get(WHO,(WHO,'parts')); pics,feet,*more=getattr(importlib.import_module(module),part)(); scale=more[0] if more else {}; at={}
    for n,a in pics.items(): p,x,y=trim(a); k=scale.get(n,1); at[n]=(x/k,y/k) if not isinstance(k,tuple) else (x,y); p=np.clip(p,0,255).round().astype(np.uint8); p[p[...,3]==0]=[74,45,36,0]; Image.fromarray(p).save(f'{W}/{n}.png')
    json.dump(dict(feet=feet,at=at,scale=scale),open(W+'/where.json','w'))
    # The games draw the face while they run, so the rig needs only an empty picture in its place.
    Image.new('RGBA',(8,8)).save(W+'/expression.png'); sys.exit()
G=json.load(open(W+'/rig.json')); ID={b[0]:i for i,b in enumerate(G['bones'])}; pics={}; PAD=6
for p in G['pieces']:
    if p['pic']!='expression' and p['pic'] not in pics: pics[p['pic']]=np.array(Image.open(f"{W}/{p['pic']}.png"))
width=max(400,max(p.shape[1] for p in pics.values())+2*PAD); x=y=PAD; row=0; where={}
for n,p in sorted(pics.items(),key=lambda q:-q[1].shape[0]):
    h,w=p.shape[:2]
    if x+w+PAD>width: x=PAD; y+=row+PAD; row=0
    where[n]=[x,y,1]; x+=w+PAD; row=max(row,h)
S=np.zeros((y+row+PAD,width,4),np.uint8); S[...,:3]=[74,45,36]
for n,(x,y,_) in where.items(): h,w=pics[n].shape[:2]; S[y:y+h,x:x+w]=pics[n]
os.makedirs(DIST+'/assets/crew',exist_ok=True); path=f'{DIST}/assets/crew/{WHO}.webp'; Image.fromarray(S).save(path,quality=92,method=6,exact=True)
js=lambda o:json.dumps(o,separators=(',',':'))
def piece(p):
    flat=[]; [flat.extend((a,b,round(x*FINE),round(y*FINE))) for a,b,x,y in p['v']]; ws=[]
    for w in p['w']:
        q=[max(1,round(k*255)) for _,k in w]; q[0]+=255-sum(q); ws.append(len(w)); [ws.extend((ID[b],k)) for (b,_),k in zip(w,q)]
    return dict(name=p['name'],pic=p['pic'],tint=round(1-(1-p['tint'])**(1/2.2),3),v=flat,w=ws,f=[i for f in p['f'] for i in f])
with open(f'{DIST}/{WHO}-skin.mjs','w') as f:
    f.write(f'// {WHO.capitalize()}, rigged in Blender. Made by docs/art-brief/blender/make_crew.py; do not edit by hand.\n// A bone is [name, x, y, parent]: the joint it turns on, with the feet at 0, 0 and x to the front.\nexport const BONES = [\n'+',\n'.join(' '+js([b[0],round(b[1],2),round(b[2],2),ID[b[3]] if b[3] else -1]) for b in G['bones'])+'];\n')
    f.write(f'// Pieces from back to front. v: picture x, y, then where that point rests on the body, in 1/{FINE} of a unit. w: how many bones\n// pull on each point, then each bone and its share of 255. f: the four corners of every cell.\nexport const PIECES = [\n'+',\n'.join(' '+js(piece(p)) for p in G['pieces'])+'];\n')
    f.write('// Where each picture lies on the sheet, and the part of the head that the drawn face covers.\nexport const SHEET = '+js(dict(size=[S.shape[1],S.shape[0]],at=where))+';\nexport const FACE = '+js(G['face'])+';\n')
print(WHO,'sheet',S.shape[1],S.shape[0],os.path.getsize(path)//1024,'KB, skin',os.path.getsize(f'{DIST}/{WHO}-skin.mjs')//1024,'KB')
