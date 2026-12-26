# Fennel the fox and Marigold the goose, put together from the arcade's own paintings.
# Fennel: the head of the painted fox in Royal Architect without the hat, lashes or mouth, and the vest, trousers and paws of
# Leo's father, with young Leo's neckerchief in green. Marigold: the painted goose in gold, in the dress and apron of Leo's
# mother and a painted straw hat. Usage: folk.py OUT_DIR [PREVIEW.png]. Prints where each piece sits, for dist/goose-folk.mjs.
import os, sys, json, numpy as np, cv2
from PIL import Image, ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
load=lambda n: np.array(Image.open(ROOT+'/dist/assets/'+n).convert('RGBA')).astype(np.float32)
LINE=np.array([62,32,24],np.float32)
def hx(s): return [int(s[i:i+2],16) for i in (1,3,5)]
def lum(a): return (a[...,:3]@np.array([.3,.59,.11],np.float32))/255
def ramp(L,stops): x=[a for a,_ in stops]; c=np.array([hx(b) for _,b in stops],float); return np.dstack([np.interp(L,x,c[:,i]) for i in range(3)])
def soft(v,a,b): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def poly(pts,shape,s=8): m=np.zeros((shape[0]*s//2,shape[1]*s//2),np.uint8); cv2.fillPoly(m,[(np.array(pts,float)*s/2).round().astype(np.int32)],255); return cv2.resize(m,(shape[1],shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def curve(pts,n=14,closed=False):
    # A smooth line through the points.
    q=list(pts); p=np.array([q[-1]]+q+q[:2] if closed else [q[0]]+q+[q[-1]],float); out=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False): out.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return out if closed else out+[p[-2]]
def stroke(img,pts,width,color=LINE,keep=None):
    k=np.zeros(img.shape[:2],np.uint8); cv2.polylines(k,[(np.array(pts,float)*16).round().astype(np.int32)],False,255,int(width),cv2.LINE_AA,4); k=cv2.GaussianBlur(k.astype(np.float32)/255,(0,0),.6)
    if keep is not None: k=k*keep
    img[...,:3]=img[...,:3]*(1-k[...,None])+np.array(color,np.float32)*k[...,None]; img[...,3]=np.maximum(img[...,3],k*255)
def lay(img,m,color):
    # Paint of one color (or a picture of colors) over everything inside the mask.
    img[...,:3]=img[...,:3]*(1-m[...,None])+np.asarray(color,np.float32)*m[...,None]; img[...,3]=np.maximum(img[...,3],m*255)
def cut(img,pts): a=img.copy(); a[...,3]*=pts if isinstance(pts,np.ndarray) else poly(pts,img.shape[:2]); return a
def sized(a,k,kx=None):
    al=a[...,3:]/255; pre=np.dstack([a[...,:3]*al,a[...,3:]]); s=cv2.resize(pre,None,fx=kx or k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); s[...,3]=np.clip(s[...,3],0,255); al=np.maximum(s[...,3:]/255,1e-3); s[...,:3]=np.clip(s[...,:3]/al,0,255); return s
def place(a,at,shape):
    # A picture set down on an empty sheet of the given shape, with its corner at `at`.
    out=np.zeros((*shape,4),np.float32); x,y=[int(round(v)) for v in at]; h,w=a.shape[:2]; x0,y0=max(0,x),max(0,y); x1,y1=min(shape[1],x+w),min(shape[0],y+h); out[y0:y1,x0:x1]=a[y0-y:y1-y,x0-x:x1-x]; return out
def over(a,b):
    ab=b[...,3:]/255; aa=a[...,3:]/255; al=ab+aa*(1-ab); return np.dstack([(b[...,:3]*ab+a[...,:3]*aa*(1-ab))/np.maximum(al,1e-3),al*255])
def outline(a,r,trim=1.5,color=LINE):
    # Trims the pale rim off a cut-out, then gives it an ink line.
    d=cv2.distanceTransform((a[...,3]>127).astype(np.uint8),cv2.DIST_L2,5); inner=np.clip(d-trim,0,1); far=cv2.distanceTransform((inner<.5).astype(np.uint8),cv2.DIST_L2,5); line=np.clip(r+.5-far,0,1)
    return np.dstack([a[...,:3]*inner[...,None]+color*(1-inner[...,None]),np.maximum(line,inner)*255])
def blend(img,m,rounds=3000,avoid=None):
    # The paint inside the mask becomes a soft blend of the paint around it.
    ys,xs=np.where(m>.02); y0,y1,x0,x1=max(0,ys.min()-10),ys.max()+11,max(0,xs.min()-10),xs.max()+11; a=img[y0:y1,x0:x1,:3].copy(); free=m[y0:y1,x0:x1]>.02
    if avoid is not None: free=free|(avoid[y0:y1,x0:x1]>.02)
    a[free]=a[~free].mean(0)
    for _ in range(rounds): b=(np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/4; a[free]=b[free]
    k=np.clip(cv2.GaussianBlur((m[y0:y1,x0:x1]>.02).astype(np.float32),(0,0),1.2),0,1)[...,None]; img[y0:y1,x0:x1,:3]=img[y0:y1,x0:x1,:3]*(1-k)+a*k
def ink_shape(size,layers,s=6):
    # Flat shapes with ink lines, drawn large and shrunk so the edges are smooth. A layer is (points, fill, line width).
    im=Image.new('RGBA',(size[0]*s,size[1]*s)); d=ImageDraw.Draw(im); q=lambda p:[(x*s,y*s) for x,y in p]
    for pts,fill,w in layers:
        if fill: d.polygon(q(pts),fill=tuple(hx(fill))+(255,))
        if w:
            c=tuple(int(v) for v in LINE)+(255,); p=q(pts); d.line(p,fill=c,width=int(w*s),joint='curve')
            for x,y in (p[0],p[-1]): d.ellipse((x-w*s/2,y-w*s/2,x+w*s/2,y+w*s/2),fill=c)
    return np.array(im.resize(size,Image.LANCZOS)).astype(np.float32)

folk=load('keys/parents-wave.png'); SH=folk.shape[:2]; cub=load('keys/leo-cub-idle.png')
ORANGE=[(0,'#3a1814'),(.2,'#8f3a1c'),(.42,'#d8641f'),(.62,'#f28a30'),(.8,'#ffb75a'),(1,'#ffe3a8')]
SOCK=[(0,'#1c0c12'),(.2,'#2e141c'),(.45,'#4a2430'),(.7,'#6a3a44'),(1,'#a06a70')]
CREAM=[(0,'#4a2d24'),(.35,'#a98474'),(.6,'#dcbfa8'),(.82,'#f8e8d4'),(1,'#fffaf0')]
def sheet(pics,name,width):
    out,x,y,row,at={},2,2,0,{}
    for n,a in pics.items():
        ys,xs=np.where(a[...,3]>6); x0,x1,y0,y1=max(0,xs.min()-1),xs.max()+2,max(0,ys.min()-1),ys.max()+2; out[n]=(a[y0:y1,x0:x1],int(x0),int(y0))
    for n,(p,ox,oy) in sorted(out.items(),key=lambda q:-q[1][0].shape[0]):
        h,w=p.shape[:2]
        if x+w+2>width: x=2; y+=row+4; row=0
        at[n]=[x,y,w,h,ox,oy]; x+=w+4; row=max(row,h)
    S=np.zeros((y+row+2,width,4),np.float32)
    for n,(x,y,w,h,_,_) in at.items(): S[y:y+h,x:x+w]=out[n][0]
    S=np.clip(S,0,255).round().astype(np.uint8); S[S[...,3]==0]=[74,45,36,0]; Image.fromarray(S).save(os.path.join(sys.argv[1],name),quality=92,method=6,exact=True); print(name,S.shape); print(json.dumps(at)); return S

# ---------- Fennel's head ----------
HAT=[(190,140),(186,122),(205,104),(207,84),(228,66),(272,64),(270,12),(312,12),(312,66),(330,86),(334,108),(338,122),(322,142),(290,156),(252,158),(214,154)]
fox=load('architect/villagers/tailor-mabel.png'); FS=fox.shape[:2]; rgb=fox[...,:3]; mx,mn=rgb.max(2),rgb.min(2); sat=(mx-mn)/np.maximum(mx,1)
# The top of his head, where the hat was: fur between the ears, combed up into a tuft.
CROWN=curve([(188,176),(192,140),(203,118),(222,107),(244,103),(256,86),(264,100),(276,84),(284,100),(300,96),(296,106),(312,112),(328,124),(338,150),(342,176)]); crownm=poly(CROWN,FS); yy,xx=np.mgrid[0:FS[0],0:FS[1]].astype(np.float32)
hat=poly(HAT,FS); body=fox.copy(); body[...,3]*=1-hat; out=fox[...,3]<200; body[out|(hat>.02)]=np.append(np.array(hx('#ea7a26'),np.float32),0)[None]*np.array([1,1,1,0],np.float32)+body[out|(hat>.02)]*np.array([0,0,0,1],np.float32)
gap=np.maximum(crownm,poly([(196,120),(328,110),(336,150),(330,176),(290,186),(230,186),(196,178)],FS)); body[...,3]=np.maximum(body[...,3],crownm*255); blend(body,gap,1500); top=(gap*np.clip((168-yy)/60,0,1))[...,None]; body[...,:3]=body[...,:3]*(1-.4*top)+np.array(hx('#d8661f'),np.float32)*.4*top
for pts in ([(236,140),(238,126),(247,114)],[(262,130),(262,116),(266,102)],[(284,134),(282,120),(286,108)],[(216,146),(218,134),(226,124)],[(304,142),(303,130),(300,120)]): stroke(body,curve(pts),2,(176,74,28),crownm*.8)
# Eyes, brows and mouth go, so that they can be drawn from how he feels.
eye1=poly([(176,258),(186,226),(200,212),(226,208),(252,216),(266,240),(264,290),(240,292),(206,284),(184,270)],FS); eye2=poly([(312,246),(316,222),(334,208),(356,208),(378,226),(386,258),(376,272),(352,286),(324,292),(316,276)],FS)
edge=cv2.dilate(((body[...,3]<250)|((sat<.5)&(yy>190)&(yy<300)&(xx>356))).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32); blend(body,eye1,avoid=np.maximum(eye2,edge)); blend(body,eye2,avoid=np.maximum(eye1,edge))
MOUTH=[(196,310),(236,312),(262,328),(292,338),(312,336),(322,336),(344,332),(368,312),(382,312),(376,326),(350,342),(334,350),(326,366),(306,368),(292,356),(260,346),(224,330)]
white=np.maximum(np.where((sat<.34)&(lum(fox)>.42),1,0),0).astype(np.float32); lay(body,poly(MOUTH,FS)*np.where(yy>306,1,0)*(1-poly([(292,300),(338,300),(340,322),(332,334),(318,338),(302,332),(294,322)],FS)),np.array([232,214,222],np.float32))
stroke(body,curve([(316,334),(316,344)]),3,(74,30,40)); stroke(body,curve([(250,356),(284,370),(314,374),(330,366),(336,350)]),1,(200,170,170))
# His fur turns from red to a warm orange, and the shadows on the white from lilac to cream.
L=np.clip(lum(body)*1.12+.05,0,1); s2=(body[...,:3].max(2)-body[...,:3].min(2))/np.maximum(body[...,:3].max(2),1); red=soft(s2,.34,.56)*soft(lum(body),.12,.24); pale=(1-soft(s2,.34,.56))*soft(lum(body),.3,.42)
body[...,:3]=body[...,:3]*(1-.72*red[...,None])+ramp(L,ORANGE)*.72*red[...,None]; body[...,:3]=body[...,:3]*(1-.7*pale[...,None])+ramp(lum(body),CREAM)*.7*pale[...,None]
HEAD=.62; head=cut(body,np.where(yy<378,1,0).astype(np.float32)*(1-poly([(100,330),(170,334),(205,350),(250,360),(284,374),(316,378),(330,372),(338,352),(420,340),(420,512),(100,512)],FS)))
head=outline(sized(head,HEAD),3.2,1.6); OFF=(330-285*HEAD,226-365*HEAD); W0=80   # Sheets are 80 wider on the left, so the ears and tail fit.
wide=lambda a,at: place(a,(at[0]+W0,at[1]+W0),(SH[0]+W0,SH[1]+2*W0))
move=lambda a,dx,dy: wide(a,(dx,dy))
pics={'head':wide(head,OFF)}

# ---------- His clothes ----------
dad=folk.copy(); L=lum(dad)
# Where the lion's mane hung over the vest, and Leo's father's hair is not wanted. The neckerchief covers most of it.
lay(dad,poly([(256,192),(300,182),(400,182),(406,200),(382,214),(378,262),(332,262),(312,214),(288,232),(270,232)],SH),(143,90,52)); lay(dad,poly([(316,206),(382,206),(376,262),(334,262)],SH),(238,220,190))
TORSO=[(256,195),(267,213),(271,238),(270,262),(262,278),(258,284),(258,296),(254,312),(252,340),(246,357),(262,367),(290,377),(319,382),(324,374),(327,368),(380,366),(383,380),(388,380),(402,372),(414,362),(412,345),(410,300),(409,250),(409,220),(405,196),(398,186),(300,180)]
vest=cut(dad,TORSO); stroke(vest,curve([(256,194),(267,213),(271,238),(270,262),(262,278),(257,286),(257,298),(254,312),(251,340),(247,357)]),2); stroke(vest,curve([(405,196),(409,222),(409,250),(410,300),(412,344)]),2)
cr=cub[...,:3]; blue=soft(cr[...,2]-np.maximum(cr[...,0],cr[...,1]),2,18); dark=soft(1-lum(cub),.62,.8)
SCARF=[(119,240),(120,228),(134,218),(136,207),(150,202),(158,208),(162,216),(190,228),(216,238),(232,234),(226,230),(224,222),(240,219),(244,216),(253,220),(253,229),(261,238),(260,246),(250,268),(258,288),(256,304),(250,321),(245,318),(238,300),(234,284),(226,289),(214,288),(180,272),(150,248),(134,237)]
GREEN=[(0,'#0c2a24'),(.16,'#14463a'),(.34,'#1f7a5c'),(.5,'#37a87c'),(.64,'#63cf9c'),(1,'#d0ffe0')]; scarf=np.dstack([ramp(lum(cub),GREEN),cub[...,3]]); scarf=cut(scarf,SCARF); SK=1.3; scarf=outline(sized(scarf,SK),2.2,2.2,np.array([12,46,38],np.float32))
pics['torso']=over(move(vest,0,0),wide(scarf,(336-196*SK,204-207*SK)))
def furred(img,sock):
    # Lion's gold to fox orange, turning dark toward the paws. `sock` says how dark, from 0 to 1, at each place.
    r,g,b=[img[...,i] for i in range(3)]; L=np.clip(lum(img)*1.02,0,1); gold=soft(r-b,38,74); out=img.copy(); o=ramp(L,ORANGE)*(1-sock[...,None])+ramp(L,SOCK)*sock[...,None]; out[...,:3]=img[...,:3]*(1-gold[...,None])+o*gold[...,None]; return out
FORE=[(200,300),(226,300),(251,314),(247,330),(244.5,358),(244.5,377),(253,384),(261,392),(265,408),(268,420),(263,429),(255,427),(258,440),(254,449),(240,453),(224,447),(212,438),(206.5,424),(205,394),(202.5,372),(198,346),(197,328)]
fx,fy=np.meshgrid(np.arange(SH[1]),np.arange(SH[0])); arm=furred(folk,soft(fy+np.sin(fx*.9)*5,366,392).astype(np.float32)); lay(arm,poly([(198,296),(252,296),(250,322),(224,316),(198,318)],SH),(226,120,44)); arm=cut(arm,FORE)
stroke(arm,curve([(199,312),(198,330),(199,346),(203,370),(206,394),(207.5,422),(213,437),(225,446),(240,451),(253,448)]),2); stroke(arm,curve([(248,328),(246,356),(245,376)]),2)
SLEEVE=[(238,185),(224,192),(214,211),(206,237),(196,261),(192,276),(195,283),(192,292),(197,314),(225,314.5),(245,326),(250,331),(255.5,322),(255,312),(259.5,300),(256.5,293),(259,284),(270,262),(271.5,240),(268,214),(258,196),(248,186)]
sleeve=cut(folk,SLEEVE); stroke(sleeve,curve([(196,281),(194,291),(196,304),(199,314)]),3); pics['sleeve']=move(sleeve,0,0); pics['arm']=move(arm,0,0)
# His trousers go green, and his shins move up a little so that he isn't as tall as a lion.
MOSS=[(0,'#1a1c16'),(.14,'#26291c'),(.3,'#4a5230'),(.42,'#64703f'),(.6,'#8b9a5a'),(1,'#e6efc0')]; legs=np.dstack([ramp(L,MOSS),dad[...,3]]); UP=40
vestoff=poly([(246,357),(262,367),(290,377),(319,382),(324,374),(327,368),(380,366),(383,380),(388,380),(402,372),(414,362),(414,340),(246,340)],SH); lay(legs,cv2.dilate(vestoff,np.ones((9,9),np.uint8)),(88,98,56)); lay(legs,poly([(248,384),(262,384),(271,406),(272,430),(264,452),(248,452)],SH),(62,72,42))
near=cut(legs,[(257,352),(330,352),(344,420),(337,429),(331,440),(326,460),(319,482),(308,496),(290,502),(270,499),(256,489),(250,474),(250,460),(252,430),(255,396)]); stroke(near,curve([(257,362),(255,396),(252,430),(251,456)]),2); far=cut(legs,[(326,352),(404,352),(403,400),(402,440),(401,470),(399,488),(384,500),(362,503),(342,498),(332,486),(334,466),(334,450),(338,432),(330,424)])
pics['thigh']=move(near,0,0); pics['farThigh']=move(far,0,0)
shin=cut(legs,[(246,506),(314,504),(309,520),(304,540),(301,556),(303,574),(301,586),(299.5,599),(292,598),(278,590),(262,588),(250,592),(242,599),(238.5,584),(240,570),(245,552),(243,530)]); shin2=cut(legs,[(333,504),(398,502),(396,530),(394,546),(395,560),(391,570),(396,580),(384,585),(366,588),(348,592),(334,592),(333,576),(336,560),(334,540),(332,520)])
pics['shin']=move(shin,0,-UP); pics['farShin']=move(shin2,0,-UP)
paw=furred(folk,np.ones(SH,np.float32)); lay(paw,poly([(338,566),(394,560),(396,582),(366,590),(338,594)],SH),(70,34,44)); paw=cut(paw,[(339,574),(352,568),(384,566),(398,578),(404,588),(424,592),(435,606),(435,620),(424,628),(402,630),(380,625),(356,613),(336,609),(335,596)]); stroke(paw,curve([(338,580),(336.5,596),(337,608)]),3); pics['foot']=move(paw,0,-UP)
# A big, soft tail with a white tip, drawn in the same style.
T=curve([(232,150),(214,120),(196,96),(176,92),(150,70),(128,74),(104,52),(84,58),(58,38),(20,20),(26,52),(14,64),(34,86),(28,102),(56,116),(58,132),(88,140),(100,154),(130,156),(156,170),(190,166),(214,178),(236,172)]); tip=curve([(104,52),(84,58),(58,38),(20,20),(26,52),(14,64),(34,86),(28,102),(56,116),(62,104),(74,112),(76,94),(92,98),(88,80),(104,78),(96,64)])
tail=ink_shape((250,196),[(T,'#ee7f2c',0),(curve([(232,170),(214,178),(190,166),(156,170),(130,156),(100,154),(88,140),(58,132),(72,120),(110,134),(150,146),(196,150)]),'#c9551f',0),(curve([(206,122),(176,104),(150,86),(128,88),(112,74),(130,100),(166,118)]),'#ffae52',0),(tip,'#fff3e2',0),(curve([(28,102),(56,116),(62,104),(74,112),(76,94),(56,100),(38,92)]),'#e4c8b4',0),(T,None,3.4)]+[(curve(p),None,1.7) for p in ([(196,146),(170,140),(150,128)],[(150,120),(132,116),(118,104)],[(120,140),(104,132),(96,122)])])
pics['tail']=wide(tail,(40,238)); A=sheet(pics,'fennel.webp',560)

# ---------- Marigold ----------
goose=load('architect/day/goose.png'); GS=goose.shape[:2]; Lg=lum(goose); GOLD=[(0,'#4a2a1c'),(.2,'#7a4420'),(.55,'#d8922c'),(.8,'#f3b843'),(.93,'#ffdb68'),(1,'#fff0a4')]
r,g,b=[goose[...,i] for i in range(3)]; beak=soft(r-b,60,120); gold=goose.copy(); gold[...,:3]=ramp(Lg,GOLD)*(1-beak[...,None])+goose[...,:3]*beak[...,None]
blend(gold,poly([(182,14),(194,14),(196,24),(190,26),(182,25)],GS)); NK=2.2; neck=cut(gold,[(150,-4),(212,-4),(232,40),(230,54),(200,52),(190,50),(190,60),(197,68),(199,78),(157,78),(158,68),(153,50),(152,30)]); neck=sized(neck,NK); N0=(112-176*NK,222-76*NK)
mom=folk.copy(); cloth=soft(mom[...,0]-mom[...,1],46,70)*soft(mom[...,0]-mom[...,2],30,60); L=lum(mom); BLUE=[(0,'#10142c'),(.2,'#1f2c5c'),(.36,'#2f5a9c'),(.5,'#4a86cc'),(.64,'#74aee6'),(1,'#d8efff')]
fur=soft(mom[...,0]-mom[...,2],84,110)*(1-soft(mom[...,0]-mom[...,1],60,76)); mom[...,:3]=mom[...,:3]*(1-cloth[...,None])+ramp(L*1.04,BLUE)*cloth[...,None]
# Her sleeves come off as pieces of their own, and the dress behind them is painted in.
ink0=tuple(LINE); slv=cut(mom,[(76,206),(62,208),(48,218),(40,238),(36,262),(34,292),(36,304),(50,311),(66,310),(80,304),(82,284),(86,262),(84,240),(80,222)]); stroke(slv,curve([(77,208),(83,226),(86,250),(84,274),(81,303)]),2,ink0); stroke(slv,curve([(35,300),(48,310),(66,310),(81,303)]),3,ink0); stroke(slv,curve([(39,292),(52,300),(68,299),(80,293)]),2,(40,62,120))
AP=(240,226,206); DR=(70,128,200); ink=tuple(LINE); dress=mom.copy()
BOD=curve([(62,214),(78,204),(112,200),(150,203),(168,211),(184,240),(185,276),(176,310),(173,334),(72,334),(65,310),(59,276),(57,242)]); LEFT=[(72,328),(64,356),(56,384),(40,432),(20,498),(5,540)]; RIGHT=[(172,328),(180,360),(190,398),(198,440),(208,500),(214.5,540)]
SKIRT=curve(LEFT)+curve([(6,545),(30,549),(35,559),(60,567.5),(100,569),(125,572.5),(150,569),(164,562),(186,559),(197,547),(211,541)])+curve(RIGHT)[::-1]; bod=poly(BOD,SH); whole=np.maximum(bod,poly(SKIRT,SH))
arms=poly([(20,196),(76,206),(83,222),(87,262),(81,300),(92,316),(116,326),(130,342),(152,342),(160,322),(168,296),(174,262),(160,216),(152,196),(214,196),(214,380),(178,376),(168,392),(160,406),(140,412),(118,408),(112,384),(104,374),(84,364),(62,368),(20,372)],SH)
apron=np.maximum(poly(curve([(82,330),(168,330),(178,372),(186,420),(60,420),(67,372)],closed=True),SH),poly([(86,262),(80,300),(80,322),(170,322),(168,296),(173,262),(165,250),(160,312),(96,314),(92,250)],SH))
lay(dress,arms*whole*(1-apron),DR); lay(dress,poly([(82,196),(146,196),(152,222),(152,238),(100,238),(92,214)],SH),DR); hole=cv2.dilate(arms,np.ones((9,9),np.uint8))*apron; dress[...,3]=np.maximum(dress[...,3],hole*255); dress[...,:3]=np.where(hole[...,None]>.5,np.array(AP,np.float32),dress[...,:3]); blend(dress,hole,2500,avoid=cv2.dilate((lum(dress)<.74).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32))
for x in (98,122,148): lay(dress,cv2.GaussianBlur(poly([(x,338),(x+5,338),(x+4+(x-122)*.3,424),(x-4+(x-122)*.3,424)],SH),(0,0),2.5)*.45,(206,182,160))
band=poly(curve([(76,316),(124,322),(172,316)])+curve([(174,332),(124,338),(72,332)]),SH); lay(dress,band,(250,238,220)); stroke(dress,curve([(76,316),(124,322),(172,316)]),2,ink); stroke(dress,curve([(72,332),(124,338),(174,332)]),2,ink)
stroke(dress,curve([(80,334),(69,366),(62,396),(56,424)]),2,ink); stroke(dress,curve([(168,334),(177,366),(184,396),(190,424)]),2,ink); stroke(dress,curve([(82,212),(85,240),(86,262),(80,292),(80,316)]),2,ink); stroke(dress,curve([(158,208),(170,236),(173,262),(168,292),(168,316)]),2,ink)
dress[...,3]*=whole; stroke(dress,curve([(78,204),(62,214),(57,242),(59,276),(65,310),(72,330),(64,356),(56,384),(48,408)]),2); stroke(dress,curve([(152,204),(168,211),(184,240),(185,276),(176,310),(173,330),(180,360),(190,398),(195,424)]),2)
# A round collar with a red bow hides the seam where the neck goes in.
collar=np.zeros((*SH,4),np.float32)
for lobe in ([(112,232),(98,247),(78,244),(64,230),(62,215),(70,206),(84,214),(100,219),(113,221)],[(114,232),(126,246),(144,243),(158,231),(163,216),(157,206),(146,213),(130,219),(114,221)]):
    q=curve(lobe,closed=True); lay(collar,poly(q,SH),(255,249,234)); low=curve([(lobe[0][0],lobe[0][1])]+lobe[1:5]); lay(collar,poly(low+[(x*.9+11.2,y-6) for x,y in low[::-1]],SH)*poly(q,SH),(228,208,192)); stroke(collar,q+q[:1],3,ink)
for q,f in ((curve([(112,227),(98,216),(90,222),(92,236),(98,240)],closed=True),(214,52,66)),(curve([(114,227),(128,216),(136,222),(134,236),(128,240)],closed=True),(236,84,86)),(curve([(108,221),(118,221),(119,233),(107,233)],closed=True),(196,40,58))): lay(collar,poly(q,SH),f); stroke(collar,q+q[:1],2,ink)
shoe=sized(cut(goose,[(136,186),(166,186),(170,214),(214,226),(214,250),(140,250),(118,238),(118,226),(146,222)]),1.15); shoe=place(shoe,(100-152*1.15,632-247*1.15),SH)
hatsrc=load('architect/villagers/farmer-bramble.png'); HS=hatsrc.shape[:2]; hat=cut(hatsrc,[(103,128),(107,108),(118,90),(136,79),(172,85),(204,96),(216,58),(224,34),(240,20),(262,17),(300,24),(326,40),(333,62),(330,100),(370,100),(398,114),(420,142),(431,166),(424,190),(404,210),(390,214),(384,208),(398,184),(402,160),(384,157),(350,157),(330,148),(300,139),(250,131),(212,130),(178,137),(150,134),(132,142),(134,154),(146,178),(130,174),(110,152)])
gb=soft(hatsrc[...,1]-hatsrc[...,0],-22,0)*poly([(200,72),(334,72),(334,106),(200,106)],HS); hat[...,:3]=hat[...,:3]*(1-gb[...,None])+ramp(lum(hatsrc),[(0,'#3a0f1c'),(.3,'#a81f35'),(.5,'#dc3b4a'),(.7,'#ff7a70'),(1,'#ffd0c0')])*gb[...,None]
ivy=load('architect/villagers/gardener-ivy.png'); flower=cut(ivy,curve([(333,150),(335,140),(344,136),(352,134),(362,136),(367,146),(371,156),(371,166),(365,174),(357,178),(347,174),(338,168),(332,160)],closed=True)); flower=outline(sized(flower[126:186,324:380],1.5),2.4,.6); HK=.54
hat=sized(hat,HK); hp=np.zeros((*SH,4),np.float32); hatp=wide(hat,(128-262*HK,82-132*HK)); hatp=over(hatp,wide(sized(flower,.62),(142,30)))
W=curve([(8,8),(30,4),(48,22),(56,56),(60,92),(58,122),(50,140),(46,126),(40,146),(33,152),(31,132),(22,144),(15,142),(16,120),(6,96),(2,60),(0,28)],closed=True)
wing=ink_shape((66,160),[([(x+2,y+3) for x,y in W],'#ffd257',0),([(x+2,y+3) for x,y in curve([(2,60),(6,96),(16,120),(15,142),(22,144),(31,132),(33,152),(40,146),(30,110),(18,70),(12,30),(0,28)],closed=True)],'#eaa83a',0),([(x+2,y+3) for x,y in curve([(34,14),(46,34),(51,66),(48,92),(42,60)],closed=True)],'#fff0a0',0),([(x+2,y+3) for x,y in W+W[:1]],None,3)]+[([(x+2,y+3) for x,y in curve(p)],None,1.8) for p in ([(31,132),(29,112),(24,96)],[(46,126),(43,108),(38,92)],[(14,52),(26,60),(40,56)],[(16,70),(28,79),(43,74)])])
M={'neck':wide(neck,N0),'dress':move(dress,0,0),'collar':move(collar,0,0),'sleeve':move(slv,0,0),'wing':wide(wing,(28,286)),'foot':move(shoe,0,0),'hat':hatp}; B=sheet(M,'marigold.webp',520)
if len(sys.argv)>2:
    def show(order,P): out=np.zeros_like(next(iter(P.values()))); [out:=over(out,P[n]) for n in order]; return out
    a=show(['tail','foot','farShin','farThigh','shin','thigh','torso','arm','sleeve','head'],pics); b=show(['foot','dress','neck','collar','hat','wing','sleeve'],M); H=max(a.shape[0],A.shape[0],B.shape[0]); V=np.zeros((H,a.shape[1]+b.shape[1]+A.shape[1]+B.shape[1],4),np.float32); x=0
    for p in (a,b,A,B): V[:p.shape[0],x:x+p.shape[1]]=p; x+=p.shape[1]
    im=Image.new('RGBA',(V.shape[1],V.shape[0]),(150,185,165,255)); im.alpha_composite(Image.fromarray(np.clip(V,0,255).astype(np.uint8))); im.convert('RGB').save(sys.argv[2])
