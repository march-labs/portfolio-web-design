# Libro en pie, tres cuartos, fondo transparente con sombra suave
import bpy,math,sys,os,json
B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,B); import tex
from mathutils import Vector
from PIL import Image,ImageDraw
a=sys.argv[sys.argv.index('--')+1:]; FMT,SPP,SCALE=a[0],int(a[1]),float(a[2])
D=json.load(open(B+'/books.json')); W=14.;H=21.;STR=3.0
def srgb(h): v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in v]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=6; c.use_adaptive_sampling=True
sc.view_settings.view_transform='Khronos PBR Neutral'; sc.render.resolution_x,sc.render.resolution_y=(2000,1000) if FMT=='d' else (900,1200); sc.render.resolution_percentage=int(SCALE*100)
def one(b,X,lean):
    slug=b['slug']; T=max(1.9,min(5.4,1.5+b['pages']*.0033)); VIEW='x'
    
    if os.path.exists(f'{tex.SC}/full/{slug}.jpg'): tex.cover(slug,'','',W,H,STR,B+f'/tex/{slug}_c.jpg',b.get('focus',(.5,.5)),1)
    else: Image.new('RGB',(60,60),(90,70,50)).save(B+f'/tex/{slug}_c.jpg')
    arc=T+1.0; im=Image.new('RGB',(int(STR*120),int(H*120)),tex.Y); tex.vertical(im,b['title'],im.width*.55,1.5*120,18*120,int(1.5*120)); im.save(B+f'/tex/{slug}_t.jpg',quality=93)
    sp=Image.new('RGB',(int(arc*120),int(H*120)),tex.Y); tex.vertical(sp,b['title'],sp.width/2,1.5*120,12*120,int(min(1.35,arc*.42)*120)); f=tex.fit(b['author'],5*120,int(min(.8,arc*.27)*120)); tex.vertical(sp,b['author'],sp.width/2,sp.height-1.5*120-f.getlength(b['author']),5*120,f.size); sp.save(B+f'/tex/{slug}_s.jpg',quality=93)
    def mat(col=None,img=None,rough=.8,cloth=False):
        m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF'];p.inputs['Roughness'].default_value=rough
        if col:p.inputs['Base Color'].default_value=(*col,1)
        if img: t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(B+'/tex/'+img);l.new(t.outputs[0],p.inputs['Base Color'])
        if cloth:
            tc=n.new('ShaderNodeTexCoord'); ws=[]
            for d in 'XZ' :
                w=n.new('ShaderNodeTexWave');w.bands_direction=d;w.inputs['Scale'].default_value=5.5;w.inputs['Distortion'].default_value=1.4;l.new(tc.outputs['Object'],w.inputs['Vector']);ws.append(w)
            mu=n.new('ShaderNodeMath');mu.operation='ADD';l.new(ws[0].outputs[1],mu.inputs[0]);l.new(ws[1].outputs[1],mu.inputs[1]);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.3;bu.inputs['Distance'].default_value=.02;l.new(mu.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],p.inputs['Normal']);p.inputs['Sheen Weight'].default_value=.2
        return m
    clo=mat(srgb('FFC414'),rough=.85,cloth=True);tap=mat(img=slug+'_t.jpg',rough=.85,cloth=True);spi=mat(img=slug+'_s.jpg',rough=.85,cloth=True);cov=mat(img=slug+'_c.jpg',rough=.38)
    pap=mat(srgb('F6EDD8'),rough=.95); n=pap.node_tree.nodes;l=pap.node_tree.links
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.02,26,.02);no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1;l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],no.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.6;bu.inputs['Distance'].default_value=.05;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],n['Principled BSDF'].inputs['Normal'])
    objs=[]
    def box(x0,x1,y0,y1,z0,z1,m,bev):
        bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=True,scale=True)
        if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4
        o.data.materials.append(m);objs.append(o)
        for q in o.data.polygons:q.use_smooth=False
    def sheet(pts,z0,z1,m,th):
        n=len(pts);d=[0]
        for i in range(1,n):d.append(d[-1]+math.dist(pts[i],pts[i-1]))
        me=bpy.data.meshes.new('s');me.from_pydata([(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts],[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]);uv=me.uv_layers.new()
        for q in me.polygons:
            q.use_smooth=True
            for li in q.loop_indices:v=me.loops[li].vertex_index;uv.data[li].uv=(d[v%n]/d[-1],0 if v<n else 1)
        me.materials.append(m);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);s=o.modifiers.new('s','SOLIDIFY');s.thickness=th;s.offset=0;objs.append(o)
    h=T/2; Bv=.055
    box(.55,W,-h,-h+.27,0,H,clo,Bv); box(.55,W,h-.27,h,0,H,clo,Bv); box(.25,W-.45,-h+.27,h-.27,.35,H-.35,pap,.03)
    e=.018
    sheet([(STR,-h-e),(W-.03,-h-e)],.03,H-.03,cov,.012)
    sheet([(.02,-h+.0),(.12,-h+.07),(.3,-h+.12),(.46,-h+.06),(.6,-h-e*1.6),(STR,-h-e*1.6)],.02,H-.02,tap,.03)
    sheet([(.02,h),(.12,h-.07),(.3,h-.12),(.46,h-.06),(.6,h+e),(STR,h+e)],.02,H-.02,clo,.03)
    bul=min(.75,T*.2); sheet([(.02-bul*math.sin(math.pi*k/24),h-T*k/24) for k in range(25)],.02,H-.02,spi,.09)
    em=bpy.data.objects.new('e',None);sc.collection.objects.link(em)
    for o in objs:o.parent=em
    em.rotation_euler=(0,0,math.pi/2); em.location=(X+T/2,0.75-random.random()*.5,0)
    if lean: em.rotation_euler=(0,lean,math.pi/2) if False else (0,0,math.pi/2); em.rotation_mode='XYZ'
    return T
import random; random.seed(5)
order=[b for b in D]; random.shuffle(order)
if FMT=='m': order=order[:9]
X=0; 
for b in order: X+=one(b,X,0)+.09
def area(loc,to,size,en,col):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=en;d.color=col;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
cx=X/2
area((cx-60,-60,52),(cx,0,10),20,50000,(1,.95,.86)); area((cx+60,-70,20),(cx,0,10),40,9000,(1,.97,.93))
bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,0)); g=bpy.context.object; mm=bpy.data.materials.new('g');mm.use_nodes=True;mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*srgb('FFC414'),1);g.data.materials.append(mm)
bpy.ops.mesh.primitive_plane_add(size=600,location=(0,22,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mm)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.25
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
cam.lens=70; vis=41 if FMT=='d' else 18.5; cam.sensor_fit='HORIZONTAL'; dist=vis*cam.lens/36
co.location=(cx-dist*.22,-dist,14); co.rotation_euler=(Vector((cx,0,10.6))-co.location).to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=True; cam.dof.focus_distance=(Vector((cx-4,-1,10))-co.location).length; cam.dof.aperture_fstop=.12
sc.render.filepath=f'{B}/lomos_{FMT}.png'; bpy.ops.render.render(write_still=True)
