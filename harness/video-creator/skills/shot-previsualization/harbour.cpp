// Two storyboard panels in drawing order. Coordinates start at the upper left.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>

constexpr int W=384,H=216;
using Ink=unsigned;
constexpr Ink black=0x0c1929, red=0xd43d34, white=0xffeed3, gold=0xffbe56;
unsigned char rgb[H][W][3];

void span(int y,int a,int b,Ink c) {
    if (y<0 || y>=H) return;
    for (int x=std::max(a,0); x<std::min(b,W); ++x) {
        auto p=rgb[y][x];
        p[0]=c>>16; p[1]=c>>8; p[2]=c;
    }
}
// Horizontal edges [a,b) and [c,d) at heights top and bottom.
void slab(int top,int a,int b,int bottom,int c,int d,Ink colour) {
    for (int y=top; y<bottom; ++y)
        span(y,a+(c-a)*(y-top)/(bottom-top),b+(d-b)*(y-top)/(bottom-top),colour);
}
void box(int x,int y,int w,int h,Ink colour) {
    slab(y,x,x+w,y+h,x,x+w,colour);
}
void tower(int x,bool lit,double t) {
    slab(102,x-27,x+22,135,x-80,x+90,black);
    slab(48,x-9,x+9,107,x-15,x+15,lit?0xf9cb92:0x9ca8af);
    slab(60,x-10,x+10,70,x-11,x+11,red);
    slab(83,x-13,x+13,94,x-14,x+14,red);
    box(x-3,96,6,11,black);
    box(x-14,45,28,5,black);
    box(x-10,32,20,13,black);
    slab(21,x-1,x+1,33,x-15,x+15,black);
    if (lit) {
        for (int i=x+8;i<W;++i) {
            int r=4+(i-x)/12;
            box(i,39-r+int((i-x)*0.065*std::sin(1.7*t)),1,2*r,gold);
        }
        box(x-7,33,15,12,0xfffcba);
    }
}
// Local origin at the stern, on the waterline.
void boat(int x,int y,int s) {
    auto rect=[=](int a,int b,int w,int h,Ink c) {
        box(x+a*s,y-b*s,w*s,h*s,c);
    };
    rect(30,67,2,54,black);
    rect(21,54,20,2,black);
    slab(y-66*s,x+18*s,x+30*s,y-60*s,x+30*s,x+30*s,red);
    rect(38,39,29,25,white);
    rect(35,42,35,4,black);
    for (int i=41;i<65;i+=9) rect(i,35,6,10,black);
    rect(7,25,3,11,black);
    rect(6,26,21,2,black);
    rect(0,19,90,4,black);
    slab(y-16*s,x,x+90*s,y,x+8*s,x+75*s,red);
    slab(y-23*s,x+90*s,x+96*s,y-9*s,x+63*s,x+83*s,red);
    rect(6,10,74,2,white);
    rect(10,3,65,3,black);
}
// Time in seconds relative to the still at the centre of each shot.
void panel(bool home,double t) {
    for (int y=0;y<129;++y)
        span(y,0,W,(home?0x112341:0x233d57)+(y/3)*0x010101);
    box(0,home?115:99,W,30,home?0xc88072:0xffac80);
    // The opening must feel lost at sea. Keep the entire horizon empty.
    if (home) slab(89,0,45,112,0,178,0x374460);
    box(0,129,W,87,0x163850);
    if (home) tower(66,true,t);
    for (int y=139;y<H;y+=7) {
        int drift=int((home?5:12)*std::sin(2*t)*(y%3-1));
        int x=(y*47)%W+drift;
        box(x,y,37,2,0x427287);
        if (home) box(52+y%13+drift,y,12+y%17,2,gold);
    }
    if (home) {
        int rise=int(std::round(2*std::sin(2.4*t)));
        boat(171,176-rise,2);
        slab(185,235,W,216,160,W,black);
        box(231,168,12,20,black);
        box(227,166,20,5,black);
        for (int i=0;i<=105;++i)
            box(237+i,172-i*(36+rise)/105+i*(105-i)/180,2,3,gold);
    } else {
        // The bow meets a crest every 91 pixels at a relative speed of 61 px/s.
        double phase=6.283185*61*t/91;
        int stern=131+int(std::round(16*t));
        int water=168+int(std::round(5*std::sin(phase)));
        boat(stern,water,1);
        for (int y=151;y<227;y+=22)
            for (int x=-236+y%39-int(std::round(45*t));x<W;x+=91) {
                slab(y,x+63,x+69,y+20,x,x+91,0x27718b);
                slab(y,x+63,x+69,y+6,x+44,x+55,0xbce7ed);
            }
        for (int i=0;i<17;++i) {
            double u=std::fmod(i+68+42*t,17.0);
            double height=(14+6*std::sin(phase))*std::sin(u*0.19);
            box(stern+85+int(2*u),water-1-int(height)-i%5,3,3,white);
        }
    }
}
int main(int argc,char **argv) {
    bool motion=argc==3 && std::strcmp(argv[2],"motion")==0;
    if ((!motion && argc!=2) || !*argv[1]) {
        std::fprintf(stderr,"Usage: harbour OUTPUT.rgb [motion]\n");
        return 1;
    }
    auto out=std::fopen(argv[1],"wbx");
    if (!out) { std::perror(argv[1]); return 1; }
    bool ok=true;
    int count=motion?72:1;
    for (int frame=0;frame<2*count;++frame) {
        panel(frame>=count,(frame%count-count/2)/24.0);
        if (std::fwrite(rgb,1,sizeof rgb,out)!=sizeof rgb) { ok=false; break; }
    }
    if (std::fclose(out) || !ok) {
        std::fprintf(stderr,"Incomplete output: %s\n",argv[1]);
        return 1;
    }
}
