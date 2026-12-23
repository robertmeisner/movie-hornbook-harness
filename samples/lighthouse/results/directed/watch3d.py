import bpy as b, os, random, sys
from mathutils import Vector as V
from math import *
from pathlib import Path
D=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
S.unit_settings.scale_length=.01
S.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='OPTIX';p.get_devices()
for dev in p.devices:dev.use=dev.type=='OPTIX';print(dev.name,dev.use)
S.cycles.device='GPU';S.cycles.samples=12;S.cycles.denoiser='OPTIX';S.cycles.denoising_use_gpu=True;S.cycles.use_denoising=True;S.cycles.max_bounces=2;S.cycles.transparent_max_bounces=6
S.render.use_persistent_data=True
S.render.resolution_x=960;S.render.resolution_y=540;S.render.resolution_percentage=100
S.render.fps=20;S.frame_end=100
S.view_settings.look='AgX - Medium High Contrast'
S.world=b.data.worlds.new('Night sky');S.world.use_nodes=True;S.world.node_tree.nodes.get('Background').inputs[0].default_value=(.008,.031,.072,1)
def mat(c,e=0,m=0):
 a=b.data.materials.new(c);a.use_nodes=True;n=a.node_tree.nodes.get('Principled BSDF');rgb=tuple((i/255)**2.2 for i in bytes.fromhex(c))+(1,);a.diffuse_color=rgb
 for k,v in [('Base Color',rgb),('Emission Color',rgb),('Emission Strength',e),('Metallic',m),('Roughness',.39)]:n.inputs[k].default_value=v
 return a
ink=mat('112738');navy=mat('1b3544');sea=mat('286474');mint=mat('6fded0');brass=mat('ec9a36',0,.52);gold=mat('ffab04');deep=mat('be5415');skin=mat('ee8655');hair=mat('502f29');white=mat('fff5d5',.34);lit=mat('ffaf25',2.2);fire=mat('ffef9f',4);black=mat('091520')
def put(o,n,l,m,P=None,r=0):
 o.name=n;o.parent=P;o.location=l
 if m:o.data.materials.append(m)
 if r:q=o.modifiers.new('Rounded edges','BEVEL');q.width=r;q.segments=2
 return o
def empty(n,P=None,l=(0,0,0)):
 o=b.data.objects.new(n,None);S.collection.objects.link(o);o.empty_display_size=3;return put(o,n,l,None,P)
def box(n,l,d,m,P=None,r=0):
 b.ops.mesh.primitive_cube_add(size=1);o=b.context.object
 for v in o.data.vertices:v.co=V([v.co[i]*d[i] for i in range(3)])
 return put(o,n,l,m,P,r)
def ball(n,l,d,m,P=None):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10);o=put(b.context.object,n,l,m,P);o.scale=d;return o
def cyl(n,l,a,h,m,P=None,t=None,r=0,N=24):
 b.ops.mesh.primitive_cone_add(vertices=N,radius1=a,radius2=t if t!=None else a,depth=h);return put(b.context.object,n,l,m,P,r)
def rod(n,A,B,a,m,P=None,t=None):
 A=V(A);B=V(B);o=cyl(n,(A+B)/2,a,(A-B).length,m,P,t,N=12);o.rotation_euler=(B-A).to_track_quat('Z','Y').to_euler();return o
def key(o,l,R):
 o.location=l;o.rotation_euler=R;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
def light(l,t,power,size,col):
 b.ops.object.light_add(type='AREA',location=l);o=b.context.object;o.data.energy=power*1375;o.data.shape='DISK';o.data.size=size;o.data.color=col;o.rotation_euler=(V(t)-V(l)).to_track_quat('-Z','Y').to_euler()
light((-78,-32,177),(-185,25,90),430,112,(1,.62,.24))
light((-205,196,248),(-180,25,120),580,130,(.35,.76,1))
light((-306,-180,240),(-160,25,90),390,184,(.58,.78,1))
random.seed(64)
wood=[mat(c) for c in ('46606a','3a5761','455d60','395360')]
box('Deck', (0,0,-6),(470,430,10),ink)
for j in range(25):
 x=-235+9.4+18.8*j
 for a,z in ([(-215,100),(180,215)] if x<-132 else [(-215,215)]):
  box('Oak plank',(x,(z+a)/2,-1),(18.7,z-a,2),random.choice(wood),r=.22)
for a,z in [(-235,-224),(-144,-122.2)]:box('Trim',((a+z)/2,140,-.96),(z-a-.04,79.96,1.92),sea)
box('Flush hatch',(-184,140,-2.16),(79.96,79.96,4),black,r=.6)
box('Lid',(-184,140,-1),(75,75,2),sea,r=1)
for x in [-216,-152]:
 for y in [108,172]:cyl('Flush rivet',(x,y,.04),1.6,.1,brass,N=8)
cyl('Paint • test only',(-184,140,.035),29,.06,white,N=3)
for y in (119,161):box('Hinge',(-221,y,.05),(5,13,.3),brass,r=.1)
box('Finger pull',(-152,140,.1),(4,16,.21),ink,r=.1)
glass=mat('74cbde');ng=glass.node_tree;g=ng.nodes.new('ShaderNodeBsdfTransparent');g.inputs[0].default_value=(.85,.97,1,1);ng.links.new(g.outputs[0],ng.nodes.get('Material Output').inputs[0])
for i in range(2):
 P=empty('Window');P.rotation_euler.z=-pi/2*i
 w=470-40*i;y=215+20*i
 box('Glass',(0,y,128),(w,.6,256),glass,P)
 for j in range(6):box('Mullion',(-w/2+j*w/5,y,128),(5,6,256),ink,P,.5)
 for z in [6,68,234]:box('Rail',(0,y,z),(w,7,7),navy,P,.6)
 for x in [-174,33,81,122,-80]:
  rod('Glint',(x,y-.5,112),(x+18,y-.5,167),.55,sea,P)
for i in range(55):
 ball('Star',(random.randrange(-2750,2750),4000,random.randrange(35,560)),(4,4,4),white)
box('Ocean',(0,0,-380),(25000,25000,2),mat('105070',.4))
foam=mat('54adc0',.6)
for i in range(145):
 box('Moonlit wave',(random.randrange(-3400,4000),random.randrange(500,4600),-378),(random.randrange(35,230),6,1),foam)
cyl('Pedestal',(0,0,34),48,68,sea,N=48)
for j in range(28):
 a=j*pi/14;cyl('Fluting',(48*cos(a),48*sin(a),33),2,59,ink)
for z,r in [(3,50),(66,50),(69,68),(214,68)]:cyl('Rim',(0,0,z),r,5,ink,r=1,N=48)
for j in range(15):
 z=75+9.5*j;r=68-(7-j)**2/2
 cyl('Fresnel',(0,0,z),r,7.8,lit,t=r-3,N=48);cyl('Lip',(0,0,z-3),r,.85,fire,N=48);cyl('Divider',(0,0,z+4.4),r-2,1.6,brass,N=48)
B=V((-128,-20,83));H=B+47*V((sin(radians(-12)),0,cos(radians(-12))))
box('Shoe',(-128,-20,3),(32,26,6),mint,r=.7)
for x in [-140,-116]:
 cyl('Anchor',(x,-20,8),3.2,4,brass,N=6);cyl('Pin',(x,-20,10),1.5,2,ink)
cyl('Stanchion',(-128,-20,44.5),10,77,navy,t=4,N=8)
rod('Arm',B,H,3,ink);rod('Inlay',B+V((0,-2.7,0)),H+V((0,-2.7,0)),.94,mint)
for a,m,L in [(8.5,ink,9),(5,brass,10),(2,navy,11)]:rod('Pivot',B+V((0,-L,0)),B+V((0,L,0)),a,m)
ball('Grip',H,(4.5,)*3,mint)
T=empty('Oilskin');head=empty('Keeper',T,(5,0,166))
def coat(n,z,a,h,m,t):
 o=cyl(n,(0,0,z),a,h,m,T,t,.7);o.scale.x=.8
coat('Coat',114,23,75,gold,18)
coat('Hem',78,23.5,4,deep,23)
coat('Collar',152,16,10,gold,18)
coat('Waist',102,22,6,deep,22)
for z in [112,123,134,145]:ball('Snap',(16-(z-112)*.053,0,z),(1.4,1.3,1.3),brass,T)
cyl('Neck',(0,0,-12),8,15,skin,head)
ball('Face',(0,0,0),(13,12,15),skin,head)
ball('Beard',(1,0,-7),(12.8,11.8,10),hair,head)
ball('Hair',(-5,0,3),(10,12.5,12),hair,head)
ball('Nose',(13,0,-1),(4.5,3.8,3.6),skin,head)
for k in [-1,1]:
 ball('Ear',(-2,12*k,-1),(3,2,4),skin,head)
 ball('Eye',(11,5.6*k,1.8),(1.25,1.25,1.65),black,head)
 rod('Brow',(12,3*k,4.7),(9,9*k,5.3),1,hair,head)
 ball('Moustache',(12,3.2*k,-5),(2.6,4.6,2.4),ink,head)
ball('Cap',(-1,0,12),(15,14,9),navy,head)
ball('Peak',(10,0,7),(11,14,1.7),ink,head)
cyl('Band',(0,0,9),14.7,5,ink,head,r=.7)
ball('Badge',(14.6,0,10),(1,3,3),brass,head)
def limb(L,a,bottom,m):
 o=empty('Joint');cyl('Fabric',(0,0,L/2),a,L,m,o,bottom,1);ball('Seam',(0,0,0),(a,)*3,m,o);return o
def joint(A,C,u,v,pole):
 d=C-A;l=d.length;n=d.normalized();p=V(pole);p=(p-n*p.dot(n)).normalized();x=(u*u-v*v+l*l)/(2*l)
 assert l<u+v,(f,l,u+v)
 return A+n*x+p*sqrt(u*u-x*x)
def align(o,a,z):key(o,a,(z-a).to_track_quat('Z','Y').to_euler())
legs={};arms={}
for k in [-1,1]:
 boot=empty('Seaboot');box('Sole',(4,0,2),(27,13,4),black,boot,1.8);box('Toe',(4,0,6),(26,13,10),navy,boot,4);cyl('Cuff',(0,0,13),7.8,12,ink,boot,t=8.6)
 legs[k]=(boot,limb(42,9,7.5,navy),limb(40,7.7,6.6,ink))
 upper=limb(34,8.5,7,gold);lower=limb(29,7.4,5.4,navy);cyl('Sleeve',(0,0,6),7.6,12,gold,lower);cyl('Trim',(0,0,24),6.2,2,brass,lower)
 hand=empty('Hand');ball('Palm',(3.6,0,1),(4,3.4,5.5),skin,hand)
 arms[k]=(upper,lower,hand)
fingers=[]
for j in range(4):
 o=empty('Finger');rod('Phalanx',(0,0,0),(6,0,0),1.25,skin,o);ball('Knuckle',(6,0,0),(1.25,)*3,skin,o);q=empty('Tip');rod('Tip',(0,0,0),(5,0,0),1.18,skin,q);ball('Pad',(5,0,0),(1.18,)*3,skin,q);fingers.append((o,q))
thumb=empty('Thumb');rod('Thumb',(0,0,0),(7,0,0),1.8,skin,thumb)
b.ops.object.camera_add();cam=b.context.object;S.camera=cam;cam.data.clip_end=35000;cam.data.lens=30.5
def e(a,b):
 x=min(1,max(0,(f-a)/(b-a)));return x*x*(3-2*x)
def rot(x,y,z,a):return V((x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z))
for f in range(1,101):
 turn=e(22,51);walk=e(33,88);a=turn*pi/2
 y=9*e(29,50)+61*walk
 x=-184+2.6*sin((f-43)*pi/14)*sin(pi*e(29,93))
 base=V((x,y,-2.6*sin(pi*e(26,52))+1.5*sin((f-45)*pi/7)*sin(pi*walk)))
 lean=.07*(1-e(14,32))
 key(T,base+V((-3*(1-turn),0,0)),(0,lean,a))
 key(head,(5,0,166),(0,.22+.18*e(62,95),1.54*e(13,40)-a))
 for k in [-1,1]:
  steps=[(26,40,(-194,16,1.23)),(54,68,(-194,56,pi/2)),(82,95,(-194,73,pi/2))] if k==1 else [(40,54,(-174,34,pi/2)),(68,82,(-174,76,pi/2))]
  pos=V((-184-12*k,9*k,0));lift=0
  for i,j,goal in steps:
   w=e(i,j);pos=pos.lerp(V(goal),w);lift+=8*sin(pi*w)
  boot,thigh,shin=legs[k];foot=V((pos.x,pos.y,lift));key(boot,foot,(0,0,pos.z))
  hip=base+rot(0,k*9,89,a);ankle=foot+V((0,0,10));knee=joint(hip,ankle,42,40,rot(1,.15*k,0,pos.z))
  align(thigh,hip,knee);align(shin,knee,ankle)
  U,L,P=arms[k];A=base+V((-3*(1-turn),0,0))+rot(144*sin(lean),k*19,144*cos(lean),a)
  swing=12*cos((f-40)*pi/14)*sin(pi*e(27,95))*k
  w=e(14,34) if k<0 else 1
  W=(H+V((-8.5-9*e(13,21),0,-2.5))).lerp(A+rot(swing+3,7*k,-58,a),w)
  J=joint(A,W,34,29,rot(-.8,.22*k,-1,a));align(U,A,J);align(L,J,W);key(P,W,(0,1.4*w,a))
  if k==-1:
   spread=e(5,13)*(1-e(28,38))
   def local(u,v,z):return W+rot(u*cos(1.4*w)+z*sin(1.4*w),v,z*cos(1.4*w)-u*sin(1.4*w),a)
   for j,(o,q) in enumerate(fingers):
    z=5.8-j*2.35;h=local(4,-3.6,z);m=h+(local(10,-5.1,z+spread*6)-h).normalized()*6;tip=m+rot(4*cos(1.4*w)+spread*3,3.4-4*spread,4*spread-4*sin(1.4*w),a)
    alignx=lambda obj,A,B:key(obj,A,(B-A).to_track_quat('X','Z').to_euler())
    alignx(o,h,m);alignx(q,m,tip)
   alignx(thumb,local(3,2,0),local(10,4+spread*3,0))
 d=e(14,95);c=V((-142-334*d,-333+257*d,163+193*d));look=V((-142-25*d,0+68*d,96-16*d))
 key(cam,c,(look-c).to_track_quat('-Z','Y').to_euler())
S.frame_set(1)
S.render.filepath="//f";S.render.image_settings.file_format='PNG'
b.ops.wm.save_as_mainfile(filepath=str(D/'Watch.blend'))
for f in ([1,16,48,96] if 'test' in sys.argv else [1,16,48,96]+[i for i in range(1,101) if i not in (1,16,48,96)]):
 S.frame_set(f);S.render.filepath=str(D/f'f{f:03d}.png');b.ops.render.render(write_still=True)

