// Indoor quest steps for chapters 10 to 12. Same shape as the list in core/indoor.js.
// `pages`: where the facts are in the textbook PDF (page numbers as a PDF viewer shows them).
import { Q, T } from '../indoor_kit.js';

export const QUESTS = [
  Q(10, 'fifth_paid', ['potosi', "A Drafted Family's Home"], 'Visit the drafted family in Potosi', { pages: [291, 292, 352],
    remind: 'My furnace is busy. While you wait, go to the drafted family’s home, just north of here. See who digs this silver.',
    intro: ['We used to farm our own fields. Then Spain ordered my husband to dig in the silver mine.', 'Look at the things he left here. They will tell you about his work.'],
    things: [
      T('paper', 'A work order', 'He must dig for a set time. The Inca drafted workers this way too. It is called the mita, and Spain brought it back.'),
      T('c10torch', 'A miner’s torch', 'It is dark inside the mountain. The miners work by torchlight.', { at: [11, 4] }),
      T('c10coca', 'A pouch of coca leaves', 'Miners use the leaves to dull their hunger. The work hurts a little less, so high in the mountains.', { at: [5, 5] }),
    ],
    ask: { q: 'How did Spain get many of its miners?', options: ['It sent soldiers from Spain to dig', 'It drafted native people to dig', 'It hired miners from China'], answer: 1, wrong: 'Think of the work order. Who had to go, and who gave the order?' },
    end: ['Yes. Others dig for wages, but more than a third of the miners here are drafted, like him.', 'One of Spain’s own governors said it was our blood and sweat that went to Spain, not silver.'],
    note: 'Spain brought back the mita, the Inca system of drafting workers for short stints. By 1600 Potosi had 150,000 miners, and more than a third were drafted.' }),

  Q(11, 'theses_done', ['wittenberg', 'The Castle Church'], 'Learn Luther’s ideas in the church', { pages: [320, 321],
    remind: 'All four delivered! Now step inside the Castle Church. The pastor will test whether you understand my ideas.',
    intro: ['Luther says faith alone saves people. Nobody can buy it, and no way of life is holier than another.', 'He also wants everyone to know what the Bible says. Judge these four things as he would.'],
    choices: ['Luther is for it', 'Luther is against it'],
    things: [
      T('c11indulgence', 'An indulgence', 'A paper sold for the church. Pay the price, and it promises you salvation, a place with God.', { answer: 1, right: 'Yes. This is what started his protest. He says God’s gift cannot be sold.', wrong: 'Remember, Luther says nobody can buy salvation.' }),
      T('prayerbook', 'A Bible in German', 'Most Bibles are in Latin. Few ordinary people can read that. This one is in the language they speak.', { answer: 0, right: 'Yes. He wants ordinary people to learn from the Bible directly.', wrong: 'Luther wants everyone to know what the Bible says. Would this help?' }),
      T('c11robe', 'A monk’s robe', 'Monks live apart in a monastery, a house of prayer. Many think their life is holier than a farmer’s.', { answer: 1, right: 'Yes. Luther was a monk, but he came to say that monasteries were wrong.', wrong: 'Luther says no way of life is holier than another.' }),
      T('c11ring', 'A wedding ring for a priest', 'The Catholic church says priests may not marry. This priest wants to live like other people.', { answer: 0, right: 'Yes. He says priests should marry, and he married too.', wrong: 'If a priest’s life is not holier than yours, why should he not marry?' }),
    ],
    ask: { q: 'What does Luther say saves people?', options: ['Faith alone', 'Paying the church', 'Living as a monk'], answer: 0, wrong: 'Not money, and not a special way of life. Think of what I told you first.' },
    end: ['Yes, faith alone. Many German princes liked his ideas too. They could break from the pope and take church lands.'],
    note: 'Luther taught that only faith saves. He was against indulgences and monasteries. He said priests should marry and the Bible should be translated from Latin.' }),

  Q(12, 'registered', ['spain', 'The House of Trade'], 'Follow the silver in the House of Trade', { pages: [352, 353],
    remind: 'You came with the fleet? Before I register its silver, go into the House of Trade. My clerk will show you where it all goes.',
    intro: ['Silver comes in from America, and we write it all down. But where does it go next?', 'Start with the chest. Then see what the silver must pay for.'],
    things: [
      T('c12chest', 'A chest of silver', 'This is the king’s part. The crown takes one fifth of all the silver the mines produce.'),
      T('c12helmet', 'A soldier’s helmet', 'A bill is tucked inside. Spain is fighting wars in Europe, and silver pays for them.', { after: 0 }),
      T('book', 'A book of debts', 'Spain has owed money for a long time. More of the silver leaves to pay it back.', { after: 0 }),
      T('bundle', 'A bale of goods', 'Goods bought to send to the colonies in America. They must be paid for in silver too.', { after: 0 }),
    ],
    ask: { q: 'What happened to much of the silver?', options: ['It sank with the fleets', 'It stayed locked up in Spain', 'It left Spain to pay for wars, debts and goods'], answer: 2, wrong: 'Think of the helmet, the book and the bale. Each one had to be paid for.' },
    end: ['Yes. Probably less than half of it stayed in Spain.', 'All that silver also helped push prices up, first here and then across Western Europe.'],
    note: 'Much of the American silver left Spain again to pay for wars, debts and goods for the colonies. It also helped cause inflation, a general rise in prices.' }),
];

// Floor things only these chapters need, 14 by 12, drawn like the ART in core/roomquest.js.
export const ART = {
  c10torch: R => { R('#3a2010', 6, 6, 3, 6); R('#8a5a30', 7, 6, 1, 6); R('#5a4a3a', 5, 5, 5, 2); R('#d8482a', 4, 2, 7, 3); R('#d8482a', 5, 1, 4, 1); R('#d8482a', 7, 0, 2, 1); R('#f4a83a', 5, 2, 5, 3); R('#fff3b8', 6, 3, 3, 2); },
  c10coca: R => { R('#3a2018', 2, 5, 10, 7); R('#b8483a', 3, 5, 8, 6); R('#f4d878', 3, 7, 8, 1); R('#3a7a8c', 3, 9, 8, 1); for (const [x, y] of [[2, 2], [5, 0], [8, 1], [10, 3]]) { R('#1f4a24', x, y, 3, 4); R('#5fa04a', x, y, 2, 3); R('#a8d078', x + 1, y + 1, 1, 2); } R('#3a2018', 2, 5, 10, 1); },
  c11indulgence: R => { R('#2a2018', 1, 0, 12, 9); R('#f0e0b0', 2, 1, 10, 7); R('#8c1c28', 3, 2, 3, 2); for (const [x, y, w] of [[7, 2, 4], [7, 4, 4], [3, 5, 8]]) R('#5a4a3a', x, y, w, 1); R('#8c1c28', 6, 7, 2, 2); R('#5a0c18', 5, 8, 4, 4); R('#d8303a', 5, 8, 3, 3); for (const x of [0, 10]) { R('#6a4a18', x, 9, 4, 3); R('#e8b84a', x, 9, 4, 2); R('#fff3b8', x + 1, 9, 1, 1); } },
  c11robe: R => { R('#24140c', 3, 0, 8, 12); R('#24140c', 0, 1, 14, 6); R('#8a5c38', 1, 2, 12, 4); R('#8a5c38', 4, 1, 6, 10); R('#24140c', 3, 5, 1, 7); R('#24140c', 10, 5, 1, 7); R('#a87848', 1, 2, 3, 1); R('#a87848', 10, 2, 3, 1); R('#a87848', 4, 1, 2, 2); R('#a87848', 8, 1, 2, 2); R('#24140c', 6, 1, 2, 2); R('#5a3820', 5, 8, 1, 3); R('#5a3820', 8, 8, 1, 3); R('#f0e0b0', 4, 6, 6, 1); R('#f0e0b0', 6, 7, 1, 4); },
  c11ring: R => { R('#8a6018', 4, 3, 6, 1); R('#8a6018', 1, 5, 1, 5); R('#8a6018', 12, 5, 1, 5); R('#8a6018', 4, 11, 6, 1); R('#f0c050', 3, 4, 2, 1); R('#f0c050', 9, 4, 2, 1); R('#f0c050', 2, 5, 2, 5); R('#f0c050', 10, 5, 2, 5); R('#f0c050', 3, 10, 8, 1); R('#fff3b8', 2, 5, 1, 3); R('#1c3a5a', 4, 0, 6, 4); R('#7fc8f0', 5, 0, 4, 3); R('#ffffff', 5, 0, 2, 1); },
  c12chest: R => { R('#24140c', 0, 0, 14, 5); R('#8a5a30', 1, 1, 12, 3); R('#24140c', 0, 6, 14, 6); R('#a8743a', 1, 7, 12, 4); R('#e8b84a', 6, 7, 2, 2); R('#6a4420', 3, 7, 1, 4); R('#6a4420', 10, 7, 1, 4); R('#6a7080', 1, 4, 12, 3); for (const x of [1, 5, 9]) { R('#c8d0dc', x, 4, 3, 2); R('#ffffff', x, 4, 2, 1); } },
  c12helmet: R => { R('#8c1c28', 5, 0, 8, 3); R('#d8303a', 5, 0, 7, 2); R('#d8303a', 11, 2, 2, 4); R('#24283a', 3, 2, 8, 10); R('#24283a', 2, 4, 10, 7); R('#8a94a8', 4, 3, 6, 8); R('#8a94a8', 3, 5, 8, 5); R('#dce4f0', 4, 3, 2, 3); R('#dce4f0', 3, 8, 2, 2); R('#24283a', 3, 6, 8, 1); R('#e8b84a', 7, 3, 1, 3); R('#24283a', 6, 8, 1, 2); R('#24283a', 8, 8, 1, 2); },
};
