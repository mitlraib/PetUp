import React from 'react';
import Svg, { Ellipse, Path } from 'react-native-svg';
import colors from '@/src/utils/colors';

/** Dog paw — broad-heart main pad + four tall toe ellipses (PetUp mock). */
export default function DogPawIcon({ size = 36, color = colors.namePill }) {
  const stroke = 2.1;

  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      {/* Main pad — wide heart: convex top arc, concave bottom with two lobes */}
      <Path
        d="
          M 10 17.8
          Q 18 13.4 26 17.8
          C 27.4 21.2 27.2 25.2 25.1 28.2
          C 23.8 29.8 22 30.6 20.2 30.3
          C 19.4 30.1 18.7 29.4 18 28.4
          C 17.3 29.4 16.6 30.1 15.8 30.3
          C 14 30.6 12.2 29.8 10.9 28.2
          C 8.8 25.2 8.6 21.2 10 17.8
          Z
        "
        stroke={color}
        strokeWidth={stroke}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Central toes — tallest, vertical, side by side */}
      <Ellipse cx={13.2} cy={6.8} rx={2} ry={3.35} stroke={color} strokeWidth={stroke} strokeLinecap="round" />
      <Ellipse cx={22.8} cy={6.8} rx={2} ry={3.35} stroke={color} strokeWidth={stroke} strokeLinecap="round" />

      {/* Outer toes — shorter, lower, tilted outward on the arc */}
      <Ellipse
        cx={7.6}
        cy={10.2}
        rx={1.85}
        ry={3}
        transform="rotate(-15 7.6 10.2)"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
      />
      <Ellipse
        cx={28.4}
        cy={10.2}
        rx={1.85}
        ry={3}
        transform="rotate(15 28.4 10.2)"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
      />
    </Svg>
  );
}
