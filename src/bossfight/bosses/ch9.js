// Chapter 9: The Great Pestilence. Stearns 8th ed., pages 214 to 222.
// Question fields are explained in ch3.js.

export default {
  id: 'ch9-world-in-1450',
  name: 'The Great Pestilence',
  art: 'pestilence',
  line: 'It came down the trade roads, and one in three people in Europe died.',
  rule: 'The sickness moves: whatever you leave alone attacks next.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  flees: 1,
  won: 'The harbor bells ring again.',
  lost: 'The sickness takes the harbor. Try again!',
  parts: [
    { id: 'famine', name: 'The Famine', gone: 'The crows fly off!', topic: 'A hungry Europe', attack: 'The hungry crows are stirring', qs: [
      { q: 'Why did Europe keep having famines after 1300?', a: 'Too many people for the food', w: ['Everyone went on a diet', 'Giant rabbits ate the crops', 'Nobody liked bread'], h: ['The Mongols burned the farms', 'Merchants sold the grain to Asia', 'Farmers all moved to the cities'], why: 'The population had outgrown the food supply.', page: 218 },
      { q: 'How did famine make the plague worse?', a: 'Hungry people got sick more easily', w: ['It made the rats bigger', 'It made people sneeze gold', 'It turned the rivers green'], h: ['Doctors left to find food', 'People ate food that carried plague', 'Hungry armies spread it on purpose'], why: 'Famine lowered people\'s resistance to disease.', page: 218 },
      { q: 'What was Europe unable to find to end its famines?', a: 'New ways to grow food', w: ['Forks and spoons', 'A bigger kitchen', 'A recipe for soup'], h: ['Land that nobody owned', 'Workers for the harvest', 'Ships to carry grain'], why: 'No new food production techniques were discovered.', page: 218 },
      { q: 'How much of Europe\'s population did the plague kill?', a: 'About one-third', w: ['Nobody at all', 'Exactly twelve people', 'Everyone'], h: ['About one-tenth', 'About one-fifth', 'About three-quarters'], why: 'About 30 million people had died by 1375.', page: 219 },
      { q: 'What was Europe\'s "gold famine"?', a: 'It was running out of gold', w: ['People were eating gold', 'Gold had turned to lead', 'Gold fell from the sky'], h: ['Its gold mines had flooded', 'Kings refused to use gold', 'Pirates had stolen its gold'], why: 'Buying from Asia drained away its gold.', page: 220 },
      { q: 'What did Europe mostly sell to Asia?', a: 'Wool, tin and honey', w: ['Bicycles', 'Bananas and penguins', 'Radios'], h: ['Silk and perfume', 'Sugar and jewels', 'Cinnamon and nutmeg'], why: 'These were cruder goods than what it bought.', page: 220 },
      { q: 'What did the plague\'s damage to the economy lead to?', a: 'Strikes and peasant uprisings', w: ['A yearly pie contest', 'Free gold for everyone', 'The first theme park'], h: ['A new Mongol invasion', 'A ban on foreign trade', 'The end of all taxes'], why: 'Workers and peasants rose up in protest.', page: 219 }
    ] },
    { id: 'road', name: 'The Trade Road', gone: 'The caravan bolts!', topic: 'After the Mongols', attack: 'The sick caravan is on the move', qs: [
      { q: 'What had made trade by land easier for 150 years?', a: 'The linked Mongol states', w: ['A very long railroad', 'Free camel rides', 'Paved highways with lights'], h: ['The armies of the caliph', 'The kings of France', 'The city of Venice'], why: 'The Mongol states joined up across Asia.', page: 216 },
      { q: 'What happened to land travel when the Mongols weakened?', a: 'It got more dangerous', w: ['It became free', 'It moved to the Moon', 'Everyone began to fly'], h: ['It got much faster', 'It was taken over by Venice', 'It moved north to Russia'], why: 'The Mongols no longer protected the roads.', page: 217 },
      { q: 'Where did trade shift when the land routes got harder?', a: 'To the sea', w: ['Under the ground', 'To the South Pole', 'Into the clouds'], h: ['Across the Sahara', 'Along Russia\'s rivers', 'Over the Himalayas'], why: 'Routes in the Indian Ocean mattered most.', page: 217 },
      { q: 'How did the plague spread from Asia to the Middle East?', a: 'Along the trade routes', w: ['By mail', 'By hot-air balloon', 'Through the telephone'], h: ['With crusader armies', 'On the winds of a storm', 'With Zheng He\'s fleet'], why: 'It followed the trade routes to big cities.', page: 218 },
      { q: 'Who drove the Mongols out and began the Ming dynasty?', a: 'Zhu Yuanzhang', w: ['Julius Caesar', 'Joan of Arc', 'Robin Hood'], h: ['Zheng He', 'Kubilai Khan', 'Yunglo'], why: 'He was a rebel leader from a peasant family.', page: 217 },
      { q: 'What does the name Ming mean?', a: 'Brilliant', w: ['Sleepy', 'Potato', 'Tuesday'], h: ['Peaceful', 'Eternal', 'Heavenly'], why: 'The Ming, or "brilliant," dynasty lasted until 1644.', page: 217 },
      { q: 'How far did the plague cut China\'s population by 1400?', a: 'Nearly 30 percent', w: ['Not at all', 'By exactly one person', 'By 100 percent'], h: ['Nearly 5 percent', 'Nearly 10 percent', 'Nearly 70 percent'], why: 'China lost nearly 30 percent of its people.', page: 218 }
    ] },
    { id: 'ship', name: 'The Plague Ship', gone: 'The ship breaks up!', topic: 'Who ruled the sea', attack: 'The plague ship is swinging its cargo', qs: [
      { q: 'Who led China\'s great fleets after 1405?', a: 'Zheng He', w: ['Captain Hook', 'George Washington', 'Cleopatra'], h: ['Zhu Yuanzhang', 'Vasco da Gama', 'Al-Ghazali'], why: 'This Muslim admiral led them until 1433.', page: 217 },
      { q: 'What did China do with its great fleets in 1433?', a: 'It stopped sending them', w: ['It taught them to fly', 'It painted them pink', 'It sank them in soup'], h: ['It sent them to America', 'It sold them to the Arabs', 'It used them to attack Japan'], why: 'The emperor called the voyages to a halt.', page: 217 },
      { q: 'Why did officials turn against the voyages?', a: 'They cost too much', w: ['The sailors sang badly', 'The sea was too wet', 'The ships were too pretty'], h: ['Every ship had been lost', 'They brought the plague', 'India had banned them'], why: 'Money was needed for a wall and a new capital.', page: 217 },
      { q: 'Who first developed the compass?', a: 'The Chinese', w: ['The dinosaurs', 'The Vikings\' cats', 'The Martians'], h: ['The Arabs', 'The Italians', 'The Indians'], why: 'They used it to find north at sea by 1100.', page: 214 },
      { q: 'What did China\'s emperor receive from Africa for his zoo?', a: 'Giraffes and zebras', w: ['Dragons', 'Robot dogs', 'Dinosaurs'], h: ['Tigers and pandas', 'Horses and camels', 'Bears and wolves'], why: 'In stories the giraffes became unicorns.', page: 217 },
      { q: 'Which new empire began to worry Europeans?', a: 'The Ottoman Empire', w: ['The Roman Empire', 'The Penguin Empire', 'The Empire of Mars'], h: ['The Inca Empire', 'The Mali Empire', 'The Ming Empire'], why: 'Europeans feared a new Muslim surge.', page: 220 },
      { q: 'Which city-state conquered coasts along the Adriatic Sea?', a: 'Venice', w: ['New York', 'Atlantis', 'Tokyo'], h: ['Florence', 'Acre', 'Constantinople'], why: 'Venice was guarding its trade.', page: 220 }
    ] }
  ],
  core: { name: 'The Pestilence', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Black Death, Ming begins, Zheng He sails', w: ['Zheng He sails, Ming begins, Black Death', 'Ming begins, Zheng He sails, Black Death', 'Zheng He sails, Black Death, Ming begins'], h: ['Ming begins, Black Death, Zheng He sails', 'Black Death, Zheng He sails, Ming begins', 'Zheng He sails, Ming begins, Black Death'], why: 'The plague hit in 1348, the Ming began in 1368.', page: 217 },
    { q: 'What gave Europe an opening to explore?', a: 'China and the Arabs pulled back', w: ['The ocean dried up', 'It found a treasure map', 'Ships learned to steer alone'], h: ['The Mongols invited it', 'The Ottomans fell apart', 'The plague never reached it'], why: 'Arab power faded and China ended its voyages.', page: 218 },
    { q: 'Why did Europeans look for new ways to reach Asia?', a: 'To go around Muslim lands', w: ['To see the penguins', 'To lose weight', 'To find a good beach'], h: ['To escape the Mongols', 'To avoid China\'s navy', 'To get away from Venice'], why: 'Muslim traders controlled the way through.', page: 220 },
    { q: 'What did Europe learn from Asia in the Mongol age?', a: 'Printing and the compass', w: ['How to make pizza', 'How to build a jet', 'How to play video games'], h: ['Sailing and shipbuilding', 'Writing and counting', 'Farming and weaving'], why: 'It also learned about explosive powder.', page: 219 },
    { q: 'What does the word Renaissance mean?', a: 'Rebirth', w: ['Lunchtime', 'Goodbye', 'Umbrella'], h: ['Freedom', 'Discovery', 'Victory'], why: 'It brought back Greek and Roman styles.', page: 222 },
    { q: 'Where did the Renaissance begin?', a: 'Italy', w: ['Antarctica', 'Hawaii', 'Texas'], h: ['France', 'Spain', 'England'], why: 'Its cities were lively, rich and independent.', page: 222 },
    { q: 'What did Ibn al-Wardi write about, and then die of?', a: 'The plague', w: ['A bad joke', 'Too much cake', 'A shark'], h: ['The Crusades', 'A gold famine', 'The Mongol wars'], why: 'This Muslim scholar died of it in 1349.', page: 220 }
  ] }
};
