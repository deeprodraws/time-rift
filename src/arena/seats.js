// Where up to ten players stand in The Deep Archive, and their colors.

export const TINT = [0xff9a9a, 0x9be79b, 0xa9c8ff, 0xffe27a, 0xffb36b, 0xff9ae0, 0x6fe0c8, 0xd0a4ff, 0xffffff, 0xc4dc5a];
export const COLORS = TINT.map(c => '#' + c.toString(16).padStart(6, '0'));

const STEP = 14;                       // how far a pillar drops onto its last heart

// Up to four stand in one row. More stand in a zigzag of two rows, smaller, so
// the front row's heroes show between the back row's pillars.
export function seatAt(i, n) {
  if (n <= 4) return { x: Math.round(240 + (i - (n - 1) / 2) * 104), top: 172, size: 1, tall: 44, font: 16, back: false };
  const gap = Math.min(52, 348 / (n - 1)), back = i % 2 === 0;
  return { x: Math.round(240 + (i - (n - 1) / 2) * gap), top: back ? 146 : 194, size: 0.8, tall: 32, font: 13, back };
}

export const topFor = (at, lives) => at.top + (lives > 1 ? 0 : Math.round(STEP * at.size));
