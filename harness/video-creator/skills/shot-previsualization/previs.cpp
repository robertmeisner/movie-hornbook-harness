// A six-second harbour rehearsal. C++17, packed RGB24, 24 frames per second.
// Units are metres. +x points right, +y up, +z away from the level camera.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

constexpr int W=384, H=216, intro=48, action=48, ending=48;
constexpr int total=intro+action+ending;
constexpr double cameraTravel=0.85, pivotX=-0.48;
struct Point { double x,y,z; };
struct Colour { double r,g,b; };
constexpr Colour coat{20,55,72}, ink{14,30,48}, warm{255,164,64}, lamp{255,245,177};
std::vector<unsigned char> pixels(W*H*3);

double ease(double t) {
    t=std::clamp(t,0.0,1.0);
    return t*t*(3-2*t);
}
Colour mix(Colour a,Colour b,double t) {
    return {a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};
}
void dot(int x,int y,Colour c) {
    if (x<0 || x>=W || y<0 || y>=H) return;
    auto p=pixels.data()+3*(y*W+x);
    p[0]=static_cast<unsigned char>(c.r);
    p[1]=static_cast<unsigned char>(c.g);
    p[2]=static_cast<unsigned char>(c.b);
}
void disc(double x,double y,double radius,Colour c) {
    for (int j=int(y-radius); j<=y+radius; ++j)
        for (int i=int(x-radius); i<=x+radius; ++i)
            if ((i-x)*(i-x)+(j-y)*(j-y)<=radius*radius) dot(i,j,c);
}

// A level perspective camera with adjustable framing. Draw far objects first.
// The projected z component stores the local scale in pixels per metre.
struct Camera {
    double x,y,distance,lens,centre,horizon;
    Point project(Point p) const {
        double s=lens/(distance+p.z);
        return {centre+(p.x-x)*s,horizon+(y-p.y)*s,s};
    }
    void ball(Point p,double radius,Colour c) const {
        auto q=project(p);
        disc(q.x,q.y,radius*q.z,c);
    }
    void rod(Point a,Point b,double radius,Colour c) const {
        auto p=project(a), q=project(b);
        int n=1+int(std::hypot(q.x-p.x,q.y-p.y));
        for (int i=0; i<=n; ++i) {
            double u=double(i)/n;
            disc(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,(p.z+(q.z-p.z)*u)*radius,c);
        }
    }
};
Camera camera(int f) {
    if (f<intro) {
        double t=ease(double(f)/(intro-1));
        return {-0.45+cameraTravel*t,1.18,4.6-0.8*t,338,164+32*t,94};
    }
    if (f<intro+action) {
        double t=ease(double(f-intro)/(action-1));
        return {-0.24+0.05*t,1.20,1.54-0.18*t,380,271,103};
    }
    double t=ease(double(f-intro-action)/(ending-1));
    return {1.7+0.65*t,1.36,3.8-1.6*t,398+50*t,196-85*t,103+22*t};
}

void harbour(Camera c,int f,double light) {
    Point beacon=c.project({5.6,4.2,13});
    Point sun=c.project({-28,10,75});
    double sweep=0.22*std::sin((f-intro-36)*0.064);
    for (int y=0; y<H; ++y) for (int x=0; x<W; ++x) {
        double lon=(x-c.centre)/c.lens;
        double h=c.horizon-y;
        Colour col=mix({50,74,119},{255,161,120},ease(1-h/123));
        if (std::hypot(x-sun.x,y-sun.y)<0.043*c.lens) col={255,220,150};
        // Two receding headlands and a water plane with moving wave crests.
        for (int layer=0; layer<2; ++layer) {
            double a=lon+c.x/(40-15*layer)+layer;
            double hill=0.052+0.027*std::sin(17*a)+0.009*std::cos(45*a)+0.003*std::sin(160*a);
            if (h<c.lens*hill/(1+layer)) col=layer?Colour{59,68,95}:Colour{146,99,113};
        }
        if (h<0) {
            double depth=(c.y+0.5)*c.lens/(-h);
            double across=c.x+depth*lon;
            double wave=std::sin(depth*11+across*0.8-f*0.095)+0.5*std::cos(across*2+depth*6+f*0.06);
            col=mix({84,111,132},{16,41,68},ease(-h/100+wave*0.19));
            if (wave>0.86) col=mix(col,{255,174,113},0.58*ease(1-std::abs(x-sun.x)/60));
            if (wave>0.58 && depth<13+c.distance)
                col=mix(col,lamp,light*0.82*ease(1-std::abs(x-beacon.x-wave*5)/32));
        }
        double dx=beacon.x-x;
        if (dx>0 && h>0) {
            double edge=std::abs(y-beacon.y-sweep*dx)/(2+dx*0.115);
            col=mix(col,lamp,0.83*light*ease(1-dx/280)*ease(1.7-1.7*edge));
        }
        col=mix(col,warm,0.7*light*ease(1-std::hypot(x-beacon.x,y-beacon.y)/34));
        dot(x,y,col);
    }
    c.rod({3,-0.47,13},{9,-0.47,13},0.34,ink);
    for (int i=0; i<5; ++i) {
        double x=3.7+i*0.42;
        c.rod({x,-0.25,13},{x,0.12+0.09*(i%3),13},0.23,coat);
        c.ball({x,0.06,13},0.055,warm);
    }
    for (int i=0; i<=80; ++i) {
        double t=i/80.0;
        c.ball({5.6,-0.12+3.68*t,13},0.55-0.22*t,
               (i/20)%2 ? Colour{174,72,61}:Colour{236,185,141});
    }
    c.rod({5,3.8,13},{6.2,3.8,13},0.08,ink);
    c.rod({5.6,4,13},{5.6,4.42,13},0.32,ink);
    c.rod({5.6,4.62,13},{5.6,5.05,13},0.045,ink);
    c.ball({5.6,4.2,13},0.25,mix({68,84,98},lamp,light));
}

void foreground(Camera c,int f,double pull) {
    // Planks converge in depth. The rail is behind the standing figure.
    for (int i=0; i<=12; ++i) {
        double z=1.6-i*0.19;
        c.rod({-2.7,-0.085,z},{0.37,-0.085,z},0.105,i%2?coat:Colour{38,64,78});
    }
    for (double x : {-2.2,-1.6,0.11}) c.rod({x,0,1.5},{x,0.59,1.5},0.043,ink);
    c.rod({-2.2,0.54,1.5},{0.11,0.54,1.5},0.022,ink);
    c.rod({pivotX,0,0},{pivotX,0.84,0},0.082,ink);
    c.rod({pivotX-0.11,0.85,0},{pivotX+0.11,0.85,0},0.063,coat);
    Point pivot{pivotX,0.91,0};
    double angle=0.51-1.02*pull;
    Point grip{pivotX+0.38*std::sin(angle),0.91+0.38*std::cos(angle),0};
    c.rod(pivot,grip,0.024,ink);
    c.ball(pivot,0.046,warm);
    c.ball(grip,0.068,warm);

    double beat=(f-intro)*48.0/action;
    double reach=ease((beat-6)/11)*(1-ease((beat-43)/12));
    Point shoulder{-0.98+reach*0.12,1.41-0.035*reach,0};
    Point hip{-1.0,0.89,0};
    for (double side : {-1.0,1.0}) {
        Point ankle{-1.0+side*0.17,0.07,0};
        c.rod(hip,ankle,0.068,ink);
        c.rod(ankle,{ankle.x+0.12,0.055,0},0.056,ink);
    }
    c.rod(hip,shoulder,0.145,coat);
    c.ball({shoulder.x+0.04,shoulder.y+0.21,0},0.123,ink);
    c.ball({shoulder.x+0.14,shoulder.y+0.21,0},0.044,ink);
    c.rod({shoulder.x-0.07,shoulder.y+0.31,0},{shoulder.x+0.10,shoulder.y+0.31,0},0.047,warm);
    c.rod({shoulder.x-0.10,shoulder.y+0.08,0},{shoulder.x+0.10,shoulder.y+0.08,0},0.042,warm);

    // Equal-length arm segments. The elbow bends down and back as the lever turns.
    Point hand{-0.81+(grip.x+0.81)*reach,0.94+(grip.y-0.94)*reach,0};
    double dx=hand.x-shoulder.x, dy=hand.y-shoulder.y;
    double length=std::hypot(dx,dy);
    double bend=std::sqrt(std::max(0.0,0.32*0.32-length*length/4))/length;
    Point elbow{shoulder.x+dx/2+dy*bend,shoulder.y+dy/2-dx*bend,0};
    c.rod(shoulder,elbow,0.066,ink);
    c.rod(elbow,hand,0.048,ink);
    c.ball(hand,0.055,{94,200,189});
}

void frame(int f) {
    Camera c=camera(f);
    double progress=((f-intro)*48.0/action-17)/19;
    double pull=ease(progress);
    harbour(c,f,progress>1 ? 1.0 : 0.0);
    foreground(c,f,pull);
}

int main(int argc,char** argv) {
    if (argc<2 || argc>4) {
        std::fprintf(stderr,"usage: previs OUTPUT.rgb [keys|full|frame N]\n");
        return 2;
    }
    std::string mode=argc>2 ? argv[2] : "full";
    std::vector<int> frames;
    if (mode=="keys" && argc==3) frames={intro/2,intro+action/2,intro+action+ending/2};
    else if (mode=="frame" && argc==4) {
        char* end=nullptr;
        long n=std::strtol(argv[3],&end,10);
        if (!*argv[3] || *end || n<0 || n>=total) return 2;
        frames.push_back(int(n));
    } else if (mode=="full" && argc<=3) {
        for (int n=0; n<total; ++n) frames.push_back(n);
    } else return 2;
    FILE* out=std::fopen(argv[1],"wbx");
    if (!out) { std::perror("fresh output"); return 1; }
    for (int n : frames) {
        frame(n);
        if (std::fwrite(pixels.data(),1,pixels.size(),out)!=pixels.size()) {
            std::fclose(out);
            return 1;
        }
    }
    return std::fclose(out)!=0;
}
