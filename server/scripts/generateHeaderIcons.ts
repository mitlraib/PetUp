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
  <path d="M 8.5 4 H 23.5" stroke="${COLOR}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M 8.5 10.15 Q 8.5 9.6 9.05 9.6 H 22.95 Q 23.5 9.6 23.5 10.15 L 23.5 10.95 C 23.5 13.55 21.05 16.05 18.8 16.75 L 18.8 27.2 C 18.8 29.5 13.2 29.5 13.2 27.2 L 13.2 16.75 C 10.95 16.05 8.5 13.55 8.5 10.95 L 8.5 10.15 Z" stroke="${COLOR}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** Handle drawn as an open capsule outline (two parallel edges + rounded tip), not a single thick line. */
function searchHandlePath(): string {
  const cx = 13, cy = 13, outerR = 8.8;
  const angle = Math.PI / 4;
  const u = [Math.cos(angle), Math.sin(angle)];
  const v = [-Math.sin(angle), Math.cos(angle)];
  const start: [number, number] = [cx + (outerR - 0.3) * u[0], cy + (outerR - 0.3) * u[1]];
  const length = 9.2;
  const end: [number, number] = [start[0] + length * u[0], start[1] + length * u[1]];
  const halfWidth = 1.05;
  const offset = (p: [number, number], s: number): [number, number] => [p[0] + s * v[0], p[1] + s * v[1]];
  const fmt = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const e1Start = offset(start, halfWidth);
  const e1End = offset(end, halfWidth);
  const e2Start = offset(start, -halfWidth);
  const e2End = offset(end, -halfWidth);
  return `M ${fmt(e1Start)} L ${fmt(e1End)} A ${halfWidth} ${halfWidth} 0 0 1 ${fmt(e2End)} L ${fmt(e2Start)}`;
}

const searchSvg = `
<svg width="96" height="96" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="13" cy="13" r="8.8" stroke="${COLOR}" stroke-width="1.3" fill="none"/>
  <circle cx="13" cy="13" r="4.8" stroke="${COLOR}" stroke-width="1.3" fill="none"/>
  <path d="${searchHandlePath()}" stroke="${COLOR}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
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
