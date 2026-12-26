# Packs the puppet pieces: head.webp (with eyelid and muzzle patches) and one sheet per outfit. Usage: atlas.py OUTDIR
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
if __name__=='__main__':
    info={}
    # The head, and the same head with its eyes shut and its mouth painted out.
    eyes=[(604,176),(622,176),(660,180),(690,200),(690,226),(660,226),(632,216),(610,196)],[(742,216),(752,208),(778,208),(798,222),(792,246),(770,246),(746,234)]
    mouth=[(622,240),(640,236),(662,252),(690,268),(740,284),(768,300),(762,316),(744,346),(712,346),(676,328),(650,300),(636,270),(622,256)]
    em=sum(poly(q) for q in eyes); mm=poly(mouth); clean=cv2.inpaint(src,((em+mm)>.2).astype(np.uint8)*255,7,cv2.INPAINT_TELEA); clean=np.where((em+mm)[...,None]>.2,cv2.GaussianBlur(clean,(0,0),2.4),clean)
    pics={}; a,box=build('head'); k=UNIT['head']*D; pics['head']=small(a,k); info['head']=box
    for n,m,b in (('lids',em,(598,170,804,252)),('muzzle',mm,(614,230,776,352))):
        al=np.clip(cv2.GaussianBlur(cv2.dilate(m,disc(2)),(0,0),2),0,1); q=np.dstack([clean,(al*255)]).round().astype(np.uint8)[b[1]:b[3],b[0]:b[2]]; pics[n]=small(q,k); info[n]=list(b)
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
