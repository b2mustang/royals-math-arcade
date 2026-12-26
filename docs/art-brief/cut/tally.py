# Tally the owl, cut from the arcade's own painting (dist/assets/covers/tallys-treasury.webp): her head and one wing.
import os, tempfile; WORK=tempfile.mkdtemp(); ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
import sys, json, numpy as np, cv2
from PIL import Image
SRC=ROOT+'/dist/assets/covers/tallys-treasury.webp'
src=np.array(Image.open(SRC).convert('RGB')); H,W=src.shape[:2]; INK=np.array([27,18,38],np.float32)
HEAD=[(714,79),(721,93),(730,108),(738,112),(731,92),(731,70),(741,49),(757,37),(763,52),(768,66),(782,79),(799,85),(806,80),(815,89),(832,83),(860,80),(900,82),(926,86),(945,76),(966,72),(990,59),(1012,45),(1027,39),(1028,60),(1019,82),(1041,79),(1041,92),(1024,108),(1006,117),(1029,119),(1020,128),(1031,133),(1006,139),(998,146),(1003,158),(1009,172),(1011,198),(1024,212),(1034,238),(1035,262),(1027,280),(1012,296),(996,310),(976,322),(948,327),(915,330),(880,328),(840,330),(800,329),(765,323),(735,318),(712,306),(699,298),(692,276),(688,246),(692,206),(689,198),(690,174),(703,168),(708,154),(717,142),(727,134),(712,130),(727,126),(716,113),(711,98)]
WING=[(1062,261),(1085,271),(1108,291),(1128,317),(1141,347),(1148,376),(1164,396),(1181,417),(1194,441),(1174,435),(1150,421),(1122,405),(1098,394),(1072,380),(1046,358),(1024,338),(1014,312),(1020,288),(1038,270)]
def mask(pts,s=8):
    m=np.zeros((H*s//2,W*s//2),np.uint8); cv2.fillPoly(m,[(np.array(pts,float)*s/2).round().astype(np.int32)],255); return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def cut(pts,ink,lift=1.0,pad=16):
    m=mask(pts); core=cv2.erode((m>.98).astype(np.uint8),np.ones((3,3),np.uint8)); img=src.copy()
    # Carry the paint a little past its edge, so no background shows through the soft rim.
    d,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(lab.max()+1,int); ys,xs=np.nonzero(core); idx[lab[ys,xs]]=ys*W+xs; img=src.reshape(-1,3)[idx[lab]].astype(np.float32); img[core>0]=src[core>0]
    img=np.clip(255*(img/255)**(1/lift),0,255)
    d=cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5); line=np.clip(ink+.5-d,0,1); a=np.maximum(m,line); rgb=img*m[...,None]+INK*(1-m[...,None])
    x0=min(p[0] for p in pts)-pad; y0=min(p[1] for p in pts)-pad; x1=max(p[0] for p in pts)+pad; y1=max(p[1] for p in pts)+pad
    return np.dstack([rgb,a*255])[y0:y1,x0:x1],(x0,y0)
def small(a,k):
    p=a.copy(); al=p[...,3:]/255; p[...,:3]*=al; p=cv2.resize(p,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); al=np.maximum(p[...,3:]/255,1e-4); p[...,:3]/=al; return np.clip(p,0,255).astype(np.uint8)
K=.62; out={}; pics=[]
for n,pts,ink,lift in (('head',HEAD,5,1.12),('wing',WING,5,1.35)):
    a,o=cut(pts,ink,lift); s=small(a,K); pics.append((n,s,o))
w=max(p.shape[1] for _,p,_ in pics)+4; h=sum(p.shape[0]+2 for _,p,_ in pics)+2; S=np.zeros((h,w,4),np.uint8); y=2
for n,p,o in pics: S[y:y+p.shape[0],2:2+p.shape[1]]=p; out[n]=[2,y,p.shape[1],p.shape[0],o[0],o[1],K]; y+=p.shape[0]+2
Image.fromarray(S,'RGBA').save(sys.argv[1],quality=90,method=6,exact=False); print(json.dumps(out),S.shape)
b=Image.new('RGB',(S.shape[1],S.shape[0]),(120,150,180)); b.paste(Image.fromarray(S,'RGBA'),(0,0),Image.fromarray(S,'RGBA')); b.resize((b.width*3,b.height*3),Image.LANCZOS).save(WORK+'/tally.png')
