# Paints the soft parts of Leo that the original painting hides: sleeves, trousers, cape, tail and seat.
import numpy as np, cv2, os, sys
OUT=os.path.join(os.environ['LEO_WORK'],'tex'); Q=10; S=2; rng=np.random.default_rng(3)
INK=(27,18,38); hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def smooth(p,n=16):
    p=np.array(p,float); o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o+[p[-1]])
class Pic:
    # A picture in Leo's units. x0, y0 is its corner.
    def __init__(s,x0,y0,x1,y1): s.o=(x0,y0); s.k=Q*S; s.h=int((y1-y0)*s.k); s.w=int((x1-x0)*s.k); s.rgb=np.zeros((s.h,s.w,3),np.float32)+np.array(INK,np.float32); s.a=np.zeros((s.h,s.w),np.float32)
    def px(s,p): return ((np.array(p,float)-s.o)*s.k*16).round().astype(np.int32)
    def mask(s,p): m=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(m,[s.px(p)],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
    def line(s,p,w): m=np.zeros((s.h,s.w),np.uint8); cv2.polylines(m,[s.px(p)],False,255,max(1,int(w*s.k)),cv2.LINE_AA,4); return m.astype(np.float32)/255
    def lay(s,m,c,soft=0,inside=None):
        if soft: m=cv2.GaussianBlur(m,(0,0),soft*s.k)
        if inside is not None: m=m*inside
        c=hx(c) if isinstance(c,str) else c; s.rgb=s.rgb*(1-m[...,None])+c*m[...,None]
    def ink(s,m,w=2.5):
        r=int(w*s.k); d=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))); s.a=np.maximum(s.a,cv2.GaussianBlur(d,(0,0),1.2))
    def save(s,name):
        im=np.dstack([s.rgb,s.a*255]); al=im[...,3:]/255; pre=np.dstack([im[...,:3]*al,im[...,3:]]); pre=cv2.resize(pre,(s.w//S,s.h//S),interpolation=cv2.INTER_AREA); al=np.maximum(pre[...,3:]/255,1e-3)
        rgb=np.where(pre[...,3:]>1,pre[...,:3]/al,np.array(INK,np.float32)); out=np.clip(np.dstack([rgb,pre[...,3:]]),0,255).round().astype(np.uint8); cv2.imwrite(f'{OUT}/{name}.png',cv2.cvtColor(out,cv2.COLOR_RGBA2BGRA)); print(name,out.shape,s.o)
def tube(name,widths,colors,folds,bands=(),hem=1,wrap=('#9a876e','#dcc9a8','#f7ecd4')):
    # A sleeve that hangs straight down from 0, 0. `widths` is a list of (distance, half width). `bands` are strips of linen wound round it.
    L=widths[-1][0]; W=max(w for _,w in widths)+5; p=Pic(-W,-W,W,L+W); y=np.linspace(0,L,60); r=np.interp(y,[a for a,_ in widths],[b for _,b in widths]); r=cv2.GaussianBlur(r.reshape(-1,1).astype(np.float32),(1,9),2,borderType=cv2.BORDER_REPLICATE).ravel()
    cap=lambda cy,rad,a,b,flat=1:[(rad*np.cos(t),cy+flat*rad*np.sin(t)) for t in np.linspace(a,b,24)]
    line=[(r[i],y[i]) for i in range(60)]+cap(L,r[-1],0,np.pi,hem)+[(-r[i],y[i]) for i in range(59,-1,-1)]+cap(0,r[0],np.pi,2*np.pi); m=p.mask(line); p.ink(m)
    deep,shade,body,light,shine=colors; p.lay(m,shade)
    yy,xx=np.mgrid[0:p.h,0:p.w]; xx=xx/p.k+p.o[0]; yy=yy/p.k+p.o[1]; rr=np.interp(yy,y,r); v=xx/np.maximum(rr,1)
    # Light falls from the upper left, as in the painting.
    p.lay(np.clip((.62-v)/.35,0,1),body,inside=m); p.lay(np.exp(-((v+.38)/.26)**2)*.75,light,inside=m); p.lay(np.exp(-((v+.46)/.1)**2)*.5,shine,inside=m); p.lay(np.clip((v-.62)/.3,0,1)*.6,deep,inside=m)
    for at,side,reach,drop,w in folds:
        R=np.interp(at,y,r)
        q=smooth([(side*R*1.05,at),(side*R*(1-reach*.5),at+drop*.35),(side*R*(1-reach),at+drop)]); taper=[p.line(q[i:i+12],w*(1-i/len(q))+.25) for i in range(0,len(q)-8,8)]
        f=np.max(taper,0); p.lay(f*.85,deep,.14,m); g=np.max([p.line(q[i:i+12]+(0,w*.95),w*.5*(1-i/len(q))+.15) for i in range(0,len(q)-8,8)],0); p.lay(g*.7,light if side<0 else body,.16,m)
    for at,w in bands:
        R=np.interp(at,y,r)+1.3; q=[(x*R,at-1.1*x+2.2*(1-x*x)) for x in np.linspace(-1,1,24)]; edge=p.line(q,w+2.6); side=p.mask([(-R-1.2,at-9),(R+1.2,at-9),(R+1.2,at+9),(-R-1.2,at+9)]); edge=edge*side; p.lay(edge,'#1b1226'); p.a=np.maximum(p.a,edge)
        k=p.line(q,w)*p.mask([(-R,at-9),(R,at-9),(R,at+9),(-R,at+9)]); p.lay(k,wrap[1]); p.lay(np.clip((v-.3)/.5,0,1)*.8,wrap[0],inside=k); p.lay(np.exp(-((v+.4)/.22)**2)*.8,wrap[2],inside=k)
    p.save(name)
BLUE=('#0b1445','#14249a','#1f3cc4','#3f63e6','#7f9dff')
tube('sleeve',[(0,11),(18,10.4),(35,9.6),(52,8.2),(73,7)],BLUE,[(10,1,1.2,5,1.5),(20,-1,.9,6,1.3),(28,1,1.4,3,1.7),(33,-1,1.1,2,1.4),(37,1,1.5,-2,1.6),(41,-1,1.,-4,1.3),(50,1,.9,-4,1.1)])
tube('trouser',[(0,14),(22,13),(47,10.4),(58,8.6)],BLUE,[(8,1,1.1,7,1.8),(17,-1,1,8,1.6),(30,1,1.2,7,1.7),(41,-1,1.3,3,1.8),(46,1,1.5,1,1.8),(52,-1,1.2,-3,1.5)])
tube('ankle',[(0,9),(12,8.4),(26,8.8)],('#4a4157','#7d7288','#a89db2','#cfc6d8','#f1ecf6'),[(7,1,1.2,2,1.2),(14,-1,1.1,2,1.1)])
# The other outfits: bare fur wound with linen, blue cloth under leather, brown cloth under steel.
FUR=('#7a3a12','#b9661f','#e6962f','#ffc05a','#ffe3a0'); SAND=('#4a3824','#7a6242','#a88a5f','#cbb083','#eadbb8'); NAVY=('#0b1445','#152580','#2239a4','#4766d8','#8ea4f5'); BROWN=('#2c1a10','#54321f','#7b4b2c','#b17a4a','#d9a877')
arms=[(0,11),(18,10.4),(35,9.6),(52,8.2),(73,7)]; armfolds=[(10,1,1.2,5,1.5),(20,-1,.9,6,1.3),(28,1,1.4,3,1.7),(33,-1,1.1,2,1.4),(37,1,1.5,-2,1.6),(41,-1,1.,-4,1.3),(50,1,.9,-4,1.1)]
legs=[(0,14),(22,13),(47,10.4),(58,8.6)]; legfolds=[(8,1,1.1,7,1.8),(17,-1,1,8,1.6),(30,1,1.2,7,1.7),(41,-1,1.3,3,1.8),(46,1,1.5,1,1.8),(52,-1,1.2,-3,1.5)]
tube('sleeve-leather',arms,NAVY,armfolds); tube('sleeve-steel',arms,BROWN,armfolds); tube('trouser-leather',legs,NAVY,legfolds); tube('trouser-steel',legs,BROWN,legfolds)
tube('sleeve-linen',[(0,11),(15,10.8),(33,8.6),(46,8.8),(73,6.8)],FUR,[(35,1,.9,-2,1.1),(38,-1,.6,-2,.9)],[(49,5),(55.5,5),(62,5)])
tube('trouser-linen',[(0,14),(22,13.2),(47,11.6),(55,12.2)],SAND,legfolds[:5],hem=.22)
tube('shin-linen',[(0,9.6),(14,10.2),(45,7.6)],FUR,[],[(17,5.4),(24,5.4),(31,5.4),(38,5.4)])
ankle=[(0,9),(12,8.4),(26,8.8)]; rings=[(7,1,1.2,2,1.2),(14,-1,1.1,2,1.1)]
tube('ankle-leather',ankle,('#3b2418','#6b4329','#965a32','#c0804a','#efc28e'),rings); tube('ankle-steel',ankle,('#333c50','#5d6a83','#8493ae','#b7c5da','#f3f8ff'),rings); tube('ankle-linen',ankle,FUR,[])
# His tunic, from climb/leo/linen.png, with the same bold ink edge as the rest of him.
t=cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../dist/assets/climb/leo/linen.png'),cv2.IMREAD_UNCHANGED); t=cv2.copyMakeBorder(t,12,12,12,12,cv2.BORDER_CONSTANT); t=t.astype(np.float32); al=t[...,3:]/255; pre=cv2.resize(np.dstack([t[...,:3]*al,al*255]),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC); al=np.clip(pre[...,3:]/255,0,1)
ring=cv2.GaussianBlur(cv2.dilate((al[...,0]>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35))).astype(np.float32),(0,0),1.6)
body=np.clip(pre[...,:3],0,255)+np.array(INK[::-1],np.float32)*(1-al); body=np.clip((body-128)*1.12+128+np.array([-14,0,8]),0,255)*al+body*(1-al); cv2.imwrite(f'{OUT}/tunic.png',np.dstack([body,ring*255]).round().astype(np.uint8)); print('tunic',body.shape)
# Cape: hangs from y 0 to 118, narrow at the shoulders. Folds run down it and the gold hem curves.
p=Pic(-48,-8,48,130); hem=smooth([(-38,112),(-27,117),(-14,113),(-2,118),(11,114),(23,118),(37,111)]); left=smooth([(-17,-2),(-20,18),(-27,55),(-34,88),(-38,112)]); right=smooth([(17,-2),(20,18),(26,55),(33,88),(37,111)])
line=list(left)+list(hem)+list(right[::-1]); m=p.mask(line); p.ink(m,2.6); p.lay(m,'#1a35b4')
def fold(xa,xb,wa,wb,c,s,al,bow=0): q=smooth([(xa,-4),((xa*.6+xb*.4)+bow,36),((xa*.25+xb*.75)+bow,78),(xb,122)]); n=len(q); t=np.linspace(0,1,n); w=wa+(wb-wa)*t; p.lay(p.mask([(q[i][0]-w[i],q[i][1]) for i in range(n)]+[(q[i][0]+w[i],q[i][1]) for i in range(n-1,-1,-1)])*al,c,s,m)
for a in [(-12,-24,1.5,6,'#2f52dd',1.1,.95,-1),(1,1,1.2,4.6,'#2d4fd8',1.1,.9,1),(11,24,1.2,5,'#2a4bd0',1.1,.85,1),(-6,-12,.8,4.2,'#0f1f7c',.8,.95,0),(6,13,.8,4.2,'#0f1f7c',.8,.95,0),(15.5,33,.8,3.4,'#101f78',.8,.8,0),(-13.5,-26.5,.4,1.5,'#7391ff',.5,.8,-1),(1.5,1.5,.3,1.2,'#6d8cff',.5,.7,1),(12,25,.3,1.2,'#6586fb',.5,.6,1)]: fold(*a)
edge=np.vstack([left[4:],hem[1:],right[::-1][1:-4]]); p.lay(p.line(edge,13.5),INK*np.float32(1) if False else '#1b1226',0,m); p.lay(p.line(edge,11.4),'#c77716',0,m); p.lay(p.line(edge-(0,.6),8.6),'#f0a92f',.15,m); p.lay(p.line(edge-(0,1.8),3.2),'#ffd768',.35,m); p.lay(p.line(edge-(0,2.3),1.1),'#fff0ae',.2,m)
p.save('cape')
# Tail: a rope of fur, thinner toward the tuft. It lies along x here.
p=Pic(-6,-9,92,9); x=np.linspace(0,84,50); r=np.interp(x,[0,20,84],[5.6,5.2,4.0]); m=p.mask([(x[i],-r[i]) for i in range(50)]+[(x[i],r[i]) for i in range(49,-1,-1)]); p.ink(m,2.4); p.lay(m,'#c9741f'); yy,xx=np.mgrid[0:p.h,0:p.w]; v=(yy/p.k+p.o[1])/np.interp(xx/p.k+p.o[0],x,r)
p.lay(np.clip((.35-v)/.5,0,1),'#eb9a37',0,m); p.lay(np.exp(-((v+.35)/.25)**2)*.8,'#ffc766',0,m); p.lay(np.clip((v-.55)/.3,0,1)*.7,'#8f4a18',0,m)
for a in np.arange(6,80,7.5): p.lay(p.line(smooth([(a,4.2),(a+2.4,2.6),(a+5,2.2)]),.55)*.7,'#8f4a18',.08,m)
p.save('tail')
p=Pic(-30,-13,34,17); t=np.linspace(0,2*np.pi,60); m=p.mask([(2+25*np.cos(a),2+10*np.sin(a)) for a in t]); p.ink(m); p.lay(m,'#13226e'); p.lay(p.mask([(0+20*np.cos(a),-1+6*np.sin(a)) for a in t])*.7,'#1f3cc4',1.2,m); p.save('seat')
for kind,dark,lit in (('leather','#18256b','#2239a4'),('steel','#4b2d1d','#7b4b2c'),('linen','#7a6242','#a88a5f')):
    p=Pic(-30,-13,34,17); m=p.mask([(2+25*np.cos(a),2+10*np.sin(a)) for a in t]); p.ink(m); p.lay(m,dark); p.lay(p.mask([(0+20*np.cos(a),-1+6*np.sin(a)) for a in t])*.7,lit,1.2,m); p.save('seat-'+kind)
