# Blender 5.3 -b --factory-startup -P powrot.py
# powrot / local study. plan.png metres +Y north, watch.gif frame 99.
# Assumed left hand (depth), turn on two steps, stop short of hatch.
import bpy as b, os
from math import *
from mathutils import Vector as V
D=os.path.dirname(os.path.abspath(__file__))
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='BLENDER_WORKBENCH'
sh=s.display.shading
sh.color_type='OBJECT';sh.show_specular_highlight=False
s.display.render_aa='FXAA'
s.view_settings.view_transform='Standard'
s.render.resolution_x=800;s.render.resolution_y=480;s.render.resolution_percentage=100
s.render.fps=20;s.frame_end=86
s.world=b.data.worlds.new('Night');s.world.color=(.012,.045,.085)
ink=(.013,.046,.078); mint=(.21,.72,.68);gold=(1,.46,.045);skin=(.92,.34,.14);sea=(.035,.16,.22);white=(1,1,1)
objects={}
def obj(n,p,sc,c,r=(0,0,0),kind='box'):
 if n not in objects:
  if kind=='box':b.ops.mesh.primitive_cube_add(size=2)
  elif kind=='ball':b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12)
  else:b.ops.mesh.primitive_cylinder_add(vertices=kind)
  o=objects[n]=b.context.object;o.name=n;o.color=(*c,1)
 o=objects[n];o.location=p;o.scale=sc;o.rotation_euler=r
 if frame:
  for k in ('location','rotation_euler'):o.keyframe_insert(data_path=k,frame=frame)
 return o
def disc(n,p,a,h,c):return obj(n,p,(a,a,h/2),c,kind=48)
def ball(n,p,a,c):return obj(n,p,(a,)*3,c,kind='ball')
def rod(n,p,q,a,c):
 d=V(q)-V(p);obj(n,(V(p)+V(q))/2,(a,a,d.length/2),c,d.to_track_quat('Z','Y').to_euler(),16)
frame=0
# South and west glass omitted for cutaway camera
for i in range(20):obj('Deck'+str(i),(-2.2325+i*.235,0,-.045),(.1165,2.15,.045),(.067,.202,.24))
for i in range(7):
 obj('Window'+str(i),(-2.35+i*.783,2.15,1.35),(.027,.03,1.35),ink)
 obj('East'+str(i),(2.35,-2.15+i*.716,1.35),(.03,.03,1.35),ink)
for z in (.08,.68,2.57):
 obj('Rail'+str(z),(0,2.15,z),(2.35,.04,.034),ink)
 obj('RailE'+str(z),(2.35,0,z),(.04,2.15,.034),ink)
obj('Ocean',(0,0,-5),(90,90,.1),sea)
for i in range(65):obj('Surf'+str(i),(12*sin(i*78),4+i*.44,-4.88),(.8,.048,.01),(.09,.31,.39))
obj('Hatch',(-1.84,-1.4,.001),(.4,.4,.001),ink)
obj('Seal',(-1.84,-1.4,.003),(.374,.374,.001),mint)
obj('Lid',(-1.84,-1.4,.005),(.36,.36,.001),(.022,.078,.115))
obj('Triangle',(-1.84,-1.4,.007),(.3,.3,.001),white,(0,0,pi/2),3)
for i in (-1,1):obj('Hinge'+str(i),(-2.217,-1.4+i*.23,.01),(.022,.064,.01),gold)
disc('Plinth',(0,0,.33),.5,.66,ink)
for i in range(24):disc('Rib'+str(i),(.49*cos(i*pi/12),.49*sin(i*pi/12),.33),.016,.61,sea)
for i in range(15):
 z=.755+i*.094;r=.68-.0049*(7-i)**2
 disc('Glass'+str(i),(0,0,z),r,.081,(1.7,1.18,.27))
 disc('Light'+str(i),(0,0,z+.02),r+.002,.034,(2,2,1.1))
 disc('Rim'+str(i),(0,0,z-.045),r,.009,ink)
for z in (.67,2.14):disc('Cap'+str(z),(0,0,z),.68,.065,ink)
P=V((-1.28,.2,.83));H=P+V((-.47*sin(pi/15),0,.47*cos(pi/15)))
obj('Mount',(-1.28,.2,.03),(.16,.13,.03),mint)
disc('Post',(-1.28,.2,.43),.078,.8,ink)
rod('Lever',P,H,.029,mint);ball('Axis',P,.087,gold);ball('Grip',H,.054,ink)
b.ops.object.camera_add();cam=s.camera=b.context.object;cam.data.lens=33
def ease(t):
 t=max(0,min(t,1));return t*t*(3-2*t)
def limb(n,a,bend,end,l,m,w,c):
 d=end-a;u=d.normalized();x=(l*l-m*m+d.length_squared)/(2*d.length)
 assert d.length<l+m+.0001,(n,frame,d.length)
 j=a+x*u+(bend-u*bend.dot(u)).normalized()*sqrt(max(0,l*l-x*x))
 rod(n+'A',a,j,w,c);rod(n+'B',j,end,w*.93,c);ball(n+'J',j,w,c)
Z=V((0,0,1))
for frame in range(1,87):
 f=frame-1;t=ease((f-16)/20);ang=-pi/2*t
 F=V((cos(ang),sin(ang),0));L=Z.cross(F)
 feet=[]
 for side in (-1,1):
  n=str(side);p=V((-1.84+.12*side,.105*side,.081));yaw=0
  for start,y in ([(16,-.09),(36,-.51),(56,-.83)] if side==-1 else [(26,-.25),(46,-.72)]):
   u=ease((f-start)/10);p=p.lerp(V((-1.84+.115*side,y,.081)),u)+Z*.09*sin(pi*u);yaw+=( -pi/2-yaw)*u
  feet.append(p);obj('Boot'+n,p+V((.037*cos(yaw),.037*sin(yaw),-.015)),(.122,.066,.066),ink,(0,0,yaw))
 C=(feet[0]+feet[1])/2;C.z=.88+.012*sin(f*pi/5)*float(16<f<66)
 R=(0,0,ang)
 obj('Oilskin',C+.28*Z,(.185,.235,.391),gold,R,'ball')
 disc('Hem',C-.016*Z,.224,.103,gold)
 head=C+.766*Z+.045*F
 ball('Head',head,.138,skin);ball('Nose',head+.132*F,.036,skin)
 ball('Cap',head+.105*Z,.147,ink);disc('Visor',head+.055*Z+.046*F,.164,.037,ink)
 for side in (-1,1):
  n=str(side);ball('Eye'+n,head+.122*F+.057*side*L+.015*Z,.015,ink)
  limb('Leg'+n,C+.103*side*L,F,feet[(side+1)//2],.425,.416,.079,ink)
  A=C+.55*Z+.19*side*L+.045*F
  swing=.12*sin((f-36)*pi/10)*side if 36<f<66 else 0
  W=A-.568*Z+.065*side*L+swing*F
  if side==1:W=(H-V((.08,0,.02))).lerp(W,ease((f-6)/10))
  limb('Arm'+n,A,-F-Z*.8,W,.34,.29,.069,gold)
  hand=W+.075*F*(1-ease((f-6)/10)) if side==1 else W
  ball('Hand'+n,hand,.067,skin)
  if side==1:
   for j in (-1,1):ball('Finger'+str(j),hand+j*Z*(.046+.021*ease(f/6))+.031*F,.025,skin)
 u=ease((f-5)/66)
 cam.location=V((-1.02,-4.08,1.65)).lerp(V((-4.55,-1.85,3.54)),u)
 aim=V((-.95,0,1.04)).lerp(V((-1.57,-.78,.65)),u)
 cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
 for k in ('location','rotation_euler'):cam.keyframe_insert(data_path=k,frame=frame)
b.context.preferences.filepaths.save_version=0;s.frame_set(1);s.render.filepath='//frames/'
b.ops.wm.save_as_mainfile(filepath=D+'/powrot.blend')
for i in [1,38,86]+[j for j in range(1,87) if j not in (1,38,86)]:
 s.frame_set(i);s.render.filepath=D+'/frames/%03d.png'%i;b.ops.render.render(write_still=True)

b.ops.object.camera_add(location=(-1.42,-.36,4.6))
s.camera=b.context.object
for i in [1,26,38,86]:
 s.frame_set(i);s.render.filepath=D+'/top%d.png'%i;b.ops.render.render(write_still=True)
