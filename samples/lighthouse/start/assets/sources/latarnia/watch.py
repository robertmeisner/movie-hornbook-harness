from PIL import Image,ImageDraw,ImageFont
from math import *
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
ink='#102938'; sea='#235468'; mint='#88d6cb'; gold='#ffbd48'; white='#f4edd7'; skin='#f19864'
def start(w,h):
 global im,d
 im=Image.new('RGB',(w,h),ink);d=ImageDraw.Draw(im)
def box(b,c):d.rectangle(b,c)
def line(a,c,w=3):d.line(a,c,w,joint='curve')
def dot(p,r,c):x,y=p;d.ellipse((x-r,y-r,x+r,y+r),c)
def label(x,y,s,c=white,n=19):d.text((x,y),s,c,ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',n))
def P(x,y):return 520+2*x,540+2*y
start(1040,1080)
label(40,18,'01    /    LANTERN DECK      +      ESTIMATES IN CM',gold,24)
box((*P(-235,-215),*P(235,215)),sea)
route=[(-184,140),(-184,0),(-184,-135),(140,-135),(140,140),(-184,140)]
for a,b in zip(route,route[1:]):
 for i in range(321):
  x,y=[u+(v-u)*i/320 for u,v in zip(a,b)]
  assert min(235-abs(x),215-abs(y),hypot(x,y)-68,hypot(max(abs(x+128)-23,0),max(abs(y+20)-16,0)))>=30
  dot(P(x,y),60,'#437e89')
line([P(*a) for a in route],mint,3)
for p in route:dot(P(*p),6,white)
dot(P(0,0),136,ink);dot(P(0,0),100,sea)
label(455,516,'LENS  Ø136');label(455,547,'BASE  Ø100')
box((*P(-224,100),*P(-144,180)),ink);label(85,805,'HATCH 80²',gold)
dot(P(-184,0),60,mint);label(104,528,'KEEPER',ink)
box((*P(-151,-36),*P(-105,-4)),gold)
box((*P(-144,-33),*P(-112,-7)),ink)
line([P(-138,-20),P(-109,-20)],skin,8)
label(223,407,'MOUNT + SWING');label(325,216,'60 WIDE    /    WALK LOOP')
label(50,991,'470 × 430    /    2 px per cm      •      3 cm to reserved envelope at station')
line([(50,1040),(250,1040)],mint,5);label(270,1028,'1 m')
im.save('plan.png')
def ease(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
frames=[]
for i in range(100):
 t=i/20;g=ease((t-.45)/.8);a=radians(24-36*ease((t-1.6)/1.8));lit=ease((t-3.6)/.55)
 start(900,600)
 box((0,66,900,520),sea)
 for j in range(24):line([(0,330+j*8),(900,330+j*8)],'#37697a',4)
 for x in [20,342,858]:box((x,65,x+12,520),ink)
 for y in [74,384,509]:box((0,y,900,y+10),ink)
 if lit:
  for r in range(260,100,-4):dot((590,232),r,tuple(int(b+(e-b)*lit*(260-r)/160) for b,e in zip((35,84,104),(255,185,61))))
 box((490,384,690,519),ink);box((507,390,673,500),sea)
 for x in range(520,675,24):line([(x,394),(x,499)],ink,5)
 for j in range(15):
  y=98+j*19;w=136-abs(7-j)**2
  box((590-w,y,590+w,y+17),ink)
  box((595-w,y+2,585+w,y+14),tuple(int(b+(e-b)*lit) for b,e in zip((87,158,168),(255,225,120))))
  line([(610-w,y+3),(570+w,y+3)],white,2)
 for y in [87,379]:box((450,y,730,y+12),ink)
 if lit:dot((590,239),int(53*lit),'#fffbd5')
 # elevation, origin lens axis at floor
 def E(x,z):return 590+2*x,520-2*z
 B=E(-128,83);H=E(-128+47*sin(a),83+47*cos(a))
 box((302,508,366,519),mint)
 for x in [310,358]:box((x-4,501,x+4,508),gold);line([(x,509),(x,528)],gold,3)
 d.polygon([(313,508),(326,354),(342,354),(355,508)],ink)
 line([B,H],ink,13);line([B,H],mint,4);dot(B,17,ink);dot(B,7,gold)
 bg=im.copy()
 for x in [217,268]:
  line([(246,346),(x,442),(x,504)],ink,32);box((x-16,496,x+30,519),ink)
 d.polygon([(210,215),(270,218),(281,369),(194,369)],gold)
 box((229,185,260,223),skin);dot((249,186),26,skin);dot((273,190),6,skin)
 box((224,192,243,210),ink);dot((262,184),3,ink)
 dot((242,165),25,ink);box((214,158,281,175),ink)
 line([(211,223),(200,290),(213,336)],'#ce7931',24)
 bg.paste(im.crop((180,135,301,520)),(160,135));im=bg;d=ImageDraw.Draw(im)
 S=E(-176,144);x,y=H;W=(x-17,y+5)
 dx,dy=W[0]-S[0],W[1]-S[1];l=hypot(dx,dy)
 u=(68**2-58**2+l*l)/(2*l);v=sqrt(68**2-u*u)
 J=(S[0]+(dx*u-dy*v)/l,S[1]+(dy*u+dx*v)/l)
 assert abs(dist(H,W)-hypot(17,5))<1e-6 and abs(dist(B,H)-94)<1e-6 and (a==radians(24) or g==1)
 assert abs(dist(J,S)-68)<1e-6 and abs(dist(J,W)-58)<1e-6
 for c,w in [(ink,32),(gold,24)]:
  line([S,J,W],c,w);dot(J,w/2,c);dot(S,w/2,c)
 line([J,W],ink,21)
 def grip(x,y,k):
  def pt(u,v):return x+k*u,y+k*v
  dot(pt(-10,1),10*k,skin);dot((x,y),9*k,mint);dot((x,y),7*k,ink)
  for j in range(4):
   h=-8+j*5
   pts=[pt(-11,h),pt(-2+3*g,h-(1-g)*10),pt(10-4*g,h-(1-g)*16+g*2)]
   line(pts,ink,5*k);line(pts,skin,3*k)
  line([pt(-13,6),pt(-6,10),pt(1,8-g*5)],white,4*k)
 grip(x,y,1)
 dot((106,171),86,ink);line([(106,179),(106-40*sin(a),179+40*cos(a))],mint,10);grip(106,179,3);label(68,226,'HAND  ×3',mint,15)
 label(24,18,'NIGHT WATCH    /    01',mint,23);label(726,18,f'{t:05.2f}  SEC')
 label(25,541,'01    CLOSE' if t<1.6 else '02    PULL' if t<3.6 else '03    IGNITE',gold,23)
 label(291,543,'2 ANCHORS',mint,15);line([(24,582),(24+850*i/99,582)],gold,4)
 frames.append(im)
frames[0].save('watch.gif',save_all=True,append_images=frames[1:],duration=50,loop=0,disposal=2)
f=Image.open('watch.gif');ms=0;sheet=Image.new('RGB',(900,900))
for j in range(f.n_frames):
 f.seek(j);f.load()
 for n,m in enumerate([0,1050,1500,2500,3400,4400]):
  if ms<=m<ms+f.info['duration']:sheet.paste(f.convert('RGB').resize((450,300)),(450*(n%2),300*(n//2)))
 ms+=f.info['duration']
assert ms==5000
sheet.save('inspection.png');print(f.n_frames,ms)



