import path from "path"
import sharp from "sharp"

const SOURCE = path.join(__dirname, "../../assets/images/logo-source.png")
const OUT_DIR = path.join(__dirname, "../../assets/images")
const ICON_SIZE = 1024
const ICON_FILL = 0.72
const ADAPTIVE_FILL = 0.62
const SPLASH_FILL = 0.58
const FAVICON_FILL = 0.78

type BBox = { minX: number; minY: number; maxX: number; maxY: number }

const BACKGROUND_SAMPLES = [
    { r: 218, g: 142, b: 231 },
    { r: 255, g: 198, b: 255 },
    { r: 236, g: 160, b: 240 },
    { r: 248, g: 180, b: 250 },
]

function colorDistance(r: number, g: number, b: number, tr: number, tg: number, tb: number) {
    return Math.sqrt((r - tr) ** 2 + (g - tg) ** 2 + (b - tb) ** 2)
}

function isLogoBackground(r: number, g: number, b: number, a: number) {
    if (a < 16) return true

    if (r > 235 && g > 235 && b > 235) return false
    if (r < 95 && g < 90) return false

    for (const sample of BACKGROUND_SAMPLES) {
        if (colorDistance(r, g, b, sample.r, sample.g, sample.b) < 42) return true
    }

    if (r > 165 && g > 105 && b > 165 && r - g < 110 && Math.abs(r - b) < 70) {
        return true
    }

    if (r > 205 && g > 145 && b > 205) return true

    return false
}

function detectOpaqueBBox(data: Buffer, width: number, height: number): BBox {
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4
            const alpha = data[i + 3]
            if (alpha < 20) continue

            if (x < minX) minX = x
            if (y < minY) minY = y
            if (x > maxX) maxX = x
            if (y > maxY) maxY = y
        }
    }

    const pad = 2
    return {
        minX: Math.max(0, minX - pad),
        minY: Math.max(0, minY - pad),
        maxX: Math.min(width - 1, maxX + pad),
        maxY: Math.min(height - 1, maxY + pad),
    }
}

async function buildCleanLogoPng() {
    const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const cleaned = Buffer.alloc(info.width * info.height * 4)

    for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
            const si = (y * info.width + x) * info.channels
            const di = (y * info.width + x) * 4
            const r = data[si]
            const g = data[si + 1]
            const b = data[si + 2]
            const a = info.channels > 3 ? data[si + 3] : 255

            if (isLogoBackground(r, g, b, a)) {
                cleaned[di] = 0
                cleaned[di + 1] = 0
                cleaned[di + 2] = 0
                cleaned[di + 3] = 0
                continue
            }

            cleaned[di] = r
            cleaned[di + 1] = g
            cleaned[di + 2] = b
            cleaned[di + 3] = a
        }
    }

    cleanupEdgeFringe(cleaned, info.width, info.height)

    return sharp(cleaned, {
        raw: { width: info.width, height: info.height, channels: 4 },
    }).png().toBuffer()
}

function cleanupEdgeFringe(data: Buffer, width: number, height: number) {
    const alpha = new Uint8Array(width * height)
    for (let i = 0; i < width * height; i++) {
        alpha[i] = data[i * 4 + 3]
    }

    const neighbors = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
    ]

    for (let pass = 0; pass < 4; pass++) {
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * width + x
                if (alpha[idx] < 20) continue

                const di = idx * 4
                const r = data[di]
                const g = data[di + 1]
                const b = data[di + 2]
                const isFringe = (r > 228 && g > 224 && b > 228) || isLogoBackground(r, g, b, 255)
                if (!isFringe) continue

                let transparentNeighbors = 0
                for (const [dx, dy] of neighbors) {
                    const nx = x + dx
                    const ny = y + dy
                    if (nx < 0 || ny < 0 || nx >= width || ny >= height) {
                        transparentNeighbors++
                        continue
                    }
                    if (alpha[ny * width + nx] < 20) transparentNeighbors++
                }

                if (transparentNeighbors >= 2) {
                    data[di] = 0
                    data[di + 1] = 0
                    data[di + 2] = 0
                    data[di + 3] = 0
                    alpha[idx] = 0
                }
            }
        }
    }
}

async function buildScaledLogo(size: number, fill: number) {
    const cleanLogo = await buildCleanLogoPng()
    const { data, info } = await sharp(cleanLogo).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const bbox = detectOpaqueBBox(data, info.width, info.height)

    const contentW = bbox.maxX - bbox.minX + 1
    const contentH = bbox.maxY - bbox.minY + 1
    const maxSide = Math.max(contentW, contentH)
    const targetSide = Math.round(size * fill)
    const scale = targetSide / maxSide
    const scaledW = Math.round(contentW * scale)
    const scaledH = Math.round(contentH * scale)
    const left = Math.round((size - scaledW) / 2)
    const top = Math.round((size - scaledH) / 2)

    const trimmed = await sharp(cleanLogo)
        .extract({ left: bbox.minX, top: bbox.minY, width: contentW, height: contentH })
        .resize(scaledW, scaledH)
        .png()
        .toBuffer()

    return sharp({
        create: {
            width: size,
            height: size,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
    }).composite([{ input: trimmed, left, top }])
}

async function main() {
    const icon = await buildScaledLogo(ICON_SIZE, ICON_FILL)
    const adaptiveIcon = await buildScaledLogo(ICON_SIZE, ADAPTIVE_FILL)
    const splash = await buildScaledLogo(ICON_SIZE, SPLASH_FILL)
    const favicon = await buildScaledLogo(48, FAVICON_FILL)

    await icon.png().toFile(path.join(OUT_DIR, "icon.png"))
    await adaptiveIcon.png().toFile(path.join(OUT_DIR, "adaptive-icon.png"))
    await splash.png().toFile(path.join(OUT_DIR, "splash.png"))
    await favicon.png().toFile(path.join(OUT_DIR, "favicon.png"))

    console.log("Generated transparent logo assets: icon, adaptive-icon, splash, favicon")
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
