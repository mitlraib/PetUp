import fs from "fs"
import path from "path"
import sharp from "sharp"

const LOGO_PATH = path.join(__dirname, "../../assets/images/organizations/letlive-logo.png")
const TARGETS = [
    path.join(__dirname, "../uploads/letlive/letlive-lav.jpeg"),
    path.join(__dirname, "../uploads/letlive/letlive-buddy.jpeg"),
    path.join(__dirname, "../uploads/letlive/letlive-maya-v2.jpg"),
    path.join(__dirname, "../uploads/letlive/letlive-sheleg-v2.jpg"),
    path.join(__dirname, "../imports/letlive/dog1.jpeg"),
    path.join(__dirname, "../imports/letlive/dog2.jpeg"),
    path.join(__dirname, "../imports/letlive/dog3.jpg"),
    path.join(__dirname, "../imports/letlive/dog4.jpg"),
]

async function prepareLogo(targetWidth: number): Promise<Buffer> {
    const { data, info } = await sharp(LOGO_PATH)
        .resize({ width: targetWidth })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })

    const pixels = new Uint8Array(data)
    for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i]
        const g = pixels[i + 1]
        const b = pixels[i + 2]
        if (r < 45 && g < 45 && b < 45) {
            pixels[i + 3] = 0
        } else {
            pixels[i + 3] = Math.round(pixels[i + 3] * 0.88)
        }
    }

    return sharp(Buffer.from(pixels), {
        raw: { width: info.width, height: info.height, channels: 4 },
    })
        .trim()
        .png()
        .toBuffer()
}

async function watermarkPhoto(photoPath: string) {
    if (!fs.existsSync(photoPath)) {
        console.warn(`Skip missing: ${photoPath}`)
        return
    }

    const image = sharp(photoPath)
    const meta = await image.metadata()
    const width = meta.width || 1200
    const logoWidth = Math.round(width * 0.11)
    const logoPng = await prepareLogo(logoWidth)
    const logoMeta = await sharp(logoPng).metadata()

    const padding = Math.round(width * 0.025)
    const left = width - (logoMeta.width || logoWidth) - padding
    const top = padding

    const ext = path.extname(photoPath).toLowerCase()
    const out = await image
        .composite([{ input: logoPng, left, top }])
        .toBuffer()

    const final =
        ext === ".png"
            ? sharp(out).png()
            : ext === ".jpg" || ext === ".jpeg"
              ? sharp(out).jpeg({ quality: 92 })
              : sharp(out)

    const tempPath = `${photoPath}.tmp`
    await final.toFile(tempPath)
    fs.renameSync(tempPath, photoPath)
    console.log(`Watermarked: ${photoPath}`)
}

async function main() {
    console.error(
        "watermark:letlive is disabled — it bakes logos into photos and causes double logos with the app.\n" +
            "Use: npm run restore:letlive-photos"
    )
    process.exit(1)
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
