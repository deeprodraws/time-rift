// Quest steps that happen inside buildings. Chapters 17 to 30 are below, 1 to 15
// are in core/indoor_early, and chapter 16's is written straight into its data. Added to the loaded chapter at run time, so
// rebuilding a chapter's json cannot lose them. The player is assumed to know
// none of this history: every quest tells what it needs before it asks.
//
// Each step goes in just before the last "report back" step of a quest.
//   final    the flag that last step sets
//   house    [area, building name] in data/interiors
//   who      index of the person in the house who runs it
//   intro    what that person says while the quest is on
//   things   { art, name, look } to find; with `choices` on the quest each also has
//            answer (0 or 1), right, wrong. `after`: index that must be done first.
//            `person`: index of someone to hear instead of a floor thing.
//   ask      { q, options, answer, wrong } asked once everything is done

import { Q, T } from './indoor_kit.js';
import { QUESTS as G1 } from './indoor_early/g1.js';
import { QUESTS as G2 } from './indoor_early/g2.js';
import { QUESTS as G3 } from './indoor_early/g3.js';
import { QUESTS as G4 } from './indoor_early/g4.js';
import { QUESTS as G5 } from './indoor_early/g5.js';

export const INDOOR = [
  ...G1, ...G2, ...G3, ...G4, ...G5,   // chapters 1 to 15, in core/indoor_early
  Q(17, 'c17_factory_won', ['mill', "A Weaver's Row House"], "Search the old weaver's house", {
    remind: "Before you go, see what the machines did to a weaver. Their house is in the mill town.",
    intro: ['I wove cloth by hand, in this room, at my own pace. Then factory machines made cloth faster and cheaper.', 'Look around. See what that did to us.'],
    things: [
      T('loom', 'A hand loom', 'Dust on the frame. Nobody buys hand woven cloth at a price a family can live on.'),
      T('paper', 'A factory rule sheet', 'Start at the bell. Fines for lateness. No talking. The clock and the boss now set the day.'),
      T('coins', 'A few small coins', 'The whole week of weaving at home. Machine cloth has pushed the price far down.'),
    ],
    ask: { q: "What changed this weaver's life?", options: ['A war burned the looms', 'Factory machines made cloth cheaper', 'The king banned weaving'], answer: 1, wrong: 'Look again at what we found: cheap machine cloth and factory rules.' },
    end: ['Yes. That is the Industrial Revolution seen from one room: more goods, and hard changes for many workers.', 'Some weavers even smashed machines. The law punished them hard.'],
    note: 'Factory machines made cloth faster and cheaper. Hand weavers lost their living, and factory workers had to follow the clock and strict rules.' }),

  Q(18, 'c18_rising_won', ['delhi', 'The Sepoy Barracks'], 'Search the sepoy barracks', {
    remind: 'First see why the soldiers rose. Search their barracks here in Delhi.',
    intro: ['Sepoys are Indian soldiers in the British army. In 1857 many of us turned against the British.', 'Search our barracks and you will see why.'],
    things: [
      T('cartridge', 'A greased cartridge', 'Soldiers must handle the greased paper, often with their teeth. Word spread that the grease was cow and pig fat.'),
      T('paper', 'A soldiers’ petition', 'Cows are sacred to Hindus. Pigs are unclean to Muslims. Both are deeply offended.'),
      T('photo', 'A letter from home', 'The British keep changing our laws and customs. My family fears they mean to end our ways of life.'),
    ],
    ask: { q: 'Why did the cartridges anger both Hindus and Muslims?', options: ['They cost the soldiers too much', 'There were too few of them', 'Cow and pig fat broke both faiths’ rules'], answer: 2, wrong: 'Think of the petition: cows for Hindus, pigs for Muslims.' },
    end: ['Yes. The cartridges lit the fire, but the fear of losing their ways of life had built for years.'],
    note: 'The 1857 rising began among sepoys. Cartridges said to be greased with cow and pig fat offended Hindus and Muslims, on top of wider fears about British rule.' }),

  Q(19, 'la_uncle_won', ['panama', 'The Canal Office'], 'Hear both sides in the Canal Office', {
    remind: 'Before you report, go into the Canal Office. Two people there see this canal very differently.',
    intro: ['Hear us both before you judge this canal.'],
    things: [
      T(null, 'the engineer’s side', 'We cut through a whole country so ships need not sail around South America. Panama broke from Colombia in 1903 with United States help, and we got the right to dig.', { person: 0 }),
      T(null, 'the clerk’s side', 'Panama was part of Colombia. A strong neighbour helped split it off and then took control of the canal zone. Who is next?', { person: 1 }),
    ],
    ask: { q: 'Which is fair to both of them?', options: ['A great feat that showed U.S. power and worried Latin Americans', 'A small ditch that nobody cared about', 'A gift that everyone in Colombia welcomed'], answer: 0, wrong: 'One of us is proud of it and one is worried. Your answer needs both.' },
    end: ['Fair enough. It opened in 1914, a great piece of engineering and a warning about U.S. power.'],
    note: 'Panama broke from Colombia in 1903 with United States backing. The canal opened in 1914: a great engineering feat, and a sign of U.S. power that many Latin Americans feared.' }),

  Q(20, 'opium_won', ['canton', 'The Foreign Trading House'], 'Search the foreign trading house', { who: 1,
    remind: 'My order stands: search the foreign trading house. Seize the opium and nothing else.',
    intro: ['British traders sell opium, a drug that hooks people, to pay for Chinese tea. In 1839 Commissioner Lin ordered it all seized.', 'Check each load. Take only the opium.'],
    choices: ['Seize it', 'Leave it'],
    things: [
      T('crate', 'A chest from British India', 'Packed with dark balls of opium.', { answer: 0, right: 'Yes. This is what Lin ordered seized and destroyed.', wrong: 'That is opium, the very thing banned.' }),
      T('bundle', 'A bale of tea', 'Chinese tea, waiting to be shipped to Britain.', { answer: 1, right: 'Yes. Tea is lawful trade. The British badly want it.', wrong: 'Tea is lawful. Lin wants only the opium.' }),
      T('coins', 'A box of silver', 'Silver, used to pay for goods.', { answer: 1, right: 'Yes. Silver is not banned. China worries because opium drains it away.', wrong: 'Silver is money, not opium.' }),
      T('sack', 'A sack marked "medicine"', 'Under a thin layer of herbs: more opium.', { answer: 0, right: 'Well spotted. A false label does not change what is inside.', wrong: 'Look under the herbs. It is opium.' }),
    ],
    end: ['All the opium is taken. Britain will answer with warships, and China will lose that war.'],
    note: 'In 1839 Lin Zexu had foreign warehouses at Canton searched and the opium destroyed. Britain went to war, and China was forced to give in.' }),

  Q(21, 'tsar_won', ['village', "A Peasant's Izba"], 'Learn what freedom cost, inside an izba', {
    remind: 'Visit a peasant’s izba, their log house. Ask what freedom cost them.',
    intro: ['Serfs were peasants tied to a lord’s land. In 1861 Tsar Alexander II freed them.', 'Look at three things, in order, and see what freedom meant for us.'],
    things: [
      T('paper', 'The freedom decree of 1861', 'We are no longer a lord’s property. We can marry and trade without asking.'),
      T('book', 'The payment book', 'The land was not free. We must pay it off, year after year. These are redemption payments.', { after: 0 }),
      T('key', 'The village rule', 'Until the land is paid for, we are held by our village. We may not simply leave.', { after: 1 }),
    ],
    ask: { q: 'Were the peasants fully free after 1861?', options: ['Yes, with free land and free movement', 'No, they owed payments and stayed tied to the village', 'No, they stayed their lord’s property'], answer: 1, wrong: 'Think of the payment book and the village rule.' },
    end: ['Yes. Free on paper, but still poor and held in place. Many stayed angry.'],
    note: 'Russia freed its serfs in 1861, but they had to make redemption payments for land and remained tied to their villages until it was paid.' }),

  Q(22, 'c22_wf_done', ['front', 'The Dugout'], 'Search the dugout', {
    remind: 'Before you report, go down into the dugout. See how the lads live.',
    intro: ['This is a dugout, a shelter cut into the side of a trench. We have sat in the same trenches for months.', 'Have a look about.'],
    things: [
      T('boots', 'Muddy boots', 'Caked to the ankle. The trenches flood, and feet rot in the wet.'),
      T('paper', 'An unsent letter', 'We took one field on Monday. By Friday we had lost it, and half my friends.'),
      T('bundle', 'A box of bandages', 'Nearly empty. Shell wounds and sickness keep the nurses busy.'),
    ],
    ask: { q: 'What was war like on the Western Front?', options: ['Fast marches into enemy cities', 'Mostly battles at sea', 'Stuck in trenches, huge losses for little ground'], answer: 2, wrong: 'Read the letter again: one field, won and lost.' },
    end: ['That is it. They call it a stalemate: neither side can break through.'],
    note: 'On the Western Front the armies were stuck in trenches. Huge numbers died to gain small strips of ground.' }),

  Q(23, 'c23_cr_done', ['crash', 'A Shack in the Camp'], 'See how a family lost its home', {
    remind: 'Visit the shack in the camp. See what these hard times did to one family.',
    intro: ['We had a real home once. In 1929 the stock market crashed, banks failed and jobs vanished. That began the Great Depression.', 'Look at what we kept.'],
    things: [
      T('photo', 'A photo of a house', 'The family on the front steps of a tidy house. Before.'),
      T('key', 'An old house key', 'It opens nothing now. When the job went, they could not pay, and they lost the house.'),
      T('tin', 'A soup tin', 'Supper comes from the soup line. After.'),
    ],
    ask: { q: 'Why did this family lose its home?', options: ['Jobs and money vanished in the Depression', 'An earthquake knocked it down', 'An army took the town'], answer: 0, wrong: 'Think of the key: they could not pay once the job went.' },
    end: ['Yes. Millions were like us. The New Deal gave work and help, though it did not end the Depression.'],
    note: 'After the 1929 crash, millions lost jobs and homes. The New Deal gave help and work, but the Depression lasted until wartime spending.' }),

  Q(24, 'c24_yal_done', ['yalta', 'The Conference Palace'], 'Hear two allies inside the palace', {
    remind: 'Before your report, go into the palace. Two of the people there expect different things from peace.',
    intro: ['It is 1945. Britain, the United States and the Soviet Union are winning the war. Hear what each of us wants next.'],
    things: [
      T(null, 'the British view', 'The peoples of Eastern Europe, Poland first, should choose their own governments in free elections.', { person: 0 }),
      T(null, 'the Soviet view', 'Armies marched through Eastern Europe to invade us, and millions of us died. We need friendly governments there.', { person: 1 }),
    ],
    ask: { q: 'What are these allies split over?', options: ['Whether the war should go on', 'Who will shape Eastern Europe', 'The price of grain'], answer: 1, wrong: 'Both of us talked about the governments of Eastern Europe.' },
    end: ['Yes. That quarrel grows into the Cold War, a long struggle between the United States and the Soviet Union.'],
    note: 'At Yalta in 1945 the Allies disagreed over Eastern Europe: the West wanted free elections, the Soviets wanted friendly governments as a shield.' }),

  Q(25, 'c25_rise_done', ['rising', 'The Toy Factory Floor'], 'Hear worker and boss in the toy factory', {
    remind: 'Go onto the toy factory floor first. Hear the people who make what China ships.',
    intro: ['From 1978 China opened up to foreign trade, and factories like this one filled up. Ask us both.'],
    things: [
      T(null, 'the worker’s side', 'I left the farm because this pays more. The hours are long and the work is the same all day.', { person: 0 }),
      T(null, 'the boss’s side', 'Foreign companies order here because we are cheap and fast. Miss a date and they go elsewhere.', { person: 1 }),
    ],
    ask: { q: 'Why are so many of the world’s toys made here?', options: ['Toys can only grow in China', 'No other country wants toys', 'Low costs draw foreign orders, and workers move in from farms'], answer: 2, wrong: 'Think of what we both said: wages, speed, and leaving the farm.' },
    end: ['Right. That is globalization: designed in one land, made in another, sold everywhere.'],
    note: 'Globalization moved much manufacturing to China after 1978, drawing millions from farms into factories that make goods for foreign firms.' }),

  Q(26, 'c26_wall_done', ['wall', 'An East Berlin Flat'], 'Hide things before the police search', {
    remind: 'Quick, to my neighbor’s flat. The police are coming to search it. Help them hide what could get them in trouble.',
    intro: ['East Germany is a communist state, and its secret police watch people. Contact with the West can get you in trouble.', 'Hide what links us to the West. Leave ordinary things, or they will know we hid something.'],
    choices: ['Hide it', 'Leave it out'],
    things: [
      T('radio', 'A radio on a West station', 'It is tuned to news from West Berlin.', { answer: 0, right: 'Yes. Western news is what the state does not want heard.', wrong: 'That station is from the West. They will check.' }),
      T('paper', 'A letter from the West', 'My brother writes that life over there is freer.', { answer: 0, right: 'Yes. Praise of the West in writing is dangerous.', wrong: 'Read it: it praises the West. Hide it.' }),
      T('boots', 'Work shoes', 'Plain shoes from the state shop.', { answer: 1, right: 'Yes. Nothing wrong with shoes.', wrong: 'Hiding plain shoes would only look odd.' }),
      T('book', 'The party newspaper', 'The government’s own paper.', { answer: 1, right: 'Good. They like to see that lying about.', wrong: 'That is the state’s own paper. Leave it in sight.' }),
    ],
    end: ['They find nothing. This is life behind the Berlin Wall, built in 1961 to stop people leaving for the West.'],
    note: 'In East Germany the secret police watched people for links to the West. The Berlin Wall, built in 1961, stopped East Germans from leaving.' }),

  Q(27, 'c27_chile_done', ['santiago', "A Student's Flat"], 'Hear a student and a father', {
    remind: 'Visit the student’s flat before you hear the end. The family there argues about our president.',
    intro: ['Salvador Allende, a socialist, was elected president of Chile in 1970. We do not agree about it.'],
    things: [
      T(null, 'the student’s hope', 'He took the copper mines back from foreign firms and is giving land to poor farmers. At last!', { person: 0 }),
      T(null, 'the father’s fear', 'Prices are wild and shelves are bare. Rich Chileans, the army and the United States want him gone.', { person: 1 }),
    ],
    ask: { q: 'What is the argument about?', options: ['Whether Chile should have a king', 'Whether big socialist changes will help or bring danger', 'Which football club is best'], answer: 1, wrong: 'One of us spoke of hope from the changes, one of the trouble they stir up.' },
    end: ['Yes. In 1973 the army seized power under General Pinochet. The father was right to be afraid.'],
    note: 'Allende, a socialist elected in 1970, took over copper mines and pushed land reform. In 1973 a military coup put General Pinochet in power.' }),

  Q(28, 'c28_sa_done', ['southafrica', 'A Township Home'], 'See what apartheid did to one home', {
    remind: 'Go into the township home by the road. See what the old laws did to a family.',
    intro: ['Apartheid was South Africa’s system of laws that kept races apart and gave white people the power.', 'Look at what one family lived with.'],
    things: [
      T('book', 'A pass book', 'Black South Africans had to carry this. It said where they were allowed to be.'),
      T('photo', 'A bundle of letters', 'Father worked far away most of the year. The children knew him from these.'),
      T('paper', 'A voting leaflet, 1994', 'For the first time, everyone in this house who is grown may vote.'),
    ],
    ask: { q: 'What had apartheid done to this family?', options: ['Given them more farm land', 'Controlled where they could be and kept them apart', 'Let them vote before anyone else'], answer: 1, wrong: 'Think of the pass book and the letters.' },
    end: ['Yes. In 1994 that ended, and Nelson Mandela became the first Black president.'],
    note: 'Apartheid laws controlled where Black South Africans could live and go, and split families. In 1994 all adults could vote and Mandela became president.' }),

  Q(29, 'c29_bei_done', ['beijing', 'A Locked Side Room'], 'Help the professor hide things', {
    remind: 'A professor is locked in a side room by the gate. The Red Guards will search again. Help before you come back.',
    intro: ['In the Cultural Revolution, from 1966, young Red Guards loyal to Mao attacked old culture, foreign ideas and teachers.', 'They will search this room. Hide what they would punish me for.'],
    choices: ['Hide it', 'Leave it out'],
    things: [
      T('book', 'A book of old poems', 'Poems written over a thousand years ago.', { answer: 0, right: 'Yes. To them old culture must be destroyed.', wrong: 'It is old culture, just what they attack.' }),
      T('paper', 'Letters from a foreign friend', 'Written from Moscow, years ago.', { answer: 0, right: 'Yes. Foreign friends get people called spies.', wrong: 'Foreign letters could get me called a spy.' }),
      T('redbook', 'Mao’s little red book', 'Sayings of Chairman Mao.', { answer: 1, right: 'Yes. Better that they see I have it.', wrong: 'That is the one book they want me to have.' }),
      T('tool', 'A farm hoe', 'For the village where I will be sent to dig.', { answer: 1, right: 'Yes. Peasant work is what they praise.', wrong: 'A hoe will not trouble them.' }),
    ],
    end: ['Thank you. Many teachers were beaten, jailed or sent to farms. Schools and lives were badly damaged.'],
    note: 'In the Cultural Revolution, Red Guards attacked old culture, foreign ties and teachers. Many were jailed or sent to work in villages.' }),

  Q(30, 'c30_berlin_done', ['berlin', 'An East Berlin Flat'], 'See a home the Wall divided', {
    remind: 'Before you go, step into the flat in East Berlin. Tonight means something special there.',
    intro: ['After 1945 Germany was split. In 1961 a wall cut Berlin in two, and East Germans could not cross.', 'It is 1989. Look around.'],
    things: [
      T('photo', 'A photo of two girls', 'Sisters, before the Wall. One now lives a short walk away, on the other side.'),
      T('paper', 'A returned visit request', 'Stamped: refused. For years that was the answer.'),
      T('radio', 'A radio', 'Crowds are at the Wall. The guards are letting people through!'),
    ],
    ask: { q: 'What is happening tonight?', options: ['A new wall is going up', 'A war has started', 'The Wall is opening and East Germans can cross'], answer: 2, wrong: 'Listen to the radio again.' },
    end: ['I can see my sister! Within a year Germany is one country again.'],
    note: 'The Berlin Wall divided families from 1961. It opened in 1989 as communist rule collapsed, and Germany reunited in 1990.' }),
];

// Which talk field holds the flag, anywhere in the chapter.
function peopleOf(world) {
  return Object.values(world.areas).flatMap(a => [...Object.values(a.npcs || {}), ...Object.values(a).flatMap(v => (v && Array.isArray(v.people) ? v.people : []))]);
}

// Put this chapter's step into its quests and make the report wait for it.
// `ch` is the chapter's number: flag names repeat between chapters (coffee_done is in 5 and 11).
export function addIndoorStep(world, ch) {
  for (const def of INDOOR) {
    if (world.indoorStep) return;
    if (def.ch !== ch) continue;
    for (const q of world.quests || []) {
      const i = q.steps.findIndex(s => [].concat(s.done).includes(def.final));
      if (i < 0) continue;
      for (const p of peopleOf(world)) {
        const k = (p.talk || []).findIndex(t => t.do && (t.do.set || []).includes(def.final));
        if (k < 0) continue;
        const t = p.talk[k], before = [].concat(t.if || []).filter(c => c[0] !== '!');
        p.talk.splice(k, 0, { lines: [def.remind], if: [...before, '!' + def.flag, '!' + def.final], mark: true });
        t.if = [...[].concat(t.if || []), def.flag];
        q.steps.splice(i, 0, { text: def.step, done: def.flag, after: def.final, door: [def.house[0], 'door:' + def.house[1]] });
        world.indoorStep = { def, before };
        break;
      }
    }
  }
}

// The quest for a house in this chapter, ready for InteriorScene, or null.
export function indoorQuest(world, area, name) {
  const s = world.indoorStep;
  if (!s || s.def.house[0] !== area || s.def.house[1] !== name) return null;
  const d = s.def;
  return {
    if: s.before, done: d.flag, who: d.who, intro: d.intro, choices: d.choices, ask: d.ask, end: d.end, note: d.note,
    things: d.things.map((t, i) => ({ ...t, flag: `${d.flag}_${i}`, needs: t.after != null ? `${d.flag}_${t.after}` : null })),
  };
}

// Where a step of this kind is, for the gold arrow: the door of that house.
export function doorTarget(S, what) {
  if (!String(what).startsWith('door:')) return undefined;
  const d = (S.doors || []).find(d => d.room.name === what.slice(5));
  return d ? { x: d.x, y: d.top + 16, h: 34 } : null;
}
