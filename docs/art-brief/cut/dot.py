# Dot the lamb, cut from two of the arcade's own paintings: head, hooves and tail from keys/lamb-stand.png, clothes from
# keys/leo-cub-idle.png in Dot's colors. Usage: dot.py OUT.webp. Prints where each piece sits, for dist/companions.mjs.
import os, sys, re, json, numpy as np, cv2
from PIL import Image, ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
load=lambda n: np.array(Image.open(ROOT+'/dist/assets/keys/'+n).convert('RGBA')).astype(np.float32)
LINE=np.array([74,45,36],np.float32); BODY=.72   # the lamb's ink, and how big Leo's clothes are on Dot
def hx(s): return [int(s[i:i+2],16) for i in (1,3,5)]
def ramp(L,stops): x=[a for a,_ in stops]; c=np.array([hx(b) for _,b in stops],float); return np.dstack([np.interp(L,x,c[:,i]) for i in range(3)])
def soft(v,a,b): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def poly(pts,shape,s=8): m=np.zeros((shape[0]*s//2,shape[1]*s//2),np.uint8); cv2.fillPoly(m,[(np.array(pts,float)*s/2).round().astype(np.int32)],255); return cv2.resize(m,(shape[1],shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def stroke(img,pts,width,color=LINE,keep=None):
    k=np.zeros(img.shape[:2],np.uint8); cv2.polylines(k,[(np.array(pts,float)*16).round().astype(np.int32)],False,255,int(width),cv2.LINE_AA,4); k=cv2.GaussianBlur(k.astype(np.float32)/255,(0,0),.7)
    if keep is not None: k=k*keep
    img[...,:3]=img[...,:3]*(1-k[...,None])+np.array(color,np.float32)*k[...,None]; img[...,3]=np.maximum(img[...,3],k*255)
def curve(pts,n=14):
    # A smooth line through the points.
    p=np.array([pts[0]]+list(pts)+[pts[-1]],float); out=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False): out.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return out+[p[-2]]
def cut(img,m): a=img.copy(); a[...,3]*=m; return a
def fill(img,m,rounds=2500):
    # The paint inside the mask becomes a soft blend of the paint around it. Ink lines nearby never bleed in.
    ys,xs=np.where(m>.4); y0,y1,x0,x1=ys.min()-14,ys.max()+15,xs.min()-14,xs.max()+15; a=img[y0:y1,x0:x1,:3].copy(); free=(m[y0:y1,x0:x1]>.02)|(cv2.dilate((a.min(2)<172).astype(np.uint8),np.ones((5,5),np.uint8))>0); a[free]=a[~free].mean(0)
    for _ in range(rounds): b=(np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/4; a[free]=b[free]
    k=np.clip(cv2.GaussianBlur((m[y0:y1,x0:x1]>.02).astype(np.float32),(0,0),1),0,1)[...,None]; img[y0:y1,x0:x1,:3]=img[y0:y1,x0:x1,:3]*(1-k)+a*k

# ---------- From the lamb ----------
lamb=load('lamb-stand.png'); H,W=lamb.shape[:2]; pad=np.zeros((H,W,4),np.float32)
bare=lamb.copy()
for cx,cy,rx,ry in ((78,124,14,20),(157,128,19,22)): fill(bare,poly([(cx+rx*np.cos(a),cy+ry*np.sin(a)) for a in np.linspace(0,6.28,40)],(H,W)))
fill(bare,poly([(80,146),(114,146),(128,166),(126,184),(76,184),(78,166)],(H,W)))
NEAR_EAR=[(208,82),(214,73),(222,72),(240,76),(262,88),(282,100),(291,108),(288,118),(276,128),(254,133),(236,130),(222,122),(219,110),(216,100)]
FAR_EAR=[(-4,60),(44,60),(50,72),(51,84),(56,98),(50,110),(47,122),(-4,130)]
# His near ear hides the edge of the wool behind it, so that edge is painted in.
HEAD=[(-4,-4),(238,-4),(240,60),(238,74),(246,86),(247,98),(243,110),(247,122),(244,136),(240,146),(238,156),(232,168),(222,180),(206,186),(194,196),(178,198),(166,190),(156,194),(138,200),(116,202),(94,198),(82,191),(74,190),(68,193),(58,192),(46,178),(36,150),(-4,130)]
head=bare.copy(); ear=poly(NEAR_EAR,(H,W)); wool=np.dstack([np.full((H,W),v,np.float32) for v in (238,226,221)]); k=cv2.GaussianBlur((ear>.02).astype(np.float32),(0,0),.8)[...,None]; head[...,:3]=head[...,:3]*(1-k)+wool*k; head[...,3]=np.maximum(head[...,3],255*poly([(206,66),(238,70),(247,92),(243,110),(247,124),(240,146),(206,150)],(H,W)))
farear=poly(FAR_EAR,(H,W)); inside=poly(HEAD,(H,W)); head=cut(head,inside*(1-farear))
edge=curve([(237,72),(246,84),(247,98),(243,110),(248,122),(243,138),(238,146),(239,158),(231,170),(219,181)]); stroke(head,edge,3)
stroke(head,curve([(222,180),(210,191),(196,190),(186,199),(172,198),(164,188)]),3)
nearear=cut(lamb,ear); farearp=cut(lamb,farear)
tail=cut(lamb,poly([(322,160),(330,150),(345,140),(384,140),(384,220),(356,216),(350,204),(338,190),(326,180)],(H,W)))
hand=cut(lamb,poly([(184,356),(200,350),(222,350),(227,362),(232,380),(232,436),(172,436),(176,380),(182,364)],(H,W))); foot=cut(lamb,poly([(108,372),(160,372),(160,424),(108,424)],(H,W)))
flip=lambda a: a[:,::-1].copy()

# ---------- From young Leo's clothes ----------
cub=load('leo-cub-idle.png'); shape=cub.shape[:2]; text=open(ROOT+'/dist/cub.mjs').read(); C={n:eval(p) for n,p in re.findall(r'^  (\w+):(\[\[.*?\]\])',text,re.M)}
rgb=cub[...,:3]; r,g,b=[rgb[...,i] for i in range(3)]; L=(rgb@np.array([.3,.59,.11],np.float32))/255; mx,mn=rgb.max(2),rgb.min(2); sat=(mx-mn)/np.maximum(mx,1)
BLUE=[(.1,'#1d1536'),(.3,'#243072'),(.55,'#2f55b4'),(.75,'#3b72d6'),(.9,'#5592ee'),(1,'#9cc6ff')]; RED=[(.08,'#33101f'),(.2,'#8c1f33'),(.34,'#cf3340'),(.5,'#ee5a50'),(.75,'#ffa08a')]
scarf=soft(b-np.maximum(r,g),6,26); rope=np.maximum.reduce([poly(p,shape) for p in ([(132,358),(148,364),(200,374),(238,372),(246,362),(262,364),(270,372),(262,382),(246,386),(200,384),(150,376),(132,370)],[(242,378),(256,376),(258,400),(256,458),(241,458),(243,430)],[(258,376),(268,378),(277,430),(272,442),(260,442),(260,400)],[(204,286),(236,286),(236,316),(204,316)])])*soft(sat,.34,.46)
def dyed(names):
    out=rgb*rope[...,None]+(1-rope[...,None])*(ramp(L,RED)*scarf[...,None]+ramp(L,BLUE)*(1-scarf[...,None])) if names else rgb
    return np.dstack([out,cub[...,3]])
tunic=dyed(True); trousers=np.dstack([rgb,cub[...,3]*(1-soft(r-b,82,104))]); plain=np.dstack([ramp(L,BLUE),cub[...,3]])
# The strap of the bag runs under the neckerchief. Two edges that his arms used to hide get a line of their own.
STRAP=[(140,232),(172,276),(206,326),(240,372),(262,402)]; below=(1-scarf)*soft(cub[...,3],120,250); stroke(tunic,curve(STRAP),13,(58,30,30),below); stroke(tunic,curve(STRAP),8,(168,102,54),below); stroke(tunic,curve([(x+1,y-1) for x,y in STRAP]),2,(214,150,90),below)
stroke(tunic,curve([(140,240),(148,256),(153,280),(151,302),(146,318),(141,342),(137,362)]),5,(34,26,66),below); stroke(tunic,curve([(262,240),(263,264),(263,300),(266,326),(273,346)]),5,(34,26,66),below)
def dress(img,pts,k=BODY):
    a=cut(img,poly(pts,shape)); al=a[...,3:]/255; pre=np.dstack([a[...,:3]*al,a[...,3:]]); s=cv2.resize(pre,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); al=np.maximum(s[...,3:]/255,1e-3); s[...,:3]=np.clip(s[...,:3]/al,0,255)
    # Smaller clothes have thinner lines. This brings them back to the weight of the lines on the head.
    q=s.copy(); q[...,:3][s[...,3]<8]=255; thick=cv2.erode(q[...,:3],np.ones((2,2),np.uint8)); s[...,:3]=np.where(s[...,3:]>8,q[...,:3]*.25+thick*.75,s[...,:3]); return s
out={'head':flip(head),'nearEar':flip(nearear),'farEar':flip(farearp),'tail':flip(tail),'hand':flip(hand),'foot':flip(foot)}
TOP=[p for p in C['torso']]
out['torso']=dress(tunic,TOP); # The rolled cuff turns with his forearm, so it is a piece of its own.
CUFF=[(62,314),(72,310),(90,306),(112,311),(130,322),(143,337),(142,366),(126,368),(104,352),(80,348),(72,364),(62,360)]; cuff=plain.copy(); cuff[...,3]*=poly(C['sleeve'],shape); stroke(cuff,curve([(69,347),(82,342),(104,346),(122,354),(137,362)]),5,(34,26,66)); out['cuff']=dress(cuff,CUFF)
out['sleeve']=dress(plain,[(66,322),(72,306),(84,290),(98,262),(110,243),(124,234),(136,237),(146,252),(153,280),(152,300),(146,314),(142,342),(104,336)])
for n in ('thigh','shin','farThigh','farShin'):
    p=C[n]; m=trousers
    if n.endswith('high'): m=trousers.copy(); m[:438]=0
    if n.endswith('hin'): m=trousers.copy(); cuffs=[(100,470),(196,470),(196,520),(176,538),(170,545),(148,549),(122,543),(113,536),(98,520)] if n=='shin' else [(190,470),(286,470),(286,512),(266,524),(262,538),(240,541),(209,536),(206,530),(190,510)]; m[...,3]*=poly(cuffs,shape)
    # The bottom of each trouser cuff gets its line back, since Leo's paws were cut away from it.
    if n=='shin': stroke(m,curve([(117,538),(130,545),(150,549),(168,545),(174,538)]),5,(50,28,26))
    if n=='farShin': stroke(m,curve([(208,532),(222,539),(242,541),(261,535)]),5,(50,28,26))
    out[n]=dress(m,p)

# ---------- Drawn in the same style: the strap and the bag ----------
def bag(s=8):
    w,h=70,62; im=Image.new('RGBA',(w*s,h*s)); d=ImageDraw.Draw(im); ink=tuple(int(v) for v in LINE)+(255,); q=lambda *v:[x*s for x in v]
    d.rounded_rectangle(q(5,9,65,57),8*s,fill=ink); d.rounded_rectangle(q(8,12,62,54),6*s,fill=(158,94,48,255)); d.rounded_rectangle(q(8,12,62,24),6*s,fill=(190,120,62,255)); d.rounded_rectangle(q(10,44,60,54),5*s,fill=(132,74,38,255)); d.rectangle(q(12,42,58,48),fill=(158,94,48,255))
    d.rounded_rectangle(q(4,6,66,37),9*s,fill=ink); d.rounded_rectangle(q(7,9,63,34),7*s,fill=(196,126,68,255)); d.rounded_rectangle(q(9,10,61,20),6*s,fill=(222,154,90,255)); d.rounded_rectangle(q(9,16,61,28),4*s,fill=(196,126,68,255))
    for x in range(12,60,6): d.line(q(x,30,x+3,30),fill=(120,68,36,255),width=int(1.4*s))
    d.rounded_rectangle(q(28,27,42,45),4*s,fill=ink); d.rounded_rectangle(q(31,30,39,42),2*s,fill=(255,205,86,255)); d.ellipse(q(33.4,33.5,36.6,37),fill=ink)
    return np.array(im.resize((w,h),Image.LANCZOS)).astype(np.float32)
out['bag']=bag()

def trim(a):
    ys,xs=np.where(a[...,3]>6); x0,x1,y0,y1=max(0,xs.min()-1),xs.max()+2,max(0,ys.min()-1),ys.max()+2; return a[y0:y1,x0:x1],int(x0),int(y0)
pics={n:trim(a) for n,a in out.items()}; width=420; x=y=2; row=0; at={}
for n,(p,ox,oy) in sorted(pics.items(),key=lambda q:-q[1][0].shape[0]):
    h,w=p.shape[:2]
    if x+w+2>width: x=2; y+=row+4; row=0
    at[n]=[x,y,w,h,ox,oy]; x+=w+4; row=max(row,h)
S=np.zeros((y+row+2,width,4),np.float32)
for n,(x,y,w,h,_,_) in at.items(): S[y:y+h,x:x+w]=pics[n][0]
S=np.clip(S,0,255).round().astype(np.uint8); S[S[...,3]==0]=[74,45,36,0]; Image.fromarray(S).save(sys.argv[1],quality=92,method=6,exact=True); print(S.shape); print(json.dumps(at))
if len(sys.argv)>2: b=Image.new('RGBA',(S.shape[1],S.shape[0]),(150,185,165,255)); b.alpha_composite(Image.fromarray(S)); b.convert('RGB').resize((b.width*3,b.height*3),Image.LANCZOS).save(sys.argv[2])
