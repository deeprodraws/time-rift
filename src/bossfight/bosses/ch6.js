// Chapter 6: The Hundred Years' War. Stearns 8th ed., pages 149 to 162, 215 and 219.
// Question fields are explained in ch3.js.

export default {
  id: 'ch6-europe-mongol-era',
  name: 'The Hundred Years\' War',
  art: 'war',
  line: 'Two kingdoms, one suit of armor, and more than a century of fighting.',
  rule: 'A war this long wears itself out. Every third round it rests.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  rest: 3,
  resting: 'The war is worn out and rests this round. Strike!',
  won: 'After more than a century, the war is over.',
  lost: 'The war drags on. Try again!',
  parts: [
    { id: 'men', name: 'The Paid Soldiers', gone: 'The soldiers go home!', topic: 'Kings and armies', attack: 'The soldiers are lowering pikes', qs: [
      { q: 'Who fought the Hundred Years\' War?', a: 'England and France', w: ['Mali and Songhay', 'China and Japan', 'Rome and Egypt'], h: ['England and Spain', 'France and Germany', 'Spain and Portugal'], why: 'It was a war between England and France.', page: 153 },
      { q: 'When was the Hundred Years\' War?', a: '1337 to 1453', w: ['1914 to 1918', '1776 to 1783', '500 to 600'], h: ['1215 to 1315', '1096 to 1291', '1453 to 1553'], why: 'It lasted from 1337 to 1453, longer than its name.', page: 153 },
      { q: 'What land was the war fought over?', a: 'English lands in France', w: ['The empty Sahara', 'An island of gold', 'The whole Pacific Ocean'], h: ['French lands in England', 'Christian lands in Spain', 'The pope\'s lands in Italy'], why: 'England held lands in France.', page: 153 },
      { q: 'Who were the new soldiers kings hired?', a: 'Men who were not nobles', w: ['Trained bears', 'Robots', 'Very brave cats'], h: ['The sons of great lords', 'Priests and monks', 'Captured Mongol riders'], why: 'Kings recruited soldiers from outside the nobility.', page: 219 },
      { q: 'Who paid the new soldiers?', a: 'The royal government', w: ['Nobody at all', 'The Aztecs', 'Their own mothers'], h: ['The local nobles', 'The pope in Rome', 'The merchant guilds'], why: 'They were recruited and paid directly by the crown.', page: 219 },
      { q: 'Who besides the king often kept armies?', a: 'Leading noble families', w: ['Kindergarten teachers', 'Traveling singers', 'Bakers'], h: ['Free peasants', 'University students', 'Members of parliament'], why: 'Many great noble families had their own armies.', page: 152 },
      { q: 'What did paying soldiers directly do for kings?', a: 'It gave them more power', w: ['It made them invisible', 'It turned them into nobles', 'It made them taller'], h: ['It made them weaker than nobles', 'It ended the need for taxes', 'It put parliament in charge'], why: 'Central government grew stronger.', page: 219 }
    ] },
    { id: 'gun', name: 'The Cannon', gone: 'The cannon splits!', topic: 'New weapons', attack: 'The cannon is loaded', qs: [
      { q: 'What new weapon was used in the Hundred Years\' War?', a: 'Cannon', w: ['Submarines', 'Tanks', 'Helicopters'], h: ['War elephants', 'Chariots', 'Bronze axes'], why: 'English and French armies both came to use cannon.', page: 162 },
      { q: 'From whom may Europe have learned of explosive powder?', a: 'The Mongols or the Arabs', w: ['The Aztecs or the Incas', 'The penguins', 'The Vikings on the Moon'], h: ['The Spanish or the Portuguese', 'The Byzantines or the Russians', 'The Malians or the Ethiopians'], why: 'Mongol armies used it, and Arabs traded with China.', page: 162 },
      { q: 'What did Europeans use cannon to attack by the 1300s?', a: 'The castles of nobles', w: ['Clouds', 'Whales', 'Windmills on Mars'], h: ['Mongol camps', 'Merchant ships', 'Peasant villages'], why: 'Cannon were used to besiege aristocratic castles.', page: 162 },
      { q: 'When did Europeans first use cannon in war?', a: 'The 1320s', w: ['The 1820s', 'The 1920s', 'The 1990s'], h: ['The 1120s', 'The 1220s', 'The 1420s'], why: 'The first European use was in the 1320s.', page: 215 },
      { q: 'What handheld weapon appeared by the end of the 1300s?', a: 'Guns', w: ['Laser swords', 'Boomerangs', 'Water pistols'], h: ['Iron spears', 'Longbows', 'Steel swords'], why: 'Handheld guns followed the cannon.', page: 162 },
      { q: 'Why was cannon bad news for nobles?', a: 'Their castles could be broken', w: ['It was too loud for their cats', 'It ate all their food', 'It made their horses fly'], h: ['They had to give up their titles', 'They were not allowed to ride', 'They had to pay every soldier'], why: 'Cannon could besiege a noble\'s own castle.', page: 162 },
      { q: 'Contact with other peoples changed how Europe did what?', a: 'Trade, think and fight', w: ['Sleep', 'Whistle', 'Sneeze'], h: ['Vote, tax and spend', 'Choose popes and kings', 'Farm, herd and fish'], why: 'Trade, warfare and ideas were all being reshaped.', page: 162 }
    ] },
    { id: 'home', name: 'The Castle', gone: 'The castle crumbles!', topic: 'Hard times at home', attack: 'Smoke is pouring from the castle', qs: [
      { q: 'What disease struck Europe during the war?', a: 'The Black Death', w: ['The common cold', 'Seasickness', 'Hiccups'], h: ['Smallpox', 'Malaria', 'Yellow fever'], why: 'The plague arrived ten years after the war began.', page: 160 },
      { q: 'About how many Europeans did the plague kill?', a: 'Up to a third', w: ['Nobody', 'Exactly seven people', 'Everyone'], h: ['Up to a tenth', 'Up to a twentieth', 'Up to nine in ten'], why: 'It killed up to a third, or maybe even more.', page: 160 },
      { q: 'When did the plague reach Europe?', a: '1347', w: ['1492', '1776', '1066'], h: ['1215', '1258', '1453'], why: 'It began in 1347 and went on for decades.', page: 160 },
      { q: 'Where did angry villagers rise up in 1358?', a: 'France', w: ['Peru', 'Australia', 'Japan'], h: ['Britain', 'Italy', 'Portugal'], why: 'France faced war, plague and revolt all at once.', page: 160 },
      { q: 'Where did angry villagers rise up in 1381?', a: 'Britain', w: ['Mexico', 'Mali', 'China'], h: ['France', 'Germany', 'Spain'], why: 'They said there were no nobles in Adam and Eve\'s time.', page: 160 },
      { q: 'How did life change for many peasants after the plague?', a: 'They could pay rent in money', w: ['They all became kings', 'They moved to the Moon', 'They stopped eating'], h: ['They owed more days of work', 'They had to join the army', 'They were sold to other lords'], why: 'Rent in money was often easier than owing work.', page: 160 },
      { q: 'What did the British Parliament insist on?', a: 'Approving any new taxes', w: ['Free ice cream', 'A bigger throne', 'Longer weekends'], h: ['Choosing the next king', 'Leading the army in war', 'Setting the price of bread'], why: 'Kings had to get its permission for new taxes.', page: 153 }
    ] }
  ],
  core: { name: 'The Hundred Years\' War', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Magna Carta, war starts, plague comes', w: ['Plague comes, war starts, Magna Carta', 'War starts, plague comes, Magna Carta', 'Plague comes, Magna Carta, war starts'], h: ['Magna Carta, plague comes, war starts', 'War starts, Magna Carta, plague comes', 'Plague, Magna Carta, then war starts'], why: 'Magna Carta 1215, war 1337, plague 1347.', page: 149 },
    { q: 'What two ideas clashed in this war?', a: 'Feudal rights and national states', w: ['Cats and dogs', 'Pirates and ninjas', 'Tea and coffee'], h: ['Islam and Christianity', 'Faith and human reason', 'Free towns and the rights of the pope'], why: 'Old feudal claims met the new idea of nations.', page: 153 },
    { q: 'What did the war change about armies?', a: 'Kings hired common soldiers', w: ['They fought only at night', 'They marched backward', 'They used only wooden spoons'], h: ['Nobles were banned from fighting', 'The pope led the troops', 'Every man had to serve for life'], why: 'Paid soldiers outside the nobility were a big change.', page: 219 },
    { q: 'What made the early war even harder on France?', a: 'The plague came at the same time', w: ['It snowed every day for a century', 'All the horses went on strike', 'The sea dried up'], h: ['The Mongols invaded from the east', 'Spain joined the side of England', 'The Vikings came back up the rivers'], why: 'War costs and the plague hit France together.', page: 160 },
    { q: 'What did the war do for strong kings in the end?', a: 'It added to their power', w: ['It turned them to stone', 'It made them all poets', 'It sent them to Peru'], h: ['It took away their power', 'It left them just as they were', 'It gave their power to the pope'], why: 'New ways of running armies helped central power.', page: 219 },
    { q: 'What idea stood behind Magna Carta?', a: 'Kings and nobles both have limits', w: ['Kings can fly', 'Everyone must wear a crown', 'Nobody may own a horse'], h: ['Kings answer only to God', 'Every adult gets a vote', 'The pope is above every king'], why: 'It stood for mutual limits and duties.', page: 153 },
    { q: 'Who did the first parliaments speak for?', a: 'A small upper slice of people', w: ['Only the king\'s dogs', 'Everyone on Earth', 'People from the future'], h: ['Every free man and woman', 'The peasants and farm workers', 'Soldiers back from the war'], why: 'They were not democratic at all.', page: 153 }
  ] }
};
