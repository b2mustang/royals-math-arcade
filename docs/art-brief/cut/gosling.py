# Marigold's goslings, painted here in her colors: a downy head and body, small wings, webbed feet, a bib in five colors, and
# the shell of the egg they hatch from. Drawn at three times their size and shrunk, so every edge is smooth.
# Places are parts of a gosling's height, with the feet at 0, 0 and y growing downward.
from brush import *
U=240; S=3; CX,FY=112,268; SH=((FY+24)*S,(CX*2+16)*S); LINE=np.array([84,44,24],np.float32); GOLD=[(0,'#c9791f'),(.25,'#eda92f'),(.5,'#ffd24f'),(.75,'#ffe582'),(1,'#fff6c0')]
P=lambda pts:[((x*U+CX)*S,(y*U+FY)*S) for x,y in pts]
yy,xx=np.mgrid[0:SH[0],0:SH[1]].astype(np.float32); X,Y=(xx/S-CX)/U,(yy/S-FY)/U
empty=lambda:np.zeros((*SH,4),np.float32); shape=lambda pts:poly(P(pts),SH,4)
ring=lambda cx,cy,rx,ry,n=40:[(cx+rx*np.cos(a),cy+ry*np.sin(a)) for a in np.linspace(-np.pi/2,1.5*np.pi,n,endpoint=False)]
def ink(a,pts,w=.018,closed=True,color=LINE,keep=None): q=P(pts); stroke(a,q+q[:1] if closed else q,w*U*S,color,keep,1)
def tint(a,m,color,k=1.0): m=(m*k)[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.asarray(color,np.float32)*m
def downy(cx,cy,rx,ry,tufts):
    # A round outline with a few tufts of down. A tuft is (where, in degrees clockwise from the front; how long; which way it leans).
    out=[]
    for a in np.linspace(-np.pi/2,1.5*np.pi,220,endpoint=False):
        k=0
        for at,l,lean in tufts:
            d=(np.degrees(a)-at+180)%360-180; d*=lean
            for off,part in ((0,1),(-9,.72),(-17,.45)): q=d-off; k=max(k,l*part*(np.clip(1-q/3.2,0,1) if q>0 else np.clip(1+q/11,0,1)**1.6))
        out.append((cx+(rx+k)*np.cos(a),cy+(ry+k)*np.sin(a)))
    return out
def ball(cx,cy,rx,ry,edge,flicks,seed):
    # A round, downy shape, lit from above and in front: broad soft shapes of light and shade, then loose wisps.
    rng=np.random.default_rng(seed); a=empty(); m=shape(edge); g=np.hypot((X-cx+.34*rx)/rx,(Y-cy+.5*ry)/ry); L=.56+.2*soft(-g,-.62,-.46)+.13*soft(-g,-.34,-.2)-.24*soft(g,1.08,1.22)-.1*soft(g,1.34,1.46)+.1*soft(np.hypot((X-cx)/rx,(Y-cy)/ry),.88,1)*soft(g,1.2,1.4); lay(a,m,ramp(L,GOLD)); a[...,3]=m*255
    for x,y,l,b in flicks:
        x+=rng.uniform(-.008,.008); y+=rng.uniform(-.008,.008); low=curve([(x-l*.5,y-l*.2),(x-l*.12,y+l*.32),(x+l*.02,y+l*.05),(x+l*.2,y+l*.36),(x+l*.5,y-l*.16)]); ink(a,low,.009,False,(222,146,38) if b else (255,246,190),m)
    ink(a,edge); return a
def parts():
    out={}
    head=downy(.035,-.68,.236,.214,[(152,.034,1),(28,.026,-1),(205,.02,1)]); h=ball(.035,-.68,.24,.22,head,[(-.12,-.8,.07,0),(-.02,-.835,.06,0),(-.15,-.62,.06,1),(.03,-.525,.07,1),(.15,-.545,.05,1),(-.06,-.56,.06,1)],1)
    for x,y,r in ((-.095,-.6,.045),(.205,-.6,.034)): tint(h,np.exp(-(((X-x)/r)**2+((Y-y)/(r*.66))**2))*(h[...,3]/255),(255,122,92),.62)
    out['head']=h
    body=downy(0,-.29,.224,.2,[(118,.026,1),(62,.026,-1)]); out['body']=ball(0,-.29,.23,.205,body,[(-.12,-.16,.06,1),(.02,-.135,.07,1),(.13,-.17,.05,1)],2)
    # Three curls on top of the head.
    a=empty()
    for x,y,w in ((-.055,-.965,.034),(.12,-.95,.032),(.04,-.995,.04)): q=curve([(.04-w*.8,-.85),(x-w*.9,y+.055),(x-w*.1+.012,y),(x+w*.75,y+.05),(.04+w*.8,-.85)]); m=shape(q); lay(a,m,ramp(.62-(Y+.99)*1.8,GOLD)); ink(a,q,.017)
    out['tuft']=a
    # A wing hangs from the shoulder at -.17, -.38. The rig turns one round for the other side.
    a=empty(); q=curve([(-.15,-.43),(-.2,-.425),(-.255,-.36),(-.285,-.27),(-.282,-.215),(-.252,-.232),(-.236,-.188),(-.204,-.222),(-.178,-.196),(-.158,-.25),(-.138,-.33),(-.136,-.4)],closed=True); m=shape(q); lay(a,m,ramp(.52+.3*soft(-X,.2,.27)-.34*soft(-X,.19,.145)*soft(Y,-.4,-.3),GOLD)); ink(a,[(-.252,-.232),(-.243,-.285)],.012,False); ink(a,[(-.204,-.222),(-.2,-.28)],.012,False); ink(a,q); out['wing']=a
    # A leg with its webbed foot.
    a=empty(); stick=[(-.103,-.2),(-.067,-.2),(-.068,-.03),(-.102,-.03)]; web=curve([(-.118,-.034),(-.085,-.062),(-.03,-.052),(.03,-.022),(.026,-.001),(-.004,-.008),(-.03,.004),(-.056,-.004),(-.085,.004),(-.122,-.004)],closed=True)
    for q,c in ((stick,'#e9801f'),(web,'#f99a35')): m=shape(q); lay(a,m,hx(c)); ink(a,q)
    tint(a,shape([(-.082,-.2),(-.067,-.2),(-.068,-.06),(-.082,-.06)]),hx('#c9621a')); tint(a,shape(curve([(-.1,-.036),(-.075,-.05),(-.035,-.042),(-.045,-.034)],closed=True)),hx('#ffc06a')); ink(a,[(-.035,-.036),(-.03,-.01)],.012,False); ink(a,[(-.075,-.036),(-.06,-.01)],.012,False); out['leg']=a
    # The beak: an upper half, and a lower one with the mouth inside.
    up=curve([(.037,-.632),(.068,-.668),(.112,-.678),(.158,-.66),(.184,-.632),(.15,-.622),(.108,-.614),(.066,-.618)],closed=True); low=curve([(.046,-.634),(.075,-.624),(.11,-.618),(.15,-.624),(.174,-.634),(.166,-.594),(.112,-.572),(.058,-.594)],closed=True)
    a=empty(); lay(a,shape(low),hx('#ec7f20')); tint(a,shape(curve([(.056,-.632),(.11,-.618),(.163,-.632),(.155,-.604),(.112,-.59),(.066,-.604)],closed=True)),hx('#8a2a34')); tint(a,shape(ring(.112,-.592,.026,.013))*shape(low),hx('#ff8f8c')); ink(a,low,.016); out['jaw']=a
    a=empty(); lay(a,shape(up),hx('#ff9d2e')); tint(a,shape(curve([(.06,-.64),(.076,-.658),(.115,-.668),(.14,-.66),(.11,-.655),(.082,-.644)],closed=True)),hx('#ffcf78')); tint(a,shape(curve([(.05,-.626),(.108,-.624),(.17,-.634),(.15,-.62),(.108,-.612),(.066,-.616)],closed=True)),hx('#e57a1c')); ink(a,up,.016)
    for x in (.094,.126): tint(a,shape(ring(x,-.652,.006,.004)),LINE)
    out['beak']=a
    # The bib goes round the middle and ties behind. It has soft folds and a white hem.
    top=[(-.3,-.452),(-.15,-.4),(0,-.372),(.15,-.4),(.3,-.452)]; low=[(.3,-.222),(.15,-.152),(0,-.126),(-.15,-.152),(-.3,-.222)]; band=shape(curve(top)+curve(low))*shape(body); fold=.56+.13*soft(-X*.5-Y,.3,.36)-.2*soft(X*.5+Y,-.2,-.12)
    for x,w in ((-.115,.016),(.05,.02),(.135,.014)): fold=fold-.16*np.exp(-((X-x-(Y+.28)*x*.8)/w)**2)*soft(Y,-.33,-.17); fold=fold+.1*np.exp(-((X-x-.026-(Y+.28)*x*.8)/w)**2)*soft(Y,-.33,-.17)
    for i,c in enumerate((('#5a1220','#b8323a','#e8584e','#ff9a86'),('#122a5c','#2566b8','#4394e8','#9ccfff'),('#0e3a30','#1f7f5c','#3aad7c','#9ce6bd'),('#2e1a5c','#6a42ae','#9a6cdc','#d3b4ff'),('#6a2a0c','#c4611a','#f28d30','#ffc684'))):
        a=empty(); lay(a,band,ramp(fold,[(0,c[0]),(.33,c[1]),(.58,c[2]),(.85,c[3])])); keep=shape(body); ink(a,[(x,y-.026) for x,y in curve(low)],.011,False,(255,250,236),keep); ink(a,curve(low),.017,False,LINE,keep); ink(a,body,.018,True,LINE,cv2.dilate(band,np.ones((7,7),np.uint8))); a[...,3]*=cv2.dilate(band,np.ones((9,9),np.uint8)); out['bib'+str(i)]=a
    # A round collar like their mother's.
    a=empty()
    for q in (curve([(.02,-.405),(-.045,-.385),(-.115,-.402),(-.165,-.452),(-.15,-.488),(-.06,-.47),(.02,-.452)],closed=True),curve([(.02,-.405),(.08,-.385),(.14,-.402),(.185,-.452),(.17,-.488),(.09,-.47),(.02,-.452)],closed=True)): m=shape(q); lay(a,m,(255,250,236)); tint(a,m*soft(Y,-.425,-.4),(224,204,186)); ink(a,q,.016)
    out['collar']=a
    def shell(q,cracks,spots):
        a=empty(); m=shape(q); t=X*.9+Y*.7; lo,hi=np.percentile(t[m>.5],[4,96]); t=(t-lo)/(hi-lo); lay(a,m,ramp(1-t,[(0,'#d9b173'),(.22,'#eccf96'),(.5,'#fdf0cb'),(1,'#fffbea')])); [tint(a,shape(ring(x,y,r,r*.8))*m,(226,190,132),.8) for x,y,r in spots]; [ink(a,k,.011,False,(168,120,72),m) for k in cracks]; ink(a,q); return a
    zig=lambda x0,x1,y,h,n:[(x0+(x1-x0)*i/n,y-(h if i%2 else 0)-.012*np.sin(i*2.1)) for i in range(n+1)]
    out['shell']=shell(zig(-.3,.3,-.34,.085,8)+curve([(.3,-.34),(.312,-.2),(.24,-.04),(.1,.035),(0,.045),(-.1,.035),(-.24,-.04),(-.312,-.2),(-.3,-.34)])[1:-1],([(-.15,-.35),(-.13,-.27),(-.16,-.21)],[(.075,-.34),(.1,-.25),(.07,-.2),(.09,-.15)]),((-.2,-.12,.02),(-.05,-.06,.026),(.17,-.1,.018),(.2,-.24,.022),(-.02,-.2,.016)))
    out['cap']=shell([(x+.035,y) for x,y in zig(-.225,.225,-.79,-.07,6)]+curve([(.26,-.79),(.235,-.91),(.145,-1.0),(.035,-1.03),(-.075,-1.0),(-.165,-.91),(-.19,-.79)])[1:-1],([(.11,-.75),(.09,-.82),(.12,-.87)],),((-.06,-.92,.02),(.13,-.94,.018),(.02,-.86,.014)))
    return {n:sized(a,1/S) for n,a in out.items()},(CX,FY)
if __name__=='__main__':
    import sys; p,_=parts(); show({n:p[n] for n in p},['wing','leg','body','bib0','collar','tuft','head','jaw','beak'],sys.argv[1],1.15)
