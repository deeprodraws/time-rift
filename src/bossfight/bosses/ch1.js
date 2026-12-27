// Chapter 1: The Painted Beast. Stearns 8th ed., pages 8 to 15.
// How a question is laid out: see ch3.js.

export default {
  id: 'ch1-foundations', name: 'The Painted Beast', art: 'beast',
  line: 'It stepped off a cave wall, with all of early history on its back.',
  rule: 'It only strikes. Watch which part glows: that is its next move.',
  every: 1, dmg: 1, mendAfter: 0,
  won: 'The beast is paint on the wall again.',
  lost: 'The beast still walks. Try again!',
  parts: [
    { id: 'hunt', name: 'The Horns', gone: 'The horns snap!', topic: 'Hunting and gathering', attack: 'The horns are lowered', qs: [
      { q: 'Where did the human species first emerge?', a: 'East Africa', w: ['Antarctica', 'Australia', 'England'], h: ['The Middle East', 'Central Asia', 'Southern China'], why: 'Early humans first appeared in East Africa.', page: 10 },
      { q: 'What was the first human economy?', a: 'Hunting and gathering', w: ['Factory work', 'Banking', 'Mining coal'], h: ['Farming grain', 'Herding cattle', 'Trading along the Silk Road'], why: 'People lived by hunting and by gathering plants.', page: 10 },
      { q: 'Who usually gathered seeds, nuts and berries?', a: 'Women', w: ['Kings', 'Soldiers', 'Nobody'], h: ['Men', 'Only the elders', 'Only the children'], why: 'Women often brought in more calories than the hunters did.', page: 10 },
      { q: 'How big was a typical hunting and gathering group?', a: 'About 30 to 40 people', w: ['About 1 million people', 'Exactly 1 person', 'About 50,000 people'], h: ['About 5 to 10 people', 'About 300 to 400 people', 'About 1,000 people'], why: 'The groups were small, often just 30 to 40 people.', page: 11 },
      { q: 'Why did hunting groups keep moving to new areas?', a: 'One place could only feed so many', w: ['They were looking for gold', 'A king ordered it', 'They wanted bigger cities'], h: ['Farmers paid them to leave', 'They were losing long wars', 'They needed land to plow'], why: 'When a region was full, some people had to move on.', page: 11 },
      { q: 'What do the cave paintings at Lascaux show?', a: 'Animals', w: ['Ships and sailors', 'Maps of the world', 'Kings on thrones'], h: ['Farmers in fields', 'Village houses', 'Battles between groups'], why: 'They show how central the hunt was.', page: 11 },
      { q: 'About how many people were alive 12,000 years ago?', a: 'About 10 million', w: ['About 8 billion', 'About 40', 'About 3 billion'], h: ['About 100 million', 'About 500 million', 'About 100,000'], why: 'That is fewer than live in many single megacities today.', page: 11 }
    ] },
    { id: 'farm', name: 'The Harvest', gone: 'The fields are bare!', topic: 'The start of farming', attack: 'The harvest is about to fall', qs: [
      { q: 'What was the Neolithic Revolution?', a: 'The switch from hunting to farming', w: ['A war between two kings', 'The invention of the train', 'A vote for a new leader'], h: ['The switch from stone tools to iron', 'The first use of fire', 'The move out of Africa'], why: 'People began to plant crops and tame animals.', page: 12 },
      { q: 'Where did farming first begin, around 9000 B.C.E.?', a: 'The northern Middle East', w: ['Antarctica', 'Alaska', 'Hawaii'], h: ['Central America', 'Southern Europe', 'Northern Africa'], why: 'It started around the Black Sea in the northern Middle East.', page: 12 },
      { q: 'Who most likely started farming?', a: 'Women', w: ['Emperors', 'Merchants', 'Sailors'], h: ['Men who hunted', 'Village priests', 'Nomadic herders'], why: 'Women knew the most about seeds and grains.', page: 12 },
      { q: 'What was farming\'s one huge advantage?', a: 'It made much more food', w: ['It took no work at all', 'It ended all wars', 'It made everyone equal'], h: ['It gave people more free time', 'It ended all famines', 'It kept people healthier'], why: 'More food could feed many more people.', page: 13 },
      { q: 'Which crop was farming in Southern China built on?', a: 'Rice', w: ['Potatoes', 'Chocolate', 'Coffee'], h: ['Wheat', 'Corn', 'Barley'], why: 'Farming began separately there, with rice.', page: 13 },
      { q: 'Which crop was grown in Central America by 5000 B.C.E.?', a: 'Corn', w: ['Tea', 'Olives', 'Bananas'], h: ['Rice', 'Wheat', 'Barley'], why: 'Central America started farming on its own, with corn.', page: 13 },
      { q: 'What did some people choose instead of farming?', a: 'Herding animals and moving around', w: ['Working in factories', 'Living under the sea', 'Selling cars'], h: ['Living in walled cities and trading', 'Fishing from large ships', 'Working for a landlord'], why: 'Nomadic herders lived off horses, cattle and camels.', page: 13 }
    ] },
    { id: 'village', name: 'The Village', gone: 'The village is empty!', topic: 'Settling down', attack: 'Sickness stirs in the village', qs: [
      { q: 'Why did disease spread more easily among farmers?', a: 'They lived close together', w: ['They never slept', 'They ate only gold', 'They lived on boats'], h: ['They moved around too much', 'They ate too much meat', 'They traded with hunters'], why: 'Settled, crowded villages let sickness spread.', page: 14 },
      { q: 'What did hunting groups usually do at signs of trouble?', a: 'They moved away', w: ['They built castles', 'They called the police', 'They wrote laws'], h: ['They attacked first', 'They paid the other side', 'They raised an army'], why: 'Hunting and gathering groups rarely fought wars.', page: 14 },
      { q: 'Why did farming lead to more war?', a: 'Extra food attracted raiders', w: ['Farmers were bored', 'Plows were used as money', 'Nobody had any food'], h: ['Farmers kept running out of crops', 'Hunters wanted to farm', 'Villages had no leaders'], why: 'Some farmers also got greedy for more land.', page: 14 },
      { q: 'What is patriarchy?', a: 'A society run by men', w: ['A kind of plow', 'A farm animal', 'A type of cave art'], h: ['A society run by women', 'A society run by priests', 'A society with no leaders'], why: 'It treats men as leaders and women as inferior.', page: 14 },
      { q: 'How did farming change most women\'s lives?', a: 'They were kept more to the home', w: ['They all became queens', 'They stopped working', 'They became soldiers'], h: ['They gained more of a say', 'They took over most of the fields', 'They owned most of the land'], why: 'They had fewer chances to speak in group decisions.', page: 14 },
      { q: 'How did farming affect rich and poor?', a: 'It made the gap much bigger', w: ['It made everyone rich', 'It got rid of all land', 'It changed nothing at all'], h: ['It slowly closed the gap', 'It made all farms equal', 'It gave land to workers'], why: 'Powerful people took more land and made others work it.', page: 14 },
      { q: 'What was the potter\'s wheel used for?', a: 'Making pots to store crops', w: ['Driving to work', 'Playing music', 'Telling time'], h: ['Grinding grain into flour', 'Lifting water from rivers', 'Moving heavy stones'], why: 'It came around 6000 B.C.E., when farms had food to store.', page: 14 }
    ] }
  ],
  core: { name: 'The Painted Beast', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Hunting, farming, civilizations', w: ['Trains, farming, hunting', 'Civilizations, trains, hunting', 'Trains, hunting, farming'], h: ['Farming, hunting, civilizations', 'Civilizations, farming, hunting', 'Hunting, civilizations, farming'], why: 'Farming came first, and civilizations grew out of it.', page: 9 },
    { q: 'Why did farming win out, even with its problems?', a: 'Farming groups grew big and powerful', w: ['It was less work', 'Hunting was against the law', 'Everyone voted for it'], h: ['It made everyone more equal', 'It ended disease', 'All of the wild animals had died out'], why: 'Their numbers grew fast and spilled into new areas.', page: 14 },
    { q: 'Which is TRUE about farming compared with hunting?', a: 'It took harder work', w: ['It needed no land', 'It used no tools', 'It made no food'], h: ['It took less work', 'It led to less war', 'It fed fewer people'], why: 'Farmers had less time to sit around and talk.', page: 14 },
    { q: 'What can humans do that no other animal does?', a: 'Build tools and use fire', w: ['Swim', 'Eat plants', 'Live in groups'], h: ['Use sticks as tools', 'Care for their young', 'Make sounds to warn others'], why: 'Apes use tools too, but only humans construct them.', page: 9 },
    { q: 'How did the first people reach the Americas?', a: 'They crossed from Asia', w: ['They flew', 'They swam from Africa', 'They came by train'], h: ['They sailed from Europe', 'They sailed from Africa', 'They walked from Australia'], why: 'They crossed to Alaska, then spread south quickly.', page: 11 },
    { q: 'Did everyone start farming at the same time?', a: 'No, it spread slowly', w: ['Yes, in one day', 'Yes, by order of a king', 'No one ever farmed'], h: ['Yes, within a hundred years', 'Yes, once the ice melted', 'No, only the Americas farmed'], why: 'Some regions stayed away from it until recent times.', page: 12 },
    { q: 'What did farming do to the number of people?', a: 'It grew from millions to 100 million', w: ['It fell to zero', 'It stayed the same', 'It reached 8 billion at once'], h: ['It fell because of disease', 'It doubled, then shrank back', 'It grew only in Africa'], why: 'It went from about 10 million to about 100 million.', page: 13 }
  ] }
};
