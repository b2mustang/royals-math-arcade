# The croplings that wander the fields: half bug, half fruit or vegetable. Painted here from scratch in pieces (a body, a head,
# wings), side by side in one strip per cropling. dist/croplings.mjs adds the legs, joint by joint, and moves them all.
# Croplings are crops: plain bead eyes, no expression, no clothes (docs/lore/LORE.md).
# Run: python3 docs/art-brief/cut/croplings.py NAME... [--look PICTURE.png]     (no names paints them all, and `cucumbers`)
# Each piece has a 256 x 256 cell of its own, in its place on the cropling. The ground is at y = 236 and they face right.
import sys
from brush import *
N=256; S=3; LINE=np.array([46,26,32],np.float32); SH=(N*S,N*S); yy,xx=np.mgrid[0:SH[0],0:SH[1]].astype(np.float32); X,Y=xx/S,yy/S
empty=lambda:np.zeros((*SH,4),np.float32); P=lambda pts:[(x*S,y*S) for x,y in pts]; shape=lambda pts:poly(P(pts),SH,4)
def ring(cx,cy,rx,ry,tilt=0,n=60): t=np.linspace(0,2*np.pi,n,endpoint=False); c,s=np.cos(tilt),np.sin(tilt); return [(cx+rx*np.cos(a)*c-ry*np.sin(a)*s,cy+rx*np.cos(a)*s+ry*np.sin(a)*c) for a in t]
def ink(a,pts,w=3.4,closed=True,color=LINE,keep=None): q=P(pts); stroke(a,q+q[:1] if closed else q,w*S,color,keep,1)
def tint(a,m,color,k=1.0): m=(m*k)[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.asarray(color,np.float32)*m
def solid(cx,cy,rx,ry,tilt=0,sun=(.22,-.72,.66)):
    # How much light falls on a round thing, 0 to 1: a smooth roll with two soft edges in it, the way a brush would leave it.
    c,s=np.cos(tilt),np.sin(tilt); u=((X-cx)*c+(Y-cy)*s)/rx; v=(-(X-cx)*s+(Y-cy)*c)/ry; r=u*u+v*v; z=np.sqrt(np.clip(1-r,0,1)); d=(u*c-v*s)*sun[0]+(u*s+v*c)*sun[1]+z*sun[2]
    return np.clip(.42+.36*d+.1*soft(d,.52,.66)+.09*soft(d,.78,.88)-.1*soft(-d,-.12,.04)+.1*soft(r,.82,1)*soft(-d,-.1,.3),0,1)
def shine(a,cx,cy,rx,ry,tilt,k,keep): c,s=np.cos(tilt),np.sin(tilt); u=((X-cx)*c+(Y-cy)*s)/rx; v=(-(X-cx)*s+(Y-cy)*c)/ry; tint(a,(1-soft(np.hypot(u,v),.72,1.02))*keep,(255,255,246),k)
def limb(a,pts,wide,stops,line=2.7,dark=0):
    # A jointed limb through the points, as wide as `wide` says at each one, lit from above.
    far=np.full(SH,1e6,np.float32); side=np.zeros(SH,np.float32)
    for (p,q,r0,r1) in zip(pts,pts[1:],wide,wide[1:]):
        vx,vy=q[0]-p[0],q[1]-p[1]; l=max(1e-3,vx*vx+vy*vy); t=np.clip(((X-p[0])*vx+(Y-p[1])*vy)/l,0,1); dx,dy=X-p[0]-vx*t,Y-p[1]-vy*t; r=(r0+(r1-r0)*t)/2; d=np.hypot(dx,dy)-r; near=d<far; far=np.where(near,d,far); side=np.where(near,(dx*.35-dy*.9)/r,side)
    lay(a,np.clip(.5-(far-line)*S,0,1),LINE); m=np.clip(.5-far*S,0,1); lay(a,m,ramp(np.clip(.5+.34*side-dark,0,1),stops)); return m
def eye(a,x,y,r=4.2,color=(28,18,26),glint=(255,255,255)): lay(a,shape(ring(x,y,r,r*1.16)),color); lay(a,shape(ring(x+r*.3,y-r*.42,r*.34,r*.34)),glint)
def feeler(a,pts,stops,knob=4.2,w=3): q=curve(pts); limb(a,q[::4]+[q[-1]],[w]*(len(q[::4])+1),stops,2.2); m=shape(ring(*q[-1],knob,knob)); lay(a,shape(ring(*q[-1],knob+2,knob+2)),LINE); lay(a,m,ramp(solid(*q[-1],knob,knob),stops))
def leaf(a,x,y,l,w,turn,stops,vein,line=2.8):
    # One leaf from its stalk at x, y, pointing along `turn`.
    c,s=np.cos(turn),np.sin(turn); at=lambda u,v:(x+u*l*c-v*w*s,y+u*l*s+v*w*c); q=curve([at(0,0),at(.22,-.42),at(.55,-.5),at(.84,-.24),at(1,.06),at(.78,.34),at(.45,.46),at(.16,.3)],closed=True); m=shape(q); v=(-(X-x)*s+(Y-y)*c)/w; u=((X-x)*c+(Y-y)*s)/l; lay(a,m,ramp(np.clip(.55-v*.62+.14*np.sin(u*17+abs(v)*9)*(abs(v)>.04),0,1),stops)); ink(a,[at(t,.04*np.sin(t*3)) for t in np.linspace(.02,.86,9)],1.5,False,vein,m); ink(a,q,line)
GREEN=[(0,'#123f2c'),(.3,'#23683a'),(.58,'#4a9a45'),(.82,'#83c65a'),(1,'#d2f09a')]; VEIN=(28,84,48)
def head(a,x,y,r,stops,ry=None): m=shape(ring(x,y,r,ry or r)); lay(a,m,ramp(solid(x,y,r,ry or r),stops)); ink(a,ring(x,y,r,ry or r)); shine(a,x+r*.02,y-r*.56,r*.42,r*.17,-.1,.5,m); return m

# ---------- Gourdhorn: pumpkin and rhino beetle ----------
PUMPKIN=[(0,'#6e2310'),(.28,'#b8470f'),(.55,'#ee7d1c'),(.8,'#ffab3f'),(1,'#ffe09a')]; HIDE=[(0,'#102d25'),(.32,'#1f5236'),(.6,'#3c7c45'),(.85,'#73b05a'),(1,'#c4e695')]
def gourdhorn():
    def shell():
        a=empty(); cx,cy=106,140
        q=curve([(107,86),(104,66),(95,51),(80,46)],6); limb(a,q,list(np.interp(np.linspace(0,1,len(q)),[0,.35,.75,1],[21,15,13,15])),GREEN,3.2); ink(a,curve([(108,82),(106,64),(94,52)]),1.4,False,VEIN)
        for dx,rx,ry in ((-62,28,49),(62,28,49),(-36,35,59),(36,35,59),(0,33,63)):
            q=ring(cx+dx,cy+abs(dx)*.05,rx,ry); m=shape(q); L=solid(cx+dx*.86,cy,rx*1.06,ry*1.04)*.62+solid(cx,cy,96,70)*.42-.03; L=L+.05*np.sin((X-cx-dx)*.62+np.sin(Y*.09)*1.6)*soft(-abs(Y-cy)/ry,-.95,-.4); lay(a,m,ramp(np.clip(L,0,1),PUMPKIN)); ink(a,q,3.2)
            if dx in (-36,0,36): shine(a,cx+dx+4,cy-ry*.62,rx*.36,ry*.12,.12,.5,m)
        return a
    def face(b):
        a=empty()
        # The horn is a great curling leaf stalk.
        horn=curve([(201,146+b),(216,118+b),(222,92+b),(214,64+b),(205,52+b),(226,60+b),(241,88+b),(240,120+b),(230,148+b)],closed=True); m=shape(horn); lay(a,m,ramp(np.clip(.38+.5*soft(X,208,240)-.25*soft(Y,100+b,150+b),0,1),GREEN)); [ink(a,[(209+i*3.6,136-i*17+b),(222+i*2.6,128-i*17+b),(236-i*.6,133-i*17+b)],1.5,False,VEIN,m) for i in range(4)]; ink(a,horn)
        for x,y,l,w,t in ((186,146,30,17,-2.5),(184,186,30,17,2.5)): leaf(a,x,y+b,l,w,t,GREEN,VEIN)
        feeler(a,[(222,150+b),(236,140+b),(247,142+b)],HIDE,3.6); head(a,207,166+b,27,HIDE); [eye(a,x,y+b,4.4) for x,y in ((207,162),(223,161))]; return a
    return shell(),face(1)

# ---------- Rollymelon: watermelon and pill bug ----------
RIND=[(0,'#1f5a26'),(.3,'#4a9038'),(.56,'#86c950'),(.82,'#c0ec7c'),(1,'#f2ffd0')]; STRIPE=[(0,'#0c3320'),(.4,'#1a5c30'),(.75,'#2f8440'),(1,'#7cc070')]; FLESH=[(0,'#8c1f30'),(.4,'#d9434f'),(.75,'#ff7d78'),(1,'#ffc4b4')]
def rollymelon():
    cx,low=106,202; top=96
    def shell():
        a=empty(); skirt=curve([(24,196),(60,204),(106,207),(152,204),(190,195),(188,211),(150,219),(106,222),(62,219),(26,211)],closed=True); m=shape(skirt); lay(a,m,ramp(np.clip(1-(Y-194)/34,0,1),FLESH)); ink(a,skirt); [lay(a,shape(ring(x,212+abs(x-106)*-.03,2.4,3.4)),LINE) for x in range(42,180,23)]
        # Seven plates, one over the next from the back to the front, each a bow of the rind.
        edge=[24,48,74,102,130,156,178,194]; lift=lambda x:low-(low-top)*np.sqrt(max(0,1-((x-108)/88)**2))
        for k in range(7):
            x0,x1=edge[k],edge[k+1]+9; back=[(x0+(x0-108)*-.08*(k>0)*np.sin(t*np.pi),low-(low-lift(x0))*t) for t in np.linspace(0,1,9)]; crest=[(x,lift(x)-3.2*np.sin(np.pi*(x-x0)/(x1-x0))) for x in np.linspace(x0,min(x1,194),9)]; front=[(min(x1,195)+6*np.sin(t*np.pi),lift(min(x1,194))+(low-lift(min(x1,194)))*t) for t in np.linspace(0,1,9)]; q=back+crest+front; m=shape(q); L=solid(106,176,96,88)*.74+.2*soft(X,x0,x1)+.02
            lay(a,m,ramp(np.clip(L,0,1),RIND)); mid=(x0+min(x1,194))/2; bow=mid+(mid-108)*.04*np.sin((Y-top)*.03)+2.6*np.sin(Y*.34+k*2)+1.6*np.sin(Y*.81+k); band=1-soft(abs(X-bow-1),4.2,6.2); lay(a,m*band,ramp(np.clip(L-.04,0,1),STRIPE)); ink(a,q,3)
            if 1<=k<=4: shine(a,mid+4,lift(mid)+17,8,3.6,(mid-108)*.008,.55,m)
        return a
    def face(b):
        a=empty(); feeler(a,[(210,160+b),(214,142+b),(229,133+b)],GREEN,4); feeler(a,[(220,164+b),(230,152+b),(244,150+b)],GREEN,4); head(a,208,182+b,23,RIND); [eye(a,x,y+b,4) for x,y in ((208,179),(222,178))]; return a
    return shell(),face(0)

# ---------- Leekhopper: leek and grasshopper ----------
LEEK=[(0,'#6f8f5a'),(.3,'#b4cf94'),(.6,'#e4f0cd'),(1,'#ffffff')]; SPRING=[(0,'#0f4030'),(.35,'#1f7247'),(.65,'#3fa05c'),(1,'#a5e0a0')]
def leekhopper():
    ox,oy=124,176; a=empty(); turn=lambda pts:[(ox+x,oy+y) for x,y in pts]
    for t,l,w in ((-.62,66,20),(.34,60,18),(-.16,78,22)): leaf(a,ox-44,oy-4,l,w,np.pi+t,SPRING,(16,72,48))
    q=turn(curve([(-52,-17),(-20,-19),(30,-18),(62,-19),(74,-6),(70,16),(48,21),(0,17),(-34,14),(-54,9)],closed=True)); m=shape(q); u,v=X-ox,Y-oy
    L=np.clip(.62-v*.021+.05*np.sin(v*1.5+u*.02),0,1); g=soft(-u,-26,44)[...,None]; lay(a,m,ramp(L,LEEK)*(1-g)+ramp(L,SPRING)*g); [ink(a,turn(curve([(-48,y),(-8,y*.9),(34+abs(y)*.6,y*.8)])),1.4,False,(118,164,104),m) for y in (-9,0,8)]; ink(a,q); shine(a,ox+28,oy-11,25,3.6,0,.75,m)
    # Its roots hang under its chin.
    [ink(a,turn(curve([(76+i*5,22),(74+i*5,30),(79+i*5,37)])),2,False,(196,170,128)) for i in range(4)]; feeler(a,turn([(82,-24),(86,-42),(100,-50)]),SPRING,4); feeler(a,turn([(92,-20),(102,-34),(116,-36)]),SPRING,4)
    head(a,ox+82,oy-1,23,[(0,'#8a9c78'),(.35,'#d3dcbc'),(.65,'#f6f6e6'),(1,'#ffffff')]); [eye(a,ox+x,oy-4,4) for x in (83,96)]; return a,

# ---------- Cottonmoth: cotton boll and moth ----------
WING=[(0,'#8a6236'),(.3,'#c79a5e'),(.6,'#eccb92'),(.85,'#fbe8c0'),(1,'#fffaf0')]; FLUFF=[(0,'#8e94b4'),(.3,'#c6cce0'),(.6,'#f1f3fa'),(1,'#ffffff')]; HUSK=[(0,'#3a2016'),(.4,'#6e4326'),(.75,'#a5713f'),(1,'#deb27c')]
def cottonmoth():
    def wing(which,far):
        # Hinged at the shoulder, at 126, 142.
        ox,oy=126,142; pts,spot,r=(([(4,-4),(-20,-6),(-58,-30),(-92,-62),(-86,-88),(-52,-88),(-18,-52),(6,-16)],(-62,-66),11),([(0,4),(-30,22),(-54,22),(-66,2),(-46,-16),(-16,-12)],(-42,4),8))[which]
        a=empty(); at=lambda x,y:(ox+x,oy+y); q=[at(*p) for p in curve(pts,closed=True)]; m=shape(q); d=np.hypot(X-ox,Y-oy); lay(a,m,ramp(np.clip(.44+.0042*d+.05*np.sin(np.arctan2(Y-oy,X-ox)*16)-(.2 if far else 0),0,1),WING)); tint(a,m*soft(d,76,104),(150,96,48),.45); x,y=at(*spot)
        for k,col in ((1.25,(140,92,50)),(1,(255,250,238)),(.45,(110,66,40))): lay(a,shape(ring(x,y,r*k,r*k*.9))*m,col)
        [ink(a,[at(pts[0][0]-2,pts[0][1]-2),at(px*.62,py*.62),at(px*.9,py*.9)],1.4,False,(168,118,66),m) for px,py in pts[2:5]]; ink(a,q); return a
    def puff(cx,cy,rx,ry,n,turn):
        # The outline of a ring of soft round tufts.
        t=np.linspace(0,2*np.pi,240,endpoint=False); k=.5; d=1-k*.72; r=np.zeros_like(t)
        for a in np.arange(n)*2*np.pi/n+turn: g=k*k-(d*np.sin(t-a))**2; r=np.maximum(r,np.where((g>0)&(np.cos(t-a)>0),d*np.cos(t-a)+np.sqrt(np.maximum(g,0)),0))
        return [(cx+rx*q*np.cos(a),cy+ry*q*np.sin(a)) for a,q in zip(t,r)]
    def body():
        a=empty()
        [limb(a,[(x,184),(x-3,196-d),(x+3,205-d)],[6,5,4.5],HUSK,2.2,d*.06) for d in (4,0) for x in ((118,132,146) if d else (110,125,140))]
        q=puff(126,162,35,34,9,.2); m=shape(q); L=solid(126,162,38,38)
        for x,y in ((112,150),(134,146),(120,168),(142,166),(128,182),(106,170)): L=np.maximum(L-.05,(solid(x,y,13,12)*1.04)*(1-soft(np.hypot(X-x,Y-y),11,13.5)))
        lay(a,m,ramp(np.clip(L,0,1),FLUFF)); ink(a,q,3.2); [ink(a,curve([(x-8,y+2),(x-3,y+8),(x+6,y+7)]),1.7,False,(150,158,190),m) for x,y in ((114,154),(134,162),(120,176),(142,178))]
        for x,y,t in ((134,140,2.7),(142,150,1.9),(152,150,1.1)): leaf(a,x,y,25,13,t,GREEN,VEIN,2.6)
        for pts in ([(150,110),(150,94),(162,80)],[(164,112),(172,98),(186,90)]):
            q=curve(pts); limb(a,q[::5]+[q[-1]],[3.4]*(len(q[::5])+1),HUSK,1.8); [ink(a,[q[i],(q[i][0]+k*7,q[i][1]-5)],2.2,False) for i in range(8,len(q),6) for k in (-1,1)]
        q=puff(158,126,24,23,8,.1); m=shape(q); lay(a,m,ramp(solid(158,126,24,23),FLUFF)); ink(a,q,3.2); [eye(a,x,y,4) for x,y in ((160,124),(173,123))]; return a
    return body(),wing(0,False),wing(1,False),wing(0,True),wing(1,True)

# ---------- Eggplant Ant ----------
PLUM=[(0,'#1f0d34'),(.3,'#40205f'),(.56,'#66398f'),(.8,'#9966c8'),(1,'#e8c8ff')]
def eggplant():
    def body():
        a=empty(); limb(a,[(40,140),(24,134),(12,136)],[14,11,13],GREEN,3); q=curve([(30,146),(44,112),(82,100),(116,120),(126,152),(108,180),(72,186),(40,174)],closed=True); m=shape(q); lay(a,m,ramp(solid(80,145,50,43,.1),PLUM)); ink(a,q); shine(a,84,116,21,7,.12,.72,m); shine(a,106,126,5,4,.6,.6,m)
        for t,l in ((-.95,36),(-.12,42),(.72,36)): leaf(a,33,143,l,19,t,GREEN,VEIN)
        for x,y,rx,ry in ((138,158,18,16),): q=ring(x,y,rx,ry); m=shape(q); lay(a,m,ramp(solid(x,y,rx,ry),PLUM)); ink(a,q); shine(a,x+2,y-8,8,3,0,.6,m)
        return a
    def face(b):
        a=empty(); feeler(a,[(186,120+b),(192,98+b),(204,90+b),(218,96+b)],PLUM,4); feeler(a,[(200,122+b),(212,106+b),(226,104+b),(236,112+b)],PLUM,4); head(a,188,144+b,31,PLUM,26); [eye(a,x,y+b,4.6,(255,226,140),(255,255,240)) for x,y in ((194,142),(210,141))]; return a
    return body(),face(0)

# ---------- Pond cucumbers, for Finn's stall in Royal Architect ----------
CUKE=[(0,'#123d28'),(.28,'#22683a'),(.55,'#469a42'),(.8,'#86c955'),(1,'#d8f29c')]
def cucumbers():
    # Ripe Cukeskaters are plain cucumbers, with no legs or eyes. They lie on the ice of the tray that used to hold a fish (tray.png).
    # Take the fish out of the picture first, so none of it peeks between the cucumbers.
    old=np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tray.png')).convert('RGBA')); fish=np.zeros(old.shape[:2],np.uint8)
    cv2.fillPoly(fish,[np.array([(42,140),(60,118),(86,92),(90,72),(112,60),(118,78),(160,72),(164,50),(177,33),(188,60),(211,72),(182,86),(174,94),(163,128),(164,146),(136,148),(112,160),(126,182),(104,176),(96,166),(78,172),(44,160)],np.int32)],255)
    old[...,:3]=cv2.inpaint(old[...,:3].copy(),cv2.dilate(fish,np.ones((3,3),np.uint8)),5,cv2.INPAINT_TELEA)
    a=sized(old.astype(np.float32),S*N/256); ice=shape([(44,52),(212,48),(222,130),(222,196),(150,214),(60,206),(42,150)])
    def one(x,y,l,w,turn,bow,flower=False):
        c,s=np.cos(turn),np.sin(turn); at=lambda u,v:(x+u*c-v*s,y+u*s+v*c); mid=[at(l*(t-.5),bow*(1-(2*t-1)**2)) for t in np.linspace(0,1,9)]; wide=[w*k for k in (.62,.86,.98,1,1,1,.97,.86,.66)]
        tint(a,cv2.GaussianBlur(shape([at(l*(t-.5)-2,bow*(1-(2*t-1)**2)+w*.62) for t in np.linspace(-.06,1.02,12)]+[at(l*(t-.5)-2,bow*(1-(2*t-1)**2)-w*.3) for t in np.linspace(1.02,-.06,12)]),(0,0),5)*ice,(28,82,128),.5)
        limb(a,[at(l*.5,0),at(l*.5+9,-1.5)],[9,7],HUSK,2.6)
        if flower:
            fx,fy=at(-l*.5-9,0)
            for i in range(5): q=ring(fx+8.5*np.cos(i*1.257+.4),fy+8.5*np.sin(i*1.257+.4),7.4,7.4); lay(a,shape(q),ramp(solid(fx,fy,18,18),[(0,'#c98a12'),(.5,'#ffcf33'),(1,'#fff0a0')])); ink(a,q,2)
            lay(a,shape(ring(fx,fy,4.4,4.4)),hx('#d9861f')); ink(a,ring(fx,fy,4.4,4.4),1.8)
        m=limb(a,mid,wide,CUKE,3)
        for v in (-.24,.06,.33): [ink(a,[at(l*(t-.5),bow*(1-(2*t-1)**2)+v*w) for t in np.linspace(p,p+.15,5)],2.3,False,(176,222,116),m) for p in (.1,.32,.55,.77)]
        for t,v in ((.2,-.1),(.42,.2),(.5,-.12),(.68,.18),(.84,-.08),(.3,.34)): px,py=at(l*(t-.5),bow*(1-(2*t-1)**2)+v*w); tint(a,shape(ring(px,py,1.9,1.9))*m,(24,80,46)); tint(a,shape(ring(px-.5,py-.8,.8,.8))*m,(214,240,160))
        sx,sy=at(l*.1,bow-w*.3); shine(a,sx,sy,l*.24,w*.085,turn,.6,m)
    one(146,72,118,33,-.5,-5); one(88,94,92,32,-.62,4,True); one(150,108,134,35,-.44,-4,True); one(98,142,126,35,-.5,5); one(160,158,104,33,-.36,-4); one(120,178,88,31,-.2,3,True)
    return sized(a,1/S)

ALL={'gourdhorn':gourdhorn,'rollymelon':rollymelon,'leekhopper':leekhopper,'cottonmoth':cottonmoth,'eggplant-ant':eggplant}
if __name__=='__main__':
    args=sys.argv[1:]; look=None
    if '--look' in args: i=args.index('--look'); look=args[i+1]; del args[i:i+2]
    if not args or 'cucumbers' in args:
        out=np.clip(cucumbers(),0,255).round().astype(np.uint8); Image.fromarray(out).save(ROOT+'/dist/assets/architect/day/ware-cucumbers.png',optimize=True); print('cucumbers',out.shape[:2]); args=[n for n in args if n!='cucumbers'] or (args and ['none'])
    for name in [n for n in args or ALL if n in ALL]:
        strip=np.concatenate([sized(f,1/S) for f in ALL[name]()],1); im=Image.fromarray(np.clip(strip,0,255).round().astype(np.uint8)); os.makedirs(ROOT+'/dist/assets/croplings',exist_ok=True); file=ROOT+'/dist/assets/croplings/'+name+'.webp'; im.save(file,quality=88,method=6); print(name,im.size,os.path.getsize(file)//1024,'KB')
        if look: v=Image.new('RGBA',im.size,(146,190,112,255)); v.alpha_composite(im); v.convert('RGB').save(look.replace('.png','-'+name+'.png'))
