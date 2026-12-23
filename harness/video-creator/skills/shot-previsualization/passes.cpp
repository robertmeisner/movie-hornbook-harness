// Two levels of visual detail for the same five-second story.
// C++17. 1152 x 648 RGB24, 120 frames at 24 fps. No external assets.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <initializer_list>
#include <string>
#include <vector>

namespace {
constexpr int W = 1152, H = 648;
using Ink = unsigned;
unsigned char rgb[H][W][3];
struct P { double x, y; };
P operator+(P a, P b) { return {a.x+b.x,a.y+b.y}; }
P operator-(P a, P b) { return {a.x-b.x,a.y-b.y}; }
P operator*(P a, double s) { return {a.x*s,a.y*s}; }
double smooth(double t) { t=std::clamp(t,0.,1.); return t*t*(3-2*t); }
constexpr Ink paper=0x102231, chalk=0xd9eef3, dark=0x1e2c36, mid=0x647986;
bool wire;
void span(int y,int a,int b,Ink c) {
    if (y<0 || y>=H) return;
    for (int x=std::max(0,a);x<std::min(W,b);++x) {
        auto p=rgb[y][x];
        p[0]=static_cast<unsigned char>(c>>16);
        p[1]=static_cast<unsigned char>(c>>8);
        p[2]=static_cast<unsigned char>(c);
    }
}
void disc(P a,double r,Ink c) {
    for (int y=int(std::ceil(a.y-r)); y<=a.y+r; ++y) {
        double dy=y-a.y,dx=std::sqrt(std::max(0.,r*r-dy*dy));
        span(y,int(std::ceil(a.x-dx)),int(a.x+dx)+1,c);
    }
}
void line(P a,P b,double r,Ink c) {
    int n=int(std::hypot(b.x-a.x,b.y-a.y))+1;
    for(int k=0;k<=n;++k) disc(a+(b-a)*(double(k)/n),r,c);
}
void shape(std::initializer_list<P> points,Ink c) {
    auto lo=points.begin(),hi=points.end();
    if(wire) {
        for(auto p=lo;p!=hi;++p) line(*p,p+1==hi?*lo:p[1],2.2,chalk);
        return;
    }
    int top=H,base=0;
    for(auto p:points) {top=std::min(top,int(p.y)); base=std::max(base,int(p.y)+1);}
    std::vector<double> xs;
    for(int y=std::max(0,top);y<std::min(H,base);++y) {
        xs.clear();
        P a=*(hi-1);
        for(P b:points) {
            if((a.y>y)!=(b.y>y)) xs.push_back(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y));
            a=b;
        }
        std::sort(xs.begin(),xs.end());
        for(size_t j=1;j<xs.size();j+=2) span(y,int(xs[j-1]),int(xs[j])+1,c);
    }
}
void rod(P a,P b,double r,Ink c) {
    if(wire) { line(a,b,2.4,chalk); return; }
    line(a,b,r,c);
}
void joint(P p,double r,Ink c) {
    disc(p,r,wire?chalk:c);
    if(wire) disc(p,r-4,paper);
}
void sea(double t,bool front) {
    double y0=front?505:385;
    P last{};
    for(int x=0;x<W;++x) {
        double h=y0+std::sin(x*.009+t*3.1)*(front?31:14)+std::sin(x*.022+t*4)*(front?8:4);
        if(wire) { if(x)line(last,{double(x),h},1.6,mid); }
        last={double(x),h};
        if(!wire) for(int y=int(h);y<H;++y) {
            Ink c=front?(y<h+5?0xb7c6ce:0x435865):0x82959e;
            span(y,x,x+1,c);
        }
    }
}
void ocean(double t) {
    if(wire)t=t<1.?0.3:(t<2.?1.05:2.22);
    double phase=t*3.1;
    double scale=wire ? .64 : 1.05+.13*smooth(t/3);
    P origin={wire?510.:455.+57*t,455+std::sin(phase)*16};
    const double angle=.165*std::cos(phase);
    auto at=[=](double x,double y){
        return origin+P{x*std::cos(angle)-y*std::sin(angle),x*std::sin(angle)+y*std::cos(angle)}*scale;
    };
    if(!wire) for(int y=330;y<H;++y)span(y,0,W,0x9caeb7);
    else line({0,337},{W,337},1,mid);
    sea(t,false);
    // Deck, hull and near bow face. The projected waterline hides the keel.
    shape({at(-240,-40),at(130,-40),at(217,-84),at(184,110),at(-190,105)},dark);
    shape({at(130,-40),at(217,-84),at(184,110),at(120,90)},0x344953);
    shape({at(-76,-42),at(-76,-139),at(46,-139),at(72,-42)},0xe6e9e9);
    shape({at(46,-139),at(90,-122),at(98,-43),at(72,-42)},0x8397a0);
    for(int i=-64;i<=12;i+=38)shape({at(i,-122),at(i+29,-122),at(i+31,-89),at(i,-89)},dark);
    rod(at(-99,-144),at(65,-144),6,dark);
    rod(at(-130,-40),at(-130,-239),4,dark);
    rod(at(-161,-183),at(-102,-183),3,dark);
    shape({at(-130,-239),at(-191,-221),at(-130,-213)},dark);
    rod(at(-231,-37),at(-231,-89),3,dark);
    rod(at(-231,-89),at(-130,-60),2,dark);
    sea(t,true);
    if(!wire) for(int i=0;i<14;++i){
        double x=std::fmod(112*i+1152-162*t,1152.);
        double y=566+24*std::sin(i*4.2+t*3);
        line({x,y},{x+52,y-4},2,0xaec0ca);
    }
}
void keeper(int n) {
    // The line board holds four poses. The shaded pass uses continuous motion.
    double beat=n-72;
    if(wire)beat=beat<10?0:beat<24?18:beat<38?36:46;
    double reach=smooth((beat-3)/14), pull=smooth((beat-20)/15);
    const P pivot{759,473};
    double angle=.54-1.08*pull;
    P knob=pivot+P{std::sin(angle),-std::cos(angle)}*244;
    if(!wire){
        for(int y=346;y<H;++y)span(y,0,W,0x81949e);
        for(int j=0;j<12;++j){
            double x=std::fmod(150*j+1200-2*beat,1200.);
            line({x,372.+j*14},{x+92,371.+j*14},2,0xa6b6be);
        }
        rod({0,505},{W,505},8,mid);
    }
    if(beat>=37){
        double y=100+5*(beat-37);
        shape({{1152,28},{1152,55},{660,y+28},{660,y-64}},0xffffed);
    }
    shape({{622,648},{622,515},{910,515},{910,648}},mid);
    shape({{684,514},{722,449},{796,449},{836,514}},dark);
    rod(pivot,knob,12,dark);
    joint(pivot,23,0xe1e7e6); joint(knob,32,0x32424e);
    P shoulder{427+45*reach,226+10*reach}, hip{379,541};
    P head=shoulder+P{13,-119};
    shape({hip+P{-102,107},hip+P{-77,-65},shoulder+P{-67,-54},shoulder+P{55,-40},hip+P{100,-30},hip+P{120,107}},dark);
    rod(shoulder+P{12,-40},head,23,mid);
    joint(head,64,mid);
    rod(head+P{-58,-26},head+P{75,-26},9,dark);
    if(!wire)disc(head+P{0,-39},48,dark);
    shape({head+P{54,-12},head+P{77,8},head+P{50,13}},mid);
    rod(shoulder+P{-45,-48},shoulder+P{55,-32},16,mid);
    // Two equal segments meet the handle throughout the pull.
    P rest{554,441},hand=rest+(knob-rest)*reach;
    P delta=hand-shoulder;
    double d=std::hypot(delta.x,delta.y);
    double bend=std::sqrt(std::max(0.,224.*224.-d*d/4))/d;
    P elbow=shoulder+delta*.5+P{-delta.y,delta.x}*bend;
    rod(shoulder,elbow,35,0x40525e); rod(elbow,hand,27,0x40525e);
    if(wire){joint(shoulder,12,chalk);joint(elbow,12,chalk);}
    joint(hand,37,0x849da6);
    if(reach>=1) {joint(knob,20,0xd1dadc);rod(hand+P{-27,-18},hand+P{10,-25},9,0x849da6);}
}
}
int main(int argc,char** argv){
    const std::string mode=argc==3 ? argv[1] : "";
    wire=mode=="wireframe" || mode=="loose";
    if(!wire && mode!="shaded" && mode!="guided"){
        std::fprintf(stderr,"Usage: passes wireframe|shaded NEW.rgb\n");return 2;
    }
    auto out=std::fopen(argv[2],"wbx");
    if(!out){std::perror("Use a fresh output name");return 1;}
    for(int n=0;n<120;++n){
        for(int y=0;y<H;++y)span(y,0,W,wire?paper:0xc2cdd2+(y/24)*0x010101);
        if(n<72)ocean(n/24.);else keeper(n);
        if(std::fwrite(rgb,1,sizeof rgb,out)!=sizeof rgb){std::fclose(out);return 1;}
    }
    return std::fclose(out)!=0;
}
