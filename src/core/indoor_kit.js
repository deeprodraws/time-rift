// The two helpers every indoor quest is written with (see core/indoor.js for the fields).
export const Q = (ch, final, house, step, o) => ({ ch, final, house, step, flag: `in${ch}`, who: 0, ...o });
export const T = (art, name, look, more) => ({ art, name, look, ...more });
