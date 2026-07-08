import fs from "fs"
import path from "path"
import sharp from "sharp"

const MAX_EDGE = 1600
const JPEG_QUALITY = 82

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"])

/** Resize/compress an on-disk upload so mobile clients can load it reliably. */
export async function optimizeUploadedImage(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase()
  if (!IMAGE_EXTS.has(ext)) {
    return filePath
  }

  const dir = path.dirname(filePath)
  const base = path.basename(filePath, ext)
  // Decode HEIC/PNG/etc. to JPEG for broad RN compatibility + smaller files.
  const outPath = path.join(dir, `${base}.jpg`)
  const tempPath = `${outPath}.tmp`

  try {
    await sharp(filePath)
      .rotate()
      .resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
      .toFile(tempPath)

    if (fs.existsSync(outPath) && outPath !== filePath) {
      fs.unlinkSync(outPath)
    }
    fs.renameSync(tempPath, outPath)

    if (outPath !== filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    return outPath
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath)
      } catch {
        /* ignore */
      }
    }
    console.warn("[optimizeUploadedImage] skipped:", filePath, err)
    return filePath
  }
}
