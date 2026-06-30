import fs from "fs"
import path from "path"

const UPLOADS_DIR = path.join(__dirname, "../uploads/letlive")
const IMPORTS_DIR = path.join(__dirname, "../imports/letlive")

const FILES = [
    { source: "dog1.jpeg", upload: "letlive-buddy.jpeg" },
    { source: "dog2.jpeg", upload: "letlive-lav.jpeg" },
    { source: "dog3.jpg", upload: "letlive-sheleg-v2.jpg" },
    { source: "dog4.jpg", upload: "letlive-maya-v2.jpg" },
]

function main() {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true })
    for (const { source, upload } of FILES) {
        const from = path.join(IMPORTS_DIR, source)
        const to = path.join(UPLOADS_DIR, upload)
        if (!fs.existsSync(from)) {
            console.warn(`Skip missing source: ${from}`)
            continue
        }
        fs.copyFileSync(from, to)
        console.log(`Restored clean photo: ${upload}`)
    }
    console.log("Done. Original imports copied to uploads (no watermark).")
}

main()
