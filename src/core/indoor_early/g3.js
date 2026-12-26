// Indoor quest steps for chapters 7 to 9. Same shape as the list in core/indoor.js.
import { Q, T } from '../indoor_kit.js';

export const QUESTS = [
  Q(7, 'birds_done', ['zimbabwe', 'The Great Enclosure'], 'Learn what fills the Great Enclosure', { pages: [217, 222, 223],
    remind: 'All three birds! Now step into the Great Enclosure, right here. Its keeper will show you where our wealth comes from. Then come back to me.',
    intro: ['This is a royal court. Our builders fitted its stones without mortar, the paste that holds most walls together.', 'But a kingdom needs more than walls. Look at three things in this room.'],
    things: [
      T('c7beads', 'A string of glass beads', 'Small beads of colored glass. Traders carried them here from the coast.'),
      T('c7bowl', 'A porcelain bowl', 'Porcelain is a fine, hard pottery. This came from China, by ship, across the Indian Ocean.'),
      T('c7gold', 'A dish of gold', 'It comes from gold fields inland. We trade it at Sofala, an Arab port on the coast.'),
    ],
    ask: { q: 'How did a bowl from China get so far inland?', options: ['Our builders copied it here', 'An army brought it from China', 'Through trade at the coast, where our gold goes'], answer: 2, wrong: 'Think of the gold, and the port of Sofala.' },
    end: ['Yes. Whoever controls the gold can trade with the coast, and the coast trades across the ocean.', 'Now go back to the medium. The bird of God links this place to the spirits.'],
    note: 'Great Zimbabwe grew strong on inland gold, traded through the port of Sofala. Archaeologists found glass beads and porcelain in its ruins, proof of that trade.' }),

  Q(8, 'steward_paid', ['tenoch', 'The Tribute Storehouse'], 'Visit the tribute storehouse on foot', { pages: [231, 234, 235],
    remind: 'The loads are in, but I need them checked. Walk to the Tribute Storehouse, in the southeast of the city. Then report to me.',
    intro: ['Tribute is what conquered peoples must send to their rulers. We store it here.', 'Look at three things. They will tell you how much each town must send.'],
    things: [
      T('c8mantles', 'A stack of cotton mantles', 'Mantles are cloaks. More than 120,000 of them come to this city every year.'),
      T('c8maize', 'A basket of corn', 'Some towns must send food too. This town accepted our rule without a fight, so we ask it for less.'),
      T('c8shield', 'A captured war shield', 'It belonged to a town that fought us and lost. Now that town must send more.'),
    ],
    ask: { q: 'One town gave in. Another fought and lost. Who sends more?', options: ['The town that gave in', 'The town that fought', 'Both send the same'], answer: 1, wrong: 'Look at the corn and the shield again. What did each town do?' },
    end: ['Yes. That is a warning to every town: give in early and pay less.', 'The state hands these goods out again. Nobles are richly rewarded. Commoners get far less.'],
    note: 'The Aztecs set tribute by how a people had acted: those who surrendered paid less than those who fought. The state then shared out the goods, mostly to nobles.' }),

  Q(9, 'port_done', ['portugal', "Prince Henry's Tower"], 'Help the pilot pack in the tower', { who: 1, pages: [264, 265],
    remind: 'Another ship is getting ready for the ocean. Go into my tower and help the pilot choose what to take. Then come back to me.',
    intro: ['We are packing a ship for the open Atlantic. Out there we cannot follow the coast.', 'Check each thing. Take what will help us on the ocean. Leave what will not.'],
    choices: ['Take it aboard', 'Leave it here'],
    things: [
      T('c9compass', 'A compass', 'It shows us which way is north.', { answer: 0, right: 'Yes. Europeans learned about it from Arab merchants and the Chinese.', wrong: 'With no coast in sight, we need to know which way is north.' }),
      T('c9astrolabe', 'An astrolabe', 'It measures the stars to find our latitude. That means how far north or south we are.', { answer: 0, right: 'Yes. When we cannot see land, we can still use the stars.', wrong: 'Without it, we cannot tell how far south we have sailed.' }),
      T('c9chart', 'A sea chart', 'A map for sailors. European maps have been getting better since the last century.', { answer: 0, right: 'Yes. Better maps make longer voyages possible.', wrong: 'Sail the Atlantic without a map? Take it.' }),
      T('c9oars', 'A pair of galley oars', 'A galley is a shallow ship that is rowed. Galleys sail the Mediterranean Sea.', { answer: 1, right: 'Yes. A shallow, rowed ship is wrong for the Atlantic. Our new ships use sails.', wrong: 'Galleys are too shallow for the Atlantic. Our new ships use sails, not oars.' }),
    ],
    ask: { q: 'No land in sight. How do we learn how far south we are?', options: ['Count the waves', 'Use the astrolabe and the stars', 'Row until we see a town'], answer: 1, wrong: 'One of the tools you packed measures the stars.' },
    end: ['We are ready. A hundred years ago, a voyage like this was impossible.', 'Prince Henry wants knowledge, profit, and to spread the Christian faith. Go and tell him we are packed.'],
    note: 'Compasses, astrolabes, better maps and new sailing ships let Europeans enter the open Atlantic. Arab merchants and the Chinese had passed on knowledge of the instruments.' }),
];

// Floor things only these chapters need, 14 by 12, drawn like the ART in core/roomquest.js.
export const ART = {
  // a loop of glass beads
  c7beads: R => { R('#3a2a1c', 3, 1, 8, 1); R('#3a2a1c', 3, 10, 8, 1); R('#3a2a1c', 1, 3, 1, 6); R('#3a2a1c', 12, 3, 1, 6); [[5, 0, 'r'], [9, 1, 'b'], [11, 4, 'y'], [9, 8, 'r'], [5, 9, 'g'], [1, 8, 'b'], [0, 4, 'y'], [1, 1, 'g']].forEach(([x, y, k]) => { const [a, d] = { r: ['#e04438', '#8c1c20'], b: ['#3f8ae0', '#1c4688'], y: ['#f0be38', '#9a6a14'], g: ['#3cb070', '#1a6440'] }[k]; R(d, x, y, 3, 3); R(a, x, y, 3, 2); R('#ffffff', x, y, 1, 1); }); },
  // a white bowl with blue painting
  c7bowl: R => { R('#26304a', 0, 2, 14, 4); R('#26304a', 1, 6, 12, 2); R('#26304a', 3, 8, 8, 2); R('#26304a', 4, 10, 6, 2); R('#f6f8fc', 1, 3, 12, 3); R('#c4d0e4', 2, 3, 10, 1); R('#f6f8fc', 2, 6, 10, 1); R('#f6f8fc', 4, 7, 6, 2); R('#d4dcea', 5, 10, 4, 1); for (const x of [2, 5, 8, 11]) R('#2f5fc0', x, 5, 1, 1); for (const x of [3, 6, 9]) R('#2f5fc0', x, 6, 2, 1); },
  // gold lumps heaped in a clay dish
  c7gold: R => { R('#6a4a10', 3, 2, 8, 5); R('#6a4a10', 5, 0, 4, 3); R('#e8b030', 5, 1, 3, 2); R('#f4cc50', 3, 3, 3, 3); R('#e8b030', 7, 3, 4, 3); R('#fff3b8', 6, 1, 1, 1); R('#fff3b8', 4, 3, 1, 1); R('#fff3b8', 8, 4, 1, 1); R('#3a1c10', 0, 6, 14, 3); R('#3a1c10', 2, 9, 10, 3); R('#a85a34', 1, 7, 12, 1); R('#8a4426', 2, 8, 10, 2); R('#8a4426', 4, 10, 6, 1); },
  // folded cloaks in a neat pile
  c8mantles: R => { R('#2e2018', 1, 0, 12, 12); R('#2e2018', 0, 1, 14, 10); for (const [y, a, b, t] of [[1, '#fbf6e8', '#d6c8a8', '#c8342e'], [5, '#e8705a', '#b04434', '#fbf0d0'], [8, '#fbf6e8', '#d6c8a8', '#2f8a9a']]) { R(a, 1, y, 12, 2); R(b, 2, y + 2, 11, 1); R(b, 1, y, 1, 2); R(t, 3, y + 1, 1, 1); R(t, 5, y + 1, 1, 1); R(t, 7, y + 1, 1, 1); R(t, 9, y + 1, 1, 1); R(t, 11, y + 1, 1, 1); } R('#2e2018', 1, 4, 12, 1); R('#fbf6e8', 9, 10, 3, 1); R('#c8342e', 9, 11, 1, 1); R('#c8342e', 11, 11, 1, 1); },
  // corn cobs standing in a woven basket
  c8maize: R => { for (const [x, y] of [[1, 2], [5, 0], [9, 2]]) { R('#4a3408', x, y, 4, 7); R('#f0c030', x + 1, y + 1, 2, 6); R('#fff0a0', x + 1, y + 1, 1, 1); R('#c89018', x + 2, y + 3, 1, 1); R('#5a9a3c', x, y + 4, 1, 3); R('#5a9a3c', x + 3, y + 4, 1, 3); } R('#3a2210', 0, 7, 14, 5); R('#b07a40', 1, 8, 12, 3); for (let x = 1; x < 13; x += 4) { R('#7a4e24', x, 8, 2, 1); R('#7a4e24', x + 2, 9, 2, 1); R('#7a4e24', x, 10, 2, 1); } },
  // a round shield with a feather fringe
  c8shield: R => { R('#2a1814', 4, 0, 6, 9); R('#2a1814', 2, 1, 10, 7); R('#2a1814', 1, 3, 12, 4); R('#d8a02a', 4, 1, 6, 7); R('#d8a02a', 2, 3, 10, 3); R('#b8342c', 5, 2, 4, 5); R('#b8342c', 4, 3, 6, 3); R('#f4e4b0', 6, 4, 2, 1); for (const [x, c] of [[2, '#2f9a6a'], [4, '#c23a34'], [6, '#2f9a6a'], [8, '#c23a34'], [10, '#2f9a6a']]) { R('#1c2a20', x, 8, 2, 4); R(c, x, 8, 1, 3); } },
  // a round compass with a red and white needle
  c9compass: R => { R('#3a240c', 4, 0, 6, 12); R('#3a240c', 2, 1, 10, 10); R('#3a240c', 1, 3, 12, 6); R('#c8922c', 4, 1, 6, 10); R('#c8922c', 2, 3, 10, 6); R('#f4ecd4', 4, 2, 6, 8); R('#f4ecd4', 3, 4, 8, 4); R('#d02828', 6, 2, 2, 4); R('#3a4a6a', 6, 6, 2, 4); R('#14100c', 6, 5, 2, 1); R('#8a7a5a', 3, 5, 1, 1); R('#8a7a5a', 10, 5, 1, 1); },
  // a brass ring with a hanging loop, cross bars and a slanted pointer
  c9astrolabe: R => { R('#4a300c', 6, 0, 2, 2); R('#e8b84a', 6, 0, 2, 1); R('#4a300c', 4, 1, 6, 11); R('#4a300c', 2, 2, 10, 9); R('#4a300c', 1, 4, 12, 5); R('#e8b84a', 4, 2, 6, 9); R('#e8b84a', 2, 4, 10, 5); R('#2a2030', 5, 3, 4, 7); R('#2a2030', 3, 5, 8, 3); R('#b8842c', 6, 3, 2, 7); R('#b8842c', 3, 6, 8, 1); R('#fff3b8', 4, 4, 2, 1); R('#fff3b8', 5, 5, 2, 1); R('#fff3b8', 7, 7, 2, 1); R('#fff3b8', 8, 8, 2, 1); },
  // an unrolled map: land, sea and a dotted course
  c9chart: R => { R('#3a2a18', 0, 1, 14, 10); R('#ecdcb0', 1, 2, 12, 8); R('#c4a468', 0, 1, 2, 10); R('#c4a468', 12, 1, 2, 10); R('#7ab0c8', 3, 3, 8, 6); R('#5a8a48', 8, 3, 3, 3); R('#5a8a48', 9, 6, 2, 3); R('#5a8a48', 3, 3, 1, 2); for (const [x, y] of [[7, 5], [6, 6], [5, 7]]) R('#c02828', x, y, 1, 1); },
  // two crossed oars with broad blades
  c9oars: R => { for (let i = 0; i < 9; i++) { R('#4a2c12', 2 + i, 2 + i, 3, 2); R('#4a2c12', 9 - i, 2 + i, 3, 2); } for (let i = 0; i < 9; i++) { R('#c08a4c', 3 + i, 2 + i, 1, 1); R('#c08a4c', 10 - i, 2 + i, 1, 1); } R('#4a2c12', 0, 0, 5, 5); R('#4a2c12', 9, 0, 5, 5); R('#d8a868', 1, 1, 3, 3); R('#d8a868', 10, 1, 3, 3); },
};
