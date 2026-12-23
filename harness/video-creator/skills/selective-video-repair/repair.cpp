#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <vector>

using Byte = unsigned char;
using Buffer = std::vector<Byte>;

class Output {
    FILE* file;
public:
    explicit Output(const std::string& path) : file(std::fopen(path.c_str(), "wbx")) {
        if (!file) throw std::runtime_error("cannot create fresh output: " + path);
    }
    ~Output() { if (file) std::fclose(file); }
    void write(const Buffer& bytes) {
        if (std::fwrite(bytes.data(), 1, bytes.size(), file) != bytes.size())
            throw std::runtime_error("output write failed");
    }
    void close() {
        int result = std::fclose(file);
        file = nullptr;
        if (result != 0) throw std::runtime_error("output close failed");
    }
};

int number(const char* text) {
    size_t used = 0;
    std::string value(text);
    int result = std::stoi(value, &used);
    if (used != value.size()) throw std::runtime_error("invalid integer");
    return result;
}

void repair(Buffer& rgb, const Buffer& matte, int red, int green, int blue,
            int tolerance, int hue) {
    double angle = hue * 3.141592653589793 / 180.0;
    double cosine = std::cos(angle), sine = std::sin(angle);
    for (size_t p = 0; p < matte.size(); ++p) {
        size_t k = p * 3;
        double r = rgb[k], g = rgb[k + 1], b = rgb[k + 2];
        double distance = std::sqrt((r-red)*(r-red) + (g-green)*(g-green) + (b-blue)*(b-blue));
        double weight = matte[p] / 255.0 * std::max(0.0, 1.0 - distance / tolerance);
        double y = .299*r + .587*g + .114*b, u = b-y, v = r-y;
        double newRed = y + u*sine + v*cosine;
        double newBlue = y + u*cosine - v*sine;
        double newGreen = (y - .299*newRed - .114*newBlue) / .587;
        double result[3] = {newRed, newGreen, newBlue};
        for (int channel = 0; channel < 3; ++channel)
            rgb[k+channel] = Byte(std::lround(std::clamp((1-weight)*rgb[k+channel] + weight*result[channel], 0.0, 255.0)));
    }
}

void readFrame(std::ifstream& input, Buffer& frame) {
    if (!input.read(reinterpret_cast<char*>(frame.data()), static_cast<std::streamsize>(frame.size())))
        throw std::runtime_error("truncated input");
}

void trial(const std::string& prefix) {
    constexpr int width = 64, height = 48, frames = 12;
    Output before(prefix + "-before.rgb"), matteOut(prefix + "-matte.gray"),
           allowedOut(prefix + "-allowed.gray"), after(prefix + "-after.rgb");
    for (int frame = 0; frame < frames; ++frame) {
        Buffer rgb(width*height*3), matte(width*height), allowed(width*height);
        int left = 4 + 2*frame;
        for (int y = 0; y < height; ++y) for (int x = 0; x < width; ++x) {
            size_t p = size_t(y)*width+x, k = p*3;
            bool ground = y >= 39;
            int r = ground ? 55 : 38, g = ground ? 58 : 66, b = ground ? 59 : 82;
            bool light = x >= 50 && x < 58 && y >= 7 && y < 13;
            if (light) { r=210; g=45; b=40; }
            bool body = x>=left && x<left+19 && y>=23 && y<35;
            bool roof = x>=left+4 && x<left+15 && y>=19 && y<23;
            bool window = x>=left+6 && x<left+13 && y>=20 && y<23;
            bool wheel = ((x-left-4)*(x-left-4)+(y-36)*(y-36)<=9 ||
                          (x-left-15)*(x-left-15)+(y-36)*(y-36)<=9);
            if (body || roof) { r=210; g=45; b=40; }
            if (window) { r=110; g=170; b=190; }
            if (wheel) { r=25; g=27; b=30; }
            bool pole = x>=28 && x<31 && y>=10 && y<42;
            if (pole) { r=110; g=105; b=95; }
            rgb[k]=Byte(r); rgb[k+1]=Byte(g); rgb[k+2]=Byte(b);
            bool region = x>=left-2 && x<left+21 && y>=17 && y<40 && !pole;
            allowed[p] = frame>=2 && frame<=9 && region ? 255 : 0;
            if ((body || roof) && !window && !wheel && !pole)
                matte[p] = (x==left || x==left+18 || y==19 || y==34) ? 128 : 255;
        }
        before.write(rgb); matteOut.write(matte); allowedOut.write(allowed);
        if (frame>=2 && frame<=9) repair(rgb, matte, 210, 45, 40, 120, 120);
        after.write(rgb);
    }
    before.close(); matteOut.close(); allowedOut.close(); after.close();
}

int main(int argc, char** argv) {
    try {
        if (argc==3 && std::string(argv[1])=="trial") { trial(argv[2]); return 0; }
        if (argc!=15 || std::string(argv[1])!="apply")
            throw std::runtime_error("usage: repair apply input.rgb matte.gray output.rgb width height frames first last red green blue tolerance hueDegrees | repair trial prefix");
        int width=number(argv[5]), height=number(argv[6]), frames=number(argv[7]);
        int first=number(argv[8]), last=number(argv[9]);
        int red=number(argv[10]), green=number(argv[11]), blue=number(argv[12]);
        int tolerance=number(argv[13]), hue=number(argv[14]);
        if (width<1 || height<1 || frames<1 || first<0 || last<first || last>=frames ||
            red<0 || red>255 || green<0 || green>255 || blue<0 || blue>255 ||
            tolerance<1 || tolerance>442 || hue < -360 || hue>360)
            throw std::runtime_error("argument out of range");
        uint64_t pixels = uint64_t(width)*uint64_t(height);
        if (pixels > uint64_t(std::numeric_limits<std::streamsize>::max())/3 ||
            pixels > uint64_t(std::numeric_limits<size_t>::max())/3)
            throw std::runtime_error("frame dimensions too large");
        std::ifstream input(argv[2], std::ios::binary), masks(argv[3], std::ios::binary);
        if (!input || !masks) throw std::runtime_error("cannot open input");
        Output output(argv[4]);
        Buffer rgb(size_t(pixels)*3), matte{Buffer(size_t(pixels))};
        for (int frame=0; frame<frames; ++frame) {
            readFrame(input, rgb); readFrame(masks, matte);
            if (frame>=first && frame<=last) repair(rgb, matte, red, green, blue, tolerance, hue);
            output.write(rgb);
        }
        if (input.peek()!=std::char_traits<char>::eof() || masks.peek()!=std::char_traits<char>::eof())
            throw std::runtime_error("input contains extra bytes");
        if (input.bad() || masks.bad()) throw std::runtime_error("input read failed");
        output.close();
        return 0;
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
