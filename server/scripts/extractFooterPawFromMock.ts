/**

 * Extracts paw icon from user mockup → transparent PNG for Expo Image.

 * Run: npm --prefix server run extract:footer-paw

 */

import fs from 'fs';

import path from 'path';

import sharp from 'sharp';



const SRC = path.join(__dirname, '../../assets/images/paw-mock-v2.png');

const OUT = path.join(__dirname, '../../assets/images/footer-paw-icon.png');



function isBackground(r: number, g: number, b: number): boolean {

  if (r < 48 && g < 48 && b < 48) return true;

  if (r > 210 && g > 195 && b > 225) return true;

  if (r > 185 && g > 160 && b > 205 && Math.abs(r - g) < 35) return true;

  if (r > 200 && g > 180 && b > 230) return true;

  return false;

}



function isPawStroke(r: number, g: number, b: number, a: number): boolean {

  if (a < 12) return false;

  // Mockup stroke ~ #5C3A76 + anti-aliased edge pixels

  if (r >= 45 && r <= 165 && g >= 22 && g <= 105 && b >= 65 && b <= 175) return true;

  return r + b > g + 100 && r > 40 && b > 60;

}



async function main() {

  if (!fs.existsSync(SRC)) {

    console.error('Missing mockup:', SRC);

    process.exit(1);

  }



  const meta = await sharp(SRC).metadata();

  const w = meta.width ?? 977;

  const h = meta.height ?? 1024;



  // Generous crop so outer toes are never clipped (badge stays outside)

  const left = Math.round(w * 0.18);

  const top = Math.round(h * 0.12);

  const width = Math.round(w * 0.78);

  const height = Math.round(h * 0.8);



  const { data, info } = await sharp(SRC)

    .extract({ left, top, width, height })

    .ensureAlpha()

    .raw()

    .toBuffer({ resolveWithObject: true });



  for (let i = 0; i < data.length; i += 4) {

    const r = data[i];

    const g = data[i + 1];

    const b = data[i + 2];

    const a = data[i + 3];

    if (!isPawStroke(r, g, b, a) || isBackground(r, g, b)) {

      data[i + 3] = 0;

    }

  }



  await sharp(data, {

    raw: { width: info.width, height: info.height, channels: 4 },

  })

    .trim({ threshold: 8 })

    .extend({

      top: 14,

      bottom: 10,

      left: 14,

      right: 10,

      background: { r: 0, g: 0, b: 0, alpha: 0 },

    })

    .resize(128, 128, {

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


