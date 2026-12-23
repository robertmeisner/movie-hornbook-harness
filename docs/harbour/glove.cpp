// Colour the glove in switch.mp4. Decode the 72 frames as 854x480 yuv420p first.
// This shot has a moving hand against water of a similar colour. Match both
// the hand's position and its colour. Leave the brightness plane untouched.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <vector>

// For the original 10-bit little-endian 1080p shot, compile with FULL_HD.
#ifdef FULL_HD
using Sample = std::uint16_t;
constexpr int width = 1920, height = 1080, levels = 4, step = 2;
#else
using Sample = std::uint8_t;
constexpr int width = 854, height = 480, levels = 1, step = 1;
#endif
constexpr int frames = 72, pixels = width * height, samples = pixels * 3 / 2;
constexpr int bytes = samples * sizeof(Sample);
double chroma(Sample s) { return double(s)/levels - 128; }
struct Mark { int frame, x, y; };
constexpr Mark track[] = {
    {0, 440, 260}, {3, 503, 204}, {6, 530, 181}, {12, 520, 177},
    {17, 477, 173}, {23, 464, 174}, {30, 437, 162}, {34, 414, 163},
    {37, 372, 168}, {40, 327, 184}, {71, 327, 184}
};

double fade(double x) {
    x = std::clamp(x, 0.0, 1.0);
    return x*x*(3-2*x);
}

// The light weakens the turquoise right up to the silhouette. Follow the
// glove itself once the pull ends, including the inside of the thumb and
// the gaps at the tips. Coordinates are in the 380 x 320 inspection crop
// at (540,228) in the original, in pixels. The two formats share this map.
struct Point { double x, y; };
constexpr Point outline[] = {
    {91,215},{98,204},{107,199},{119,198},{121,176},{131,146},
    {133,123},{146,108},{157,70},{172,61},{184,48},{205,37},
    {232,34},{245,36},{253,41},{255,51},{236,52},{221,57},
    {207,69},{197,82},{192,104},{193,121},{202,138},{218,144},
    {248,143},{296,136},{310,136},{322,146},{328,164},{324,176},
    {318,182},{308,181},{324,186},{332,197},{334,210},{328,222},
    {322,227},{312,224},{320,231},{330,227},{339,235},{343,247},
    {340,263},{331,271},{313,273},{291,281},{274,289},{261,299},
    {224,315},{217,319},{192,319},{168,271},{143,249},{119,229}
};

double gripCoverage(int col, int row, int frame, double light) {
    if (frame < 37) return 0;
    // Small settling motion of the hand after the lever reaches its stop.
    double rise = 6*fade((48-frame)/8.0);
    double x = (col+1)*1920.0/width - 540 + 3*fade((58-frame)/14.0);
    double y = (row+1)*1080.0/height - 228 - rise + 3*fade((frame-40)/7.0)*fade((64-frame)/10.0);
    // Three blurred frames just before contact with the stop.
    if (frame < 40) {
        constexpr Point travel[] = {{132,-30},{78,-23},{24,-9}};
        const Point move = travel[frame-37];
        x -= move.x;
        y -= move.y;
    }
    if (x < 88 || x > 346 || y < 31 || y > 322) return 0;

    // Feather the signed distance from the outline. Bright glints should
    // stay white, even when they cross an otherwise fully selected finger.
    bool inside = false;
    double nearest = 100;
    Point a = outline[sizeof(outline)/sizeof(Point)-1];
    for (Point b : outline) {
        const double dx=b.x-a.x, dy=b.y-a.y;
        if ((a.y > y) != (b.y > y) && x < a.x + dx*(y-a.y)/dy)
            inside = !inside;
        const double t=std::clamp(((x-a.x)*dx + (y-a.y)*dy)/(dx*dx+dy*dy),0.0,1.0);
        const double u=x-a.x-t*dx, v=y-a.y-t*dy;
        nearest=std::min(nearest,u*u+v*v);
        a=b;
    }
    const double d=(inside ? 1 : -1)*std::sqrt(nearest);
    const double edge = frame < 40 ? fade((d-5)/16) : fade((d+3)/5.5);
    return edge * fade((frame-36)/4.0) * fade((207-light)/72);
}

int colour(Sample* image, int frame) {
    const Mark* end = track + 1;
    while (frame > end->frame) ++end;
    const Mark& start = end[-1];
    const double t = double(frame-start.frame)/(end->frame-start.frame);
    const double cx = start.x + t*(end->x-start.x);
    const double cy = start.y + t*(end->y-start.y);
    int changed = 0;
    // Estimate the amount of dye from nearby unambiguous teal. This helps
    // with wet folds and the glare as the light reaches the hand.
    const std::vector<Sample> original(image, image+samples);
    // Each pair of colour values belongs to a 2 by 2 square of pixels.
    for (int row = 10*step; row < height-10*step; row += 2) {
        for (int col = 10*step; col < width-10*step; col += 2) {
            // The marks use preview coordinates. Read and write at native size.
            double x = col*854.0/width, y = row*480.0/height;
            double dist = std::hypot((x-cx)/(frame < 5 ? 94 : 77), (y-cy)/85);
            if (dist >= 1) continue;
            const int i = pixels + (row/2)*(width/2) + col/2;
            double u = chroma(image[i]), v = chroma(image[i+pixels/4]);
            // The sea is bluer than the glove. Keep its blue, and the
            // warm colours of the handle and reflected light, out of the key.
            double teal = -v - 1.10*u;
            const double light = double(image[row*width + col])/levels;
            const double grip = gripCoverage(col,row,frame,light);
            if (!grip && (teal <= 0 || v > 4)) continue;
            double near = 0;
            for (int dy = -5; dy <= 5; ++dy) {
                for (int dx = -5; dx <= 5; ++dx) {
                    const int j = i + step*(dy*width/2 + dx);
                    double a = chroma(original[j]), b = chroma(original[j+pixels/4]);
                    double strength = std::min(-b, -b-1.10*a);
                    near = std::max(near, strength-0.32*(dx*dx+dy*dy));
                }
            }
            double coverage = fade((near-2)/6);
            const double key = fade((1-dist)*5) * fade(teal/3.5)
                                * fade((5-v)/6.0) * coverage;
            const double weight = std::max(key, grip);
            if (weight == 0) continue;
            double red = std::clamp(11 + 1.55*(-v) + 0.6*near, 10.0, 58.0);
            // Keep dark folds subdued. Restore colour in the half-lit
            // fabric without flattening the light as it crosses the hand.
            if (grip > 0) {
                const double pigment = 12 + 25*fade((light-23)/60.0);
                red = std::max(red, pigment * grip);
            }
            const auto mix = [weight](double oldValue, double target) {
                return static_cast<Sample>(std::lround(levels*(128+oldValue+weight*(target-oldValue))));
            };
            image[i] = mix(u, -0.37*red);
            image[i+pixels/4] = mix(v, red);
            ++changed;
        }
    }
    return changed;
}

int main() {
    std::ifstream src("before.yuv", std::ios::binary | std::ios::ate);
    if (!src || src.tellg() != frames*bytes) {
        std::cerr << "Check the format and size of before.yuv. Expected 72 frames.\n";
        return 1;
    }
    src.seekg(0);
    std::FILE* out = std::fopen("after.yuv", "wbx");
    if (!out) {
        std::cerr << "Cannot create after.yuv. Use a fresh writable folder.\n";
        return 1;
    }
    std::vector<Sample> data(samples);
    for (int n = 0; n < frames; ++n) {
        auto buffer = reinterpret_cast<char*>(data.data());
        const int count = src.read(buffer, bytes) ? colour(data.data(), n) : 0;
        if (!count || std::fwrite(buffer, 1, bytes, out) != bytes) {
            std::fclose(out);
            std::cerr << "Incomplete output. Discard this attempt.\n";
            return 1;
        }
        std::cout << n << " " << count << "\n";
    }
    return std::fclose(out) == 0 ? 0 : 1;
}
