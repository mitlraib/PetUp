import sharp from "sharp"
import path from "path"
import fs from "fs"

const W = 1000
const H = 520

// Thick cartoon dog-bone like the PetUp mock — wide flat center for 4 Hebrew lines
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <filter id="s" x="-10%" y="-15%" width="120%" height="145%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#4A2C6E" flood-opacity="0.12"/>
    </filter>
  </defs>
  <path filter="url(#s)" fill="#FFFFFF" stroke="rgba(74,44,110,0.14)" stroke-width="3"
    d="
      M 248 158
      C 238 92, 188 28, 118 28
      C 48 28, 4 92, 4 168
      C 4 208, 28 238, 62 256
      C 28 274, 4 304, 4 344
      C 4 420, 48 492, 118 492
      C 188 492, 238 428, 248 362
      C 268 354, 308 350, 348 350
      L 652 350
      C 692 350, 732 354, 752 362
      C 762 428, 812 492, 882 492
      C 952 492, 996 420, 996 344
      C 996 304, 972 274, 938 256
      C 972 238, 996 208, 996 168
      C 996 92, 952 28, 882 28
      C 812 28, 762 92, 752 158
      C 732 166, 692 170, 652 170
      L 348 170
      C 308 170, 268 166, 248 158
      Z
    "/>
</svg>`

async function main() {
  const out = path.join(__dirname, "../../assets/images/bone-panel.png")
  await sharp(Buffer.from(svg)).png().toFile(out)
  const meta = await sharp(out).metadata()
  console.log("wrote", out, `${meta.width}x${meta.height}`, fs.statSync(out).size)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
