// The heroes a player can be in the Deep Archive. The first four are the adventure's own.
// The rest are looks only: they have no fights, so they must never reach a chapter or a boss.
import { CLASSES, CLASS_ORDER } from '../config.js';

export const HEROES = {
  ...Object.fromEntries(CLASS_ORDER.map(id => [id, { name: CLASSES[id].name, css: CLASSES[id].css }])),
  captain: { name: 'Captain', css: '#9cb0ff' },
  blacksmith: { name: 'Blacksmith', css: '#ff9a4a' },
  miner: { name: 'Miner', css: '#ffd23f' },
  scribe: { name: 'Scribe', css: '#ff7a7a' },
  explorer: { name: 'Explorer', css: '#d8c06a' },
  inventor: { name: 'Inventor', css: '#4fd8cc' }
};
export const HERO_ORDER = Object.keys(HEROES);
export const heroOr = (id, other = HERO_ORDER[0]) => (HEROES[id] ? id : other);
