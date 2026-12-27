# Scissors and brushes for cutting characters out of the arcade's paintings. A picture here is a float array, red, green,
# blue and alpha, each 0 to 255. The other scripts in this folder use it.
import os, numpy as np, cv2
from PIL import Image, ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
load=lambda n: np.array(Image.open(ROOT+'/dist/assets/'+n).convert('RGBA')).astype(np.float32)
INK=np.array([62,32,24],np.float32)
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
def down(pts,centre,depth,wide,rng):
    # A ragged edge of downy tips along a closed outline. The tips lean down, the way feathers lie.
    out=[]; P=np.array(pts,np.float32); L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([P,P[:1]]),axis=0).T))]; at=lambda d:np.array([np.interp(d%L[-1],L,np.r_[P[:,i],P[0,i]]) for i in (0,1)]); d=0
    while d<L[-1]-wide*.6:
        w=wide*rng.uniform(.7,1.35); q=at(d+w*.5); o=q-np.array(centre); o/=np.hypot(*o); lean=np.array([o[0]*.8,o[1]*.6+.62]); lean/=np.hypot(*lean); tip=q+lean*depth*rng.uniform(.6,1.3); out+=[tuple(at(d)),tuple((at(d+w*.2)+tip)/2+o*depth*.12),tuple(tip),tuple((at(d+w*.8)+tip)/2-o*depth*.05)]; d+=w
    return out
def stroke(img,pts,width,color=INK,keep=None,blur=.6):
    k=np.zeros(img.shape[:2],np.uint8); cv2.polylines(k,[(np.array(pts,float)*16).round().astype(np.int32)],False,255,int(width),cv2.LINE_AA,4); k=cv2.GaussianBlur(k.astype(np.float32)/255,(0,0),blur)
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
def outline(a,r,trim=1.5,color=INK):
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
def ink_shape(size,layers,s=6,ink=INK):
    # Flat shapes with ink lines, drawn large and shrunk so the edges are smooth. A layer is (points, fill, line width).
    im=Image.new('RGBA',(size[0]*s,size[1]*s)); d=ImageDraw.Draw(im); q=lambda p:[(x*s,y*s) for x,y in p]
    for pts,fill,w in layers:
        if fill: d.polygon(q(pts),fill=tuple(hx(fill))+(255,))
        if w:
            c=tuple(int(v) for v in ink)+(255,); p=q(pts); d.line(p,fill=c,width=int(w*s),joint='curve')
            for x,y in (p[0],p[-1]): d.ellipse((x-w*s/2,y-w*s/2,x+w*s/2,y+w*s/2),fill=c)
    return np.array(im.resize(size,Image.LANCZOS)).astype(np.float32)
def trim(a,pad=1):
    # Cuts away the empty edges. Gives back the picture and where its corner was.
    ys,xs=np.where(a[...,3]>6); x0,x1,y0,y1=max(0,xs.min()-pad),min(a.shape[1],xs.max()+1+pad),max(0,ys.min()-pad),min(a.shape[0],ys.max()+1+pad); return a[y0:y1,x0:x1],int(x0),int(y0)
def show(pics,order,path,k=2,back=(150,185,165)):
    # A look at the pieces laid over each other, and next to each other.
    whole=np.zeros_like(pics[order[0]])
    for n in order: whole=over(whole,pics[n])
    tiles=[whole]+[pics[n] for n in pics]; h,w=whole.shape[:2]; cols=6; rows=-(-len(tiles)//cols); V=np.zeros((h*rows,w*cols,4),np.float32)
    for i,t in enumerate(tiles): V[h*(i//cols):h*(i//cols)+h,w*(i%cols):w*(i%cols)+w]=t
    im=Image.new('RGBA',(V.shape[1],V.shape[0]),back+(255,)); im.alpha_composite(Image.fromarray(np.clip(V,0,255).astype(np.uint8))); im.convert('RGB').resize((int(im.width*k),int(im.height*k)),Image.LANCZOS).save(path)
