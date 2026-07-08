import sharp from "sharp"
import path from "path"
import fs from "fs"

const SRC = path.join(__dirname, "../../assets/images/logo-heart-source.png")
const OUT_SOURCE = path.join(__dirname, "../../assets/images/logo-source.png")
const OUT_BRAND = path.join(__dirname, "../../assets/images/logo.png")
const BG = { r: 228, g: 208, b: 239 } // #E4D0EF

async function main() {
    if (!fs.existsSync(SRC)) {
        throw new Error(`Missing logo source: ${SRC}`)
    }

    const meta = await sharp(SRC).metadata()
    console.log("source", meta.width, meta.height)

    const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const out = Buffer.from(data)

    for (let i = 0; i < out.length; i += 4) {
        const r = out[i]
        const g = out[i + 1]
        const b = out[i + 2]
        const a = out[i + 3]
        if (a > 10 && r > 235 && g > 235 && b > 235) {
            out[i] = BG.r
            out[i + 1] = BG.g
            out[i + 2] = BG.b
            out[i + 3] = 255
        }
    }

    await sharp(out, {
        raw: { width: info.width, height: info.height, channels: 4 },
    })
        .png()
        .toFile(OUT_SOURCE)

    await sharp(OUT_SOURCE).png().toFile(OUT_BRAND)
    console.log("wrote logo-source.png + logo.png with lilac background")
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
