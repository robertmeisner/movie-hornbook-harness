// The ASS file with which FFmpeg's filter ass writes one label in the top left corner of every cell of a sheet: white
// letters in a dark box, cut off at the edge of the cell. x and y count the cells from 0. Give the filter a relative
// path, ass=filename=<path>, because a Windows path needs escaping there. A label must not hold {, } or \, which ass obeys.
// Without the line on the matrix FFmpeg 9.1 draws white as grey.
export function labelFile(width, height, cells) {
  const side = (axis, length) => length * (1 + Math.max(...cells.map((c) => c[axis])));
  const lines = cells.map(({ x, y, label }) => {
    const [left, top] = [x * width, y * height];
    return `Dialogue: 0:00:00.00,9:59:59.00,Default,{\\pos(${left + 5},${top + 5})\\clip(${left},${top},${left + width},${top + height})}${label}\n`;
  });
  return `[Script Info]
ScriptType: v4.00+
YCbCr Matrix: None
PlayResX: ${side('x', width)}
PlayResY: ${side('y', height)}
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BorderStyle, Outline, Alignment
Style: Default,sans-serif,16,&H00FFFFFF,&H4D000000,3,1,7
[Events]
Format: Start, End, Style, Text
${lines.join('')}`;
}

// On a computer without fonts ass writes nothing and FFmpeg reports success. Then a label leaves a black picture black.
// run starts FFmpeg with these arguments and returns what it prints. file is a label file, as a relative path.
export const writes = (run, file) => /[^\0]/.test(run(['-nostdin', '-f', 'lavfi', '-i', 'color=black:size=376x212', '-vf', `ass=filename=${file}`, '-frames:v', '1', '-pix_fmt', 'gray', '-f', 'rawvideo', '-']));
export const NO_FONT = 'ffmpeg finds no font to write the labels with. Install one, such as DejaVu Sans';
