// Small pieces the chapter 26 shots share: the two superpowers' flags.
// Original art, painted in code.

const star = (x, y, R) => { const d = Math.hypot(x, y); if (d > R) return false; const a = ((Math.atan2(x, -y) / (Math.PI * 2) * 5) % 1 + 1) % 1, e = Math.abs(a - 0.5) * 2; return d < R * (0.38 + 0.62 * Math.pow(e, 2.2)); };

export const usa = (k, q) => {
  if (k < 0.46 && q < 0.54) return (Math.floor(k * 26) % 3 === 1 && Math.floor(q * 24) % 3 === 1) ? '#f4f0e8' : '#2c3c74';
  return Math.floor(q * 9) % 2 ? '#f0e8dc' : '#b82c38';
};
export const ussr = (k, q, r) => star((k - 0.22) * r, q - 0.28, 0.17) ? '#f8c844' : '#c02830';
