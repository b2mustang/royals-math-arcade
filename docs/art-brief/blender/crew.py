# Builds one of Leo's friends in Blender: painted pieces on bending nets, hung on a skeleton, and writes what the games need.
# make_crew.py runs it. Usage: BLENDER_PYTHON crew.py WHO, with CREW_WORK set to the work folder. Add `look` to keep the .blend file.
# Every place below is on the character's own sheet of pieces (docs/art-brief/cut), so an elbow at (77, 240) can be looked up there.
import bpy, json, math, os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import net
from net import *
WHO=sys.argv[1]; W=os.environ['CREW_WORK']+'/'+WHO; INFO=json.load(open(W+'/where.json')); OX,OY=INFO['feet']; WHERE=INFO['at']
at=lambda x,y:(x-OX,y-OY)
BONES=[]; PIECES=[]; FACE=None
def bone(name,a,b,parent): BONES.append((name,at(*a),at(*b),parent))
def far(p,s,t,k): return (t[0]-k*(p[0]-s[0]),t[1]+k*(p[1]-s[1]))   # the same place on the other arm
def rig_of(): 
    for n,_,_,p in BONES: assert p is None or p in [b[0] for b in BONES],(n,p)
    return skeleton(WHO+' skeleton',BONES)
def add(name,pic,weigh,cell=20,tint=0,mirror=None):
    PIECES.append((name,pic,weigh,cell,tint,mirror))
def along(a,b):
    # How far a place lies past `a`, going the way of `b`.
    (x,y),(u,v)=at(*a),at(*b); d=math.hypot(u-x,v-y); return lambda p,q:((p-x)*(u-x)+(q-y)*(v-y))/d
mixed=lambda *parts:{n:sum(p.get(n,0) for p in parts) for p in parts for n in p}

# ---------- Everyone who walks on two legs ----------
def biped(J):
    # J holds the joints. k is how big the far arm is next to the near one.
    j=lambda n:J[n]; mx,my=J['hips']; fx=J['feet']
    bone('root',fx,(fx[0],fx[1]-40),None); bone('hips',J['hips'],(mx,my-20),'root'); bone('body',J['hips'],(mx,my-18),'hips'); bone('spine',J['spine'],J['chest'],'body'); bone('chest',J['chest'],(J['chest'][0],J['chest'][1]-40),'spine')
    hx,hy=J['head']; bone('head',J['head'],(hx,hy-60),'chest'); sx,sy=J.get('skull',J['head'])
    if 'neck' in J: bone('neck',J['neck'],J['skull'],'head')
    bone('skull',(sx,sy),(sx,sy-50),'neck' if 'neck' in J else 'head'); bone('face',J['face'],(J['face'][0]+20,J['face'][1]),'skull')
    for s in 'NF':
        put=(lambda p:p) if s=='N' else (lambda p:far(p,J['shoulderN'],J['shoulderF'],J['k'])); a,b,c,d=[put(J[n]) for n in ('shoulderN','elbow','wrist','hand')]
        bone('clav'+s,a,(a[0],a[1]-14),'chest'); bone('upper'+s,a,b,'clav'+s); bone('elbow'+s,b,((b[0]+c[0])/2,(b[1]+c[1])/2),'upper'+s); bone('fore'+s,b,c,'upper'+s); bone('hand'+s,c,d,'fore'+s)
        h,k,n=J['hip'+s],J['knee'+s],J['ankle'+s]
        bone('thigh'+s,h,k,'hips'); bone('knee'+s,k,((k[0]+n[0])/2,(k[1]+n[1])/2),'thigh'+s); bone('shin'+s,k,n,'thigh'+s); bone('foot'+s,n,(n[0]+18,n[1]),'shin'+s); bone('hem'+s,J['hem'+s],(J['hem'+s][0],J['hem'+s][1]+30),'hips')
def arm(J,s,wide=12):
    # The weights of a sleeve and of the arm inside it. A far arm is the near one turned round, so it asks the near joints.
    sh,el,wr=J['shoulderN'],J['elbow'],J['wrist']; up=along(sh,el); fo=along(el,wr); ha=along(wr,J['hand']); L=math.hypot(el[0]-sh[0],el[1]-sh[1])
    def sleeve(x,y):
        u,v=up(x,y),(up(x,y)-L+fo(x,y))/2; f=smooth(-wide*.3,wide*1.2,v); b=1-smooth(-wide*1.1,wide*.3,v); c=.55*(1-smooth(-6,14,u))
        return {'clav'+s:c*b,'upper'+s:(1-c)*b,'elbow'+s:max(0,1-f-b),'fore'+s:f}
    def inside(x,y): h=smooth(-10,10,ha(x,y)); w=sleeve(x,y); return {**{n:v*(1-h) for n,v in w.items()},'hand'+s:h}
    return sleeve,inside
def leg(J,s,wide=11):
    h,k,a=J['hip'+s],J['knee'+s],J['ankle'+s]; _,hy=at(*h); _,ky=at(*k); _,ay=at(*a)
    def trouser(x,y): v=y-ky; f=smooth(-wide*.3,wide*1.1,v); b=1-smooth(-wide*1.1,wide*.3,v); t=1-smooth(hy+J.get('seat',4),hy+J.get('seat',4)+J.get('give',24),y); return {'hips':t*b,'thigh'+s:b*(1-t),'knee'+s:max(0,1-f-b),'shin'+s:f}
    def foot(x,y): f=smooth(-10,6,y-ay); return {'shin'+s:1-f,'foot'+s:f}
    return trouser,foot
def trunk(J,hem,cloth=.8):
    # The body bends at the hips, spine and chest. Below `hem` the cloth swings with the thighs, the left part with one and the right with the other.
    _,hy=at(*J['hips']); _,sy=at(*J['spine']); _,cy=at(*J['chest']); mx,_=at(*J['hips']); (nx,ny),(gx,gy)=at(*J['shoulderN']),at(*J['shoulderF']); hem=at(0,hem)[1]; r=(gx-nx)*.42
    def w(x,y):
        c=1-smooth(cy-4,(cy+sy)/2+8,y); h=smooth(sy-6,hy-6,y); sp=max(0,1-c-h); n=.6*gauss(x-nx,y-ny,r)*c; f=.6*gauss(x-gx,y-gy,r)*c; d=cloth*smooth(hem-8,hem+18,y); left=1-smooth(mx-.3*r*2,mx+.3*r*2,x); o={'body':h,'spine':sp,'chest':max(0,c-n-f),'clavN':n,'clavF':f}
        return {**{a:b*(1-d) for a,b in o.items()},'hemN':d*left,'hemF':d*(1-left)}
    return w
def swinging(name,holder,a,b,soft=10,reach=0):
    # Something that hangs from `a` toward `b`: held at its top, loose below.
    v=along(a,b); return lambda x,y:(lambda k:{name:k,holder:1-k})(smooth(-soft,soft,v(x,y)-reach))
def near_line(a,b,wide=None):
    # 1 on the line from a to b and beside it, fading to 0 past the given width.
    if not wide: return lambda p,q:1
    (x,y),(u,v)=at(*a),at(*b); d=math.hypot(u-x,v-y); return lambda p,q:1-smooth(wide*.7,wide*1.3,abs((p-x)*(v-y)-(q-y)*(u-x))/d)
def skull(J,r,extra):
    # The face floats a little in front of the head, so a turn of the head shows depth. `extra` are tufts that follow late: (bone, from, to, soft, half its width).
    fx,fy=at(*J['face']); runs=[(n,along(a,b),d,near_line(a,b,*wide)) for n,a,b,d,*wide in extra]
    def w(x,y):
        f=1-smooth(r*.75,r*1.35,math.hypot(x-fx,y-fy)); o={n:(1-f)*smooth(0,d,v(x,y))*c(x,y) for n,v,d,c in runs}; t=sum(o.values()); k=min(1,1/t) if t else 1; o={n:v*k for n,v in o.items()}; return {**o,'face':f,'skull':max(0,1-f-sum(o.values()))}
    return w
def face(x,y,w,h,small=1):
    global FACE; a=at(x,y); FACE=dict(x=a[0],y=a[1],w=w,h=h,small=small)

# ---------- Dot ----------
def dot():
    J=dict(feet=(OX,OY),hips=(OX,OY-115),spine=(OX,OY-142),chest=(OX,OY-176),head=(OX+5,OY-260),face=(OX+27,OY-320),k=.96,seat=8)
    q=lambda x,y:(x+40,y+60); J.update(shoulderN=q(92,190),shoulderF=q(188,190),elbow=q(77,240),wrist=q(78,296),hand=q(80,320),hipN=q(110,312),kneeN=q(109,354),ankleN=q(105,396),hipF=q(172,312),kneeF=q(171,352),ankleF=q(168,392),hemN=q(112,286),hemF=q(172,286))
    biped(J); bone('woolTop',q(150,34),q(150,-20),'skull'); bone('woolBack',q(74,100),q(48,130),'skull'); bone('earN',q(68,62),q(30,76),'skull'); bone('earNtip',q(30,76),q(4,84),'earN'); bone('earF',q(236,62),q(262,68),'skull'); bone('earFtip',q(262,68),q(284,72),'earF')
    bone('tail',q(100,326),q(66,338),'hips'); bone('knot',q(176,196),q(180,230),'chest'); bone('rope',q(184,270),q(185,326),'body'); bone('bag',q(189,284),q(189,334),'body')
    far_=(q(92,190),q(188,190),.96); sleeve,inside=arm(J,'N'); sleeveF,insideF=arm(J,'F'); tN,fN=leg(J,'N'); tF,fF=leg(J,'F')
    add('tail','tail',lambda x,y:(lambda k:{'tail':1-k,'hips':k})(.8*smooth(-26,-4,x-at(*q(100,0))[0])))
    add('armF','arm',insideF,13,.1,far_); add('sleeveF','sleeve',sleeveF,12,.1,far_)
    add('footF','foot',lambda x,y:fF(x,y),14,.1,('move',J['ankleN'],J['ankleF'])); add('trouserF','trouserF',tF,12,.08); add('footN','foot',fN,14); add('trouserN','trouserN',tN,12)
    add('torso','torso',trunk(J,q(0,284)[1],.45),15); add('rope','rope',swinging('rope','body',q(184,270),q(185,326),8,6),14); add('knot','knot',swinging('knot','chest',q(176,196),q(180,230),7,3),12); add('bag','bag',only('bag'))
    add('armN','arm',inside,13); add('sleeveN','sleeve',sleeve,12)
    ear=lambda s,a,b,c:(lambda v,L:lambda x,y:(lambda k,m:{'skull':1-k,'ear'+s:k*(1-m),'ear'+s+'tip':k*m})(smooth(-6,8,v(x,y)),smooth(L-9,L+11,v(x,y))))(along(a,b),math.dist(a,b))
    add('earF','farEar',ear('F',q(236,62),q(262,68),0),14); add('head','head',skull(J,62,[('woolTop',q(150,40),q(150,-20),46),('woolBack',q(92,70),q(40,120),44)]),26); add('expression','expression',lambda x,y:{'face':1},9999); add('earN','nearEar',ear('N',q(68,62),q(30,76),0),14)
    face(*q(104,54),124,120,1.5)

# ---------- Tally ----------
def tally():
    # q: places measured from her feet. h: places in her painting. Both are drawn at three quarters of their size.
    K=.75; q=lambda x,y:(OX+x*K,OY+y*K); h=lambda x,y:q(x-862,y-465)
    bone('root',q(0,0),q(0,-20),None); bone('body',q(0,-24),q(0,-70),'root'); bone('chest',q(0,-104),q(0,-150),'body'); bone('head',q(0,-143),q(0,-190),'chest'); bone('face',h(838,215),h(868,215),'head')
    bone('tuftN',h(768,112),h(738,52),'head'); bone('tuftF',h(948,112),h(1026,56),'head'); bone('eyeN',h(777,216),h(790,216),'face'); bone('eyeF',h(913,220),h(926,220),'face'); bone('tail',q(0,-46),q(0,-6),'body'); bone('tailTip',q(0,-6),q(0,30),'tail')
    sh,el,wr,ti=q(84,-164),q(126,-114),q(172,-68),q(232,-18)
    for s in 'NF':
        put=lambda p:p if s=='F' else (2*OX-p[0],p[1]); k=1 if s=='F' else -1
        bone('wing'+s,put(sh),put(el),'chest'); bone('mid'+s,put(el),put(wr),'wing'+s); bone('tip'+s,put(wr),put(ti),'mid'+s); bone('leg'+s,q(k*44,-34),q(k*44,-8),'body')
    def coat(x,y): c=smooth(at(*q(0,-60))[1],at(*q(0,-160))[1],y); return {'body':1-c,'chest':c}
    v=along(sh,ti); A,B=math.dist(sh,el),math.dist(sh,wr)
    def wing(s): return lambda x,y:(lambda m,t:{'wing'+s:1-m,'mid'+s:m*(1-t),'tip'+s:m*t})(smooth(A-15,A+17,v(x,y)),smooth(B-15,B+17,v(x,y)))
    w=skull(dict(face=h(838,222)),92*K*1.25,[('tuftN',h(768,112),h(738,52),34),('tuftF',h(940,116),h(1026,56),40)]); swing=(sh,(2*OX-sh[0],sh[1]),1)
    head=lambda x,y:{('head' if n=='skull' else n):k for n,k in w(x,y).items()}
    add('tail','tail',lambda x,y:(lambda k,t:{'body':1-k,'tail':k*(1-t),'tailTip':k*t})(smooth(at(*q(0,-60))[1],at(*q(0,-34))[1],y),smooth(at(*q(0,-18))[1],at(*q(0,12))[1],y)),16)
    legs=lambda s:lambda x,y:(lambda k:{'body':1-k,'leg'+s:k})(smooth(at(*q(0,-44))[1],at(*q(0,-30))[1],y))
    add('legN','foot',lambda x,y:legs('N')(x,y),14,0,('move',q(44,-34),q(-44,-34))); add('legF','foot',legs('F'),14)
    add('wingN','wing',wing('N'),13,0,swing); add('wingF','wing',wing('F'),13); add('body','body',coat,22); add('head','head',head,24); add('eyeN','eyeN',only('eyeN'),18); add('eyeF','eyeF',only('eyeF'),18); add('expression','expression',lambda x,y:{'face':1},9999)
    face(*h(712,150),272*K,132*K,1.3)

# ---------- Fennel ----------
def fennel():
    J=dict(feet=(OX,OY),hips=(405,466),spine=(405,428),chest=(405,376),head=(407,288),neck=(407,264),skull=(408,240),face=(424,194),k=.95,seat=-18,give=74,shoulderN=(322,294),shoulderF=(478,294),elbow=(304,386),wrist=(315,458),hand=(328,504),hipN=(374,478),kneeN=(362,556),ankleN=(349,622),hipF=(444,478),kneeF=(446,556),ankleF=(441,621),hemN=(372,436),hemF=(440,436))
    biped(J); bone('earN',(338,124),(302,39),'skull'); bone('earF',(460,116),(487,39),'skull'); bone('scarf',(428,376),(434,424),'chest'); T=[(356,474),(296,440),(234,402),(142,352)]
    for i in range(3): bone('tail'+str(i),T[i],T[i+1],'tail'+str(i-1) if i else 'hips')
    far_=((322,294),(478,294),.95); sleeve,inside=arm(J,'N',16); sleeveF,insideF=arm(J,'F',16); tN,fN=leg(J,'N',15); tF,fF=leg(J,'F',15); v=along(T[0],T[3]); L=[math.dist(T[0],p) for p in T[1:3]]
    def neck(x,y): Y=lambda a,b:smooth(at(0,a)[1],at(0,b)[1],y); a,b=Y(296,272),Y(272,244); return {'chest':1-a,'head':a*(1-b),'neck':b}   # not the skull, which turns over when he looks back
    def tail(x,y): d=v(x,y); h=1-smooth(-10,14,d); a=smooth(L[0]-20,L[0]+20,d); b=smooth(L[1]-20,L[1]+20,d); return {'hips':h,'tail0':(1-h)*(1-a),'tail1':a*(1-b),'tail2':a*b}
    add('tail','tail',tail,22); add('armF','arm',insideF,17,.08,far_); add('sleeveF','sleeve',sleeveF,16,.08,far_)
    add('footF','foot',fF,20,.08); add('trouserF','trouserF',tF,17,.06); add('footN','foot',fN,20,0,('move',J['ankleF'],J['ankleN'])); add('trouserN','trouserN',tN,17)
    add('torso','torso',trunk(J,440,.5),21); add('neck','neck',neck,16); add('scarf','scarf',swinging('scarf','chest',(428,376),(434,424),9,2),19); add('head','head',skull(J,74,[('earN',(338,124),(302,39),36,46),('earF',(460,116),(487,39),34,40)]),26); add('expression','expression',lambda x,y:{'face':1},9999)
    add('armN','arm',inside,17); add('sleeveN','sleeve',sleeve,16); face(338,136,140,134,1.3)

# ---------- Marigold ----------
def marigold():
    J=dict(feet=(OX,OY),hips=(192,452),spine=(192,410),chest=(192,360),head=(188,300),neck=(186,262),skull=(200,226),face=(238,212),k=.94,shoulderN=(142,306),shoulderF=(244,306),elbow=(140,380),wrist=(142,436),hand=(146,496),hipN=(166,520),kneeN=(162,605),ankleN=(160,690),hipF=(218,520),kneeF=(217,605),ankleF=(216,690),hemN=(168,424),hemF=(216,424))
    biped(J); bone('skirtN',(140,540),(120,640),'hemN'); bone('skirtF',(244,540),(260,640),'hemF'); bone('jaw',(237,222),(286,240),'face'); bone('hat',(204,184),(206,120),'skull')
    far_=((142,306),(244,306),.94); sleeve,inside=arm(J,'N',14); sleeveF,insideF=arm(J,'F',14); top=trunk(J,9999)
    def dress(x,y):
        d=smooth(at(0,402)[1],at(0,470)[1],y); m=smooth(at(0,506)[1],at(0,600)[1],y); left=1-smooth(at(116,0)[0],at(268,0)[0],x); o={n:k*(1-d) for n,k in top(x,y).items() if not n.startswith('hem')}
        return {**o,'hemN':d*(1-m)*left,'hemF':d*(1-m)*(1-left),'skirtN':d*m*left,'skirtF':d*m*(1-left)}
    def neck(x,y):
        Y=lambda a,b:smooth(at(0,a)[1],at(0,b)[1],y); a,b,c=Y(312,290),Y(282,250),Y(252,222); f=smooth(at(212,0)[0],at(238,0)[0],x)*Y(262,240); return {'chest':1-a,'head':a*(1-b),'neck':b*(1-c)*(1-f),'skull':b*c*(1-f),'face':b*f}
    foot=lambda s:(lambda x,y:leg(J,s)[1](x,y)); lip=lambda x,y:(lambda k:{'face':1-k,'jaw':k})(smooth(2,13,y-at(0,218)[1]-(x-at(238,0)[0])/3))
    base=(183,690); add('footF','foot',foot('F'),20,.08,('move',base,J['ankleF'])); add('footN','foot',foot('N'),20,0,('move',base,J['ankleN']))
    add('wingF','wing',insideF,17,.06,far_); add('sleeveF','sleeve',sleeveF,16,.06,far_); add('dress','dress',dress,26); add('maw','maw',lip,9); add('jaw','jaw',only('jaw')); add('neck','neck',neck,17); add('expression','expression',lambda x,y:{'face':1},9999); add('hat','hat',only('hat')); add('collar','collar',only('chest'))
    add('wingN','wing',inside,17); add('sleeveN','sleeve',sleeve,16); face(186,146,56,74,2)

# ---------- The goslings ----------
def gosling():
    p=lambda x,y:(OX+x*240,OY+y*240); J=dict(feet=(OX,OY),hips=p(0,-.2),spine=p(0,-.28),chest=p(0,-.36),head=p(.02,-.47),face=p(.11,-.65),k=1,seat=0,give=8,shoulderN=p(-.16,-.39),shoulderF=p(.17,-.39),elbow=p(-.21,-.315),wrist=p(-.235,-.25),hand=p(-.245,-.2),hipN=p(-.085,-.19),kneeN=p(-.085,-.11),ankleN=p(-.085,-.035),hipF=p(.085,-.19),kneeF=p(.085,-.11),ankleF=p(.085,-.035),hemN=p(-.1,-.2),hemF=p(.1,-.2))
    biped(J); bone('jaw',p(.05,-.628),p(.17,-.6),'face'); bone('tuft',p(.036,-.87),p(.04,-.99),'skull'); bone('cap',p(.035,-.8),p(.035,-1),'skull'); bone('shell',p(0,.03),p(0,-.2),'root')
    far_=(J['shoulderN'],J['shoulderF'],1); wing=arm(J,'N',8)[1]; wingF=arm(J,'F',8)[1]; round_=trunk(J,9999); body=lambda x,y:{n:k for n,k in round_(x,y).items() if not n.startswith('hem')}
    def limb(s): t=leg(J,s,6)[0]; ax,ay=at(*J['ankle'+s]); return lambda x,y:(lambda k:{**{n:v*(1-k) for n,v in t(x,y).items()},'foot'+s:k})(max(smooth(-13,-8,y-ay),smooth(6,9,x-ax)))
    add('wingF','wing',wingF,12,.05,far_); add('legF','leg',limb('F'),11,.08,('move',J['ankleN'],J['ankleF'])); add('legN','leg',limb('N'),11); add('body','body',body,24)
    for i in range(5): add('bib'+str(i),'bib'+str(i),body,24)
    add('collar','collar',only('chest')); add('tuft','tuft',swinging('tuft','skull',p(.036,-.87),p(.04,-.99),9),14); add('head','head',skull(J,38,[]),26); add('jaw','jaw',only('jaw')); add('beak','beak',only('face')); add('expression','expression',lambda x,y:{'face':1},9999); add('cap','cap',only('cap')); add('wingN','wing',wing,12); add('shell','shell',only('shell'))
    face(*p(-.09,-.78),77,41,1.6)

# ---------- Young Leo ----------
def cub():
    J=dict(feet=(OX,OY),hips=(190,441),spine=(190,404),chest=(190,357),head=(198,214),face=(222,150),k=.93,seat=0,give=30,shoulderN=(128,266),shoulderF=(262,268),elbow=(104,338),wrist=(102,402),hand=(106,440),hipN=(153,436),kneeN=(151,494),ankleN=(146,556),hipF=(239,436),kneeF=(238,492),ankleF=(235,552),hemN=(155,397),hemF=(238,397))
    biped(J); bone('earN',(132,88),(78,78),'skull'); bone('earF',(274,84),(302,80),'skull'); bone('tuft',(196,52),(226,8),'skull'); bone('knot',(244,272),(250,319),'chest'); bone('rope',(256,375),(257,453),'body'); T=[(128,452),(94,486),(48,502),(4,450)]
    for i in range(3): bone('tail'+str(i),T[i],T[i+1],'tail'+str(i-1) if i else 'hips')
    far_=((128,266),(262,268),.93); sleeve,inside=arm(J,'N',15); sleeveF,insideF=arm(J,'F',15); tN,fN=leg(J,'N',14); tF,fF=leg(J,'F',14)
    def tail(x,y): X=lambda a,b:smooth(at(a,0)[0],at(b,0)[0],x); h,a,b=1-X(136,116),X(106,82),X(62,36); return {'hips':h,'tail0':(1-h)*(1-a),'tail1':a*(1-b),'tail2':a*b}
    add('tail','tail',tail,15); add('armF','paw',insideF,17,.1,far_); add('sleeveF','sleeve',sleeveF,16,.1,far_); ankle=(234,544); add('footF','foot',fF,18,.1,('move',ankle,J['ankleF'])); add('trouserF','trouserF',tF,16,.08); add('footN','foot',fN,18,0,('move',ankle,J['ankleN'])); add('trouserN','trouserN',tN,16)
    add('torso','torso',trunk(J,395,.35),20); add('rope','rope',swinging('rope','body',(256,375),(257,453),11,8),18); add('knot','knot',swinging('knot','chest',(244,272),(250,319),9,4),15)
    add('head','head',skull(J,66,[('earN',(134,88),(78,78),34,62),('earF',(274,84),(302,80),22,52),('tuft',(196,56),(226,8),34,60)]),25); add('expression','expression',lambda x,y:{'face':1},9999); add('armN','paw',inside,17); add('sleeveN','sleeve',sleeve,16); face(150,76,130,142,1.4)

{'dot':dot,'tally':tally,'fennel':fennel,'marigold':marigold,'gosling':gosling,'cub':cub}[WHO]()

# ---------- Into Blender, and out again as numbers ----------
bpy.ops.wm.read_factory_settings(use_empty=True); rig=rig_of(); out=[]
for i,(name,pic,weigh,cell,tint,mirror) in enumerate(PIECES):
    if pic=='expression': path=W+'/expression.png'; put=lambda x,y:(FACE['x']+x/8*FACE['w'],FACE['y']+y/8*FACE['h']); w=lambda _a,_b,x,y,f=weigh:f(x,y); w.stiff=True
    else:
        ox,oy=WHERE[pic]; path=f'{W}/{pic}.png'; k=INFO.get('scale',{}).get(pic,1); base=lambda x,y,ox=ox,oy=oy,k=k:(ox+x/k-OX,oy+y/k-OY); put=base
        if mirror and mirror[0]=='move': dx,dy=mirror[2][0]-mirror[1][0],mirror[2][1]-mirror[1][1]; put=lambda x,y,b=base,dx=dx,dy=dy:(b(x,y)[0]+dx,b(x,y)[1]+dy); w=lambda _a,_b,x,y,f=weigh:f(x,y)
        elif mirror: s,t,q=at(*mirror[0]),at(*mirror[1]),mirror[2]; put=lambda x,y,b=base,s=s,t=t,q=q:(lambda p:(t[0]-q*(p[0]-s[0]),t[1]+q*(p[1]-s[1])))(b(x,y)); w=lambda a,b_,_x,_y,f=weigh,b=base:f(*b(a,b_))
        else: w=lambda _a,_b,x,y,f=weigh:f(x,y)
        w.stiff=getattr(weigh,'stiff',False)
    ob=sheet(rig,name,path,put,w,(len(PIECES)-i)*.02,cell=cell,tint=tint,solid=pic=='expression'); out.append(dict(name=name,**taken(ob,pic)))
json.dump(dict(bones=[[n,*a,p] for n,a,b,p in BONES],pieces=out,face=FACE),open(W+'/rig.json','w')); print(WHO,len(BONES),'bones',len(out),'pieces',sum(len(p['v']) for p in out),'points')
if 'look' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=f'{W}/{WHO}.blend')
