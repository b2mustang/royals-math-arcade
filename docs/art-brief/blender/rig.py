# Builds Leo in Blender: painted pieces on bending meshes, hung on a real skeleton.
# Lengths are 1/256 of his height, feet at 0, x to his front. In here y grows downward, like in the game; Blender gets it as Z.
import bpy, json, math, os, numpy as np
from mathutils import Vector
W=os.environ['LEO_WORK']; S=.01;   # make.py's work folder, with the cut pieces in parts/ and the painted ones in tex/
H=104; PI=math.pi
WHERE=json.load(open(W+'/parts/where.json'))
HOLD=dict(head=(694,432,0,.165,.165),torso=(640,742,.1,.206,.206),tabard=(672,748,1.893,.17,.17),tasset=(500,764,2.02,.165,.165),pauldron=(500,424,PI,.2,.2),forearm=(322,482,-2.985,.185,.152),fist=(112,424,-1.258,.152,.152),cuisse=(868,846,1.385,.16,.16),greave=(868,868,1.47,.166,.205),foot=(858,1058,-.175,.128,.137),tuft=(348,846,-PI/2,.2,.2))
COARSE=1   # the games use a coarser net
HIP=(0,-H); SHN=(-27,-H-49); SHF=(32,-H-46); UP,FORE,THIGH,SHIN=35,38,47,45; LEGY=-H+3
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
gauss=lambda dx,dy,r:math.exp(-(dx*dx+dy*dy)/(r*r))
V=lambda x,y:Vector((x*S,0,-y*S))

# ---------- Bones: name, where it starts, where it ends, parent ----------
hx,hy=HIP
BONES=[('root',(0,0),(0,-24),None),('hips',(hx,hy),(hx,hy-12),'root'),('body',(hx,hy),(hx,hy-10),'hips'),('spine',(0,hy-10),(1,hy-30),'body'),('chest',(1,hy-30),(4,hy-54),'spine'),
 ('front',(14,hy-38),(14,hy-48),'chest'),('head',(6,hy-56),(6,hy-92),'chest'),('skull',(6,hy-56),(6,hy-86),'head'),('face',(6,hy-82),(6,hy-94),'skull'),
 ('maneBack',(-34,hy-84),(-60,hy-74),'skull'),('maneTop',(-6,hy-118),(-2,hy-136),'skull'),('maneFront',(33,hy-80),(40,hy-58),'skull'),('maneLow',(-26,hy-64),(-32,hy-42),'skull')]
for s,(x,y) in (('N',SHN),('F',SHF)):
    BONES+=[('clav'+s,(x,y),(x,y-10),'chest'),('upper'+s,(x,y),(x,y+UP),'clav'+s),('elbow'+s,(x,y+UP),(x,y+UP+9),'upper'+s),('fore'+s,(x,y+UP),(x,y+UP+FORE),'upper'+s),('hand'+s,(x,y+UP+FORE),(x,y+UP+FORE+15),'fore'+s),('plate'+s,(x,y-3),(x,y-15),'clav'+s)]
BONES.append(('sword',(SHN[0],SHN[1]+UP+FORE),(SHN[0],SHN[1]+UP+FORE+96),'foreN'))
for s,x in (('N',-12),('F',12)):
    a=LEGY+THIGH+SHIN
    BONES+=[('thigh'+s,(x,LEGY),(x,LEGY+THIGH),'hips'),('knee'+s,(x,LEGY+THIGH),(x,LEGY+THIGH+9),'thigh'+s),('shin'+s,(x,LEGY+THIGH),(x,a),'thigh'+s),('foot'+s,(x,a),(x+17,a),'shin'+s),('toe'+s,(x+15.2,a+7.8),(x+34,a+7.8),'foot'+s),('ankle'+s,(x,a),(x+17,a),'root')]
BONES+=[('tasN',(-10,hy+1),(-10,hy+31),'hips'),('tasF',(13,hy+1),(13,hy+31),'hips'),('tabard',(5,hy),(5,hy+50),'hips')]
TAIL=9; TL=9.2; TX,TY=-12,hy+6
for i in range(TAIL): BONES.append((f'tail{i}',(TX-i*TL,TY),(TX-(i+1)*TL,TY),f'tail{i-1}' if i else 'hips'))
ROWS,COLS,STEP=7,3,18.5; CX,CY=-5,hy-55
half=lambda y:np.interp(y,[0,18,55,88,112],[18.5,20,27,34,37.5])
cape_rest=lambda r,c:(CX+(c-1)*half(r*STEP),CY+r*STEP)
for r in range(ROWS):
    for c in range(COLS): q=cape_rest(r,c); BONES.append((f'cape{r}{c}',q,(q[0],q[1]-6),'root'))

def armature():
    arm=bpy.data.armatures.new('Leo skeleton'); ob=bpy.data.objects.new('Leo skeleton',arm); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; bpy.ops.object.mode_set(mode='EDIT')
    for n,a,b,p in BONES:
        e=arm.edit_bones.new(n); e.head=V(*a); e.tail=V(*b); e.align_roll(Vector((0,-1,0))); e.use_deform=not n.startswith('ankle')
        if p: e.parent=arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); P=ob.pose.bones
    for b in P: b.rotation_mode='XYZ'
    for s in 'NF':
        # The foot is put somewhere and the knee follows. A knee only folds one way.
        P['thigh'+s].rotation_euler[2]=math.radians(14); P['shin'+s].rotation_euler[2]=math.radians(-28)
        for n in ('thigh','shin'): P[n+s].lock_ik_x=P[n+s].lock_ik_y=True
        P['shin'+s].use_ik_limit_z=True; P['shin'+s].ik_min_z=math.radians(-138); P['shin'+s].ik_max_z=math.radians(-4)
        k=P['shin'+s].constraints.new('IK'); k.target=ob; k.subtarget='ankle'+s; k.chain_count=2; k.use_stretch=False; k.iterations=200
        k=P['foot'+s].constraints.new('COPY_ROTATION'); k.target=ob; k.subtarget='ankle'+s
        for half_,full,much in (('elbow','fore',.5),('knee','shin',.38)):
            k=P[half_+s].constraints.new('COPY_ROTATION'); k.target=ob; k.subtarget=full+s; k.owner_space=k.target_space='LOCAL'; k.influence=much
    return ob

# ---------- Pieces ----------
def material(name,path,tint=0,frames=0):
    m=bpy.data.materials.new(name); m.surface_render_method='BLENDED'; m.use_backface_culling=False; t=m.node_tree or None
    if t is None: m.use_nodes=True; t=m.node_tree
    t.nodes.clear(); N=t.nodes.new; tex=N('ShaderNodeTexImage'); tex.image=bpy.data.images.load(path); tex.extension='CLIP'; tex.interpolation='Linear'
    if frames: tex.image.source='SEQUENCE'; u=tex.image_user; u.frame_duration=frames; u.frame_start=1; u.frame_offset=0; u.use_auto_refresh=True
    mix=N('ShaderNodeMix'); mix.data_type='RGBA'; mix.inputs[0].default_value=tint; mix.inputs[7].default_value=(.007,.0048,.025,1)
    em,tr,sh,out=N('ShaderNodeEmission'),N('ShaderNodeBsdfTransparent'),N('ShaderNodeMixShader'),N('ShaderNodeOutputMaterial'); L=t.links.new
    L(tex.outputs['Color'],mix.inputs[6]); L(mix.outputs[2],em.inputs['Color']); L(tex.outputs['Alpha'],sh.inputs[0]); L(tr.outputs[0],sh.inputs[1]); L(em.outputs[0],sh.inputs[2]); L(sh.outputs[0],out.inputs[0]); return m
def alpha_of(path):
    im=bpy.data.images.load(path); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1,:,3]; bpy.data.images.remove(im); return a
def sheet(rig,name,path,put,weigh,depth,cell=22,tint=0,frames=0,solid=False):
    # A picture on a net of small squares. `put` says where a pixel lies on Leo at rest; `weigh` says which bones move it.
    a=alpha_of(path); h,w=a.shape; cell=9999 if getattr(weigh,'stiff',False) else cell*COARSE; nx,ny=max(1,round(w/cell)),max(1,round(h/cell)); xs,ys=np.linspace(0,w,nx+1),np.linspace(0,h,ny+1); ids={}; verts=[]; px=[]; faces=[]
    def vert(i,j):
        if (i,j) not in ids: ids[i,j]=len(verts); x,y=put(xs[i],ys[j]); verts.append(V(x,y)); px.append((xs[i],ys[j],x,y))
        return ids[i,j]
    for j in range(ny):
        for i in range(nx):
            if solid or a[int(ys[j]):int(np.ceil(ys[j+1])),int(xs[i]):int(np.ceil(xs[i+1]))].max()>.004: faces.append((vert(i,j),vert(i,j+1),vert(i+1,j+1),vert(i+1,j)))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); uv=me.uv_layers.new(name='UV')
    for l in me.loops: q=px[l.vertex_index]; uv.data[l.index].uv=(q[0]/w,1-q[1]/h)
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); ob.parent=rig; ob.location.y=depth; ob['pic']=os.path.basename(path)[:-4]; ob['tint']=tint; ob['size']=(w,h); me.materials.append(material(name,path,tint,frames)); groups={}
    for k,q in enumerate(px):
        ws={b:v for b,v in weigh(*q).items() if v>.002}; total=sum(ws.values())
        for b,v in ws.items():
            if b not in groups: groups[b]=ob.vertex_groups.new(name=b)
            groups[b].add([k],v/total,'REPLACE')
    m=ob.modifiers.new('Skeleton','ARMATURE'); m.object=rig; return ob
def piece(name,joint,turn,size=1,mirror=False):
    # Where a cut-out piece lies when the bone at `joint` points along `turn`.
    ox,oy=WHERE[name][:2]; px,py,rest,u,v=HOLD[name]; c,s=math.cos(turn-rest),math.sin(turn-rest); m=-1 if mirror else 1
    def put(x,y): a,b=(ox+x-px)*u*size,(oy+y-py)*v*size; return joint[0]+m*(a*c-b*s),joint[1]+a*s+b*c
    return put
def SOLE_LINE(lay):
    # How low the painted sole reaches at each place along the foot, once it lies on Leo.
    a=alpha_of(W+'/parts/foot.png')>.5; h,w=a.shape; xs,ys=[],[]
    for x in range(24,w-8,4): q=lay(x,np.where(a[:,x])[0].max()+1); xs.append(q[0]); ys.append(q[1])
    ys=np.convolve(np.pad(ys,4,'edge'),np.ones(9)/9,'valid'); return lambda v:float(np.interp(v,xs,ys))
def only(name):
    # A piece that rides on one bone never bends, so it needs just four corners.
    f=lambda *_:{name:1}; f.stiff=True; return f
def spread(pairs): return pairs

def dress(rig,suit='royal'):
    # Royal, steel and leather share every shape here; only their colors differ. In linen he has bare fur, a tunic and no plates.
    linen=suit=='linen'; plated=not linen; kin=lambda n:f'{n}-{suit}' if os.path.exists(f'{W}/tex/{n}-{suit}.png') else n
    part=lambda n:f'{W}/parts/{n}.png'; tex=lambda n:f'{W}/tex/{kin(n)}.png'; add=lambda *a,**k:sheet(rig,*a,**k)
    # Chest and belt bend over the hips, spine and chest; the shoulders pull their corners along.
    def torso(_a,_b,x,y):
        up=hy-y; c=smooth(24,46,up); h=1-smooth(1,20,up); sp=max(0,1-c-h); f=.8*gauss(x-15,y-(hy-40),19)*c; n=.75*gauss(x+30,y-(hy-52),15)*c; r=.75*gauss(x-34,y-(hy-50),12)*c; rest=max(0,c-f-n-r)
        return dict(body=h,spine=sp,chest=rest,front=f,clavN=n,clavF=r)
    if plated: add('torso',part('torso'),piece('torso',HIP,0),torso,.35,cell=18)
    else:
        # Below his belt the tunic swings with his thighs.
        def tunic(a,b,x,y): d=.85*smooth(2,24,y-hy); l=smooth(16,-14,x) if x<16 else 0; l=1-smooth(-14,16,x); return {**{n:v*(1-d) for n,v in torso(a,b,x,y).items()},'tasN':d*l,'tasF':d*(1-l)}
        add('tunic',tex('tunic'),lambda a,b:(-53+(a/3-12)*.4375,hy-78+(b/3-12)*.4531),tunic,.35,cell=36)
    # His face floats a little in front of his mane, so turning his head shows depth. The mane follows late.
    FX,FY=700,270
    def head(X,Y):
        d=math.hypot((X-FX)/1.05,Y-FY); f=1-smooth(92,190,d); b=smooth(470,300,X)*(1-smooth(330,420,Y))*.9 if X<470 else 0; b=smooth(0,1,(470-X)/190)*(1-smooth(340,430,Y)*.6) if X<470 else 0
        t=smooth(0,1,(120-Y)/110)*(1-smooth(780,860,X)); r=smooth(0,1,(X-815)/95)*smooth(200,330,Y); l=smooth(0,1,(Y-370)/120)*(1-smooth(600,690,X))
        o={'face':f,'maneBack':b*(1-f)*(1-l*.8),'maneTop':t*(1-f)*.9,'maneFront':r*(1-f),'maneLow':l*(1-f)}; s=sum(o.values())
        if s>1: o={k:v/s for k,v in o.items()}; s=1
        return {**o,'skull':1-s}
    N=(6,hy-56); hb=WHERE['head']; add('head',part('head'),piece('head',N,0),lambda x,y,_x,_y:head(hb[0]+x,hb[1]+y),.30,cell=20)
    u=HOLD['head'][3]; add('expression',f'{W}/face/face-0001.png',lambda x,y:(N[0]+(540+x/1.5-694)*u,N[1]+(90+y/1.5-432)*u),lambda x,y,_x,_y:head(540+x/1.5,90+y/1.5),.29,cell=40,frames=FRAMES,solid=True)
    for s,(x,y),far in (('N',SHN,0),('F',SHF,1)):
        d=.40*far; m=bool(far); q=-1 if far else 1; e=(x,y+UP); w=(x,y+UP+FORE); t=.12*far; j=PI/2
        def sleeve(_a,_b,vx,vy,s=s,e=e):
            v=vy-e[1]; f=smooth(-3,11,v); b=1-smooth(-11,3,v); return {'upper'+s:b,'elbow'+s:max(0,1-f-b),'fore'+s:f}
        add('sleeve'+s,tex('sleeve'),lambda a,b,x=x,y=y,q=q:(x+q*(a/10-16),y+b/10-16),sleeve,.20+d,cell=30,tint=t+.14*far)
        # The plate on his forearm gives a little where it meets the elbow.
        if plated: add('forearm'+s,part('forearm'),piece('forearm',e,j,1,m),lambda _a,_b,vx,vy,s=s,e=e:(lambda k:{'elbow'+s:k,'fore'+s:1-k})(.45*(1-smooth(-6,16,vy-e[1]))),.19+d,tint=t)
        add('fist'+s,part('fist'),piece('fist',w,j+1.727,1,m),lambda _a,_b,vx,vy,s=s,w=w:(lambda k:{'fore'+s:k,'hand'+s:1-k})(.35*(1-smooth(-10,0,vy-w[1]))),.17+d,tint=t)
        if plated: add('pauldron'+s,part('pauldron'),piece('pauldron',(x-q,y-3),PI-1.08,1,m),lambda _a,_b,vx,vy,s=s,x=x,y=y,q=q:(lambda k:{'plate'+s:1-k,'clav'+s:k})(.55*(1-smooth(0,17,-q*(vx-x)+.4*(vy-y)))),.16+d,tint=t)
    add('sword',tex('sword') if suit=='royal' else f'{W}/tex/sword-0.png',lambda a,b:(SHN[0]-(a/10-26),SHN[1]+UP+FORE-(b/10-106)),only('sword'),.18,cell=60)
    for s,x,far in (('N',-12,0),('F',12,1)):
        d=.20*far; k=(x,LEGY+THIGH); a=(x,LEGY+THIGH+SHIN); t=.24*far; j=PI/2
        def foot(px_,py_,vx,vy,s=s,a=a): b=smooth(9,22,vx-a[0]); return {'foot'+s:1-b,'toe'+s:b}
        lay=piece('foot',a,0); under=SOLE_LINE(lay)
        def flat(X,Y,lay=lay,under=under,a=a): vx,vy=lay(X,Y); return vx,vy+(a[1]+13-under(vx))*smooth(a[1]-4,a[1]+11,vy)
        add('foot'+s,part('foot'),flat,foot,.53+d,cell=9,tint=t)
        add('boot'+s,tex('ankle'),lambda a_,b_,x=x,a=a:(x+a_/10-14,a[1]-26+b_/10-14),lambda _a,_b,vx,vy,s=s,a=a:(lambda q:{'shin'+s:1-q,'foot'+s:q})(smooth(-12,4,vy-a[1])),.535+d,cell=30,tint=t)
        def trouser(_a,_b,vx,vy,s=s,k=k): v=vy-k[1]; f=smooth(-2,12,v); b=1-smooth(-13,2,v); h=.6*(1-smooth(-52,-36,v)); return {'hips':h*b,'thigh'+s:b*(1-h),'knee'+s:max(0,1-f-b),'shin'+s:f}
        add('trouser'+s,tex('trouser'),lambda a_,b_,x=x:(x+a_/10-19,LEGY+b_/10-19),trouser,.52+d,cell=30,tint=t)
        if linen: add('shin'+s,f'{W}/tex/shin-linen.png',lambda a_,b_,x=x:(x+a_/10-15.2,LEGY+THIGH+b_/10-15.2),lambda _a,_b,vx,vy,s=s,k=k:(lambda q:{'knee'+s:q,'shin'+s:1-q})(.5*(1-smooth(-4,16,vy-k[1]))),.525+d,cell=30,tint=t)
        if plated: add('greave'+s,part('greave'),piece('greave',k,j),lambda _a,_b,vx,vy,s=s,k=k:(lambda q:{'knee'+s:q,'shin'+s:1-q})(.5*(1-smooth(-4,16,vy-k[1]))),.51+d,cell=18,tint=t)
        if plated: add('cuisse'+s,part('cuisse'),piece('cuisse',k,j),only('knee'+s),.50+d,tint=t)
    add('seat',tex('seat'),lambda a,b:(a/10-30,hy+b/10-13),only('hips'),.42,cell=60)
    swing=lambda n:lambda _a,_b,vx,vy:(lambda k:{n:k,'hips':1-k})(smooth(-4,16,vy-hy))
    if plated: add('tassetF',part('tasset'),piece('tasset',(13,hy+1),PI/2+.32,.86,True),swing('tasF'),.41,tint=.24); add('tassetN',part('tasset'),piece('tasset',(-10,hy+1),PI/2+.36,.9),swing('tasN'),.40)
    if suit=='royal': add('tabard',part('tabard'),piece('tabard',(5,hy),PI/2+.08,.98),swing('tabard'),.39)
    def tail(_a,_b,vx,vy):
        u=(TX-vx)/TL-.5; o={}
        for i in range(TAIL): t=abs(u-i); o[f'tail{i}']=max(0,1-t) if 0<=u<=TAIL-1 else 0
        return o if sum(o.values()) else {f'tail{0 if u<0 else TAIL-1}':1}
    add('tail',tex('tail'),lambda a,b:(TX-(a/10-6),TY+b/10-9),tail,.90,cell=24); add('tuft',part('tuft'),piece('tuft',(TX-TAIL*TL,TY),PI,.98),only(f'tail{TAIL-1}'),.88)
    if suit!='royal': return
    # The cape hangs from a net of points. Smooth weights turn the net into soft cloth.
    def cape(_a,_b,vx,vy):
        v=min(ROWS-1,max(0,(vy-CY)/STEP)); u=max(-1,min(1,(vx-CX)/half(max(0,vy-CY)))); i=min(ROWS-2,int(v)); t=v-i; o={}
        rows={i-1:(1-t)**3/6,i:(3*t**3-6*t*t+4)/6,i+1:(-3*t**3+3*t*t+3*t+1)/6,i+2:t**3/6}; cols={0:max(0,-u),1:1-abs(u),2:max(0,u)}
        for r,a in rows.items():
            for c,b in cols.items(): n=f'cape{min(ROWS-1,max(0,r))}{c}'; o[n]=o.get(n,0)+a*b
        return o
    add('cape',tex('cape'),lambda a,b:(CX+a/10-48,CY+b/10-8),cape,.80,cell=34)

def scene(res=1080,wide=460,cx=0,cy=-172):
    global FRAMES
    END=FRAMES=1
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE'; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=res; sc.render.fps=30; sc.frame_start,sc.frame_end=1,END
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.eevee.taa_render_samples=8; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filter_size=1.1
    cam=bpy.data.cameras.new('Camera'); cam.type='ORTHO'; cam.ortho_scale=wide*S; co=bpy.data.objects.new('Camera',cam); co.location=(cx*S,-6,-cy*S); co.rotation_euler=(PI/2,0,0); sc.collection.objects.link(co); sc.camera=co
    rig=armature(); dress(rig); return sc,rig
if __name__=='__main__':
    # On its own, this renders him standing at rest and keeps the Blender file, to look at the rig.
    sc,rig=scene(); sc.render.filepath=W+'/rest.png'; bpy.ops.wm.save_as_mainfile(filepath=W+'/leo.blend'); bpy.ops.render.render(write_still=True); print('bones',len(rig.data.bones),'pieces',len([o for o in bpy.data.objects if o.type=='MESH']),'points',sum(len(o.data.vertices) for o in bpy.data.objects if o.type=='MESH'))
