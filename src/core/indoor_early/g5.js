// Indoor quest steps for chapters 13 to 15. Same shape as the list in core/indoor.js.
// pages: where the history is in the textbook, as PDF page numbers.
import { Q, T } from '../indoor_kit.js';

export const QUESTS = [
  Q(13, 'kumasi_done', ['kumasi', "A Soldier's House"], "See what pays for Asante's guns", {
    pages: [383],
    remind: "Not yet. First learn what pays for our guns. Go into the soldier's house here in Kumasi.",
    intro: ['Asante is growing fast, and guns are a big reason. But guns have a price.', 'Look at three things, in order, and you will see how it works. Start with the musket, a long gun.'],
    things: [
      T('c13_musket', 'A musket', 'Europeans sell these at the coast. With guns, Asante can beat its neighbors in war.'),
      T('c13_shield', "A beaten enemy's shield", 'We won that war and took prisoners. They are our captives now.', { after: 0 }),
      T('c13_chains', 'Iron chains', 'Captives are sold at the coast as slaves. The pay is more guns. Then the next war starts.', { after: 1 }),
    ],
    ask: { q: 'How did Asante get more and more guns?', options: ['It made them in Kumasi', 'Europeans gave them as gifts', 'Wars won captives, who were sold for guns'], answer: 2, wrong: 'Go back over it: the musket, the war, then the chains. What was sold for guns?' },
    end: ['Yes. It goes around and around. Guns win captives, and captives buy more guns.', 'It made Asante strong. It also brought more war, and tore other peoples apart.'],
    note: 'Some historians describe a gun and slave cycle: states used guns to win wars, sold the captives as slaves, and bought more guns. It made Asante strong, but it spread war and broke up societies farther and farther inland.' }),

  Q(14, 'village_done', ['village', "A Serf Family's Izba"], "Visit a serf family's izba", {
    pages: [412],
    remind: "I have news. But first visit the serf family in their izba, a log house. See how they lost their freedom.",
    intro: ['You cut that grain, and none of it was yours. That is our whole life. We are serfs, peasants bound to a lord.', 'My family was free once. Look around and see how that ended.'],
    things: [
      T('c14_debt', 'An old debt paper', 'Our family borrowed from a noble and could not pay it back. So we had to serve the noble instead.'),
      T('c14_sickle', 'A sickle for cutting grain', "I use it in the lord's fields. We owe the lord work, and the amount keeps going up.", { at: [5, 2] }),
      T('c14_cradle', "A baby's cradle", 'My baby is a serf already. A law of 1649 says children born to serfs are serfs too, with no legal way out.', { at: [10, 5] }),
    ],
    ask: { q: 'How did this family lose its freedom for good?', options: ['Debt, then a law that bound their children', 'They were captured in a war', 'They sold their house and moved to town'], answer: 0, wrong: 'Think of the old paper first, and then the law about my baby.' },
    end: ['Yes. First the debt, then the law. The government helped the lords do it, because it needed them.', 'We still run daily life in our village ourselves. Go and hear the elder now.'],
    note: 'Many Russian peasants fell into debt and became serfs of noble landowners. The government encouraged it to keep the nobles happy. A 1649 act made serfdom hereditary, passed from parent to child, and the work serfs owed kept growing.' }),

  Q(15, 'scales_won', ['istanbul', 'The Coffeehouse'], 'Learn who runs the market', { who: 1,
    pages: [425],
    remind: 'Your pay is coming. First ask the guild craftsman in the coffeehouse who does what in this market.',
    intro: ['Two groups keep our market in order. Government inspectors check weights and decide which new shops may open.', 'The other is the guild, a group of people who share a craft. It helps members in need and plans shows for festivals.', 'Four things were left here. Tell me whose job each one belongs to.'],
    choices: ['The inspectors', 'The guild'],
    things: [
      T('c15_scales', 'A set of scales', 'It is used to test whether a shop weighs its goods honestly.', { at: [3, 5], answer: 0, right: 'Yes. Inspectors make sure every shop uses the same standard weights.', wrong: 'Checking weights is a government job. You just did it on your rounds.' }),
      T('c15_box', 'A box of coins', "It says: for a member who has fallen on hard times.", { at: [5, 4], answer: 1, right: 'Yes. A guild gives money to members who need help.', wrong: 'Look at the label. This helps a member, so think of the group with members.' }),
      T('c15_license', 'A shop license', 'A license is a paper that allows something. This one lets a new shop open.', { at: [1, 3], answer: 0, right: 'Yes. No new shop opens without a license from the inspectors.', wrong: 'The government decides which new shops may open. Who works for it?' }),
      T('c15_drum', 'A festival drum', 'It is for a show that everyone in the city can enjoy at a religious festival.', { at: [4, 2], answer: 1, right: 'Yes. Guilds even arrange entertainment for festivals.', wrong: 'Inspectors check shops. They do not plan shows.' }),
    ],
    end: ['That is all four. The government watches the trade, and the guilds look after their own people.', 'Now go and get your pay. The inspector is waiting outside.'],
    note: 'In Ottoman cities, government inspectors checked weights and measures and licensed new shops. Artisans, or skilled craft workers, belonged to guilds, which set craft standards, settled quarrels, helped needy members and arranged festival entertainment.' }),
];

// Floor things only these chapters need, 14 by 12, drawn like the ART in core/roomquest.js.
export const ART = {
  c13_musket: R => { R('#2a1a0c', 0, 8, 4, 4); R('#8a5a30', 0, 8, 3, 3); R('#2a1a0c', 3, 6, 4, 4); R('#8a5a30', 3, 7, 3, 2); R('#6a4420', 6, 5, 3, 2); R('#6a4420', 9, 3, 2, 2); R('#3a3a44', 5, 5, 3, 1); R('#b8bcc8', 6, 4, 3, 1); R('#b8bcc8', 8, 3, 3, 1); R('#b8bcc8', 10, 2, 2, 1); R('#b8bcc8', 12, 1, 2, 1); R('#e8b84a', 4, 5, 2, 2); R('#3a3a44', 5, 9, 2, 2); },
  c13_shield: R => { R('#2a1408', 3, 0, 8, 12); R('#2a1408', 2, 2, 10, 8); R('#a8602a', 4, 1, 6, 10); R('#a8602a', 3, 3, 8, 6); R('#d8a05a', 4, 2, 2, 7); R('#f4e8c8', 6, 1, 2, 10); R('#f4e8c8', 3, 5, 8, 2); R('#e8b84a', 6, 5, 2, 2); R('#2a1408', 9, 1, 1, 3); R('#2a1408', 8, 3, 1, 2); },
  c13_chains: R => { const ring = x => { R('#1c1c24', x, 5, 6, 2); R('#1c1c24', x, 10, 6, 2); R('#1c1c24', x, 6, 2, 5); R('#1c1c24', x + 4, 6, 2, 5); R('#a8acb8', x + 1, 5, 4, 1); R('#8a8e9a', x + 1, 10, 4, 1); R('#a8acb8', x, 7, 1, 3); R('#8a8e9a', x + 5, 7, 1, 3); }; ring(0); ring(8); for (const [x, y] of [[1, 2], [4, 0], [7, 0], [10, 2]]) { R('#1c1c24', x, y, 3, 3); R('#d0d4e0', x, y, 3, 1); R('#8a8e9a', x, y + 2, 3, 1); } },
  c14_debt: R => { R('#3a2a18', 1, 0, 12, 12); R('#e8d8a8', 2, 1, 10, 10); R('#c8b080', 2, 1, 10, 1); R('#c8b080', 2, 10, 10, 1); for (const y of [3, 5, 7]) R('#5a4028', 3, y, y === 7 ? 4 : 8, 1); R('#8c1c28', 8, 7, 3, 3); R('#d84050', 9, 8, 1, 1); },
  c14_sickle: R => { const o = '#1c1420', b = '#e4e8f0', d = '#9aa0b0'; R(o, 3, 0, 8, 3); R(o, 1, 1, 4, 3); R(o, 0, 3, 4, 5); R(o, 1, 7, 6, 3); R(o, 6, 7, 5, 4); R(o, 9, 8, 5, 4); R(b, 4, 1, 6, 1); R(b, 2, 2, 4, 1); R(b, 1, 3, 2, 5); R(b, 2, 8, 4, 1); R(d, 3, 3, 1, 1); R(d, 3, 7, 1, 1); R(d, 9, 1, 1, 1); R('#d8a050', 7, 8, 3, 2); R('#d8a050', 10, 9, 3, 2); R('#f0c880', 7, 8, 2, 1); R('#f0c880', 10, 9, 2, 1); },
  c14_cradle: R => { R('#3a2010', 0, 3, 2, 7); R('#3a2010', 12, 1, 2, 9); R('#a8743a', 1, 6, 12, 3); R('#c8945a', 1, 6, 12, 1); R('#6a4420', 4, 7, 1, 2); R('#6a4420', 8, 7, 1, 2); R('#c83a50', 2, 4, 6, 2); R('#f08a94', 2, 4, 6, 1); R('#f4f1e8', 8, 3, 4, 3); R('#e8b890', 9, 3, 2, 2); R('#3a2010', 1, 9, 12, 1); R('#3a2010', 0, 10, 3, 1); R('#3a2010', 11, 10, 3, 1); R('#3a2010', 2, 11, 10, 1); },
  c15_scales: R => { R('#e8b84a', 6, 0, 2, 10); R('#fff3b8', 6, 0, 1, 10); R('#e8b84a', 1, 2, 12, 1); R('#8a6420', 3, 10, 8, 2); R('#e8b84a', 4, 10, 6, 1); for (const x of [0, 9]) { R('#c8ccd8', x, 3, 1, 3); R('#c8ccd8', x + 4, 3, 1, 3); R('#e8b84a', x, 6, 5, 1); R('#8a6420', x + 1, 7, 3, 1); } R('#5a5a64', 1, 4, 2, 2); R('#c83a30', 11, 4, 2, 2); },
  c15_box: R => { R('#2a1a0c', 0, 4, 14, 8); R('#8a5a30', 1, 5, 12, 6); R('#6a4420', 1, 8, 12, 1); R('#e8b84a', 6, 7, 2, 3); for (const [x, y] of [[2, 3], [5, 2], [8, 3], [10, 2]]) { R('#a87820', x, y, 3, 2); R('#f4d060', x, y, 3, 1); } R('#2a1a0c', 0, 4, 1, 8); },
  c15_license: R => { R('#3a2a18', 1, 1, 12, 10); R('#f4ead0', 2, 2, 10, 8); R('#2f7a8c', 2, 2, 10, 1); R('#5a4a3a', 4, 4, 6, 1); R('#5a4a3a', 3, 6, 5, 1); R('#8c1c28', 9, 7, 3, 3); R('#8c1c28', 9, 10, 1, 2); R('#8c1c28', 11, 10, 1, 2); R('#e8b84a', 10, 8, 1, 1); },
  c15_drum: R => { R('#2a1408', 1, 2, 12, 9); R('#f4ead0', 2, 1, 10, 3); R('#c8b488', 2, 3, 10, 1); R('#c83a30', 2, 4, 10, 6); for (const [x, y] of [[2, 4], [3, 6], [4, 8], [6, 8], [7, 6], [8, 4], [9, 6], [10, 8]]) R('#f4d878', x, y, 1, 2); R('#e8b84a', 2, 9, 10, 1); R('#8a5a30', 3, 0, 5, 1); R('#8a5a30', 8, 1, 3, 1); },
};
