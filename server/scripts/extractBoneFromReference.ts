import sharp from "sharp"
import path from "path"
import fs from "fs"

const REF = path.join(__dirname, "../../assets/images/bone-reference-mock.png")
const OUT = path.join(__dirname, "../../assets/images/bone-panel.png")
const OUT_W = 1000

function isWhite(r: number, g: number, b: number) {
  return r > 235 && g > 235 && b > 235
}

function largestWhiteComponent(mask: Buffer, w: number, h: number) {
  const labels = new Int32Array(w * h)
  let nextLabel = 1
  let bestLabel = 0
  let bestSize = 0
  const sizes = new Map<number, number>()

  const qx: number[] = []
  const qy: number[] = []

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x
      if (mask[idx] === 0 || labels[idx] !== 0) continue

      const label = nextLabel++
      let size = 0
      qx.length = 0
      qy.length = 0
      qx.push(x)
      qy.push(y)
      labels[idx] = label

      for (let qi = 0; qi < qx.length; qi++) {
        const cx = qx[qi]
        const cy = qy[qi]
        size++

        const neighbors = [
          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1],
        ]
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
          const ni = ny * w + nx
          if (mask[ni] === 0 || labels[ni] !== 0) continue
          labels[ni] = label
          qx.push(nx)
          qy.push(ny)
        }
      }

      sizes.set(label, size)
      if (size > bestSize) {
        bestSize = size
        bestLabel = label
      }
    }
  }

  const out = Buffer.alloc(w * h)
  for (let i = 0; i < w * h; i++) {
    out[i] = labels[i] === bestLabel ? 255 : 0
  }
  return out
}

/** Fill enclosed holes (mask=0 pixels fully surrounded by bone). */
function fillInteriorHoles(mask: Buffer, w: number, h: number) {
  const outside = new Uint8Array(w * h)
  const qx: number[] = []
  const qy: number[] = []

  const pushOutside = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const idx = y * w + x
    if (outside[idx] || mask[idx] > 0) return
    outside[idx] = 1
    qx.push(x)
    qy.push(y)
  }

  for (let x = 0; x < w; x++) {
    pushOutside(x, 0)
    pushOutside(x, h - 1)
  }
  for (let y = 0; y < h; y++) {
    pushOutside(0, y)
    pushOutside(w - 1, y)
  }

  for (let qi = 0; qi < qx.length; qi++) {
    pushOutside(qx[qi] - 1, qy[qi])
    pushOutside(qx[qi] + 1, qy[qi])
    pushOutside(qx[qi], qy[qi] - 1)
    pushOutside(qx[qi], qy[qi] + 1)
  }

  for (let i = 0; i < w * h; i++) {
    if (mask[i] === 0 && outside[i] === 0) {
      mask[i] = 255
    }
  }
}

async function main() {
  if (!fs.existsSync(REF)) {
    throw new Error(`Missing reference: ${REF}`)
  }

  const { data, info } = await sharp(REF)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const rawMask = Buffer.alloc(info.width * info.height)
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4
      rawMask[y * info.width + x] = isWhite(data[i], data[i + 1], data[i + 2]) ? 255 : 0
    }
  }

  const mask = largestWhiteComponent(rawMask, info.width, info.height)
  fillInteriorHoles(mask, info.width, info.height)

  let minX = info.width
  let minY = info.height
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (mask[y * info.width + x] > 0) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }

  const cropW = maxX - minX + 1
  const cropH = maxY - minY + 1
  const OUT_H = Math.round((OUT_W * cropH) / cropW)

  const rgba = Buffer.alloc(cropW * cropH * 4)
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const src = (minY + y) * info.width + (minX + x)
      const dst = (y * cropW + x) * 4
      const on = mask[src] > 0
      rgba[dst] = 255
      rgba[dst + 1] = 255
      rgba[dst + 2] = 255
      rgba[dst + 3] = on ? 255 : 0
    }
  }

  await sharp(rgba, {
    raw: { width: cropW, height: cropH, channels: 4 },
  })
    .resize(OUT_W, OUT_H, { fit: "fill" })
    .png()
    .toFile(OUT)

  console.log("wrote", OUT, `${OUT_W}x${OUT_H}`, "crop", cropW, "x", cropH)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
