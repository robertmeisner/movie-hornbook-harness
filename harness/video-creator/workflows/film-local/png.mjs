// RGB8, non-interlaced, one unfiltered row at a time. No imaging library or external command.
import { deflateSync } from 'node:zlib';

function be32(value) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(value >>> 0);
  return b;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let k = 0; k < 8; k++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value;
});

function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  let crc = -1;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return Buffer.concat([be32(data.length), bytes, be32(~crc)]);
}

// One frame for a storyboard. For repair, line up original, allowed area and result.
export function preview(width, height, rgb, allowed, after) {
  const stride = width * 3;
  const columns = allowed ? 3 : 1;
  const header = Buffer.concat([be32(width * columns), be32(height), Buffer.from([8, 2, 0, 0, 0])]);
  const rows = Buffer.alloc(height * (1 + stride * columns));
  for (let y = 0; y < height; y++) {
    const start = y * (1 + stride * columns) + 1;
    rgb.copy(rows, start, y * stride, (y + 1) * stride);
    if (!allowed) continue;
    for (let x = 0; x < width; x++) {
      const i = start + stride + x * 3;
      rows[i] = rows[i + 1] = rows[i + 2] = allowed[y * width + x];
    }
    after.copy(rows, start + 2 * stride, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
