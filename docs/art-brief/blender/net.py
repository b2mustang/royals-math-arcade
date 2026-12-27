# What every rig in this folder shares: a skeleton from a list of joints, and pictures on nets of small cells that bend over it.
# In a rig y grows downward, like in the games, with the feet at 0; Blender gets it as Z.
import bpy, math, os, numpy as np
from mathutils import Vector
S=.01; PI=math.pi; COARSE=1   # the games use a coarser net
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
gauss=lambda dx,dy,r:math.exp(-(dx*dx+dy*dy)/(r*r))
V=lambda x,y:Vector((x*S,0,-y*S))
def skeleton(name,bones):
    # Bones are (name, where it starts, where it ends, parent).
    arm=bpy.data.armatures.new(name); ob=bpy.data.objects.new(name,arm); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; bpy.ops.object.mode_set(mode='EDIT')
    for n,a,b,p in bones:
        e=arm.edit_bones.new(n); e.head=V(*a); e.tail=V(*b); e.align_roll(Vector((0,-1,0))); e.use_deform=not n.startswith('ankle')
        if p: e.parent=arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in ob.pose.bones: b.rotation_mode='XYZ'
    return ob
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
def only(name):
    # A piece that rides on one bone never bends, so it needs just four corners.
    f=lambda *_:{name:1}; f.stiff=True; return f
def taken(o,pic=None):
    # One piece as numbers for the games: each point with its place on the picture and on the body, its bones, and the cells.
    w,h=o['size']; uv=o.data.uv_layers[0].data; px={}
    for l in o.data.loops: u=uv[l.index].uv; px[l.vertex_index]=(round(u[0]*w),round((1-u[1])*h))
    names={g.index:g.name for g in o.vertex_groups}; v=[]; ws=[]
    for q in o.data.vertices:
        v.append([*px[q.index],round(q.co.x/S,2),round(-q.co.z/S,2)]); g=sorted(((names[k.group],k.weight) for k in q.groups),key=lambda k:-k[1])[:5]; t=sum(k[1] for k in g); ws.append([(n,k/t) for n,k in g if k/t>.004])
    return dict(pic=pic or o['pic'],depth=round(o.location.y,3),tint=round(o['tint'],3),v=v,w=ws,f=[list(p.vertices) for p in o.data.polygons],size=[w,h])
