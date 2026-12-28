// node build-icons.js: draws the icons (a bitten cookie on a violet-pink square), with no dependencies.
const fs = require('node:fs')
const zlib = require('node:zlib')

const CHIPS = [[390, 360, 62], [350, 600, 52], [560, 500, 70], [580, 720, 48], [720, 590, 44]]
const BITES = [[792, 262, 130], [868, 400, 88], [652, 178, 82]]
const inside = (x, y, [cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r

/** Colour of one point on a 1024 grid, or null outside the rounded square. */
function colour(x, y) {
  const R = 230
  if ((x - Math.min(Math.max(x, R), 1024 - R)) ** 2 + (y - Math.min(Math.max(y, R), 1024 - R)) ** 2 > R * R) return null
  if (inside(x, y, [512, 512, 340]) && !BITES.some((b) => inside(x, y, b))) return CHIPS.some((c) => inside(x, y, c)) ? [112, 62, 36] : [255, 236, 204]
  const t = (x + y) / 2048
  return [124, 58, 237].map((a, i) => Math.round(a + ([236, 72, 153][i] - a) * t))
}

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(zlib.crc32(body), body.length + 4)
  return out
}

function png(size) {
  const S = 4 // samples per side of each pixel, to smooth the edges
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0]
      let n = 0
      for (let i = 0; i < S * S; i++) {
        const c = colour((px + ((i % S) + 0.5) / S) * 1024 / size, (py + (Math.floor(i / S) + 0.5) / S) * 1024 / size)
        if (c) { n++; c.forEach((v, k) => (sum[k] += v)) }
      }
      raw.set([...sum.map((v) => (n ? Math.round(v / n) : 0)), Math.round((n / (S * S)) * 255)], py * (size * 4 + 1) + 1 + px * 4)
    }
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0)
  head.writeUInt32BE(size, 4)
  head.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

fs.mkdirSync('icons', { recursive: true })
for (const size of [16, 32, 48, 128]) fs.writeFileSync(`icons/${size}.png`, png(size))
