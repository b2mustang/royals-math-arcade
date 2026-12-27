# Tally the owl, cut from the arcade's own painting (dist/assets/covers/tallys-treasury.webp): her head, eyes, a wing and her
# tail. The treasure chest hides her body and feet, so those are painted here in the same light: warm on her left, violet on
# her right. Places are pixels of that painting, moved so that she stands at 0, 0.
from brush import *
LINE=np.array([27,18,38],np.float32); src=load('covers/tallys-treasury.webp'); H,W=src.shape[:2]; K=.75   # how big she is kept
HEAD=[(714,79),(721,93),(730,108),(738,112),(731,92),(731,70),(741,49),(757,37),(763,52),(768,66),(782,79),(799,85),(806,80),(815,89),(832,83),(860,80),(900,82),(926,86),(945,76),(966,72),(990,59),(1012,45),(1027,39),(1028,60),(1019,82),(1041,79),(1041,92),(1024,108),(1006,117),(1029,119),(1020,128),(1031,133),(1006,139),(998,146),(1003,158),(1009,172),(1011,198),(1024,212),(1034,238),(1035,262),(1027,280),(1012,296),(996,310),(976,322),(948,327),(915,330),(880,328),(840,330),(800,329),(765,323),(735,318),(712,306),(699,298),(692,276),(688,246),(692,206),(689,198),(690,174),(703,168),(708,154),(717,142),(727,134),(712,130),(727,126),(716,113),(711,98)]
WING=[(1062,261),(1085,271),(1108,291),(1128,317),(1141,347),(1148,376),(1164,396),(1181,417),(1194,441),(1174,435),(1150,421),(1122,405),(1098,394),(1072,380),(1046,358),(1024,338),(1014,312),(1020,288),(1038,270)]
TAIL=[(1118,402),(1142,414),(1156,432),(1178,456),(1206,478),(1240,500),(1241,507),(1224,513),(1198,507),(1200,520),(1204,530),(1196,532),(1208,552),(1222,574),(1220,588),(1206,584),(1212,604),(1212,624),(1200,618),(1186,600),(1189,618),(1184,626),(1160,606),(1134,578),(1118,548),(1106,540),(1108,500),(1114,452)]
def taken(pts,ink,lift=1.0,pad=16):
    m=poly(pts,(H,W)); core=cv2.erode((m>.98).astype(np.uint8),np.ones((3,3),np.uint8)); rgb=src[...,:3]
    # Carry the paint a little past its edge, so no background shows through the soft rim.
    _,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(lab.max()+1,int); ys,xs=np.nonzero(core); idx[lab[ys,xs]]=ys*W+xs; img=rgb.reshape(-1,3)[idx[lab]]; img[core>0]=rgb[core>0]
    img=np.clip(255*(img/255)**(1/lift),0,255); line=np.clip(ink+.5-cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5),0,1)
    x0=min(p[0] for p in pts)-pad; y0=min(p[1] for p in pts)-pad; x1=max(p[0] for p in pts)+pad; y1=max(p[1] for p in pts)+pad; return np.dstack([img*m[...,None]+LINE*(1-m[...,None]),np.maximum(m,line)*255])[y0:y1,x0:x1],(x0,y0)
def disc(cx,cy,rx,ry): return poly([(cx+rx*np.cos(a),cy+ry*np.sin(a)) for a in np.linspace(0,2*np.pi,60)],(H,W))
EYES={'eyeN':(777.5,216,33.5,35),'eyeF':(913,220,38.5,35.5)}

# ---------- Her body ----------
def plumage():
    # Drawn at twice her size, x from -150 to 150 and y from -240 to 10, then shrunk.
    s=2; w,h=300*s,250*s; at=lambda pts:[((x+150)*s,(y+240)*s) for x,y in pts]; SH=(h,w); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); X,Y=xx/s-150,yy/s-240; rng=np.random.default_rng(11)
    egg=curve([(0,-226),(52,-218),(90,-186),(108,-136),(106,-84),(84,-42),(48,-16),(0,-8),(-48,-16),(-84,-42),(-106,-84),(-108,-136),(-90,-186),(-52,-218)],closed=True); body=poly(at(egg),SH); a=np.zeros((*SH,4),np.float32); side=np.clip((X+110)/220,0,1); a[...,:3]=np.dstack([np.interp(side,[0,.2,.5,.8,1],c) for c in ([196,164,132,96,82],[104,78,60,46,50],[60,48,48,62,106])]); a[...,3]=body*255
    def lay_over(m,colour,k=1.0): m=(m*k)[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.array(colour,np.float32)*m
    def tufts(rows,keep,shade,light,size,n,power):
        # Loose tufts of two or three feather tips: a soft shadow under each and a pale tip above it.
        for r,y in enumerate(rows):
            for i in range(n):
                x=(i-(n-1)/2+(r%2)*.5)*size+rng.uniform(-3,3); yy_=y+rng.uniform(-3,3); k=rng.uniform(.8,1.15)*size/30
                tip=[(x-11*k,yy_-6*k),(x-8*k,yy_+3*k),(x-5*k,yy_+7*k),(x-2.5*k,yy_+2*k),(x,yy_+11*k),(x+3*k,yy_+2*k),(x+6*k,yy_+6.5*k),(x+8.5*k,yy_+2*k),(x+11*k,yy_-6*k),(x,yy_-10*k)]; m=poly(at(tip),SH); up=poly(at([(px,py-3.4*k) for px,py in tip]),SH); fade=np.clip((Y-(yy_-8*k))/(14*k),0,1)
                lay_over(np.clip(m-up,0,1)*keep,shade,power); lay_over(up*fade*keep,light,power*.42)
    ring=curve([(-6,-216),(44,-198),(70,-152),(76,-104),(61,-58),(30,-32),(-10,-26),(-48,-36),(-75,-66),(-86,-108),(-78,-156),(-50,-198)],n=6,closed=True); breast=poly(at(down(ring,(-5,-115),11,13,rng)),SH)*body
    coat=np.clip(body-breast,0,1)
    # Folded side feathers, long and soft, lit from her left and violet on her right.
    for sx,shade,light in ((-1,(104,44,40),(246,168,100)),(1,(46,24,58),(120,98,190))):
        for y0,x0 in ((-172,88),(-138,97),(-104,96),(-72,84),(-46,64)):
            q=curve([(sx*(x0+16),y0-22),(sx*(x0-4),y0-10),(sx*(x0-15),y0+12),(sx*(x0-10),y0+29),(sx*(x0+8),y0+22),(sx*(x0+24),y0+6)]); m=poly(at(q),SH); up=poly(at([(x,y-3) for x,y in q]),SH); lay_over(np.clip(m-up,0,1)*coat,shade,.75); lay_over(np.clip(up-poly(at([(x,y-5.5) for x,y in q]),SH),0,1)*coat,light,.6)
    halo=np.clip(cv2.GaussianBlur(breast,(0,0),5)-breast,0,1); lay_over(halo*body,(62,28,38),.6)
    cream=np.dstack([np.interp(side,[0,.3,.65,1],c) for c in ([255,250,226,176],[234,222,188,140],[200,188,172,176])]); k=cv2.GaussianBlur(breast,(0,0),.8)[...,None]; a[...,:3]=a[...,:3]*(1-k)+cream*k
    # Her breast is round: darker toward its rim and its foot.
    inner=cv2.GaussianBlur(breast,(0,0),16); lay_over(np.clip(1-inner,0,1)*breast,(196,136,124),.62)
    tufts([-158,-132,-106,-80,-56],cv2.erode(breast,np.ones((13,13),np.uint8)),(184,128,116),(255,252,242),34,5,.8)
    lay_over(soft(-Y,160,212)*body,(48,22,38),.72); lay_over(soft(Y,-74,-6)*body,(84,40,62),.46)
    d=cv2.distanceTransform((body>.5).astype(np.uint8),cv2.DIST_L2,5)/s; lay_over(np.exp(-((d-5.5)/3.6)**2)*soft(side,.7,.95)*coat,(128,114,244),.8); lay_over(np.exp(-((d-5)/2.8)**2)*soft(1-side,.72,.97)*coat,(255,206,132),.85)
    stroke(a,at(egg+egg[:1]),5*s,LINE); return sized(a,1/s),(-150,-240)
def foot():
    # Three plump toes with dark claws, drawn at twice their size.
    s=2; at=lambda p:[((x+44)*s,(y+40)*s) for x,y in p]; L=[(at([(-10,-36),(10,-36),(12,-14),(-12,-14)]),'#d2701c',4*s)]
    for x,l,r in ((-20,9,8.5),(20,9,8.5),(0,13,9.5)):
        claw=curve([(x-r*.6,l-5),(x-r*.35,l+4),(x+r*.1,l+10),(x+r*.45,l+4),(x+r*.6,l-5)]); toe=curve([(x*.55-r*.8,-24),(x-r,-10),(x-r*.95,l-6),(x-r*.4,l+1),(x+r*.4,l+1),(x+r*.95,l-6),(x+r,-10),(x*.55+r*.8,-24)]); L+=[(at(claw),'#2f2440',3*s),(at(toe),'#f39a2e',4*s),(at(curve([(x+r*.2,-16),(x+r*.8,-10),(x+r*.75,l-6),(x+r*.2,l-1),(x+r*.35,l-8)])),'#d9761e',0),(at(curve([(x-r*.62,-11),(x-r*.66,-3),(x-r*.3,-2),(x-r*.25,-11)])),'#ffd684',0)]
    return sized(ink_shape((74*s,88*s),L,ink=LINE),1/s),(-44,-60)
def parts():
    X,Y=230,460; SH=(500,480); put=lambda a,x,y:sized(place(a,(X+x,Y+y),SH),K); DX,DY=-862,-465; out={}   # her neck, at (862, 322) in the painting, is 143 above her feet
    head,o=taken(HEAD,5,1.12); whole=np.zeros((H,W,4),np.float32); whole[o[1]:o[1]+head.shape[0],o[0]:o[0]+head.shape[1]]=head; eyes={}
    for n,(cx,cy,rx,ry) in EYES.items(): e=whole.copy(); e[...,3]*=disc(cx,cy,rx,ry); eyes[n]=e
    # Without her eyes, the shade behind her glasses runs on.
    for n,(cx,cy,rx,ry) in EYES.items():
        hole=disc(cx,cy,rx+3.5,ry+4); blend(whole,hole,2500); dark=cv2.GaussianBlur(disc(cx,cy+2,rx+1,ry+1),(0,0),3)[...,None]*.45; whole[...,:3]=whole[...,:3]*(1-dark)+np.array([44,22,34])*dark
    crop=lambda a:trim(a); h,x,y=crop(whole); out['head']=put(h,x+DX,y+DY)
    for n,e in eyes.items(): p,x,y=crop(e); out[n]=put(p,x+DX,y+DY)
    b,(x,y)=plumage(); out['body']=put(b,x,y); f,(x,y)=foot(); out['foot']=put(f,x+44,y+13)
    # Her wing hangs from her shoulder the way it does in the painting. The rig turns it.
    a,o=taken(WING,5,1.35); out['wing']=put(sized(a,.94),84-(1036-o[0])*.94,-164-(286-o[1])*.94)
    # Her tail points straight down behind her.
    t,o=taken(TAIL,5,1.75); h,w=t.shape[:2]; M=cv2.getRotationMatrix2D((1118-o[0]+0.,420-o[1]+0.),-29,.66); M[:,2]+=(120-(1118-o[0]),40-(420-o[1])); al=t[...,3:]/255; pre=np.dstack([t[...,:3]*al,t[...,3:]]).astype(np.float32); r=cv2.warpAffine(pre,M,(240,240),flags=cv2.INTER_AREA); al=np.maximum(r[...,3:]/255,1e-3); r[...,:3]=np.clip(r[...,:3]/al,0,255); out['tail']=put(r,-120+16,-40-124)
    return out,(X*K,Y*K)
if __name__=='__main__':
    import sys; show(parts()[0],['tail','wing','foot','body','head','eyeN','eyeF'],sys.argv[1],1.4)
