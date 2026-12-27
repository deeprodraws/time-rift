// Chapter 5: Hulegu. Stearns 8th ed., pages 95, 96 and 126 to 131.
// Question fields are explained in ch3.js.

export default {
  id: 'ch5-islamic-expressionism',
  name: 'Hulegu',
  art: 'hulegu',
  line: 'The grandson of Chinggis Khan, riding west to break Baghdad.',
  rule: 'His raiders guard the siege engine. Drive them off and it cracks faster.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'Hulegu turns back. He goes no farther west.',
  lost: 'Hulegu rides on. Try again!',
  parts: [
    { id: 'raid', name: 'The Raiders', gone: 'The raiders ride away!', topic: 'A weak caliphate', attack: 'The raiders are drawing their bows', qs: [
      { q: 'Who raided the Muslim lands in the 1220s?', a: 'Mongol forces', w: ['Viking sailors', 'Roman legions', 'Pirates from Japan'], h: ['Crusader knights', 'Seljuk Turks', 'Buyid armies'], why: 'Mongol raids came first, long before Baghdad fell.', page: 131 },
      { q: 'Who led the Mongol assault on Baghdad?', a: 'Hulegu', w: ['Marco Polo', 'Julius Caesar', 'Mansa Musa'], h: ['Chinggis Khan', 'Berke', 'Baibars'], why: 'Hulegu took up the attack again in the 1250s.', page: 131 },
      { q: 'How was Hulegu related to Chinggis Khan?', a: 'He was his grandson', w: ['He was his cook', 'He was his teacher', 'They never shared a family'], h: ['He was his brother', 'He was his cousin', 'He was his son'], why: 'Hulegu was one of Chinggis Khan\'s grandsons.', page: 131 },
      { q: 'Who murdered a caliph in the ninth century?', a: 'His own slave soldiers', w: ['A jealous poet', 'A team of doctors', 'Merchants from China'], h: ['Rebels from the villages', 'Crusader knights from Europe', 'Buyid princes'], why: 'Hired slave armies had become a power of their own.', page: 126 },
      { q: 'Who captured Baghdad in 945?', a: 'The Buyids of Persia', w: ['The Vikings', 'The Aztecs', 'The English'], h: ['The Seljuk Turks', 'The Fatimids of Egypt', 'The Mongols of Asia'], why: 'The Buyids took it and then controlled the caliphs.', page: 128 },
      { q: 'After 945, what were the caliphs?', a: 'Figureheads with little power', w: ['Kings of France', 'Sailors on the Silk Road', 'Famous acrobats'], h: ['Commanders of all the armies', 'Rulers of a growing empire', 'Prisoners held far away in Egypt'], why: 'The Buyids, and later others, held the real power.', page: 128 },
      { q: 'What did heavy taxes and looting do to rich provinces?', a: 'Many villages were abandoned', w: ['Everyone got richer', 'The villages turned to gold', 'Nothing changed at all'], h: ['New canals spread everywhere', 'Most peasants became soldiers', 'Villages chose their own caliphs'], why: 'Peasants fled, and the old canals fell apart.', page: 127 }
    ] },
    { id: 'siege', name: 'The Siege Engine', gone: 'The siege engine collapses!', topic: 'The fall of Baghdad', attack: 'The siege engine is loaded', guard: 'raid', qs: [
      { q: 'When did the Mongols capture Baghdad?', a: '1258', w: ['1492', '1776', '1914'], h: ['1055', '1099', '1291'], why: 'Baghdad fell to the Mongols in 1258.', page: 131 },
      { q: 'Which dynasty ended when Baghdad fell?', a: 'The Abbasids', w: ['The Ming', 'The Tudors', 'The Incas'], h: ['The Umayyads', 'The Seljuks', 'The Mamluks'], why: 'The Abbasids had ruled since the mid-700s.', page: 95 },
      { q: 'What happened to the last Abbasid caliph?', a: 'He was put to death', w: ['He became a pirate', 'He moved to Paris', 'He won the battle'], h: ['He fled to Cairo', 'He joined Hulegu\'s army', 'He stayed as a figurehead'], why: 'The 37th and last Abbasid caliph was killed.', page: 131 },
      { q: 'What did the siege show about high city walls?', a: 'Siege weapons could beat them', w: ['They were made of glass', 'They could move on their own', 'They kept out the rain'], h: ['They stopped the Mongols for years', 'Only spies could get past them', 'They cost too much to build'], why: 'Even great walls were weak against the new weapons.', page: 95 },
      { q: 'Who pioneered the siege weapons used at Baghdad?', a: 'The Mongols and the Chinese', w: ['The Aztecs and the Incas', 'The Vikings', 'The caliph\'s gardeners'], h: ['The crusaders and the Byzantines', 'The Buyids and the Seljuks', 'The Egyptians and the Berbers'], why: 'Mongols and Chinese pioneered these weapons.', page: 95 },
      { q: 'Which cities slowly took Baghdad\'s place?', a: 'Cairo, then Istanbul', w: ['London, then Paris', 'Rome, then Tokyo', 'None ever did'], h: ['Damascus, then Cairo', 'Mecca, then Delhi', 'Cordoba, then Acre'], why: 'Baghdad shrank while Cairo and then Istanbul grew.', page: 131 },
      { q: 'What happened to Baghdad in 1401?', a: 'Timur captured and looted it', w: ['It was moved to Spain', 'It won back its empire', 'It hosted a great fair'], h: ['The Mamluks rebuilt it', 'Crusaders burned it to the ground', 'The Ottomans made it their capital'], why: 'It was captured a second time, by Timur.', page: 131 }
    ] },
    { id: 'flag', name: 'The War Banner', gone: 'The war banner falls!', topic: 'Who stopped him', attack: 'Hulegu is raising his banner', qs: [
      { q: 'Who defeated the Mongols in 1260?', a: 'The Mamluks of Egypt', w: ['The Incas of Peru', 'The English navy', 'The Vikings'], h: ['The Seljuk Turks', 'The crusader knights', 'The Buyids of Persia'], why: 'It was a huge relief to the Muslim world.', page: 95 },
      { q: 'Who were the Mamluks?', a: 'Slave soldiers who came to rule Egypt', w: ['Merchants from the coast of China', 'Farmers from faraway Peru', 'Singers at the caliph\'s court'], h: ['Crusaders who had settled in Egypt', 'Nobles who had escaped from Baghdad', 'Mongols who had left Hulegu\'s army'], why: 'They were slave warriors who founded a dynasty.', page: 131 },
      { q: 'Where was the battle that stopped the Mongols?', a: 'Ain Jalut', w: ['Paris', 'Kyoto', 'Cuzco'], h: ['Baghdad', 'Jerusalem', 'Acre'], why: 'The Mamluks won at Ain Jalut in 1260.', page: 131 },
      { q: 'Who commanded the Egyptian army?', a: 'Baibars', w: ['King Arthur', 'Kubilai Khan', 'Mansa Musa'], h: ['Berke', 'Saladin', 'Ibn Khaldun'], why: 'Baibars led the Mamluk army.', page: 95 },
      { q: 'What had happened to Baibars years earlier?', a: 'The Mongols had enslaved him', w: ['He had been a famous painter', 'He had sailed to America', 'He had been king of England'], h: ['He had fought in a Crusade', 'He had served the last caliph', 'He had ruled the Golden Horde'], why: 'He was enslaved, sold in Egypt, and rose in its army.', page: 95 },
      { q: 'How did Christians help the Mamluks win?', a: 'They let the army cross their land', w: ['They lent them a flying carpet', 'They baked them bread', 'They built them a zoo'], h: ['They sent knights into the battle', 'They sold them siege cannon', 'They attacked Hulegu from the north'], why: 'The crusaders let Baibars pass without a fight.', page: 95 },
      { q: 'Which cousin threatened Hulegu from the north?', a: 'Berke', w: ['Napoleon', 'Columbus', 'Shakespeare'], h: ['Baibars', 'Kubilai', 'Timur'], why: 'Berke ruled the Golden Horde and had become a Muslim.', page: 96 }
    ] }
  ],
  core: { name: 'Hulegu', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Buyids, Seljuks, Mongols, Timur', w: ['Timur, Mongols, Seljuks, Buyids', 'Mongols, Timur, Buyids, Seljuks', 'Timur, Buyids, Mongols, Seljuks'], h: ['Seljuks, Buyids, Mongols, Timur', 'Buyids, Mongols, Seljuks, Timur', 'Buyids, Seljuks, Timur, Mongols'], why: 'They took Baghdad in 945, 1055, 1258 and 1401.', page: 131 },
    { q: 'Why could the caliph not stop Hulegu?', a: 'His empire had long been crumbling', w: ['He was asleep the whole time', 'He had no idea what a wall was', 'He was only visiting'], h: ['His army was away fighting in Spain', 'He had already surrendered to Egypt', 'He had trusted a treaty with Berke'], why: 'The Abbasids had been losing power for centuries.', page: 126 },
    { q: 'Why did the caliph\'s death shock Muslims so much?', a: 'No central authority was left', w: ['He was the best chess player', 'He had hidden the only map', 'Nobody noticed at first'], h: ['Egypt had fallen just before', 'Every mosque had been closed', 'Trade with Europe had ended for good'], why: 'The faithful were left without a central authority.', page: 95 },
    { q: 'What did Hulegu do after the defeat of 1260?', a: 'He kept the lands he already ruled', w: ['He became a farmer in Italy', 'He sailed to Japan', 'He gave up riding'], h: ['He took Egypt the very next year', 'He handed his kingdom to Berke', 'He marched into the heart of Europe'], why: 'With enemies on two sides, he settled for what he had.', page: 96 },
    { q: 'The Mongols beat the Seljuks in 1243. Who gained later?', a: 'The Ottomans', w: ['The Aztecs', 'The Vikings', 'The Romans'], h: ['The Buyids', 'The Abbasids', 'The Crusaders'], why: 'It opened Asia Minor to the Ottomans.', page: 95 },
    { q: 'What two threats held Hulegu back?', a: 'The Mamluks and his cousin Berke', w: ['A flood and a volcano', 'The Incas and the Aztecs', 'Two very angry camels'], h: ['The crusaders and the plague', 'The Seljuks and the Buyids', 'The caliph and the Ottoman Turks'], why: 'Mamluks to the west, the Golden Horde to the north.', page: 96 },
    { q: 'Ibn Khaldun said ruling families follow which path?', a: 'Strong, then weak, then corrupt', w: ['Rich, then famous, then invisible', 'Short, then tall, then short', 'They never change'], h: ['Weak, then strong, then stronger', 'Corrupt, then weak, then strong', 'Strong, then corrupt, then strong again'], why: 'He saw a cycle of three generations.', page: 128 }
  ] }
};
