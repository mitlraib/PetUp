
export const baseFontSizes = {
  sm: 10,
  md: 15,
  lg: 20,
  xl: 25,
  xxl: 30,
  xxxl: 35,
};

/** ברירת מחדל (ללא קנה מידה); לקנה מידה דינמי השתמשו ב־buildScaledFontSizes */
export const fontSizes = baseFontSizes;

export function buildScaledFontSizes(scale) {
  const s = typeof scale === 'number' && scale > 0 ? scale : 1;
  const out = {};
  for (const key of Object.keys(baseFontSizes)) {
    out[key] = Math.round(baseFontSizes[key] * s * 10) / 10;
  }
  return out;
}

export const spacing = {
  sm: 10,
  md: 15,
  lg: 20,
  xl: 25,
  xxl: 30,
  xxxl: 35,
  cubeSize: 40,
};

export const radii = {
  sm: 12,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999,
};
