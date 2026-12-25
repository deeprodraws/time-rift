// The painted places of chapter 9, by area.
import { PORTUGAL } from './shore.js';
import { GENOA } from './genoa.js';
import { FLORENCE } from './florence.js';
import { PLAGUE } from './plague.js';
import { HAWAII } from './hawaii.js';
import { AFRICA } from './africa.js';
import { BUILDINGS } from './buildings.js';
import { herd } from '../../core/herd.js';
// animals the chapter's own code moves about, from the shared herd
AFRICA.art = { ...AFRICA.art, ...herd('c9_giraffe', 'c9_zebra') };
export const WORLDS = { portugal: PORTUGAL, genoa: GENOA, florence: FLORENCE, plague: PLAGUE, hawaii: HAWAII, fleet: AFRICA };
// the redrawn buildings stand in for the old ones, and each city gets its own houses in place of one shared house
Object.assign(PORTUGAL.art || (PORTUGAL.art = {}), BUILDINGS);
GENOA.swap = { ...GENOA.swap, 'c9_house@18': 'b_genA', 'c9_house@23': 'b_genB', 'c9_house@40': 'b_genC' };
