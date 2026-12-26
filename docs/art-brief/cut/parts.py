# Leo's jointed puppet, cut from the arcade's own painting (dist/assets/leo-royal.jpg).
import os, tempfile; WORK=tempfile.mkdtemp(); ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
# Every piece keeps the paint inside its ink line, has its hidden parts filled in and gets one even ink outline.
import json, sys, numpy as np, cv2
from PIL import Image
SRC=ROOT+'/dist/assets/leo-royal.jpg'
src=np.array(Image.open(SRC).convert('RGB')); H,W=src.shape[:2]
INK=np.array([27,18,38],np.float32)
def bez(p,n=10):
    # A closed soft curve through the middles of the given corners.
    q=np.array(p,float); mid=(q+np.roll(q,-1,0))/2; out=[]
    for i in range(len(q)):
        a,b,c=mid[i-1],q[i],mid[i]
        for t in np.linspace(0,1,n,endpoint=False): out.append(tuple((1-t)**2*a+2*t*(1-t)*b+t*t*c))
    return out
def lock(a,b,tip,bend):
    # One pointed lock of hair from the edge a-b down to its tip.
    a,b,t=[np.array(v,float) for v in (a,b,tip)]; o=[]
    for p,q,k in ((a,t,bend),(t,b,bend*.45)):
        c=(p+q)/2+np.array([k,0])
        for u in np.linspace(0,1,14): o.append(tuple((1-u)**2*p+2*u*(1-u)*c+u*u*q))
    return o
MANE=[('#6d3010',bez([(292,330),(640,330),(740,440),(700,476),(560,462),(420,436),(330,392),(296,372)]))]
LOCK=[(566,352),(606,396),(630,436),(634,470),(642,482),(656,464),(663,440),(658,404),(640,372),(606,340),(570,326)]
SPARE=[(-262,-34,.10,.86),(-196,-6,.05,.92),(-128,14,.02,.97),(-62,22,-.02,1),(96,10,-.42,.86)]
def poly(pts,scale=4):
    m=np.zeros((H*scale//2,W*scale//2),np.uint8); cv2.fillPoly(m,[(np.array(pts,float)*scale/2).round().astype(np.int32)],255)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def disc(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
bright=cv2.GaussianBlur(src,(0,0),.6).max(axis=2).astype(int); R,G,B=[src[...,i].astype(int) for i in range(3)]; blue=(B>R+22)&(B>G+8)
# piece: outline, colours to leave out, extra shapes painted underneath [(colour, points)], ink width in px
P={
 'head':dict(line=[(480,44),(560,20),(610,4),(648,4),(700,4),(752,40),(756,72),(775,66),(812,92),(826,130),(818,152),(850,160),(872,205),(862,245),(845,256),(890,280),(922,330),(918,365),(905,392),(892,364),(890,396),(872,416),(832,440),(812,452),(794,448),(770,466),(744,482),(747,452),(738,430),(722,416),(712,404),(716,424),(700,424),(672,424),(660,420),(664,440),(656,466),(640,484),(630,440),(610,420),(580,402),(562,378),(540,350),(510,334),(470,332),(440,326),(410,330),(385,340),(364,358),(352,362),(326,358),(300,346),(293,330),(296,300),(284,316),(268,348),(258,320),(264,285),(294,235),(284,240),(284,215),(312,178),(350,155),(398,150),(376,110),(374,82),(400,104),(440,106),(480,88),(516,62),(482,56)],
   skip='blue', ink=11, under=MANE),
 'torso':dict(line=[(575,424),(556,440),(558,462),(566,478),(566,510),(548,545),(512,572),(478,580),(455,566),(440,566),(442,590),(458,608),(470,612),(488,636),(506,656),(500,674),(502,686),(518,692),(516,700),(500,712),(499,727),(484,738),(478,756),(500,756),(560,750),(604,747),(645,742),(650,752),(700,753),(727,746),(732,734),(768,718),(766,698),(748,692),(752,680),(768,666),(792,638),(800,615),(806,644),(818,600),(817,556),(834,546),(834,512),(818,488),(800,478),(776,486),(772,504),(745,490),(750,452),(738,428),(716,420),(664,416),(655,430),(662,452),(652,466),(640,474),(632,436),(604,420)],
   skip='', ink=10, thr=56, under=[('#1a2a6c',bez([(590,436),(540,440),(478,480),(446,570),(470,604),(560,590)])),('#1a2a6c',bez([(800,486),(836,506),(836,560),(806,640),(780,560)])),('#8f4a18',bez([(652,428),(748,428),(764,506),(640,480)]))]),
 'tabard':dict(line=[(604,742),(590,770),(560,840),(520,920),(474,1002),(484,1010),(566,1006),(620,1042),(670,1074),(678,1060),(684,975),(694,925),(706,870),(722,810),(738,752),(728,740),(700,748),(650,746)],skip='',ink=10,keepblue=True),
 'tasset':dict(line=[(440,756),(490,750),(545,754),(596,778),(590,800),(566,848),(548,880),(540,900),(516,944),(480,934),(430,932),(390,942),(360,974),(328,950),(328,940),(358,908),(382,890),(396,864),(370,850),(358,838),(384,800),(418,768)],skip='blue',ink=10),
 'pauldron':dict(line=[(340,386),(380,370),(420,362),(460,370),(500,390),(540,418),(568,440),(562,452),(568,474),(520,468),(480,472),(438,492),(423,470),(403,440),(372,404)],skip='blue',ink=10,under=[('#c9bccb',[(362,392),(420,366),(480,384),(552,440),(440,460)])]),
 'forearm':dict(line=[(204,396),(236,396),(262,384),(300,396),(332,428),(350,470),(345,515),(327,558),(290,584),(240,592),(198,582),(178,560),(166,546),(144,526),(104,524),(100,514),(140,512),(172,494),(196,464),(209,425)],skip='blue',ink=10),
 'fist':dict(line=[(76,328),(110,330),(140,348),(152,364),(172,358),(194,370),(206,396),(204,430),(192,475),(166,504),(140,514),(108,512),(90,510),(60,504),(34,502),(10,480),(4,455),(12,430),(10,405),(28,388),(26,360),(46,340)],skip='blue',ink=10),
 'cuisse':dict(line=[(876,710),(920,738),(957,768),(977,808),(988,850),(990,884),(966,910),(956,896),(954,874),(940,878),(918,900),(890,882),(850,868),(810,872),(788,888),(782,910),(786,952),(750,936),(732,900),(731,870),(748,822),(783,766),(834,728)],skip='blue',ink=10),
 'greave':dict(line=[(780,948),(774,930),(778,892),(806,868),(850,860),(894,876),(918,896),(940,874),(956,870),(964,900),(962,950),(970,974),(998,1002),(976,1010),(930,992),(890,1008),(850,1048),(816,1108),(788,1094),(794,1040),(803,1010),(797,980)],skip='blue',ink=10,under=[('#7d7288',bez([(784,930),(784,870),(830,826),(910,826),(958,862),(962,920),(880,980)]))]),
 'foot':dict(line=[(810,1110),(814,1100),(848,1042),(890,1000),(930,982),(970,998),(1000,992),(1040,998),(1064,1010),(1094,1030),(1118,1066),(1124,1104),(1060,1110),(990,1121),(880,1138),(818,1144),(812,1130)],skip='blue',ink=11,under=[('#9a8fa3',bez([(796,1130),(806,1070),(850,1010),(910,984),(966,996),(960,1060),(880,1110)]))]),
 'shield':dict(line=[(994,346),(1100,389),(1208,443),(1226,500),(1239,560),(1243,610),(1238,670),(1218,740),(1182,800),(1142,852),(1093,904),(1038,872),(988,827),(947,777),(912,727),(882,665),(859,610),(842,550),(829,490),(824,450),(832,438),(900,402),(950,372)],skip='',ink=8),
 'tuft':dict(line=[(352,866),(330,860),(306,850),(270,854),(218,848),(196,844),(182,864),(176,892),(162,866),(164,836),(174,808),(162,800),(176,776),(204,750),(240,738),(268,742),(236,726),(290,726),(322,742),(326,738),(352,766),(364,800),(364,840)],skip='blue',ink=11),
}
def hexed(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def build(name,base=None):
    q=P[name]; inside=poly(q['line']); img=(src if base is None else base).astype(np.float32).copy()
    fill=(inside>.5)&(bright>q.get('thr',84)); 
    if q['skip']=='blue': fill&=~blue
    fill=cv2.morphologyEx(fill.astype(np.uint8),cv2.MORPH_OPEN,disc(2))
    # Drop slivers of whatever lies on the far side of the ink line.
    deep=cv2.distanceTransform((inside>.5).astype(np.uint8),cv2.DIST_L2,5); n,lab,st,_=cv2.connectedComponentsWithStats(fill,connectivity=4); total=fill.sum()
    for c in range(1,n):
        m=lab==c
        if st[c,4]<total*.03 and deep[m].min()<3.5: fill[m]=0
    fill=cv2.morphologyEx(fill,cv2.MORPH_CLOSE,disc(9))&(inside>.5)
    if q['skip']=='blue': fill&=~(cv2.dilate((blue&(bright>84)&(deep<26)).astype(np.uint8),disc(1))>0); fill=cv2.morphologyEx(fill.astype(np.uint8),cv2.MORPH_OPEN,disc(3))
    n,lab,st,_=cv2.connectedComponentsWithStats(fill,connectivity=8); fill=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    inv=cv2.copyMakeBorder(1-fill,1,1,1,1,cv2.BORDER_CONSTANT,value=1); n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4); fill=(lab!=lab[0,0]).astype(np.uint8)[1:-1,1:-1]
    a=np.clip((cv2.GaussianBlur(fill.astype(np.float32),(0,0),2.2)-.42)/.16,0,1)
    lay,lm=np.zeros_like(img)+INK,np.zeros((H,W),np.float32)
    for colour,pts in q.get('under',[]):
        m=cv2.GaussianBlur(poly(pts),(0,0),1.1); rim=np.clip(cv2.GaussianBlur(cv2.dilate(poly(pts),disc(5)),(0,0),1.2),0,1) if colour!='#a85a1a' and colour[:3]!='#b' else m
        lay=lay*(1-rim[...,None])+INK*rim[...,None]; lay=lay*(1-m[...,None])+hexed(colour)*m[...,None]; lm=np.maximum(lm,m)
    if name=='head':
        # Painted locks, copied, turned and darkened a little, fill the mane out behind the shoulder.
        for dx,dy,turn,size in SPARE:
            M=cv2.getRotationMatrix2D((610,350),-turn*57.3,size); M[:,2]+=(dx,dy)
            m=cv2.warpAffine(poly(LOCK),M,(W,H),flags=cv2.INTER_LINEAR); pic=cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_AREA).astype(np.float32)*np.array([.86,.8,.76])
            m=cv2.GaussianBlur(m,(0,0),1); rim=np.clip(cv2.GaussianBlur(cv2.dilate(m,disc(5)),(0,0),1.2),0,1)
            lay=lay*(1-rim[...,None])+INK*rim[...,None]; lay=lay*(1-m[...,None])+pic*m[...,None]; lm=np.maximum(lm,m)
    edge=np.clip(cv2.GaussianBlur(cv2.dilate((a>.5).astype(np.uint8),disc(6)).astype(np.float32),(0,0),1.4),0,1)[...,None] if q.get('under') else 0
    lay=lay*(1-edge)+INK*edge; body=img*a[...,None]+lay*(1-a[...,None]); alpha=np.maximum(a,lm)
    r=q['ink']; ring=np.clip((cv2.GaussianBlur(cv2.dilate((alpha>.5).astype(np.uint8),disc(r)).astype(np.float32),(0,0),1.6)-.3)/.4,0,1)
    out=np.dstack([body*alpha[...,None]+INK*(1-alpha[...,None]),ring*255]); ys,xs=np.where(ring>0); box=[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)]
    return np.clip(out,0,255).round().astype(np.uint8)[box[1]:box[3],box[0]:box[2]],box
if __name__=='__main__':
    where={}; S=Image.new('RGB',(1560,1290),(70,190,90)); x=y=10; row=0
    for n in P:
        a,b=build(n); i=Image.fromarray(a); i.save(WORK+'/%s.png'%n); where[n]=b
        if x+i.width>1550: x=10; y+=row+10; row=0
        S.paste(i,(x,y),i); x+=i.width+12; row=max(row,i.height)
    json.dump(where,open(WORK+'/where.json','w')); S.save(WORK+'/cut.png'); print(where)
