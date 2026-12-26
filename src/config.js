// Global constants. Tweak BALANCE to change how the fight feels.

// Internal resolution. The canvas is always an integer multiple of this.
export const W = 480;
export const H = 270;

export const FONT_BODY = 'VT323, "Courier New", monospace';
export const FONT_TITLE = '"Press Start 2P", VT323, monospace';

// The box the local player's mini-game lives in.
export const BOX = { x: 90, y: 104, w: 300, h: 162 };

export const CLASSES = {
  knight: { id: 'knight', name: 'Knight', skill: 'Vocab', kind: 'vocab', color: 0xe35d5d, css: '#ff8a8a',
    desc: 'Slash the right definition.' },
  archer: { id: 'archer', name: 'Archer', skill: 'Timeline', kind: 'timeline', color: 0x6fcf6f, css: '#8fe88f',
    desc: 'Shoot falling events, oldest first.' },
  mage: { id: 'mage', name: 'Mage', skill: 'Match-up', kind: 'regions', color: 0x6fa8ff, css: '#9cc4ff',
    desc: 'Link each term to where it belongs, fast.' },
  healer: { id: 'healer', name: 'Healer', skill: 'Cause & Effect', kind: 'causeEffect', color: 0xf2d35b, css: '#ffe27a',
    desc: 'Right effect heals all. Wrong hurts all.' }
};
export const CLASS_ORDER = ['knight', 'archer', 'mage', 'healer'];
export const BOT_NAMES = ['Ada', 'Kai', 'Zoe', 'Leo'];

export const BALANCE = {
  playerMaxHp: 100,
  bossHp: 2000,                 // default; a chapter can override with boss.hp
  phaseAt: [0.66, 0.33],        // boss HP fractions where phase 2 and 3 begin
  timeScale: [1, 0.9, 0.8],     // question timers are multiplied by this per phase (gentle, so reading still pays)

  damage: 12,                   // boss damage for one full correct answer
  healerDamage: 4,
  healAmount: 10,               // healer correct: everyone heals this much
  healerWrongDamage: 6,         // healer wrong: everyone loses this much
  streakBonus: 0.10,            // +10% damage per right answer in a row, so accuracy beats speed...
  streakCap: 10,                // ...up to this many steps (double damage)

  comboGain: 6,
  comboLoss: 8,
  comboMax: 100,
  superDamage: 150,

  bulletDamage: 8,              // one bullet hit in the dodge phase
  dodgeMs: [3500, 4000, 4500],
  downMs: 5000,                 // how long a player at 0 HP is out
  reviveHp: 50,

  // The boss hits everyone on a timer so the healer always has a job.
  bossPulse: [{ every: 12000, dmg: 5 }, { every: 10000, dmg: 7 }, { every: 8000, dmg: 9 }],

  bot: { accuracy: 0.7, minMs: 3500, maxMs: 6500, hitChance: 0.5 }
};
