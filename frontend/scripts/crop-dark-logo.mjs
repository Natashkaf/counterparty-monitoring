import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = path.join(root, 'src', 'assets', 'logo-mark.png')
const darkPath = path.join(root, 'src', 'assets', 'logo-mark-dark.png')

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i]
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function decodePng(buf) {
  const w = buf.readUInt32BE(16)
  const h = buf.readUInt32BE(20)
  let off = 8
  const idats = []
  while (off < buf.length) {
    const len = buf.readUInt32BE(off)
    const type = buf.slice(off + 4, off + 8).toString('ascii')
    if (type === 'IDAT') idats.push(buf.slice(off + 8, off + 8 + len))
    off += 12 + len
  }
  const raw = zlib.inflateSync(Buffer.concat(idats))
  const bpp = 4
  const stride = w * bpp
  const pixels = Buffer.alloc(h * stride)
  let src = 0
  for (let y = 0; y < h; y += 1) {
    const filter = raw[src]
    src += 1
    const row = pixels.subarray(y * stride, (y + 1) * stride)
    const prev = y ? pixels.subarray((y - 1) * stride, y * stride) : null
    for (let i = 0; i < stride; i += 1) {
      const x = raw[src]
      src += 1
      const a = i >= bpp ? row[i - bpp] : 0
      const b = prev ? prev[i] : 0
      const c = prev && i >= bpp ? prev[i - bpp] : 0
      let val = x
      if (filter === 1) val = (x + a) & 255
      else if (filter === 2) val = (x + b) & 255
      else if (filter === 3) val = (x + Math.floor((a + b) / 2)) & 255
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        val = (x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255
      }
      row[i] = val
    }
  }
  return { w, h, pixels }
}

function encodePng(w, h, pixels) {
  const stride = w * 4
  const raw = Buffer.alloc((stride + 1) * h)
  for (let y = 0; y < h; y += 1) {
    raw[y * (stride + 1)] = 0
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const decoded = decodePng(fs.readFileSync(sourcePath))
const { w, h, pixels } = decoded
let minX = w
let minY = h
let maxX = 0
let maxY = 0
for (let y = 0; y < h; y += 1) {
  for (let x = 0; x < w; x += 1) {
    if (pixels[(y * w + x) * 4 + 3] > 8) {
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }
}
const pad = 24
minX = Math.max(0, minX - pad)
minY = Math.max(0, minY - pad)
maxX = Math.min(w - 1, maxX + pad)
maxY = Math.min(h - 1, maxY + pad)
const cw = maxX - minX + 1
const ch = maxY - minY + 1
const out = Buffer.alloc(cw * ch * 4)
for (let y = 0; y < ch; y += 1) {
  for (let x = 0; x < cw; x += 1) {
    const si = ((minY + y) * w + (minX + x)) * 4
    pixels.copy(out, (y * cw + x) * 4, si, si + 4)
  }
}
fs.writeFileSync(darkPath, encodePng(cw, ch, out))
console.log(`dark ${cw}x${ch}`)
