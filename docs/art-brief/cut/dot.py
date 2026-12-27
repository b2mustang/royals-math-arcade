# Dot the lamb, cut from two of the arcade's own paintings: head, hooves and tail from keys/lamb-stand.png, clothes from
# keys/leo-cub-idle.png in Dot's colors. The satchel is drawn.
import brush
from brush import *
from cub import young, clean
LINE=np.array([74,45,36],np.float32); BODY=.72   # the lamb's ink, and how big Leo's clothes are on Dot
stroke=lambda img,pts,width,color=LINE,keep=None: brush.stroke(img,pts,width,color,keep,.7)
def fill(img,m,rounds=2500):
    # The paint inside the mask, a face or a mouth, becomes a soft blend of the wool and skin around it.
    ys,xs=np.where(m>.4); y0,y1,x0,x1=ys.min()-14,ys.max()+15,xs.min()-14,xs.max()+15; a=img[y0:y1,x0:x1,:3].copy(); free=(m[y0:y1,x0:x1]>.02)|(cv2.dilate((a.min(2)<172).astype(np.uint8),np.ones((5,5),np.uint8))>0); a[free]=a[~free].mean(0)
    for _ in range(rounds): b=(np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/4; a[free]=b[free]
    k=np.clip(cv2.GaussianBlur((m[y0:y1,x0:x1]>.02).astype(np.float32),(0,0),1),0,1)[...,None]; img[y0:y1,x0:x1,:3]=img[y0:y1,x0:x1,:3]*(1-k)+a*k

# ---------- From the lamb ----------
lamb=load('keys/lamb-stand.png'); H,W=lamb.shape[:2]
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
cub=clean(load('keys/leo-cub-idle.png')); shape=cub.shape[:2]
rgb=cub[...,:3]; r,g,b=[rgb[...,i] for i in range(3)]; L=lum(cub); mx,mn=rgb.max(2),rgb.min(2); sat=(mx-mn)/np.maximum(mx,1)
BLUE=[(.1,'#1d1536'),(.3,'#243072'),(.55,'#2f55b4'),(.75,'#3b72d6'),(.9,'#5592ee'),(1,'#9cc6ff')]; RED=[(.08,'#33101f'),(.2,'#8c1f33'),(.34,'#cf3340'),(.5,'#ee5a50'),(.75,'#ffa08a')]
scarf=soft(b-np.maximum(r,g),6,26); cord=np.maximum.reduce([poly(p,shape) for p in ([(132,358),(148,364),(200,374),(238,372),(246,362),(262,364),(270,372),(262,382),(246,386),(200,384),(150,376),(132,370)],[(242,378),(256,376),(258,400),(256,458),(241,458),(243,430)],[(258,376),(268,378),(277,430),(272,442),(260,442),(260,400)],[(204,286),(236,286),(236,316),(204,316)])])*soft(sat,.34,.46)
dyed=np.dstack([rgb*cord[...,None]+(1-cord[...,None])*(ramp(L,RED)*scarf[...,None]+ramp(L,BLUE)*(1-scarf[...,None])),cub[...,3]])
clothes=young(cub,False,dyed)
# The strap of the bag runs under the neckerchief.
t=clothes['torso']; now=1-soft(t[...,0]-t[...,2],20,60); now=now*poly([(100,236),(300,236),(300,460),(100,460)],shape)*soft(t[...,3],120,250); STRAP=[(136,236),(172,280),(206,328),(240,372),(262,402)]
for width,color,shift in ((13,(58,30,30),0),(8,(168,102,54),0),(2,(214,150,90),1)): stroke(t,curve([(x+shift,y-shift) for x,y in STRAP]),width,color,now)
def dress(a,k=BODY):
    s=sized(a,k)
    # Smaller clothes have thinner lines. This brings them back to the weight of the lines on the head.
    q=s.copy(); q[...,:3][s[...,3]<8]=255; thick=cv2.erode(q[...,:3],np.ones((2,2),np.uint8)); s[...,:3]=np.where(s[...,3:]>8,q[...,:3]*.25+thick*.75,s[...,:3]); return s

# ---------- Drawn in the same style: the strap and the bag ----------
def bag(s=8):
    w,h=70,62; im=Image.new('RGBA',(w*s,h*s)); d=ImageDraw.Draw(im); ink=tuple(int(v) for v in LINE)+(255,); q=lambda *v:[x*s for x in v]
    d.rounded_rectangle(q(5,9,65,57),8*s,fill=ink); d.rounded_rectangle(q(8,12,62,54),6*s,fill=(158,94,48,255)); d.rounded_rectangle(q(8,12,62,24),6*s,fill=(190,120,62,255)); d.rounded_rectangle(q(10,44,60,54),5*s,fill=(132,74,38,255)); d.rectangle(q(12,42,58,48),fill=(158,94,48,255))
    d.rounded_rectangle(q(4,6,66,37),9*s,fill=ink); d.rounded_rectangle(q(7,9,63,34),7*s,fill=(196,126,68,255)); d.rounded_rectangle(q(9,10,61,20),6*s,fill=(222,154,90,255)); d.rounded_rectangle(q(9,16,61,28),4*s,fill=(196,126,68,255))
    for x in range(12,60,6): d.line(q(x,30,x+3,30),fill=(120,68,36,255),width=int(1.4*s))
    d.rounded_rectangle(q(28,27,42,45),4*s,fill=ink); d.rounded_rectangle(q(31,30,39,42),2*s,fill=(255,205,86,255)); d.ellipse(q(33.4,33.5,36.6,37),fill=ink)
    return np.array(im.resize((w,h),Image.LANCZOS)).astype(np.float32)

def parts():
    # Everything in its place on one sheet, with Dot's feet at the point given back.
    X,Y=40,60; SH=(520,350); at=lambda a,x=0,y=0: place(a,(X+x,Y+y),SH); out={n:at(dress(clothes[n])) for n in ('torso','knot','rope','sleeve','trouserN','trouserF')}
    for n,a in (('head',head),('nearEar',nearear),('farEar',farearp)): out[n]=at(flip(a),-94,-34)
    out['tail']=at(flip(tail),44,150); out['arm']=at(flip(hand),-101,-106); out['foot']=at(flip(foot),-137,11); out['bag']=at(sized(bag(),.86),189-35*.86,286-10*.86); return out,(X+141,Y+432)
if __name__=='__main__':
    import sys; show(parts()[0],['tail','foot','trouserF','trouserN','torso','rope','knot','bag','farEar','head','nearEar','arm','sleeve'],sys.argv[1],1)
