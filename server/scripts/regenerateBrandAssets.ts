import sharp from "sharp"
import path from "path"
import fs from "fs"

const HEART = path.join(__dirname, "../../assets/images/logo-heart-source.png")
const OUT_DIR = path.join(__dirname, "../../assets/images")
/** App lilac — matches colors.purpleIsh / right-dog tone in the logo */
const LILAC = { r: 228, g: 208, b: 239, alpha: 1 }
const SIZE = 1024
/** Heart size on brand logo (1024 canvas) — larger = heart fills more of the square */
const BRAND_LOGO_HEART_PX = 940
/** Smaller heart on home-screen icon (safe zone for Android adaptive) */
const ICON_FILL = 0.56
const ADAPTIVE_FOREGROUND_FILL = 0.5

async function whiteToTransparent(srcPath: string) {
    const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const out = Buffer.from(data)
    for (let i = 0; i < out.length; i += 4) {
        const r = out[i]
        const g = out[i + 1]
        const b = out[i + 2]
        if (r > 245 && g > 245 && b > 245) {
            out[i + 3] = 0
        }
    }
    return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
        .png()
        .toBuffer()
}

async function fitOnCanvas(
    logoPng: Buffer,
    size: number,
    fill: number,
    bg: { r: number; g: number; b: number; alpha: number }
) {
    const meta = await sharp(logoPng).metadata()
    const maxSide = Math.max(meta.width || 1, meta.height || 1)
    const target = Math.round(size * fill)
    const scale = target / maxSide
    const w = Math.round((meta.width || 1) * scale)
    const h = Math.round((meta.height || 1) * scale)
    const resized = await sharp(logoPng).resize(w, h).png().toBuffer()
    return sharp({
        create: { width: size, height: size, channels: 4, background: bg },
    })
        .composite([{ input: resized, left: Math.round((size - w) / 2), top: Math.round((size - h) / 2) }])
        .png()
}

async function main() {
    if (!fs.existsSync(HEART)) throw new Error(`Missing ${HEART}`)

    console.log("processing heart…")
    const transparentHeart = await whiteToTransparent(HEART)

    const brandLogo = await sharp({
        create: { width: 1024, height: 1024, channels: 4, background: LILAC },
    })
        .composite([
            {
                input: await sharp(transparentHeart)
                    .resize(BRAND_LOGO_HEART_PX, BRAND_LOGO_HEART_PX, { fit: "inside" })
                    .png()
                    .toBuffer(),
                gravity: "center",
            },
        ])
        .png()
        .toBuffer()

    await fs.promises.writeFile(path.join(OUT_DIR, "logo.png"), brandLogo)
    await fs.promises.writeFile(path.join(OUT_DIR, "logo-source.png"), brandLogo)
    console.log("wrote logo.png")

    await (await fitOnCanvas(transparentHeart, SIZE, ICON_FILL, LILAC)).toFile(
        path.join(OUT_DIR, "icon.png")
    )
    console.log("wrote icon.png")
    await (await fitOnCanvas(transparentHeart, SIZE, ADAPTIVE_FOREGROUND_FILL, { r: 0, g: 0, b: 0, alpha: 0 })).toFile(
        path.join(OUT_DIR, "adaptive-icon.png")
    )
    console.log("wrote adaptive-icon.png")
    await (await fitOnCanvas(transparentHeart, SIZE, 0.62, LILAC)).toFile(
        path.join(OUT_DIR, "splash.png")
    )
    console.log("wrote splash.png")
    await (await fitOnCanvas(transparentHeart, 48, 0.85, { r: 0, g: 0, b: 0, alpha: 0 })).toFile(
        path.join(OUT_DIR, "favicon.png")
    )
    console.log("done")
}

main().catch((e) => {
    console.error(e)
    process.exit(1)
})
