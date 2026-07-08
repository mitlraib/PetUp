import fs from "fs"
import path from "path"
import sharp from "sharp"

const UPLOADS_DIR = path.join(__dirname, "../uploads/letlive")
const IMPORTS_DIR = path.join(__dirname, "../imports/letlive")

/** Keep mobile-friendly payloads; full-res phone photos often fail to render in RN. */
const MAX_EDGE = 1600
const JPEG_QUALITY = 82

const FILES = [
    { source: "dog1.jpeg", upload: "letlive-buddy.jpeg" },
    { source: "dog2.jpeg", upload: "letlive-lav.jpeg" },
    { source: "dog3.jpg", upload: "letlive-sheleg-v2.jpg" },
    { source: "dog4.jpg", upload: "letlive-maya-v2.jpg" },
]

async function writeOptimizedCopy(from: string, to: string) {
    const ext = path.extname(to).toLowerCase()
    let pipeline = sharp(from).rotate().resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: "inside",
        withoutEnlargement: true,
    })

    if (ext === ".png") {
        pipeline = pipeline.png({ compressionLevel: 8 })
    } else {
        pipeline = pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    }

    await pipeline.toFile(to)
}

async function main() {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true })
    for (const { source, upload } of FILES) {
        const from = path.join(IMPORTS_DIR, source)
        const to = path.join(UPLOADS_DIR, upload)
        if (!fs.existsSync(from)) {
            console.warn(`Skip missing source: ${from}`)
            continue
        }
        await writeOptimizedCopy(from, to)
        const before = fs.statSync(from).size
        const after = fs.statSync(to).size
        const meta = await sharp(to).metadata()
        console.log(
            `Restored optimized: ${upload} ${meta.width}x${meta.height} ` +
                `(${Math.round(before / 1024)}KB → ${Math.round(after / 1024)}KB)`
        )
    }
    console.log("Done. Optimized imports copied to uploads (no watermark).")
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
