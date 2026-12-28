import bpy,math,sys,os,numpy as np
B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,B)
import tex
a=sys.argv[sys.argv.index('--')+1:]; FMT,FR,SPP,SCALE=a[0],[float(x) for x in a[1].split(',')],int(a[2]),float(a[3])
N=34; T=3.2; W=14.; H=21.; dz=(T-.5)/N
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=4; c.transmission_bounces=2; c.use_adaptive_sampling=True; c.sample_clamp_indirect=4
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.render.resolution_x,sc.render.resolution_y=(1440,810) if FMT=='d' else (810,1440); sc.render.resolution_percentage=int(SCALE*100); sc.render.threads_mode='AUTO'
def mat(name,col=None,img=None,rough=.8,emit=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=rough
    if col: p.inputs['Base Color'].default_value=(*col,1)
    if img: t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); l.new(t.outputs[0],p.inputs['Base Color'])
    return m,n,l,p
def srgb(h): v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in v]
YEL=srgb('FFC414')
def cloth_bump(n,l,p,scale=520):
    w1=n.new('ShaderNodeTexWave');w1.inputs['Scale'].default_value=scale/20;w1.bands_direction='X'
    w2=n.new('ShaderNodeTexWave');w2.inputs['Scale'].default_value=scale/20;w2.bands_direction='Y'
    tc=n.new('ShaderNodeTexCoord'); ad=n.new('ShaderNodeMath');ad.operation='MULTIPLY'
    for w in(w1,w2): l.new(tc.outputs['UV'],w.inputs['Vector']); w.inputs['Distortion'].default_value=1.2
    l.new(w1.outputs[1],ad.inputs[0]);l.new(w2.outputs[1],ad.inputs[1]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.02; l.new(ad.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
    p.inputs['Sheen Weight'].default_value=.25
def grid(name,pts,ylo,yhi,m,thick=0,us=None,smooth=True,flip=False):
    # superficie: perfil (x,z) extruido en y
    n=len(pts); V=[(x,ylo,z) for x,z in pts]+[(x,yhi,z) for x,z in pts]; F_=[(i,i+1,n+i+1,n+i) for i in range(n-1)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F_); uv=me.uv_layers.new()
    us=us if us is not None else np.linspace(0,1,n)
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi=me.loops[li].vertex_index; u=us[vi%n]; uv.data[li].uv=(1-u if flip else u, 0 if vi<n else 1)
    for q in me.polygons:q.use_smooth=smooth
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(m)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0
    return o
def box(name,x0,x1,y0,y1,z0,z1,m,bev=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.name=name; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(location=True,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    o.data.materials.append(m); return o
# --- texturas
STR=3.0
tex.cover('don-quijote-de-la-mancha','','',W,H,STR,B+'/tex/h_cover.jpg',(.5,.55))
from PIL import ImageEnhance,Image as I_
q=I_.open(B+'/tex/h_cover.jpg').point(lambda v:int(255*(v/255)**.68));ImageEnhance.Color(q).enhance(1.25).save(B+'/tex/h_cover.jpg',quality=93)
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(int(STR*120),int(H*120)),tex.Y); tex.vertical(im,'Don Quijote de la Mancha',im.width*.52,1.5*120,17.5*120,int(1.55*120)); im.save(B+'/tex/h_strip.jpg',quality=94)
QT="En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura los domingos, consumían las tres partes de su hacienda. El resto della concluían sayo de velarte, calzas de velludo para las fiestas, con sus pantuflos de lo mesmo, y los días de entresemana se honraba con su vellorí de lo más fino. "
def page(out,seed):
    w,h=1400,2100; p=Image.new('RGB',(w,h),(250,244,232)); d=ImageDraw.Draw(p); f=ImageFont.truetype(B+'/Lit.ttf',47); words=(QT*6).split()[seed:]; y=230; i=0
    while y<h-260:
        line=[]; 
        while f.getlength(' '.join(line+[words[i]]))<w-400: line.append(words[i]); i+=1
        gap=(w-400-sum(f.getlength(x) for x in line))/max(1,len(line)-1); x=200
        for t in line: d.text((x,y),t,font=f,fill=(48,38,28)); x+=f.getlength(t)+gap
        y+=71
    p.save(out)
page(B+'/tex/pr.png',0); page(B+'/tex/pl.png',37)
# --- materiales
yel,n,l,p=mat('set',YEL,rough=.9)
clo,n,l,p=mat('cloth',YEL,rough=.85); cloth_bump(n,l,p)
stp,n,l,p=mat('strip',img=B+'/tex/h_strip.jpg',rough=.85); cloth_bump(n,l,p)
cov,n,l,p=mat('cover',img=B+'/tex/h_cover.jpg',rough=.42)
brd,_,_,_=mat('endpaper',srgb('F7E7B8'),rough=.8)
def paper(img=None):
    m,n,l,p=mat('paper',srgb('FBF3E2'),img,rough=.95)
    tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],sx.inputs[0]); r=n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='EASE'; r.color_ramp.elements[0].color=(1,1,1,1); r.color_ramp.elements[1].color=(.04,.04,.04,1); r.color_ramp.elements[1].position=.75
    l.new(sx.outputs[0],r.inputs[0]); mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.name='G';l.new(r.outputs[0],mu.inputs[0]);l.new(mu.outputs[0],p.inputs['Emission Strength'])
    if img: l.new(n['Image Texture'].outputs[0],p.inputs['Emission Color'])
    if img:
        ge=n.new('ShaderNodeNewGeometry'); se=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],se.inputs[0])
        inv=n.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;l.new(se.outputs[0],inv.inputs[1])
        mf=n.new('ShaderNodeMix');mf.data_type='FLOAT';l.new(ge.outputs['Backfacing'],mf.inputs[0]);l.new(se.outputs[0],mf.inputs[2]);l.new(inv.outputs[0],mf.inputs[3])
        cm=n.new('ShaderNodeCombineXYZ');l.new(mf.outputs[0],cm.inputs[0]);l.new(se.outputs[1],cm.inputs[1]);l.new(cm.outputs[0],n['Image Texture'].inputs['Vector'])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(1,.8,.48,1)
    if img: l.new(n['Image Texture'].outputs[0],mx.inputs[6])
    else: mx.inputs[6].default_value=(1,1,1,1)
    l.new(mx.outputs[2],p.inputs['Emission Color']); return m,mu
P0,G0=paper(); PR,GR=paper(B+'/tex/pr.png'); PL,GL=paper(B+'/tex/pl.png')
# --- ciclorama amarillo
R=26; back=62; prof=[(-170,0),(back-R,0)]+[(back-R+R*math.sin(t),R-R*math.cos(t)) for t in np.linspace(0,math.pi/2,40)[1:]]+[(back,170)]
me=bpy.data.meshes.new('cyc'); k=len(prof); me.from_pydata([(-260,y,z) for y,z in prof]+[(260,y,z) for y,z in prof],[],[(i,i+1,k+i+1,k+i) for i in range(k-1)])
for q in me.polygons:q.use_smooth=True
o=bpy.data.objects.new('cyc',me); sc.collection.objects.link(o); me.materials.append(yel)
# --- luces
def area(name,loc,to,size,energy,col):
    d=bpy.data.lights.new(name,'AREA'); d.size=size; d.energy=energy; d.color=col; o=bpy.data.objects.new(name,d); o.location=loc; sc.collection.objects.link(o); v=__import__('mathutils').Vector; o.rotation_euler=(v(to)-v(loc)).to_track_quat('-Z','Y').to_euler(); return d
rim=area('rim',(-46,26,52),(0,0,0),22,1,(1,.66,.36)); key=area('key',(30,-40,70),(0,0,4),40,1,(1,.97,.92))
wall=area('wall',(0,-30,85),(0,60,30),60,1,(1,.97,.92)); spot=area('spot',(16,-14,40),(6,0,2),7,1,(1,.8,.56))
pts=[]
for yy in (-7,0,7):
    d=bpy.data.lights.new('pt','POINT'); d.shadow_soft_size=2.2; d.color=(1,.84,.56); o=bpy.data.objects.new('pt',d); sc.collection.objects.link(o); pts.append((d,o,yy))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
from mathutils import Vector
ss=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
L=W-.5; S_=np.linspace(0,L,40)
def rest(rise):
    # ángulo a lo largo de la hoja que sube `rise` y se tumba
    if abs(rise)<.01: return np.zeros_like(S_)
    lo,hi=.02,6.; A=1.35
    for _ in range(40):
        lam=(lo+hi)/2; h=np.trapezoid(np.sin(A*np.exp(-S_/lam)),S_)
        if h>abs(rise): hi=lam
        else: lo=lam
    return math.copysign(1,rise)*A*np.exp(-S_/lam)
dyn=[]
def build(t):
    global dyn
    for o in dyn: bpy.data.objects.remove(o,do_unlink=True)
    dyn=[]; A=ss(t/.62)*math.pi/2; base=.28; add=dyn.append
    # tapa trasera y lomo
    add(box('back',.35,W+.35,-H/2,H/2,0,.24,clo))
    sp=[(-d*math.sin(A)-.55*math.sin(math.pi*d/T)*math.cos(A), max(.06,d*math.cos(A)+.05)) for d in np.linspace(0,T,20)]
    add(grid('spine',sp,-H/2,H/2,clo,.1))
    hx,hz=-T*math.sin(A),T*math.cos(A)
    ca=ss(t/.62)*math.pi; ux,uz=math.cos(ca),math.sin(ca); nx,nz=-uz,ux # eje de la tapa y su normal hacia fuera
    def strip(name,s0,s1,off,m,flip=False,th=0):
        pts_=[(hx+ux*s+nx*off,hz+uz*s+nz*off+.06) for s in np.linspace(s0,s1,6)]; o=grid(name,pts_,-H/2,H/2,m,th,flip=flip); add(o)
    strip('board',.35,W+.35,-.10,brd,th=.2); strip('paint',STR,W+.36,.02,cov,th=.015); strip('tape',.12,STR+.02,.035,stp,th=.03)
    half=N//2
    for i in range(N):
        d=.25+(i+.5)*dz; bx,bz=-d*math.sin(A),d*math.cos(A); zr=base+i*dz; zl=base+(N-1-i)*dz
        fr=rest(zr-bz-0); 
        if i<half: ph=fr
        else:
            k=(N-1-i)/(N-half); u0=(t-.06-.34*k)/.5; fl=math.pi-rest(zl-bz)
            u=np.array([ss(u0-.22*math.sin(math.pi*min(1,max(0,u0)))*(s/L)) for s in S_]); ph=fr*(1-u)+fl*u
        dx=np.concatenate([[0],np.cumsum((np.cos(ph[1:])+np.cos(ph[:-1]))/2*np.diff(S_))]); dzz=np.concatenate([[0],np.cumsum((np.sin(ph[1:])+np.sin(ph[:-1]))/2*np.diff(S_))])
        P=[(bx+x,max(.2,bz+z)) for x,z in zip(dx,dzz)]
        m=PR if i==half-1 else PL if i==half else P0
        add(grid('leaf',P,-H/2+.35,H/2-.35,m,dz*.8 if m is P0 else 0,flip=False))
    g=ss((t-.16)/.7)
    for G in(G0,GR,GL): G.inputs[1].default_value=0 if G is None else g*1.5
    G0.inputs[1].default_value=g*1.1
    for d,o,yy in pts: o.location=(-T/2*math.sin(A)+(.5-t)*2,yy,T*.9+3.2+2.4*g); d.energy=6500*g**1.4
    rim.energy=2600*(1-.6*g); spot.energy=5200*(1-.8*g); key.energy=250+25000*g**1.4; wall.energy=60+33000*g**1.4
    if FMT=='d':
        e=ss(t); loc=Vector((12-12*e,-56+0*e,42+8*e)); to=Vector((6.5-8*e,5.5-2.2*e,7-2.6*e)); cam.lens=42
    else:
        e=ss(t); loc=Vector((11-11*e,-60-10*e,54+14*e)); to=Vector((6.5-8*e,3.5,6)); cam.lens=44-3*e
    co.location=loc; co.rotation_euler=(to-loc).to_track_quat('-Z','Y').to_euler()
for f in FR:
    build(f); sc.render.filepath=f'{B}/out/{FMT}_{int(round(f*1000)):04d}.png'; bpy.ops.render.render(write_still=True)
