/**
 * Generates header filter/search PNGs from SVG (mockup-accurate).
 * Run: npm --prefix server run generate:header-icons
 */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const COLOR = '#6E468C';
const OUT_DIR = path.join(__dirname, '../../assets/images');

const filterSvg = `
<svg width="96" height="96" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M 8.5 4 H 23.5" stroke="${COLOR}" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M 8.5 10.15 Q 8.5 9.6 9.05 9.6 H 22.95 Q 23.5 9.6 23.5 10.15 L 23.5 10.95 C 23.5 13.55 21.05 16.05 18.8 16.75 L 18.8 24.45 C 18.8 26.75 13.2 26.75 13.2 24.45 L 13.2 16.75 C 10.95 16.05 8.5 13.55 8.5 10.95 L 8.5 10.15 Z" stroke="${COLOR}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const searchSvg = `
<svg width="96" height="96" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12.75" cy="12.75" r="8.45" stroke="${COLOR}" stroke-width="1.45" fill="none"/>
  <circle cx="12.75" cy="12.75" r="5.25" stroke="${COLOR}" stroke-width="1.45" fill="none"/>
  <g transform="rotate(45 18.81 18.81)">
    <rect x="18.5" y="17.72" width="6.1" height="2.05" rx="1.02" fill="none" stroke="${COLOR}" stroke-width="1.45"/>
    <rect x="19.35" y="18.28" width="4.5" height="0.82" rx="0.41" fill="none" stroke="${COLOR}" stroke-width="1.45"/>
  </g>
</svg>`;

const PAW_COLOR = '#5C3A76';
const PAW_STROKE = 2.1;

/** Dog paw — matches DogPawIcon.js (PetUp mock) */
const pawSvg = `
<svg width="108" height="108" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path
    d="M 10 17.8 Q 18 13.4 26 17.8 C 27.4 21.2 27.2 25.2 25.1 28.2 C 23.8 29.8 22 30.6 20.2 30.3 C 19.4 30.1 18.7 29.4 18 28.4 C 17.3 29.4 16.6 30.1 15.8 30.3 C 14 30.6 12.2 29.8 10.9 28.2 C 8.8 25.2 8.6 21.2 10 17.8 Z"
    stroke="${PAW_COLOR}" stroke-width="${PAW_STROKE}" stroke-linejoin="round" stroke-linecap="round" fill="none"
  />
  <ellipse cx="13.2" cy="6.8" rx="2" ry="3.35" stroke="${PAW_COLOR}" stroke-width="${PAW_STROKE}" stroke-linecap="round" fill="none"/>
  <ellipse cx="22.8" cy="6.8" rx="2" ry="3.35" stroke="${PAW_COLOR}" stroke-width="${PAW_STROKE}" stroke-linecap="round" fill="none"/>
  <ellipse cx="7.6" cy="10.2" rx="1.85" ry="3" transform="rotate(-15 7.6 10.2)" stroke="${PAW_COLOR}" stroke-width="${PAW_STROKE}" stroke-linecap="round" fill="none"/>
  <ellipse cx="28.4" cy="10.2" rx="1.85" ry="3" transform="rotate(15 28.4 10.2)" stroke="${PAW_COLOR}" stroke-width="${PAW_STROKE}" stroke-linecap="round" fill="none"/>
</svg>`;

async function writePng(name: string, svg: string) {
  const outPath = path.join(OUT_DIR, name);
  await sharp(Buffer.from(svg)).ensureAlpha().png().toFile(outPath);
  console.log('Wrote', outPath);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await writePng('header-filter.png', filterSvg);
  await writePng('header-search.png', searchSvg);
  await writePng('footer-paw.png', pawSvg);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
