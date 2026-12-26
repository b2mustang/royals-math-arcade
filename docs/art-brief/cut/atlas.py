# Packs the puppet pieces: head.webp (his head without a face, and the royal shield) and one sheet per outfit. Usage: atlas.py OUTDIR
import os, tempfile; WORK=tempfile.mkdtemp(); ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
import sys, json, numpy as np, cv2
from PIL import Image
import parts
from parts import src, build, poly, INK, disc, P
OUT=sys.argv[1]; D=3
UNIT={'head':.175,'foot':.15,'fist':.185,'greave':.21,'shield':.165}   # skeleton units per source pixel, .2 unless listed
def hx(s): return [int(s[i:i+2],16) for i in (1,3,5)]
FUR=[(.06,'#1b1226'),(.3,'#7a3a12'),(.5,'#c06f22'),(.72,'#eb9a37'),(.88,'#ffc766'),(1,'#ffeab4')]
RAMPS={'steel':{'steel':[(.06,'#1b1226'),(.35,'#465167'),(.6,'#8493ae'),(.8,'#b7c5da'),(1,'#f3f8ff')],'gold':[(.06,'#1b1226'),(.35,'#333c50'),(.6,'#66738d'),(.8,'#a3b2ca'),(1,'#edf3ff')],'blue':[(.06,'#1b1226'),(.14,'#3f271d'),(.3,'#754529'),(.55,'#b1733f'),(1,'#e8b982')]},
 'leather':{'steel':[(.06,'#1b1226'),(.35,'#56301e'),(.6,'#965a32'),(.8,'#c0804a'),(1,'#efc28e')],'gold':[(.06,'#1b1226'),(.35,'#5d4430'),(.6,'#a98152'),(.8,'#d9b57c'),(1,'#fff0cd')]},
 'linen':{'steel':FUR,'gold':[(.06,'#1b1226'),(.35,'#6f6350'),(.6,'#b8a684'),(.8,'#e3d6b6'),(1,'#fffaee')],'blue':[(.06,'#1b1226'),(.14,'#54442f'),(.3,'#94815f'),(.55,'#d2c19b'),(1,'#fff6df')]}}
def ramp(L,stops):
    x=[a for a,_ in stops]; c=np.array([hx(b) for _,b in stops],float); return np.dstack([np.interp(L,x,c[:,i]) for i in range(3)])
def soft(v,a,b): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
PAW=poly([(866,1146),(868,1095),(893,1048),(940,1012),(1000,986),(1060,994),(1134,1058),(1134,1126)])
def tinted(a,box,name,kind):
    if kind=='royal': return a
    rgb=a[...,:3].astype(np.float32); r,g,b=[rgb[...,i] for i in range(3)]; mx,mn=rgb.max(2),rgb.min(2); sat=(mx-mn)/np.maximum(mx,1); L=(rgb@np.array([.3,.59,.11]))/255
    hue=np.degrees(np.arctan2(1.732*(g-b),2*r-g-b))%360; B=soft(b-np.maximum(r,g),14,40); belt=soft(24-hue,0,6)*soft(sat,.34,.46)*(mx<150)*(hue<30)
    gold=soft(sat,.24,.42)*(hue>12)*(hue<62)*(1-B)*(1-belt); steel=(1-B)*(1-gold)*(1-belt); out=rgb*belt[...,None]; maps=RAMPS[kind]
    for w,k in ((steel,'steel'),(gold,'gold'),(B,'blue')): out+=(ramp(L,maps[k]) if k in maps else rgb)*w[...,None]
    if name=='foot': m=PAW[box[1]:box[3],box[0]:box[2]][...,None]; out=out*(1-m)+rgb*m
    if name=='tuft': out=rgb
    q=a.copy(); q[...,:3]=np.clip(out,0,255); return q
def small(a,k):
    f=a.astype(np.float32); al=f[...,3:]/255; pre=np.dstack([f[...,:3]*al,f[...,3:]]); w,h=max(1,round(a.shape[1]*k)),max(1,round(a.shape[0]*k)); s=cv2.resize(pre,(w,h),interpolation=cv2.INTER_AREA); al=np.maximum(s[...,3:]/255,1e-4)
    return np.dstack([np.clip(s[...,:3]/al,0,255),s[...,3:]]).round().astype(np.uint8)
def pack(pics,width):
    x=y=2; row=0; at={}
    for n,p in sorted(pics.items(),key=lambda q:-q[1].shape[0]):
        h,w=p.shape[:2]
        if x+w+2>width: x=2; y+=row+4; row=0
        at[n]=(x,y); x+=w+4; row=max(row,h)
    S=np.zeros((y+row+2,width,4),np.uint8)
    for n,(x,y) in at.items(): h,w=pics[n].shape[:2]; S[y:y+h,x:x+w]=pics[n]
    return S,at
def save(S,name):
    # Give the clear pixels the ink colour, so scaling never drags in a pale fringe.
    S=S.copy(); S[S[...,3]==0]=[27,18,38,0]; Image.fromarray(S).save(OUT+'/'+name+'.webp',quality=90,method=6,exact=True)
# What to paint out of his face: brows and eyes, then his mouth.
FEATURES=[[(594,166),(612,146),(640,135),(662,141),(704,166),(720,172),(720,198),(704,212),(692,230),(662,228),(626,216),(604,202),(594,180)],
 [(736,186),(752,190),(780,182),(797,190),(801,204),(794,224),(789,240),(780,246),(768,240),(748,228),(736,212)],
 [(620,242),(640,238),(662,250),(690,272),(736,284),(738,270),(756,270),(754,288),(770,300),(766,316),(750,346),(712,346),(676,336),(648,310),(632,276),(618,258)]]
def fill(img,m,rounds=3000):
    # The paint inside the mask becomes a soft blend of the paint around it. Ink lines nearby never bleed in.
    ys,xs=np.where(m); y0,y1,x0,x1=ys.min()-14,ys.max()+15,xs.min()-14,xs.max()+15
    a=img[y0:y1,x0:x1].astype(np.float32); k=m[y0:y1,x0:x1]; dark=cv2.dilate((a.max(2)<150).astype(np.uint8),disc(2))>0; free=k|dark; a[free]=a[~free].mean(0)
    for _ in range(rounds):
        b=(np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/4; a[free]=b[free]
    soft=np.clip(cv2.GaussianBlur(k.astype(np.float32),(0,0),1.2)*1.6-.1,0,1)[...,None]; out=img.copy(); out[y0:y1,x0:x1]=out[y0:y1,x0:x1]*(1-soft)+a*soft; return out
def bare():
    out=src.astype(np.float32)
    for p in FEATURES: out=fill(out,poly(p)>.4)
    # The far edge of his face ran behind the brow, so its line is drawn again.
    line=np.zeros(src.shape[:2],np.uint8); cv2.polylines(line,[(np.array([(774,181),(785,190),(793,200),(795,210),(792,220),(789,230),(788,240),(790,248)],float)*16).round().astype(np.int32)],False,255,4,cv2.LINE_AA,4)
    k=cv2.GaussianBlur(line.astype(np.float32)/255,(0,0),.8)[...,None]; out=out*(1-k)+np.array([43,20,16],np.float32)*k
    return np.clip(out,0,255).round().astype(np.uint8)
if __name__=='__main__':
    info={}
    # leo-face.mjs draws his brows, eyes and mouth, so his head is packed without them.
    pics={}; a,box=build('head',bare()); k=UNIT['head']*D; pics['head']=small(a,k); info['head']=box
    a,box=build('shield'); pics['shield']=small(a,UNIT['shield']*D); info['shield']=box
    S,at=pack(pics,580); save(S,'head'); table={n:[*at[n],pics[n].shape[1],pics[n].shape[0],info[n][0],info[n][1],round(UNIT.get(n,UNIT['head'])*D,4)] for n in pics}
    for kind in ('royal','steel','leather','linen'):
        pics={}
        for n in P:
            if n in ('head','shield'): continue
            a,box=build(n); info[n]=box; pics[n]=small(tinted(a,box,n,kind),UNIT.get(n,.2)*D)
        S,at=pack(pics,640); save(S,kind)
        t={n:[*at[n],pics[n].shape[1],pics[n].shape[0],info[n][0],info[n][1],round(UNIT.get(n,.2)*D,4)] for n in pics}
        if kind=='royal': table.update(t)
        else: assert all(table[n]==t[n] for n in t)
    json.dump(table,open(WORK+'/table.json','w')); print(json.dumps(table))
    S=Image.new('RGB',(1320,1500),(70,190,90)); y=10
    for r,ks in enumerate((('head','royal'),('steel','leather'),('linen',))):
        x=10; hh=0
        for n in ks: i=Image.open(OUT+'/'+n+'.webp'); S.paste(i,(x,y),i); x+=i.width+20; hh=max(hh,i.height)
        y+=hh+10
    S.crop((0,0,1320,y)).save(WORK+'/atlas.png')
