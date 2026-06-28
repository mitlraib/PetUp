import path from "path"
import sharp from "sharp"

const LOGO_PATH = path.join(__dirname, "../../assets/images/organizations/letlive-logo.png")

/** ורוד-סגול עליז — מתאים ל-PetUp */
const HEART = { r: 255, g: 140, b: 180 } // #FF8CB4
const TEXT = { r: 177, g: 0, b: 205 } // #B100CD

function pickColor(y: number, height: number) {
    return y < height * 0.42 ? HEART : TEXT
}

async function main() {
    const { data, info } = await sharp(LOGO_PATH)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })

    const pixels = new Uint8Array(data)
    for (let y = 0; y < info.height; y++) {
        const color = pickColor(y, info.height)
        for (let x = 0; x < info.width; x++) {
            const i = (y * info.width + x) * 4
            const r = pixels[i]
            const g = pixels[i + 1]
            const b = pixels[i + 2]
            const brightness = Math.max(r, g, b) / 255

            if (brightness < 0.12) {
                pixels[i + 3] = 0
                continue
            }

            pixels[i] = color.r
            pixels[i + 1] = color.g
            pixels[i + 2] = color.b
            pixels[i + 3] = Math.round(Math.min(1, brightness * 1.15) * 255)
        }
    }

    await sharp(Buffer.from(pixels), {
        raw: { width: info.width, height: info.height, channels: 4 },
    })
        .png()
        .toFile(LOGO_PATH)

    console.log(`Recolored logo saved: ${LOGO_PATH}`)
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
