// The painted places of chapter 8, by area.
import { MARSHWORLD, TULA, CITY, GARDENS } from './mexico.js';
import { CUZCO, ROAD } from './andes.js';
import { BUILDINGS } from './buildings.js';
export const WORLDS = { marsh: MARSHWORLD, tula: TULA, tenoch: CITY, gardens: GARDENS, cuzco: CUZCO, road: ROAD };
// the redrawn buildings stand in for the old ones, and neighbours get their own version of a shared house. The marsh is painted first
Object.assign(MARSHWORLD.art, BUILDINGS);
for (const w of [CUZCO, ROAD]) { delete w.art.c8_terrace; delete w.art.c8_ropebridge; }
const swaps = (w, o) => { w.swap = { ...w.swap, ...o }; };
swaps(MARSHWORLD, { 'c8_reedhut@12': 'b_hut2', 'c8_reedhut@9': 'b_hut3' });
swaps(CITY, { 'c8_house@14,21': 'b_casa2', 'c8_house@18,21': 'b_casa3', 'c8_house@10,26': 'b_casa4', 'c8_house@18,26': 'b_casa5',
  'c8_stall@13': 'b_stall_feather', 'c8_stall@18': 'b_stall_cloth', 'c8_stall@23': 'b_stall_jade', 'c8_stall2@13': 'b_stall_food', 'c8_stall2@18': 'b_stall_mats', 'c8_stall2@23': 'b_stall_knives' });
swaps(CUZCO, { 'c8_incahouse@34': 'b_incahouse2' });
swaps(ROAD, { 'c8_tambo@13': 'b_tambo2', 'c8_tambo@41': 'b_tambo3', 'c8_tambo@55': 'b_tambo4' });
