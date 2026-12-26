// Indoor quest steps for chapters 4 to 6. Same shape as the list in core/indoor.js.
import { Q, T } from '../indoor_kit.js';

export const QUESTS = [
  Q(4, 'hw_done', ['country', 'The Examination Hall'], 'Look inside the Examination Hall', { pages: [151, 458],
    remind: 'Good work. One thing more. China needs trained officials. Visit my Examination Hall, then come back to me.',
    intro: ['The Mongols stopped the exams that chose government officials. The Hongwu emperor has brought them back.', 'Look around. See what it takes to pass, and who is watching.'],
    things: [
      T('classics', 'The Confucian classics', 'Old books of Confucian teaching. Scholars who know them well can reach the highest posts again.'),
      T('ricebowl', 'A candidate’s rice bowl', 'Each of us gets one tiny cubicle. We write, eat and sleep in it for days until the exam ends.'),
      T('struck', 'A page with lines crossed out', 'The emperor disliked these lines, so they are gone from the exams forever. He wants scholars, but on his terms.'),
    ],
    ask: { q: 'Hongwu did not fully trust scholars. Why bring back the exams?', options: ['He wanted Mongols back in office', 'He needed educated, loyal officials', 'He wanted to teach farmers to read'], answer: 1, wrong: 'Not quite. Think of the classics. What jobs do the scholars who know them get?' },
    end: ['Yes. He grew up poor, with little schooling, and he is wary of us. But he cannot run China without us.', 'Now wish me luck. I have days of writing ahead.'],
    note: 'The Hongwu emperor brought back and expanded the civil service exams, which the Mongols had stopped. He needed educated, loyal officials, but he limited their power and cut Confucian passages he disliked.' }),

  Q(5, 'coffee_done', ['mocha', "A Spice Merchant's House"], 'Visit the spice merchant’s house', { pages: [164],
    remind: 'He did not ban it? Then coffee can travel. Visit the spice merchant’s house in Mocha and learn how it moves.',
    intro: ['You want to know how coffee travels? I keep three things that tell the story.', 'Look at them in order. Start with the plant.'],
    things: [
      T('coffeebush', 'A young coffee plant', 'First, the plant. It comes from Ethiopia in Africa, just across the Red Sea from us.', { at: [4, 2] }),
      T('coffeecup', 'A Sufi’s cup', 'Next, the drinkers. Sufis are Muslim mystics, known for deep devotion. Here in Yemen they drink coffee to pray all night.', { after: 0, at: [2, 4] }),
      T('coffeesack', 'A sack ready to travel', 'Last, the road. Arab traders and missionaries, people who spread their faith, take coffee to Mecca and South Asia.', { after: 1, at: [8, 5] }),
    ],
    ask: { q: 'What got coffee moving across the Muslim world?', options: ['An order from the caliph', 'A war with Ethiopia', 'Night prayer and Arab travelers'], answer: 2, wrong: 'Think of the cup and the sack. Who drinks coffee, and who carries it?' },
    end: ['Yes! Prayer gave people a reason to drink it. Travelers gave it a road.', 'Now go and tell the elder in the lodge.'],
    note: 'Coffee plants came from Ethiopia. Sufis in Yemen drank coffee to stay up in prayer, and Arab traders and missionaries helped it spread. Faith and travel networks worked together.' }),

  Q(6, 'guild_done', ['london', "The Merchants' Guildhall"], 'Judge the requests in the guildhall', { pages: [199],
    remind: 'Four bales, four shops. Now go into our guildhall. The elder needs help judging some requests.',
    intro: ['A guild is a sworn group of people in the same trade in one city. We want fair shares, steady work and good quality.', 'Four requests are waiting. Turn down any that break those aims.'],
    choices: ['Turn it down', 'Allow it'],
    things: [
      T('badcloth', 'A cloth full of holes', 'A clothmaker wants to sell this as good cloth. The buyer has not seen the holes.', { answer: 0, right: 'Yes. Guilds try to guarantee quality, so buyers need not fear shoddy, badly made goods.', wrong: 'Look at the holes. We promise buyers good quality.' }),
      T('woolbales', 'A load of wool bales', 'A wool ship is in. Every clothier in the guild will buy an equal part.', { answer: 1, right: 'Yes. When all share, no one member can grab all the profit.', wrong: 'Everyone gets a part. That is just what we want.' }),
      T('paper', 'A plan for ten apprentices', 'Apprentices are learners in a trade. One master wants ten of them, to grow much richer than the rest.', { answer: 0, right: 'Yes. We limit apprentices so that no master gains too much wealth.', wrong: 'One master would pull far ahead of the others. Is that a fair share?' }),
      T('loom', 'A training loom', 'A weaver will take on one apprentice and train them well.', { answer: 1, right: 'Yes. Guild rules on apprentices are there to make sure training is good.', wrong: 'One learner, taught well. That helps keep our quality high.' }),
    ],
    ask: { q: 'What matters most to a guild?', options: ['Security and rough equality', 'The most profit for each member', 'New and faster methods'], answer: 0, wrong: 'Think of the wool and the ten apprentices. We do not let one member race ahead.' },
    end: ['Yes. That is also why we are slow to welcome new methods. They could upset the balance.', 'The warden will be glad to hear it is settled.'],
    note: 'Guilds put security and rough equality ahead of the most profit. They limited members and apprentices, checked quality, and discouraged new methods.' }),
];

// Floor things only these chapters need, 14 by 12, drawn like the ART in core/roomquest.js.
export const ART = {
  classics: R => { for (const [x, y, a, b] of [[2, 1, '#b83a30', '#e87060'], [0, 5, '#2a4a8c', '#6a8ed0'], [1, 9, '#a8741c', '#e8b84a']]) { R('#1a1420', x, y, 12, 3); R(a, x, y, 11, 3); R(b, x, y, 11, 1); R('#f4f1e8', x + 9, y + 1, 3, 1); R('#1a1420', x, y + 3, 12, 1); } },
  ricebowl: R => { R('#8a5a30', 9, 0, 1, 5); R('#8a5a30', 11, 0, 1, 5); R('#1c2440', 1, 5, 12, 4); R('#1c2440', 3, 9, 8, 2); R('#1c2440', 4, 11, 6, 1); R('#f4f1e8', 3, 2, 7, 3); R('#ffffff', 4, 1, 4, 2); R('#e8ecf4', 2, 5, 10, 3); R('#3a5aa8', 2, 6, 10, 1); R('#c8d0e0', 4, 8, 6, 2); },
  struck: R => { R('#2a2018', 1, 0, 12, 12); R('#f4ead0', 2, 1, 10, 10); for (const y of [2, 4, 6, 8]) R('#5a4a3a', 3, y, 8, 1); for (let i = 0; i < 8; i++) { R('#d8242c', 3 + i, 1 + i, 2, 2); R('#d8242c', 10 - i, 1 + i, 2, 2); } },
  coffeebush: R => { R('#1c3a1c', 2, 0, 10, 8); R('#1c3a1c', 1, 2, 12, 4); R('#3f8a3a', 3, 1, 8, 6); R('#3f8a3a', 2, 3, 10, 2); R('#6ab84e', 4, 1, 3, 1); R('#6ab84e', 8, 3, 3, 1); for (const [x, y] of [[4, 3], [7, 2], [9, 5], [5, 6], [2, 4]]) R('#e0302c', x, y, 2, 1); R('#5a2c14', 3, 8, 8, 4); R('#c06a38', 4, 8, 6, 3); R('#e09058', 3, 8, 8, 1); },
  coffeecup: R => { R('#d8d4cc', 4, 0, 1, 2); R('#d8d4cc', 5, 2, 1, 1); R('#d8d4cc', 8, 0, 1, 2); R('#d8d4cc', 7, 2, 1, 1); R('#24303c', 2, 3, 9, 8); R('#24303c', 10, 4, 4, 5); R('#f4f1e8', 11, 5, 2, 3); R('#24303c', 11, 6, 1, 1); R('#f4f1e8', 3, 4, 7, 6); R('#4a2410', 3, 4, 7, 2); R('#2f7a8c', 3, 7, 7, 1); R('#24303c', 1, 11, 11, 1); },
  coffeesack: R => { R('#3a2410', 2, 3, 10, 9); R('#c09a62', 3, 4, 8, 7); R('#4a2410', 3, 1, 8, 3); for (const x of [4, 7, 9]) R('#8a4a24', x, 1, 1, 1); R('#8a4a24', 5, 2, 2, 1); R('#e0bc84', 2, 4, 10, 1); R('#4a2410', 6, 6, 3, 5); R('#4a2410', 5, 7, 5, 3); R('#e0bc84', 7, 6, 1, 5); R('#4a2410', 0, 10, 2, 2); R('#4a2410', 12, 9, 2, 2); },
  badcloth: R => { R('#2a2438', 0, 1, 14, 10); R('#7a86b8', 1, 2, 12, 8); R('#a4b0d8', 1, 2, 12, 1); R('#5a6694', 1, 6, 12, 1); for (const [x, y, w, h] of [[3, 4, 3, 2], [8, 3, 2, 2], [9, 7, 3, 2], [4, 8, 2, 1]]) R('#1a1420', x, y, w, h); for (const x of [2, 5, 6, 10]) R('#7a86b8', x, 11, 1, 1); },
  woolbales: R => { for (const x of [0, 7]) { R('#4a4238', x, 3, 7, 8); R('#f4efe0', x + 1, 4, 5, 6); R('#ffffff', x + 1, 3, 2, 2); R('#ffffff', x + 4, 3, 1, 2); R('#cfc6b0', x + 1, 8, 5, 2); R('#8a5a30', x + 3, 4, 1, 6); R('#8a5a30', x + 1, 6, 5, 1); } },
};
