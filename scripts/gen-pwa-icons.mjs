import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function buildQuickToolsPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const pad = Math.round(size * 0.08);
  const radius = Math.round(size * 0.22);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;

    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const nx = x / size;
      const ny = y / size;

      // Deep slate background (#020617)
      let r = 2;
      let g = 6;
      let b = 23;

      // Inner rounded indigo square (#4f46e5 -> #6366f1 gradient)
      const inBoxX = x >= pad && x < size - pad;
      const inBoxY = y >= pad && y < size - pad;
      let insideRounded = false;

      if (inBoxX && inBoxY) {
        const dx = Math.max(pad + radius - x, 0, x - (size - pad - radius - 1));
        const dy = Math.max(pad + radius - y, 0, y - (size - pad - radius - 1));
        insideRounded = dx * dx + dy * dy <= radius * radius;
      }

      if (insideRounded) {
        const t = (nx + ny) * 0.5;
        r = Math.round(67 + t * 32);
        g = Math.round(56 + t * 46);
        b = Math.round(202 + t * 39);
      }

      // Crisp white ">_" terminal glyph
      const chevronTop =
        nx >= 0.27 && nx <= 0.48 && Math.abs(ny - (0.34 + (nx - 0.27) * 0.76)) < 0.042;
      const chevronBot =
        nx >= 0.27 && nx <= 0.48 && Math.abs(ny - (0.66 - (nx - 0.27) * 0.76)) < 0.042;
      const underscore = nx >= 0.51 && nx <= 0.74 && ny >= 0.62 && ny <= 0.69;

      if (chevronTop || chevronBot || underscore) {
        r = 255;
        g = 255;
        b = 255;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const publicDir = path.join(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), buildQuickToolsPng(192));
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), buildQuickToolsPng(512));
console.log('Generated public/icon-192.png and public/icon-512.png');