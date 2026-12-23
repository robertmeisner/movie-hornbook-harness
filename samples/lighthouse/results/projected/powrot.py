"""Nocna wachta / 02. python powrot.py (Pillow, PyAV). Centymetry wg watch.py.
0–0.6 puszczenie, 0.5–1.5 obrót, 1.4–3.5 kroki, 3.5–4.5 pauza.
Kamera wirtualna poza przekrojem ścian. Przybliżone bryły i ruch."""
from math import *
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import av
root=Path(__file__).parent
fps=24
ink='#091f30'; brass='#e69a38'; gold='#ffbd43'; skin='#ed905e'
def ease(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)
def frame(n):
    t=n/fps
    u=ease((t-.1)/3.7)
    a=radians(8+49*u); b=radians(17+24*u)
    C,S=cos(a),sin(a)
    im=Image.new('RGB',(1920,1080),'#163c54')
    d=ImageDraw.Draw(im)
    def P(p):
        x,y,z=p;x+=108+30*u;y-=65+13*u;z-=78-14*u
        h=x*S+y*C
        k=2030/(560-h*cos(b)-z*sin(b))
        return round(960+k*(x*C-y*S)),round(540+k*(h*sin(b)-z*cos(b)))
    def poly(ps,c):d.polygon(list(map(P,ps)),c)
    def line(ps,c,w):d.line(list(map(P,ps)),c,round(w*3.9),joint='curve')
    def dot(p,r,c):
        x,y=P(p);q=r*3.9
        d.ellipse((x-q,y-q,x+q,y+q),c)
    def rect(x,y,X,Y,z,c):poly([(x,y,z),(X,y,z),(X,Y,z),(x,Y,z)],c)
    def ring(x,y,z,r,ry=None):
        return [(x+r*cos(i*pi/32),y+(ry or r)*sin(i*pi/32),z) for i in range(64)]
    def drum(x,y,z,Z,r,c,top):
        pts=ring(x,y,z,r)+ring(x,y,Z,r)
        # convex hull in screen space
        pp=sorted(set(map(P,pts)))
        def half(seq):
            out=[]
            for X,Y in seq:
                while len(out)>1:
                    (l,m),(j,k)=out[-2:]
                    if (j-l)*(Y-m)>(k-m)*(X-l):break
                    out.pop()
                out.append((X,Y))
            return out[:-1]
        d.polygon(half(pp)+half(pp[::-1]),c)
        poly(pts[64:],top)
    # Sea and glazed enclosure
    for j in range(80):
        y=190+j*12
        for x in range(-20,1920,210):
            l=x+(j*73)%170
            d.line((l,y,l+35+j%6*13,y),'#29566b',3)
    for A,B in [((-235,215),(-235,-215)),((-235,-215),(235,-215))]:
        for z in [4,52,207,230]:line([(*A,z),(*B,z)],ink,5)
        for i in range(6):
            x,y=[l+(r-l)*i/5 for l,r in zip(A,B)]
            line([(x,y,0),(x,y,240)],ink,5)
            line([(x,y,0),(x,y,240)],'#427084',1)
    rect(-235,-215,235,215,0,'#345565')
    for x in range(-230,235,23):line([(x,-215,0),(x,215,0)],'#284657',.6)
    for x in [-214,-154]:
        for y in range(-140,99,19):line([(x,y,0),(x,y+9,0)],'#89bdb5',1)
    for r,c in [(40,ink),(38,'#ce9142'),(36,'#102b3b'),(32,'#214353')]:
        rect(-184-r,140-r,-184+r,140+r,0,c)
    poly([(-184,116,0),(-210,159,0),(-158,159,0)],'white')
    for x in [-217,-151]:
        for y in [107,173]:poly(ring(x,y,0,1.5),'#d8c49a')
    # Mechanism locked at -12 degrees
    rect(-151,-36,-105,-4,0,ink)
    drum(-128,-20,0,8,15,brass,gold)
    drum(-128,-20,8,83,10,ink,'#477081')
    H=(-128-47*sin(radians(12)),-20,83+47*cos(radians(12)))
    B=(-128,-20,83)
    line([B,H],ink,7);line([B,H],'#8bcfc5',3)
    dot(B,7,ink);dot(B,4,gold);dot(H,5,ink);dot(H,3,brass)
    # Alternating planted feet
    steps=[ease((t-1.42-i*.67)/.67) for i in range(3)]
    feet=[34*steps[0]+35*steps[2],69*steps[1]]
    y=sum(feet)/2
    turn=ease((t-.52)/.92)*pi/2
    f,g=cos(turn),sin(turn)
    lift=[sin(pi*steps[0])+sin(pi*steps[2]),sin(pi*steps[1])]
    bob=2*sum(lift)
    def local(q,w,z):return (-184+q*f-w*g,y+q*g+w*f,z+bob)
    poly(ring(-184,y,0,26,17),'#233e4a')
    def limb(ps,w,c):
        line(ps,c,w)
        for p in ps:dot(p,w/2,c)
    for i,s in enumerate([1,-1]):
        pivot=ease((t-.52-i*.44)/.46)
        angle=pivot*pi/2
        foot=(-184-s*10*sin(angle),feet[i]+s*10*cos(angle),6+8*lift[i]+4*sin(pi*pivot))
        toe=(foot[0]+12*cos(angle),foot[1]+12*sin(angle),foot[2])
        assert toe[1]+6<100
        knee=local((feet[i]-y)*.5+10*lift[i],10*s,44)
        limb([local(0,9*s,82),knee,foot],14,ink)
        limb([foot,toe],12,'#071927')
    def arm(s):
        swing=(feet[0]-feet[1])*.38*s
        elbow=local(-5+swing*.6,21*s,114)
        hand=local(5+swing,21*s,88)
        if s<0:
            release=ease(t/.65)
            def blend(p,q):return tuple(l+(r-l)*release for l,r in zip(p,q))
            hand=blend(H,hand);elbow=blend((-169,-20,112),elbow)
        sh=local(0,17*s,142)
        limb([sh,elbow,hand],15,ink)
        limb([sh,elbow,hand],11,gold if s<0 else brass)
        dot(hand,6,skin)
    arm(-1 if cos(a+turn)>0 else 1)
    drum(-184,y,77+bob,143+bob,19,brass,gold)
    drum(-184,y,77+bob,84+bob,21,gold,gold)
    limb([local(4,0,90),local(4,0,137)],29,gold)
    drum(-184,y,141+bob,150+bob,16,ink,'#244553')
    dot(local(1,0,161),13,skin);dot(local(13,0,160),3,skin)
    dot(local(11,-6,163),1.4,ink)
    drum(-184,y,168+bob,178+bob,14,ink,"#193448")
    limb([local(1,0,170),local(16,0,170)],5,ink)
    arm(1 if cos(a+turn)>0 else -1)
    # Fresnel lens
    drum(0,0,0,65,50,ink,'#567783')
    for j in range(13):
        v=j*pi/12-a
        x1,y1=50*cos(v),50*sin(v)
        line([(x1,y1,2),(x1,y1,64)],'#355564',3)
    drum(0,0,64,69,68,ink,'#987142')
    for j in range(15):
        z=70+j*9.5;r=68-.5*(7-j)**2
        drum(0,0,z,z+8,r,'#ffd56a','#fff3b1')
    drum(0,0,213,218,68,ink,'#315265')
    glow=Image.new('RGB',im.size)
    ImageDraw.Draw(glow).polygon([P(p) for p in ring(0,0,144,76)],'#784615')
    from PIL import ImageChops
    return ImageChops.add(im,glow.filter(ImageFilter.GaussianBlur(105))).resize((960,540),Image.Resampling.LANCZOS)
if __name__=='__main__':
    with av.open(str(root/'powrot.mp4'),'w') as out:
        stream=out.add_stream('libx264',rate=fps)
        stream.width,stream.height=960,540
        stream.pix_fmt='yuv420p';stream.options={'crf':'16'}
        for n in range(108):
            for packet in stream.encode(av.VideoFrame.from_image(frame(n))):out.mux(packet)
        for packet in stream.encode():out.mux(packet)

