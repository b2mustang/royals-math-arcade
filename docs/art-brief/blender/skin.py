# Packs what export.py took from Blender for the games. make.py runs it.
# Pictures: assets/leo/lion.webp (his head without a face, and the royal shield) and one suit-*.webp for each outfit.
# Numbers: leo-skin.mjs, with his bones, his pieces, and where each picture lies on its sheet.
import json, os, subprocess, sys, numpy as np, cv2
JOB=int(sys.argv[1]) if len(sys.argv)>1 else None
HERE=os.path.dirname(os.path.abspath(__file__)); WORK=os.environ['LEO_WORK']; DIST=HERE+'/../../../dist'; OUT=DIST+'/assets/leo'; sys.path.insert(0,HERE+'/../cut')
from atlas import build, tinted, small, bare, Image
D=3; PAD=10; SUITS=('linen','leather','steel','royal')
G=json.load(open(WORK+'/rig.json')); BONES=G['bones']; ID={b[0]:i for i,b in enumerate(BONES)}; PIECES=sorted(G['pieces'].items(),key=lambda q:-q[1]['depth'])
# Leo's units for each pixel of a cut piece, from rig.py's HOLD. Painted parts have ten pixels to a unit.
UNIT=dict(head=.165,torso=.206,tabard=.17,tasset=.165,pauldron=.2,forearm=.185,fist=.152,cuisse=.16,greave=.205,foot=.137,tuft=.2,shield=.165)
def pack(pics,width):
    x=y=PAD; row=0; at={}
    for n,p in sorted(pics.items(),key=lambda q:-q[1].shape[0]):
        h,w=p.shape[:2]
        if x+w+PAD>width: x=PAD; y+=row+PAD; row=0
        at[n]=(x,y); x+=w+PAD; row=max(row,h)
    S=np.zeros((y+row+PAD,width,4),np.uint8)
    for n,(x,y) in at.items(): h,w=pics[n].shape[:2]; S[y:y+h,x:x+w]=pics[n]
    return S,at
def soft(name,suit):
    p=f'{WORK}/tex/{name}-{suit}.png'
    if name=='sword': p=f'{WORK}/tex/sword-{SUITS.index(suit)}.png'
    elif not os.path.exists(p): p=f'{WORK}/tex/{name}.png'
    return cv2.cvtColor(cv2.imread(p,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA)
def save(S,name):
    S=S.copy(); S[S[...,3]==0]=[27,18,38,0]; Image.fromarray(S).save(f'{OUT}/{name}.webp',quality=90,method=6,exact=True); print(name,S.shape[1],S.shape[0],os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
def lion():
    pics={n:small(build(n,bare() if n=='head' else None)[0],UNIT[n]*D) for n in ('head','shield')}; S,at=pack(pics,600); save(S,'lion')
    return dict(size=[S.shape[1],S.shape[0]],head=[*at['head'],round(UNIT['head']*D,4)],shield=[*at['shield'],*pics['shield'].shape[1::-1]])
def dress(r):
    # One outfit: every picture it needs, in its own colors, on one sheet.
    suit=SUITS[r]; pics={}
    for n,p in PIECES:
        q=p['pic']
        if r not in p['on'] or q in pics or q in ('head','expression'): continue
        if q in UNIT: a,box=build(q); k=UNIT[q]*D; a=tinted(a,box,q,suit)
        else: a=soft(q,suit); k=.4375 if q=='tunic' else .3
        assert [a.shape[1],a.shape[0]]==p['size'],(q,a.shape,p['size']); pics[q]=(small(a,k),k)
    S,at=pack({n:p for n,(p,_) in pics.items()},720); save(S,'suit-'+suit); return dict(size=[S.shape[1],S.shape[0]],**{n:[*at[n],round(pics[n][1],4)] for n in pics})
def piece(n,p):
    flat=[]; [flat.extend((a,b,round(x*20),round(y*20))) for a,b,x,y in p['v']]; ws=[]
    for w in p['w']:
        q=[max(1,round(k*255)) for _,k in w]; q[0]+=255-sum(q); ws+= [len(w)]; [ws.extend((ID[b],k)) for (b,_),k in zip(w,q)]
    # Blender mixes shade in linear light; on a screen the same shade needs a smaller number.
    return dict(name=n.replace('-linen',''),pic=p['pic'],on=sum(1<<r for r in p['on']),tint=round(1-(1-p['tint'])**(1/2.2),3),v=flat,w=ws,f=[i for f in p['f'] for i in f])
np.seterr(all='ignore')
if JOB is not None: json.dump(lion() if JOB==4 else dress(JOB),open(f'{WORK}/sheet-{JOB}.json','w')); sys.exit()
# Each sheet is made by a program of its own, all at once.
runs=[subprocess.Popen([sys.executable,os.path.abspath(__file__),str(i)]) for i in range(5)]
assert not any([p.wait() for p in runs])
*SHEETS,LION=[json.load(open(f'{WORK}/sheet-{i}.json')) for i in range(5)]
js=lambda o:json.dumps(o,separators=(',',':'))
with open(DIST+'/leo-skin.mjs','w') as f:
    f.write('// Leo as he was rigged in Blender. Made by docs/art-brief/blender/skin.py; do not edit by hand.\n// A bone is [name, x, y, parent]: the joint it turns on, in 1/256 of his height, feet at y=0, x to his front.\nexport const BONES = [\n'+',\n'.join(' '+js([b[0],round(b[1],2),round(b[2],2),ID[b[3]] if b[3] else -1]) for b in BONES)+'];\n')
    f.write('// Pieces from back to front. on: which outfits wear it (1 linen, 2 leather, 4 steel, 8 royal). v: picture x, y, then where that\n// point rests on Leo, in 1/20 of a unit. w: how many bones pull on each point, then each bone and its share of 255. f: the four corners of every cell.\nexport const PIECES = [\n'+',\n'.join(' '+js(piece(n,p)) for n,p in PIECES)+'];\n')
    f.write('// Where each picture lies on its sheet, and its scale there.\nexport const LION = '+js(LION)+';\nexport const SHEETS = [\n'+',\n'.join(' '+js(s) for s in SHEETS)+'];\n')
print('leo-skin.mjs',os.path.getsize(DIST+'/leo-skin.mjs')//1024,'KB')
