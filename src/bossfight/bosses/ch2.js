// Chapter 2: The Steppe Storm. Stearns 8th ed., pages 43 to 58.
// Three waves of nomads, each against a great center: the Jurchens and Song
// China, the Seljuks and the Abbasids, Timur and Delhi.
// How a question is laid out: see ch3.js.

export default {
  id: 'ch2-global-1200', name: 'The Steppe Storm', art: 'steppe',
  line: 'Riders from the grasslands, one wave after another.',
  rule: 'Timur waits in the dust. He joins the fight when the first rider falls.',
  every: 1, dmg: 1, mendAfter: 0,
  won: 'The dust settles over the grasslands.',
  lost: 'The storm rolls on. Try again!',
  parts: [
    { id: 'jurchen', name: 'The Jurchens', gone: 'The Jurchens turn back!', topic: 'Song China', attack: 'The Jurchens are about to charge', qs: [
      { q: 'What did the Jurchens do to Song China?', a: 'They took the north', w: ['They built it a navy', 'They gave it new land', 'They taught it to farm'], h: ['They took the south', 'They paid it tribute', 'They guarded its borders'], why: 'They built a rival empire across most of North China.', page: 47 },
      { q: 'Where did the Song dynasty flee?', a: 'South, to the Yangzi basin', w: ['Across the ocean to Africa', 'To Rome', 'To the North Pole'], h: ['North, past the Great Wall', 'East, to Japan', 'West, along the Silk Road'], why: 'It gave up its old core lands on the Yellow River.', page: 47 },
      { q: 'Why was the Song army weak?', a: 'It was put under Confucian officials', w: ['It had no food or water', 'It was made up of children', 'It lived in Europe'], h: ['It was led by nomads from the north', 'It was sent to conquer Japan', 'It had no walls to defend'], why: 'It could no longer keep northern nomads out.', page: 47 },
      { q: 'How did most Chinese officials get their jobs?', a: 'By passing hard exams', w: ['By winning a race', 'By a lucky draw', 'By singing for the emperor'], h: ['By winning battles for the emperor', 'By buying land', 'By village elections'], why: 'Most earned their posts through civil service exams.', page: 44 },
      { q: 'Which of these did the Chinese invent?', a: 'Gunpowder', w: ['The telephone', 'The airplane', 'The camera'], h: ['The dhow', 'Arabic numerals', 'Cuneiform writing'], why: 'They also came up with paper, compasses and porcelain.', page: 46 },
      { q: 'What was the Great Wall mainly for?', a: 'Keeping out nomad raids', w: ['Holding back the sea', 'Growing crops on top', 'Racing horses'], h: ['Marking the Silk Road', 'Taxing foreign traders', 'Keeping peasants in China'], why: 'It was a major protection against nearby nomads.', page: 46 },
      { q: 'What is a trade surplus, like China had?', a: 'It sold more than it bought', w: ['It stopped all trade', 'It gave goods away for free', 'It traded only with itself'], h: ['It bought more than it sold', 'It traded only by land', 'It paid other lands to trade'], why: 'Other regions wanted Chinese silk, tea and porcelain.', page: 46 }
    ] },
    { id: 'seljuk', name: 'The Seljuks', gone: 'The Seljuks ride off!', topic: 'The Abbasid caliphate', attack: 'The Seljuks are drawing their bows', qs: [
      { q: 'Who were the Seljuks?', a: 'Turks who had become Muslims', w: ['Vikings from Iceland', 'Monks from Italy', 'Farmers from Peru'], h: ['Persians who had ruled in China', 'Mongols who were Christian', 'Arabs from Muslim Spain'], why: 'They took over the Abbasid caliphate in 1055.', page: 50 },
      { q: 'What happened to the caliphs under the Seljuks?', a: 'They became puppets', w: ['They became farmers', 'They moved to Japan', 'They grew far stronger'], h: ['They were all exiled', 'They led the armies again', 'They became Christian'], why: 'Persian and Turkish overlords held the real power.', page: 50 },
      { q: 'What was the Abbasid capital?', a: 'Baghdad', w: ['London', 'Tokyo', 'Moscow'], h: ['Cairo', 'Mecca', 'Constantinople'], why: 'Merchants from the Silk Roads and the seas met there.', page: 50 },
      { q: 'Who were the "peoples of the book"?', a: 'Christians and Jews', w: ['Librarians', 'Printers', 'Schoolchildren'], h: ['Muslim scholars', 'Silk Road merchants', 'Confucian officials'], why: 'The Abbasids generally tolerated them.', page: 50 },
      { q: 'Which ancient writings did Jews and Muslims save?', a: 'Greek texts', w: ['Comic books', 'Aztec poems', 'Viking stories'], h: ['Chinese law codes', 'Egyptian tomb records', 'Roman tax lists'], why: 'Put into Latin, they shaped learning in Christian Europe.', page: 50 },
      { q: 'What did Abbasid scholars improve?', a: 'Maps and star tables', w: ['Steam engines', 'Telephones', 'Movie cameras'], h: ['Block printing', 'Porcelain making', 'Gunpowder and fire rockets'], why: 'Their maps were in demand in Europe and China.', page: 50 },
      { q: 'Who captured Baghdad and ended the Abbasid dynasty?', a: 'The Mongols', w: ['The Aztecs', 'The Romans', 'The Vikings'], h: ['The Seljuks', 'The Buyids', 'The crusaders'], why: 'They reached its walls by 1258 and removed the caliph.', page: 50 }
    ] },
    { id: 'timur', name: 'Timur', gone: 'Timur falls from the saddle!', topic: 'Delhi and India', attack: 'Timur is about to strike', sleeps: 1, wakes: 'Timur rides out of the dust!', qs: [
      { q: 'What did Timur do in 1398?', a: 'He destroyed Delhi', w: ['He sailed to America', 'He invented paper', 'He built the Great Wall'], h: ['He captured Baghdad', 'He united India', 'He founded the Mughal Empire'], why: 'His army beat the ruler of the Delhi sultanate.', page: 53 },
      { q: 'What is another name for Timur?', a: 'Tamerlane', w: ['Napoleon', 'Hammurabi', 'Marco Polo'], h: ['Babur', 'Hulegu', 'Kubilai'], why: 'Timur-i Lang is better known as Tamerlane.', page: 53 },
      { q: 'What kept the Mongols out of India?', a: 'Mountains and a stable sultanate', w: ['A giant moat', 'They were scared of tigers', 'India was an island'], h: ['A treaty with the Song', 'A great wall across northern India', 'Help from Timur'], why: 'The Delhi sultanate held steady behind its mountains.', page: 53 },
      { q: 'What was Timur\'s home base?', a: 'Samarkand', w: ['Paris', 'Venice', 'Mexico City'], h: ['Delhi', 'Baghdad', 'Beijing'], why: 'From there he attacked Persia, India and Southern Russia.', page: 53 },
      { q: 'What happened to India after Delhi fell?', a: 'It split into warring kingdoms', w: ['It sank into the sea', 'It joined Japan', 'It became empty'], h: ['Timur\'s family ruled it all', 'The Mongols took it over', 'It was united within a year'], why: 'It stayed divided for more than a century.', page: 53 },
      { q: 'Who later united India under one strong ruler?', a: 'Babur', w: ['Caesar', 'Columbus', 'Confucius'], h: ['Timur', 'Chinggis Khan', 'Ibn Battuta'], why: 'He founded the Mughal Empire, and was related to Timur.', page: 53 },
      { q: 'Where did "Arabic numerals" really come from?', a: 'India', w: ['Canada', 'Iceland', 'Brazil'], h: ['Arabia', 'Greece', 'China'], why: 'Arabs passed India\'s numbers on to Christian Europe.', page: 52 }
    ] }
  ],
  core: { name: 'The Steppe Storm', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Seljuks, Jurchens, Mongols, Timur', w: ['Timur, Mongols, Jurchens, Seljuks', 'Mongols, Timur, Seljuks, Jurchens', 'Timur, Seljuks, Mongols, Jurchens'], h: ['Jurchens, Seljuks, Timur, Mongols', 'Seljuks, Mongols, Jurchens, Timur', 'Jurchens, Mongols, Seljuks, Timur'], why: 'Baghdad in 1055, North China by 1150, and Delhi in 1398.', page: 47 },
    { q: 'What did many great states around 1200 share?', a: 'They were in crisis', w: ['They had no farmers', 'They all spoke Latin', 'They had no cities'], h: ['They were free of nomads', 'They were all newly founded', 'They had stopped trading'], why: 'Many faced nomad attacks and trouble at home.', page: 43 },
    { q: 'What happened to trade while empires struggled?', a: 'It grew', w: ['It vanished', 'It was banned everywhere', 'It moved to the moon'], h: ['It stopped on land', 'It shrank to local markets', 'It stayed only in China'], why: 'Contacts between regions spread and got stronger.', page: 43 },
    { q: 'What did the Song and the Abbasids share?', a: 'Great ideas but weak armies', w: ['The same emperor', 'The same language', 'No cities at all'], h: ['Strong armies but few ideas', 'The same religion', 'No contact with nomads'], why: 'Culture thrived while nomads chipped away at them.', page: 50 },
    { q: 'What were dhows built for?', a: 'Trade', w: ['Flying', 'Farming', 'Racing'], h: ['Naval war', 'River ferries', 'Carrying cannon'], why: 'They were too small for cannon or many soldiers.', page: 43 },
    { q: 'How did Islam reach Southeast Asia?', a: 'Peacefully, along trade routes', w: ['By airplane', 'By telephone', 'It never did'], h: ['By Mongol conquest', 'By Timur\'s armies', 'By order of the Song'], why: 'Sufi holy men and merchants carried it by sea.', page: 52 },
    { q: 'What caused the split between eastern and western Christians?', a: 'Different beliefs and customs', w: ['A lost map', 'A horse race', 'A bad harvest'], h: ['A Mongol invasion', 'The fall of Delhi', 'A fight over trade with China'], why: 'In 1054 the Latin and Orthodox churches broke apart.', page: 58 }
  ] }
};
