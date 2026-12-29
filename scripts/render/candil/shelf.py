# Balda larga de madera, cámara ortográfica. Uso: shelf.py -- escena spp escala
import bpy,math,sys,os,json,random
B=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,B);import cover
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];SC,SPP,SCALE=a[0],int(a[1]),float(a[2])
D={b['slug']:b for b in json.load(open(B+'/books.json'))};W,H=14.,21.;TX=B+'/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=SPP;c.use_denoising=True;c.max_bounces=5;c.use_adaptive_sampling=True;sc.view_settings.view_transform='Khronos PBR Neutral'
lin=lambda c:[(v/255/12.92 if v/255<.04045 else ((v/255+.055)/1.055)**2.4) for v in c]
def mat(col=None,img=None,rough=.6,spec=.25):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF'];p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=spec
    if col:p.inputs['Base Color'].default_value=(*lin(col),1)
    if img:t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);l.new(t.outputs[0],p.inputs['Base Color'])
    return m
def wood(horizontal=True,dark=1):
    m=mat(rough=.55,spec=.3);n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.02,1.1,1.0)
    l.new(tc.outputs['Object'],mp.inputs[0]);no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.7;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=.7;l.new(mp.outputs[0],no.inputs['Vector']);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[1].position=.72
    e[0].color=(*[v*dark for v in lin((66,34,16))],1);e[1].color=(*[v*dark for v in lin((158,96,50))],1);l.new(no.outputs[0],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color']);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],p.inputs['Normal']);return m
pap=mat((240,226,200),rough=.95,spec=.05)
def box(x0,x1,y0,y1,z0,z1,m,bev,par=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=True,scale=True)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    o.data.materials.append(m);o.parent=par;return o
def sheet(pts,z0,z1,m,th,par):
    n=len(pts);d=[0]
    for i in range(1,n):d.append(d[-1]+math.dist(pts[i],pts[i-1]))
    me=bpy.data.meshes.new('s');me.from_pydata([(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts],[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]);uv=me.uv_layers.new()
    for q in me.polygons:
        q.use_smooth=True
        for li in q.loop_indices:v=me.loops[li].vertex_index;uv.data[li].uv=(d[v%n]/d[-1],0 if v<n else 1)
    me.materials.append(m);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);s=o.modifiers.new('s','SOLIDIFY');s.thickness=th;s.offset=0;o.parent=par
def thick(b): return max(1.9,min(5.0,1.5+b['pages']*.0031))
def book(slug):
    # lomo en x=0, tapa delantera mirando a -y; origen en la base
    b=D[slug];T=thick(b);h=T/2;P=bpy.data.objects.new(slug,None);sc.collection.objects.link(P);tn=mat(cover.tone(slug),rough=.6,spec=.2)
    cover.front(b).save(TX+slug+'_F.jpg',quality=93);cover.spine(b,T+.5).save(TX+slug+'_S.jpg',quality=93);f=mat(img=TX+slug+'_F.jpg',rough=.6,spec=.2);s=mat(img=TX+slug+'_S.jpg',rough=.6,spec=.2)
    box(.5,W,-h,-h+.25,0,H,tn,.05,P);box(.5,W,h-.25,h,0,H,tn,.05,P);box(.25,W-.4,-h+.25,h-.25,.3,H-.3,pap,.03,P)
    e=.016;sheet([(.0,-h+.02),(.15,-h+.05),(.3,-h+.09),(.45,-h+.05),(.58,-h-e),(W-.02,-h-e)],.015,H-.015,f,.014,P);sheet([(0,h-.02),(.3,h-.09),(.58,h+e),(W-.02,h+e)],.015,H-.015,tn,.014,P)
    bu=min(.6,T*.17);sheet([(-bu*math.sin(math.pi*k/20),h-.02-(T-.04)*k/20) for k in range(21)],.015,H-.015,s,.07,P);return P,T
def area(loc,to,size,en,col,sy=None):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=en;d.color=col
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def world(col,s):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*col,1);w.node_tree.nodes['Background'].inputs[1].default_value=s
if __name__=='__main__' and SC=='shelf':
    F='F:' # portada a la vista
    row=['fortunata-y-jacinta','moby-dick','niebla','F:rimas-y-leyendas','dracula','la-regenta','una-habitacion-propia','romancero-gitano','F:mujercitas','campos-de-castilla','frankenstein','don-quijote-de-la-mancha','los-pazos-de-ulloa','F:orgullo-y-prejuicio','jane-eyre','crimen-y-castigo','penas-arriba','F:una-habitacion-propia','el-conde-de-montecristo','la-isla-del-tesoro','cumbres-borrascosas','madame-bovary','F:alicia-en-el-pais-de-las-maravillas','veinte-mil-leguas-de-viaje-submarino','la-metamorfosis','orgullo-y-prejuicio','F:madame-bovary','rimas-y-leyendas','mujercitas','alicia-en-el-pais-de-las-maravillas','dracula','F:don-quijote-de-la-mancha','moby-dick','la-regenta','F:jane-eyre','fortunata-y-jacinta','niebla']
    random.seed(4);x=3.;spots=[]
    for it in row:
        face=it.startswith(F);s=it[2:] if face else it;P,T=book(s)
        if face: x+=1.7;ang=math.radians(random.choice((-13,-10,9,12)));P.rotation_euler=(math.radians(-7),0,ang);P.location=(x,-4.2 if ang<0 else -6.4,.12);w=W*math.cos(ang);spots.append([s,x,w]);x+=w+1.5
        else: P.rotation_euler=(0,0,math.pi/2);P.location=(x+T/2,-1.2-random.random()*1.1,0);spots.append([s,x,T]);x+=T+.07
    X=x+3;wd=wood();box(-20,X+20,-9,16,-2.6,0,wd,.12);box(-20,X+20,15,16.5,-20,60,wood(dark=.5),0);box(-20,X+20,-9,16,33,35.6,wd,.12)
    area((X/2,-46,40),(X/2,0,8),X*1.1,66000*X/150,(1,.8,.56),16);area((X/2,-60,4),(X/2,0,10),X*1.1,11000*X/150,(1,.86,.7),30);world((1,.8,.6),.12)
    hz=30;cam=bpy.data.cameras.new('c');cam.type='ORTHO';o=bpy.data.objects.new('c',cam);sc.collection.objects.link(o);sc.camera=o;el=math.radians(5);o.location=(X/2,-100,12.2+100*math.tan(el));o.rotation_euler=(math.pi/2-el,0,0);cam.clip_end=400
    sc.render.resolution_x=int(1000*X/hz);sc.render.resolution_y=1000;cam.ortho_scale=X;sc.render.resolution_percentage=int(SCALE*100)
    json.dump({'width':X,'aspect':X/hz,'spots':[[s,round(p/X*100,3),round(w/X*100,3)] for s,p,w in spots]},open(B+'/spots.json','w'));sc.render.filepath=B+'/shelf.png';bpy.ops.render.render(write_still=True);print('X',X)

if __name__=='__main__' and SC=='pila':
    wd=wood();box(-120,120,-60,30,-3,0,wd,.1);box(-120,120,29,30,-5,90,mat((70,34,16),rough=.95,spec=.05),0);z=0;random.seed(9)
    for s in ('fortunata-y-jacinta','el-conde-de-montecristo','moby-dick','don-quijote-de-la-mancha','cumbres-borrascosas','una-habitacion-propia'):
        P,T=book(s);R=bpy.data.objects.new('r',None);sc.collection.objects.link(R);P.parent=R
        # tumbado: el lomo mira a la camara, la tapa hacia arriba
        import mathutils;P.matrix_basis=mathutils.Matrix(((0,0,-1,H/2),(1,0,0,0),(0,-1,0,T/2),(0,0,0,1)));R.location=(random.uniform(-.9,.9),random.uniform(-.5,.7),z);R.rotation_euler=(0,0,math.radians(random.uniform(-9,9)));z+=T+.03
    area((-34,-16,34),(0,4,8),9,62000,(1,.72,.44));area((30,-60,24),(0,0,8),40,16000,(1,.8,.6));world((1,.7,.45),.08)
    cam=bpy.data.cameras.new('c');cam.lens=70;o=bpy.data.objects.new('c',cam);sc.collection.objects.link(o);sc.camera=o;o.location=(4,-112,z*.5+12);o.rotation_euler=(Vector((14 if a[3]=='d' else 0,0,z*.52+(1 if a[3]=='d' else 2)))-o.location).to_track_quat('-Z','Y').to_euler();cam.sensor_fit='VERTICAL' if a[3]=='m' else 'HORIZONTAL'
    if a[3]=='m': cam.lens=58
    cam.dof.use_dof=True;cam.dof.focus_distance=106;cam.dof.aperture_fstop=.35
    sc.render.resolution_x,sc.render.resolution_y=(1920,1080) if a[3]=='d' else (900,1200);sc.render.resolution_percentage=int(SCALE*100);sc.render.filepath=f'{B}/pila_{a[3]}.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__' and SC in('front','spine'):
    os.makedirs(B+'/bk3',exist_ok=True);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.render.resolution_x,sc.render.resolution_y=960,1200;sc.render.resolution_percentage=int(SCALE*100)
    bpy.ops.mesh.primitive_plane_add(size=300);g=bpy.context.object;g.is_shadow_catcher=True
    area((-40,-52,46),(5,0,10),26,25000,(1,.9,.76));area((46,-30,24),(5,0,10),34,8000,(1,.94,.86));area((0,40,60),(5,0,10),30,8000,(1,.9,.8));world((1,.96,.9),.35)
    cam=bpy.data.cameras.new('c');cam.lens=118;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;keep=set(bpy.data.objects)
    for s in a[3].split(','):
        out=f'{B}/bk3/{s}_{SC}.png'
        if os.path.exists(out): continue
        P,T=book(s);P.rotation_euler=(0,0,math.radians(-24 if SC=='front' else 40));bpy.context.view_layer.update();ob=[o for o in bpy.data.objects if o not in keep and o.type=='MESH'];pt=[o.matrix_world@Vector(v) for o in ob for v in o.bound_box];cx=(min(p.x for p in pt)+max(p.x for p in pt))/2
        co.location=(cx,-92,18);co.rotation_euler=(Vector((cx,0,10.1))-co.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=out;bpy.ops.render.render(write_still=True)
        for o in list(bpy.data.objects):
            if o not in keep: bpy.data.objects.remove(o,do_unlink=True)
