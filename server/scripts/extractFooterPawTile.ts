/**
 * Extracts footer paw tile (lavender squircle + paw) from mockup PNG.
 * Run: npm --prefix server run extract:footer-paw-tile
 */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const SRC = path.join(__dirname, '../../assets/images/paw-mock-v2.png');
const OUT = path.join(__dirname, '../../assets/images/footer-paw-tile.png');

/** Only the outer page canvas (#DBC2EC) — keep inner tile (#F0E6FA) + paw strokes. */
function isOuterCanvas(r: number, g: number, b: number, a: number): boolean {
  if (a < 20) return true;
  if (r < 40 && g < 40 && b < 40) return true;
  return r >= 208 && r <= 228 && g >= 184 && g <= 204 && b >= 228 && b <= 246;
}

async function main() {
  if (!fs.existsSync(SRC)) {
    console.error('Missing mockup:', SRC);
    process.exit(1);
  }

  const { data, info } = await sharp(SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (isOuterCanvas(r, g, b, a)) {
      data[i + 3] = 0;
    }
  }

  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .resize(116, 116, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(OUT);

  console.log('Wrote', OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
