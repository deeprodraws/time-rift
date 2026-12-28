// Chapter 7: Sumaworo. Stearns 8th ed., pages 171 to 174.
// Question fields are explained in ch3.js.

export default {
  id: 'ch7-african-civilizations',
  name: 'Sumaworo',
  art: 'sumaworo',
  line: 'The sorcerer king of the epic, who said he was like hot ashes.',
  rule: 'His army shields everything else. Break it first, or strike for less.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'Laughter returns to Manden.',
  lost: 'The hot ashes close in. Try again!',
  parts: [
    { id: 'ash', name: 'The Hot Ashes', gone: 'The ashes go cold!', topic: 'Griots and the epic', attack: 'The hot ashes are swirling', guard: 'army', qs: [
      { q: 'What were griots?', a: 'Keepers of history who advised kings', w: ['Desert ice sellers', 'Trained lions', 'Builders of robots'], h: ['Judges who settled land disputes', 'Guides who led caravans to Egypt', 'Officers who gathered the king\'s taxes'], why: 'They were professional oral historians.', page: 172 },
      { q: 'How was the epic of Sundiata passed down?', a: 'By word of mouth', w: ['By television', 'By carrier pigeon', 'By text message'], h: ['In royal books', 'On carved stones', 'In letters to Mecca'], why: 'Griots told it for centuries.', page: 173 },
      { q: 'What did griots call Sundiata?', a: 'The Lion Prince', w: ['The Sleepy King', 'The Fish Lord', 'The Paper Tiger'], h: ['The Desert Eagle', 'The Gold Emperor', 'The Son of the River'], why: 'He was also called the master of a hundred kings.', page: 172 },
      { q: 'In the epic, what did Sumaworo say he was like?', a: 'Hot ashes', w: ['A cold soup', 'A fluffy cloud', 'A wooden chair'], h: ['A deep river', 'A hungry lion', 'A desert storm'], why: 'He said anyone who crossed him would be burned.', page: 173 },
      { q: 'What is Sumaworo often called in the epics?', a: 'An evil sorcerer', w: ['A friendly baker', 'A famous dancer', 'A lost tourist'], h: ['A fair judge', 'A holy teacher', 'A rich merchant'], why: 'Many versions make him an evil sorcerer.', page: 173 },
      { q: 'Why did griots prefer the spoken story to a written one?', a: 'A human voice has more feeling', w: ['Paper had not been invented', 'They had all lost their pens', 'Books were too heavy to lift'], h: ['Books were against their religion', 'The king had banned all writing', 'Written stories cost too much gold'], why: 'They valued the depth and feeling of the voice.', page: 173 },
      { q: 'What did griots believe the past helps us understand?', a: 'The future', w: ['Fish', 'The weather', 'Cooking'], h: ['The stars', 'The law', 'The desert'], why: 'Knowing the past helps make sense of what is coming.', page: 173 }
    ] },
    { id: 'army', name: 'The Soso Army', gone: 'The Soso army breaks!', topic: 'How Mali was built', attack: 'The Soso army is raising its spears', qs: [
      { q: 'Who were Sumaworo\'s people?', a: 'The Soso', w: ['The Vikings', 'The Aztecs', 'The Romans'], h: ['The Malinke', 'The Hausa', 'The Songhay'], why: 'He was king of the Soso.', page: 173 },
      { q: 'Which clan did Sundiata belong to?', a: 'The Keita', w: ['The Tudors', 'The Smiths', 'The Medici'], h: ['The Soso', 'The Hausa', 'The Yoruba'], why: 'He was a member of the Keita clan.', page: 171 },
      { q: 'What does the title mansa mean?', a: 'Emperor', w: ['Cook', 'Baby', 'Camel'], h: ['Storyteller', 'Merchant', 'Judge'], why: 'Sundiata became the mansa, or emperor.', page: 172 },
      { q: 'What did sixteen of Mali\'s clans have the right to carry?', a: 'Bows and arrows', w: ['Umbrellas', 'Pianos', 'Snowballs'], h: ['Gold and salt', 'Royal drums', 'Holy books'], why: 'Sixteen clans of free people could bear arms.', page: 172 },
      { q: 'Which clans were specialists?', a: 'Blacksmiths and griots', w: ['Pilots and astronauts', 'Plumbers and dentists', 'Ice skaters'], h: ['Farmers and herders', 'Fishers and rowers', 'Soldiers and guards'], why: 'Four clans were specialists like these.', page: 172 },
      { q: 'Why did Sundiata station soldiers around his empire?', a: 'To keep it loyal and safe', w: ['To paint the houses', 'To count the birds', 'To build a railroad'], h: ['To dig for gold and salt', 'To spread the Christian faith', 'To guard the ships at sea'], why: 'Garrisons kept order in the provinces.', page: 172 },
      { q: 'Which people created the empire of Mali?', a: 'The Malinke', w: ['The English', 'The Japanese', 'The Incas'], h: ['The Soso', 'The Berbers', 'The Arabs'], why: 'The Malinke broke away from the control of Ghana.', page: 171 }
    ] },
    { id: 'horse', name: 'The War Horse', gone: 'The horse falls away!', topic: 'The great battle', attack: 'The war horse is about to charge', guard: 'army', qs: [
      { q: 'In the epic, what stopped Sumaworo\'s horse?', a: 'A deep ravine', w: ['A red traffic light', 'A sleeping cat', 'A pile of books'], h: ['A wide river', 'A burning village', 'A wall of thorns'], why: 'His horse tumbled to the bottom of the ravine.', page: 173 },
      { q: 'How did Sundiata get across the ravine?', a: 'His magical mare jumped it', w: ['He took a helicopter', 'He used a trampoline', 'He dug a tunnel'], h: ['He crossed on a rope bridge', 'His soldiers filled it with stones', 'He rode around the far end'], why: 'The mare gathered her strength and leaped.', page: 173 },
      { q: 'Who was Fakoli?', a: 'A king who joined Sundiata', w: ['A talking parrot', 'A king of France', 'A Viking'], h: ['The son of Sumaworo', 'A traveler from Morocco', 'A griot of the Soso'], why: 'He ruled a nearby kingdom and was a great ally.', page: 173 },
      { q: 'Who struck Sumaworo in the ravine?', a: 'Fakoli', w: ['Napoleon', 'Kubilai Khan', 'Nobody knows'], h: ['Sundiata', 'Turama\'an', 'Mansa Musa'], why: 'Sundiata left him there, but Fakoli went back.', page: 174 },
      { q: 'What was the key to military power in the savanna?', a: 'Cavalry', w: ['Submarines', 'Snow boots', 'Kites'], h: ['Cannon', 'Warships', 'Stone forts'], why: 'Soldiers on horses ruled the open grassland.', page: 173 },
      { q: 'What were blacksmiths linked with in the epic?', a: 'Iron weapons and tools', w: ['Birthday cakes', 'Paper airplanes', 'Glass slippers'], h: ['Gold coins and rings', 'Clay mosques and walls', 'Salt from the desert'], why: 'Fakoli\'s family line was tied to iron work.', page: 173 },
      { q: 'Who ruled Mali while Sundiata was in exile?', a: 'Sumaworo', w: ['Queen Victoria', 'Hulegu', 'Christopher Columbus'], h: ['Fakoli', 'Mansa Musa', 'Ibn Battuta'], why: 'Sumaworo had taken control of Mali.', page: 173 }
    ] }
  ],
  core: { name: 'Sumaworo', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Ghana declines, Sundiata, Mansa Musa', w: ['Mansa Musa, Sundiata, Ghana declines', 'Sundiata, Mansa Musa, Ghana declines', 'Mansa Musa, Ghana declines, Sundiata'], h: ['Ghana declines, Mansa Musa, Sundiata', 'Sundiata, Ghana declines, Mansa Musa', 'Ghana falls, Mansa Musa, then Sundiata'], why: 'Mali broke from Ghana. Mansa Musa came after Sundiata.', page: 172 },
    { q: 'What did the Soso do after they lost?', a: 'They joined the new Mali', w: ['They flew to the Moon', 'They became pirates', 'They moved to London'], h: ['They fled north to Egypt', 'They conquered Ghana', 'They built Timbuktu'], why: 'The Soso ended up part of the united empire.', page: 174 },
    { q: 'What made Mali wealthy?', a: 'Trade', w: ['Winning the lottery', 'Selling snow', 'Making movies'], h: ['Raiding Egypt', 'Building ships', 'Growing silk'], why: 'Trade, helped by nearby gold, made Mali rich.', page: 172 },
    { q: 'How did most people in Mali live?', a: 'By farming', w: ['By acting', 'By surfing', 'By fixing cars'], h: ['By trading gold', 'By herding camels', 'By studying law'], why: 'About 80 percent of villagers farmed.', page: 172 },
    { q: 'What did Ibn Battuta notice in Mali?', a: 'Travel was safe', w: ['Everyone wore skates', 'The Sun never set', 'Lions ran the shops'], h: ['Roads were empty', 'Taxes were high', 'Crimes went unpunished'], why: 'Crime was punished hard, so traders were safe.', page: 172 },
    { q: 'When did Sundiata die?', a: 'About 1260', w: ['About 1960', 'About 50', 'About 1800'], h: ['About 1060', 'About 1324', 'About 1453'], why: 'He died about 1260, and Mali kept growing.', page: 172 },
    { q: 'What does the epic show about good kings?', a: 'They need courage and strong allies', w: ['They must be very tall', 'They should never leave bed', 'They have to be good at soccer'], h: ['They must be older than their rivals', 'They must come from another land', 'They must refuse to ride into battle'], why: 'Sundiata is praised for his skill and brave friends.', page: 173 }
  ] }
};
