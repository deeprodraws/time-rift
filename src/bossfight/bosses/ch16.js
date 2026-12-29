// Chapter 16: The Iron Admiral. Stearns 8th ed., pages 408 to 418.
// Question fields are explained in ch3.js.

export default {
  id: 'ch16-asian-transitions',
  name: 'The Iron Admiral',
  art: 'admiral',
  line: 'He wants every spice ship in Asia to pay him. He does not have enough men.',
  rule: 'His crew can only guard one part at a time. Hit the parts they left.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  crew: 1,
  won: 'He sails home. The spice trade goes on without him.',
  lost: 'The Admiral takes the spices. Try again!',
  parts: [
    { id: 'caravel', name: 'The Caravel', gone: 'The caravel is sunk!', topic: 'The way to India', attack: 'The caravel is turning to fire', qs: [
      { q: 'Who first sailed from Europe to India around Africa?', a: 'Vasco da Gama', w: ['Captain Hook', 'Moana', 'George Washington'], h: ['Christopher Columbus', 'Francis Xavier', 'Hernán Cortés'], why: 'He reached Calicut in 1498.', page: 408 },
      { q: 'What was a caravel?', a: 'A slim, fast Portuguese ship', w: ['A camel with a hat', 'A chewy candy', 'A kind of tent'], h: ['A huge Chinese war junk', 'A flat boat rowed by slaves', 'A round Dutch cargo ship'], why: 'It could even sail against the wind.', page: 409 },
      { q: 'What did merchants in Calicut think of Portugal\'s goods?', a: 'They sneered at them', w: ['They ate them', 'They fainted with joy', 'They wrote a song'], h: ['They paid in silver for them', 'They traded spices for them', 'They sent them on to China'], why: 'The iron pots and coarse cloth were no use to them.', page: 408 },
      { q: 'What did da Gama have to pay with instead?', a: 'Silver', w: ['Seashells', 'Jokes', 'Potatoes'], h: ['Cotton cloth', 'Porcelain', 'Ivory'], why: 'It was all Asian merchants wanted from him.', page: 408 },
      { q: 'Who offered da Gama a pilot to cross to India?', a: 'The sultan of Malindi', w: ['A friendly dolphin', 'The king of England', 'A pirate parrot'], h: ['The sultan of Mombasa', 'The emperor of China', 'The ruler of Goa'], why: 'Malindi was friendlier than Mombasa.', page: 408 },
      { q: 'Why could Portugal force its way into the trade?', a: 'Better ships and guns', w: ['Better snacks', 'Louder singing', 'More kittens'], h: ['More soldiers', 'Cheaper goods', 'Older friendships'], why: 'The sea trade there had been mostly peaceful.', page: 412 },
      { q: 'What happened near Diu in 1509?', a: 'Portugal beat an Asian war fleet', w: ['A beach party', 'A whale race', 'The first movie'], h: ['Portugal lost its whole navy', 'The Dutch took the spice trade', 'Japan closed its ports'], why: 'It never faced such a strong alliance again.', page: 412 }
    ] },
    { id: 'fort', name: 'The Harbor Fort', gone: 'The fort falls!', topic: 'Taking the ports', attack: 'The fort is loading its cannon', qs: [
      { q: 'Which three ports did Portugal capture?', a: 'Ormuz, Goa and Malacca', w: ['Oz, Narnia and Hogwarts', 'Boston, Miami and Dallas', 'Rome, Paris and London'], h: ['Canton, Macao and Nagasaki', 'Batavia, Manila and Java', 'Calicut, Malindi and Diu'], why: 'They took them between 1507 and 1511.', page: 413 },
      { q: 'What did Portugal want with these forts?', a: 'A monopoly on spices', w: ['A nice view', 'A place to nap', 'A water slide'], h: ['Land for sugar farms', 'Homes for its poor', 'A road into China'], why: 'A monopoly is when only one seller controls a good.', page: 413 },
      { q: 'What did Portugal want every merchant ship to buy?', a: 'A license', w: ['A parrot', 'A pizza', 'A blue flag'], h: ['A cannon', 'A Portuguese crew', 'A map of Africa'], why: 'Very few merchants ever obeyed.', page: 413 },
      { q: 'Why did Portugal\'s plan fail?', a: 'Too few soldiers and ships', w: ['Too many birthdays', 'They forgot the spices', 'They were seasick'], h: ['Asia ran out of spices', 'The Pope told them to stop', 'China joined with Spain'], why: 'Corruption and lost ships hurt it too.', page: 413 },
      { q: 'Where were Europeans weak in Asia?', a: 'On land', w: ['In the bath', 'On stage', 'In dreams'], h: ['At sea', 'In small harbors', 'On islands'], why: 'Asian armies were far bigger than theirs.', page: 414 },
      { q: 'Which islands did Spain conquer in the 1560s?', a: 'The northern Philippines', w: ['Hawaii', 'The Lost Island', 'The Bahamas'], h: ['Java and Sumatra', 'Japan', 'Ceylon'], why: 'Muslim Mindanao in the south held them off.', page: 415 },
      { q: 'Which missionary dressed like an Indian brahman?', a: 'Robert di Nobili', w: ['Elvis', 'Friar Tuck', 'Shakespeare'], h: ['Francis Xavier', 'Vasco da Gama', 'Las Casas'], why: 'He hoped to convert the high castes first.', page: 416 }
    ] },
    { id: 'dutch', name: 'The Dutch Rival', gone: 'The Dutch sail off!', topic: 'New rivals', attack: 'The Dutch ship is firing its guns', qs: [
      { q: 'Which port did the Dutch build on Java?', a: 'Batavia', w: ['Gotham', 'Legoland', 'Chicago'], h: ['Malacca', 'Goa', 'Manila'], why: 'It was close to the Spice Islands.', page: 414 },
      { q: 'How did the Dutch keep others from selling spices?', a: 'They pulled up the plants', w: ['They hid them in socks', 'They asked nicely', 'They ate them all'], h: ['They bought every harvest', 'They married local rulers', 'They lowered the price'], why: 'They forced out the growers as well.', page: 414 },
      { q: 'What made the Dutch the most money in the long run?', a: 'Carrying goods between Asian ports', w: ['Selling lemonade', 'Finding pirate gold', 'Making movies'], h: ['Mining silver on Java', 'Selling cloves in China', 'Taxing Portuguese forts'], why: 'They joined the old trade instead of fighting it.', page: 414 },
      { q: 'Where did the English go after losing the Spice Islands?', a: 'India', w: ['The Moon', 'Home to bed', 'Antarctica'], h: ['Japan', 'The Philippines', 'Ceylon'], why: 'They traded cotton cloth there.', page: 414 },
      { q: 'What did the Dutch grow in the highlands of Java?', a: 'Coffee', w: ['Pine trees', 'Bubble gum', 'Snow peas'], h: ['Nutmeg', 'Cotton', 'Tea'], why: 'Europe was hungry for it in the 1600s.', page: 415 },
      { q: 'What spice grew in the forests of Ceylon?', a: 'Cinnamon', w: ['Ketchup', 'Sprinkles', 'Popcorn salt'], h: ['Mace', 'Cloves', 'Vanilla'], why: 'Portugal, then the Dutch, took its coast.', page: 414 },
      { q: 'Who took Malacca from the Portuguese?', a: 'The Dutch', w: ['The Aztecs', 'The Vikings', 'Some monkeys'], h: ['The English', 'The Spanish', 'The Japanese'], why: 'The Portuguese empire was already in decline.', page: 414 }
    ] }
  ],
  core: { name: 'The Iron Admiral', topic: 'Put it together', qs: [
    { q: 'Which three zones made up the Asian sea trade?', a: 'Arab, Indian and Chinese', w: ['Cold, warm and hot', 'Red, blue and green', 'Fish, whale and squid'], h: ['Portuguese, Dutch and English', 'Japanese, Korean and Thai', 'African, Persian and Turkish'], why: 'Each was built on its own fine goods.', page: 410 },
    { q: 'What was India famous for making?', a: 'Cotton cloth', w: ['Snowboards', 'Cuckoo clocks', 'Robots'], h: ['Porcelain', 'Glass and carpets', 'Paper'], why: 'It dominated the middle of the trade network.', page: 410 },
    { q: 'What was special about this trade before Portugal came?', a: 'Nobody controlled it', w: ['It was underwater', 'It was only on Fridays', 'It was all make-believe'], h: ['China controlled it', 'Only Muslims could join it', 'It carried only spices'], why: 'It was mostly peaceful, too.', page: 410 },
    { q: 'What did mercantilists believe made a state strong?', a: 'Gold and silver', w: ['Good jokes', 'Big hats', 'Strong coffee'], h: ['Free trade', 'Rich farmland', 'A large population'], why: 'So Portugal hated paying Asia in silver.', page: 411 },
    { q: 'Which order is right?', a: 'Da Gama, Goa taken, Batavia built', w: ['Batavia built, Goa taken, Da Gama', 'Goa taken, Batavia built, Da Gama', 'Batavia built, Da Gama, Goa taken'], h: ['Goa taken, Da Gama, Batavia built', 'Da Gama, Batavia built, Goa taken', 'Batavia built, Goa taken, Da Gama'], why: '1498, then 1510, then 1620.', page: 414 },
    { q: 'Which new crops helped China\'s population grow?', a: 'Corn, sweet potatoes, peanuts', w: ['Pizza, tacos, fries', 'Cactus and seaweed', 'Gum and candy'], h: ['Rice, wheat and millet', 'Coffee, tea and sugar', 'Cloves, nutmeg and mace'], why: 'They came from the Americas and grew on poor soil.', page: 417 },
    { q: 'Why did China receive so much American silver?', a: 'Everyone wanted Chinese goods', w: ['It fell from the sky', 'It won a contest', 'It was a birthday gift'], h: ['China had conquered Mexico', 'Portugal paid it as a tax', 'China sold most of the spices'], why: 'Silk, tea and fine ceramics were in high demand.', page: 418 }
  ] }
};
