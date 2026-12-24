// The painted places of chapter 11, by area.
import { WITTENBERG, ENGLAND, YORKSHIRE } from './country.js';
import { FLORENCE, LONDON, FRANCE } from './cities.js';
import { BUILDINGS } from './buildings.js';
export const WORLDS = { wittenberg: WITTENBERG, florence: FLORENCE, england: ENGLAND, london: LONDON, france: FRANCE, yorkshire: YORKSHIRE };
// the redrawn buildings stand in for the old ones, and shared houses get their own version in each place
Object.assign(WITTENBERG.art, BUILDINGS);
WITTENBERG.swap = { ...WITTENBERG.swap, 'c11_cottage@7': 'b_cotde2' };
ENGLAND.swap = { ...ENGLAND.swap, 'c11_house@25': 'b_houseen2', c11_cottage: 'b_coten1', 'c11_cottage@26': 'b_coten2', 'c11_cottage@35': 'b_coten3' };
LONDON.swap = { ...LONDON.swap, c11_house: 'b_houselon' };
FRANCE.swap = { ...FRANCE.swap, 'c11_chateau@34': 'b_chateau2', 'c11_chateau@8': 'b_chateau3' };
YORKSHIRE.swap = { ...YORKSHIRE.swap, c11_cottage: 'b_cotyk1', 'c11_cottage@13': 'b_cotyk2', 'c11_cottage@27': 'b_cotyk3', 'c11_cottage@35': 'b_cotyk4' };
