// Indoor quest steps for chapters 1 to 3. Same shape as the list in core/indoor.js.
// pages: PDF page numbers in the class textbook, so the text can be checked.
import { Q, T } from '../indoor_kit.js';

export const QUESTS = [
  Q(1, 'seed_done', ['village', "A Farmer's House"], "See what farming changed, in the farmer's house", {
    pages: [52, 53, 54],
    remind: "What a harvest! But first visit the farmer's house, just east of here. See what farming has done to our lives.",
    intro: ['My grandparents hunted animals and gathered wild plants. Now we farm, and we stay in one place.', 'Look at three things in this house. See what farming gave us, and what it cost.'],
    things: [
      T('g1_grain', 'A full grain jar', 'Farming gives much more food than hunting and gathering did. We can even store some for later.', { at: [2, 3] }),
      T('g1_hoe', 'A worn hoe', 'Farming is harder work than hunting and gathering was. Farmers tell of a golden time long ago, with far less work.', { at: [6, 2] }),
      T('g1_sickbed', 'A sick bed', 'Someone in this house is ill. We all live close together in a village now, so sickness spreads easily.', { at: [4, 5] }),
    ],
    ask: { q: 'What did farming bring to this village?', options: ['Only good things', 'More food, but harder work and more sickness', 'Less food than hunting did'], answer: 1, wrong: 'Think of all three: the full jar, the worn hoe and the sick bed.' },
    end: ['Yes. That is why some groups knew about farming and still kept their old ways.', 'But farming could feed many more people, so it slowly spread.'],
    note: 'Farming gave a much larger food supply and some surplus to store. It also meant harder work and easier spread of disease, so some groups stayed away from it.' }),

  Q(2, 'ivory_done', ['zenj', 'The Ivory Store'], 'Sort the goods in the Ivory Store', {
    pages: [94, 217],
    remind: 'You have my porcelain! One more job first. Go into the Ivory Store and help my keeper sort the goods.',
    intro: ['Some goods here are African, and we sell them across the sea. Others came to us by ship. They are all mixed up!', 'Look at each one. Load what we sell. Keep what we bought.'],
    choices: ['Load it on a ship to sell', 'Keep it, we bought it'],
    things: [
      T('g1_tusk', 'A long tusk', 'An elephant tusk. This is ivory. African traders carried it here from the interior, the land far from the coast.', { answer: 0, right: 'Yes. Ships come from across the ocean to buy our ivory.', wrong: 'Ivory comes from Africa. We sell it.' }),
      T('g1_bowl', 'A porcelain bowl', 'Porcelain is fine, smooth pottery. This bowl was made in China.', { answer: 1, right: 'Yes. Our ruling families love porcelain from China.', wrong: 'It was made in China. It has already crossed the sea to us.' }),
      T('g1_gold', 'A bowl of gold', 'This gold came from the interior of Africa too.', { answer: 0, right: 'Yes. Kilwa, one of the towns on this coast, does very well from gold.', wrong: 'The gold is from Africa. Buyers sail here to get it.' }),
      T('silk', 'Rolls of silk', 'Silk is soft, shiny cloth. These rolls came from Persia, across the sea.', { answer: 1, right: 'Yes. Our ruling families buy silk from Persia too.', wrong: 'It came from Persia. We bought it.' }),
    ],
    end: ['Thank you. Ivory and gold go out. Silk and porcelain come in.', 'People are sold from this coast as slaves too. That is also part of this trade.'],
    note: 'East African ports sold ivory, gold, iron and enslaved people. In return came silk from Persia and porcelain from China for the ruling Muslim families.' }),

  Q(3, 'adv_done', ['karakorum', 'Inside the Palace of Tents'], 'Look inside the Palace of Tents', {
    pages: [131],
    remind: 'You found all three. Before we talk, go into my palace, the great tent. See how I treat the peoples I have beaten.',
    intro: ['The khan calls wise people here from every part of his empire.', 'Talk to the holy man and look at the scroll and the seal. See how the khan treats the peoples he has beaten.'],
    things: [
      T('g1_scroll', 'A painted scroll', 'The khan cannot read. But once a war is over, he wants to know all about the art and learning of the people he beat.', { at: [9, 5] }),
      T(null, 'the holy man', 'The khan keeps the beliefs of his ancestors, who honored the spirits of nature. But he lets people of every religion pray in their own way.', { person: 1 }),
      T('g1_seal', 'A seal', 'A stamp that shows an order is real. Muslim and Chinese officials help the khan run his empire.', { at: [9, 3] }),
    ],
    ask: { q: 'How does the khan treat beaten peoples after a war?', options: ['He makes them all follow his religion', 'He sends their wise people away', 'He uses their skills and allows their religions'], answer: 2, wrong: 'Think of the holy man, and of the officials who use that seal.' },
    end: ['Yes. In war he destroys whole cities. In peace he listens to anyone wise or skilled.', 'He is waiting outside. Take him your three advisors.'],
    note: 'Chinggis Khan could not read, but he was curious about the learning of the peoples he conquered. He used Muslim and Chinese officials and allowed all religions.' }),
];

// Floor things only these chapters need, 14 by 12, drawn like the ART in core/roomquest.js.
export const ART = {
  g1_grain: R => { R('#3a1c10', 3, 4, 8, 1); R('#3a1c10', 1, 5, 12, 6); R('#3a1c10', 3, 11, 8, 1); R('#b8683a', 2, 6, 10, 4); R('#b8683a', 3, 5, 8, 6); R('#d88a54', 3, 6, 2, 3); R('#8a4422', 10, 6, 2, 4); R('#f4e0b0', 2, 7, 10, 1); R('#d8a02a', 2, 2, 10, 2); R('#f4d050', 3, 1, 8, 2); R('#f4d050', 5, 0, 4, 1); for (const [x, y] of [[4, 1], [7, 0], [9, 2], [6, 2]]) R('#fff3b8', x, y, 1, 1); R('#3a1c10', 2, 4, 10, 1); R('#d88a54', 3, 4, 8, 1); },
  g1_hoe: R => { for (let i = 0; i < 9; i++) { R('#4a2c14', 1 + i, 10 - i, 2, 2); R('#a8743a', 1 + i, 10 - i, 1, 1); } R('#2a2a34', 7, 0, 6, 3); R('#a8a49c', 8, 0, 5, 2); R('#2a2a34', 10, 2, 4, 5); R('#a8a49c', 11, 2, 2, 4); R('#d8d4c8', 11, 1, 1, 4); },
  g1_sickbed: R => { R('#3a2010', 0, 1, 2, 11); R('#3a2010', 12, 5, 2, 7); R('#8a5a30', 0, 1, 1, 10); R('#3a2010', 1, 9, 12, 1); R('#8a5a30', 1, 8, 12, 1); R('#f4f1e8', 1, 5, 4, 3); R('#5a3420', 2, 2, 4, 2); R('#e0a878', 2, 4, 4, 2); R('#3a2010', 3, 4, 1, 1); R('#3a2010', 5, 4, 1, 1); R('#f4f1e8', 2, 3, 4, 1); R('#3a6a8a', 5, 6, 8, 3); R('#6a9aba', 6, 5, 6, 1); R('#6a9aba', 5, 6, 8, 1); },
  g1_tusk: R => { const P = [[0, 1, 2], [1, 2, 3], [2, 4, 3], [3, 5, 4], [5, 6, 4], [7, 7, 4], [9, 7, 4], [11, 7, 4]]; for (const [x, y, h] of P) R('#4a3a28', x, y - 1, 3, h + 2); for (const [x, y, h] of P) R('#f4ead0', x, y, 2, h); for (const [x, y, h] of P) R('#c8b488', x, y + h - 1, 2, 1); R('#8a6a48', 12, 7, 1, 4); },
  g1_bowl: R => { R('#24344a', 1, 3, 12, 5); R('#24344a', 3, 7, 8, 4); R('#f4f8fc', 2, 4, 10, 3); R('#f4f8fc', 4, 7, 6, 2); R('#c8d8e8', 5, 9, 4, 1); R('#8aa4c0', 2, 4, 10, 1); for (const x of [3, 6, 9]) { R('#2a5ab8', x, 5, 2, 1); R('#2a5ab8', x, 6, 1, 1); } R('#2a5ab8', 5, 8, 4, 1); },
  g1_gold: R => { R('#3a2010', 1, 6, 12, 4); R('#3a2010', 3, 9, 8, 3); R('#8a5a30', 2, 7, 10, 2); R('#8a5a30', 4, 9, 6, 2); R('#b9773a', 2, 7, 10, 1); R('#8a5a10', 3, 2, 8, 4); R('#e8b84a', 2, 5, 10, 2); R('#e8b84a', 4, 3, 6, 2); R('#ffd75e', 5, 2, 3, 2); R('#fff3b8', 6, 2, 1, 1); R('#fff3b8', 4, 5, 1, 1); R('#fff3b8', 9, 4, 1, 1); },
  g1_scroll: R => { R('#3a1c14', 1, 0, 12, 3); R('#a83a30', 2, 1, 10, 1); R('#e8b84a', 0, 1, 1, 1); R('#e8b84a', 13, 1, 1, 1); R('#8a7040', 2, 3, 10, 6); R('#f0e4c0', 3, 3, 8, 6); R('#d8583a', 8, 3, 2, 2); R('#5a7a6a', 4, 6, 4, 2); R('#5a7a6a', 5, 5, 2, 1); R('#7a9a8a', 7, 7, 4, 1); R('#4a6a9a', 3, 8, 8, 1); R('#3a1c14', 1, 9, 12, 3); R('#a83a30', 2, 10, 10, 1); R('#e8b84a', 0, 10, 1, 1); R('#e8b84a', 13, 10, 1, 1); },
  g1_seal: R => { R('#2a1c10', 4, 0, 6, 6); R('#e8b84a', 5, 1, 4, 4); R('#fff3b8', 5, 1, 1, 3); R('#2a1c10', 2, 5, 10, 4); R('#c8882a', 3, 6, 8, 2); R('#e8b84a', 3, 6, 8, 1); R('#8c1c28', 2, 9, 10, 3); R('#d8383a', 3, 9, 8, 2); R('#f4d0c0', 4, 10, 2, 1); R('#f4d0c0', 8, 10, 2, 1); },
};
