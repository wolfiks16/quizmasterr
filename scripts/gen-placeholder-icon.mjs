#!/usr/bin/env node
/**
 * One-shot placeholder icon generator for resources/icon.png.
 * Writes a 1024×1024 PNG of a sand-colored rounded square with a stylised
 * dark "Q" — same visual idiom as the Library header logo.
 *
 * This isn't part of the build pipeline; it exists so the repo can ship
 * a working installer out of the box. To use your own design instead,
 * just replace resources/icon.png with any 1024×1024 PNG of your choice
 * (electron-builder will derive .ico / .icns from it).
 *
 * Implementation notes:
 *  - Stays free of any non-builtin dep (uses zlib + Buffer only).
 *  - Hand-builds PNG chunks (IHDR, IDAT, IEND) and CRC32 from scratch
 *    so this still works without sharp / canvas / @resvg.
 *  - Pixel format: RGBA8 (color type 6, bit depth 8).
 */

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT = join(__dirname, '..', 'resources', 'icon.png')

const SIZE = 1024
const CORNER_RADIUS = 180

// Sand background, dark foreground — matching the React tailwind palette.
const BG = [0xdc, 0xa7, 0x3c, 0xff]
const FG = [0x3b, 0x2a, 0x16, 0xff]
const TRANSPARENT = [0, 0, 0, 0]

// "Q" geometry (centered, simplified circle + tail) — defined as a small
// SDF so we can sample per pixel without bringing in a font renderer.
const cx = SIZE / 2
const cy = SIZE / 2
const outerR = SIZE * 0.34
const innerR = SIZE * 0.22
const tailX0 = SIZE * 0.56
const tailY0 = SIZE * 0.6
const tailX1 = SIZE * 0.72
const tailY1 = SIZE * 0.78
const tailHalfWidth = SIZE * 0.045

function inRoundedSquare(x, y) {
  const r = CORNER_RADIUS
  if (x >= r && x < SIZE - r) return y >= 0 && y < SIZE
  if (y >= r && y < SIZE - r) return x >= 0 && x < SIZE
  // Corner: clamp to nearest corner center
  const cxLocal = x < r ? r : SIZE - r
  const cyLocal = y < r ? r : SIZE - r
  const dx = x - cxLocal
  const dy = y - cyLocal
  return dx * dx + dy * dy <= r * r
}

function inQLetter(x, y) {
  // Ring (outer circle minus inner)
  const dx = x - cx
  const dy = y - cy
  const distSq = dx * dx + dy * dy
  if (distSq <= outerR * outerR && distSq >= innerR * innerR) return true
  // Tail: thick line from (tailX0, tailY0) to (tailX1, tailY1)
  const lx = tailX1 - tailX0
  const ly = tailY1 - tailY0
  const wx = x - tailX0
  const wy = y - tailY0
  const lenSq = lx * lx + ly * ly
  const t = Math.max(0, Math.min(1, (wx * lx + wy * ly) / lenSq))
  const px = tailX0 + t * lx
  const py = tailY0 + t * ly
  const ddx = x - px
  const ddy = y - py
  return ddx * ddx + ddy * ddy <= tailHalfWidth * tailHalfWidth
}

function pixel(x, y) {
  if (!inRoundedSquare(x, y)) return TRANSPARENT
  if (inQLetter(x, y)) return FG
  return BG
}

// Build raw scanlines: each row prefixed by filter byte (0 = None).
const rowLen = SIZE * 4 + 1
const raw = Buffer.alloc(SIZE * rowLen)
for (let y = 0; y < SIZE; y++) {
  const rowOffset = y * rowLen
  raw[rowOffset] = 0 // filter: None
  for (let x = 0; x < SIZE; x++) {
    const px = pixel(x, y)
    const off = rowOffset + 1 + x * 4
    raw[off] = px[0]
    raw[off + 1] = px[1]
    raw[off + 2] = px[2]
    raw[off + 3] = px[3]
  }
}

// --- CRC32 (PNG-spec polynomial) ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcInput = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(crcInput), 0)
  return Buffer.concat([length, typeBuf, data, crc])
}

const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const ihdrData = Buffer.alloc(13)
ihdrData.writeUInt32BE(SIZE, 0) // width
ihdrData.writeUInt32BE(SIZE, 4) // height
ihdrData[8] = 8 // bit depth
ihdrData[9] = 6 // color type (RGBA)
ihdrData[10] = 0 // compression
ihdrData[11] = 0 // filter
ihdrData[12] = 0 // interlace

const idat = deflateSync(raw, { level: 9 })

const png = Buffer.concat([
  signature,
  chunk('IHDR', ihdrData),
  chunk('IDAT', idat),
  chunk('IEND', Buffer.alloc(0))
])

writeFileSync(OUTPUT, png)
console.log(`Wrote ${OUTPUT} (${png.length} bytes)`)
