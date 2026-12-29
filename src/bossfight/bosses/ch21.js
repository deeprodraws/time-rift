// Chapter 21: The Twin Engines. Stearns 8th ed., pages 575 to 598.
// Question fields are explained in ch3.js. Meiji is said MAY-jee.

export default {
  id: 'ch21-russia-and-japan',
  name: 'The Twin Engines',
  art: 'twins',
  line: 'Russia and Japan: two late starters, racing to catch up.',
  rule: 'They race: whatever you leave alone pulls ahead and attacks next.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  flees: 1,
  won: 'Both engines hiss, slow down and stop.',
  lost: 'The engines race on without you. Try again!',
  parts: [
    { id: 'tsar', name: 'The Tsar\'s Soldiers', gone: 'The tsar\'s soldiers give up!', topic: 'Russia changes', attack: 'The tsar\'s soldiers are taking aim', qs: [
      { q: 'What did Alexander II do in 1861?', a: 'He freed the serfs', w: ['He invented borscht', 'He sold his crown', 'He taught bears to dance'], h: ['He created the Duma', 'He beat Napoleon', 'He signed the Holy Alliance'], why: 'But they had to pay for the land they got.', page: 581 },
      { q: 'Which war showed Russia how far behind it was?', a: 'The Crimean War', w: ['A snowball fight', 'The Trojan War', 'The Cola War'], h: ['The Opium War', 'The Sino-Japanese War', 'The Franco-Prussian War'], why: 'Western factories gave the other side better guns.', page: 580 },
      { q: 'Which railroad crossed Russia to the Pacific?', a: 'The trans-Siberian', w: ['The Polar Express', 'The Hogwarts Express', 'The Orient Express'], h: ['The Berlin to Baghdad', 'The trans-Manchurian', 'The Moscow to Paris'], why: 'It pulled Russia deeper into Asia.', page: 582 },
      { q: 'Who pushed Russian industry as finance minister?', a: 'Sergei Witte', w: ['Rasputin', 'Ivan Drago', 'Scrooge McDuck'], h: ['Piotr Stolypin', 'Lenin', 'Bakunin'], why: 'He used high tariffs and money from the West.', page: 583 },
      { q: 'What did Russian anarchists want to abolish?', a: 'All formal government', w: ['Homework', 'Winter', 'Beets'], h: ['All factories', 'The Orthodox Church', 'The zemstvos only'], why: 'Some turned to bombs and killed the tsar in 1881.', page: 584 },
      { q: 'Who led the Bolsheviks?', a: 'Lenin', w: ['John Lennon', 'Father Frost', 'Baba Yaga'], h: ['Stolypin', 'Nicholas II', 'Tolstoy'], why: 'He wanted small, disciplined groups of rebels.', page: 585 },
      { q: 'What was the Duma?', a: 'A national parliament', w: ['A meat dumpling', 'A chess move', 'A fur hat'], h: ['A secret police force', 'A village council', 'A peasant tax'], why: 'Nicholas II slowly stripped away its power.', page: 586 }
    ] },
    { id: 'samurai', name: 'The Last Samurai', gone: 'The samurai lower their swords!', topic: 'Japan transforms', attack: 'The samurai are raising their swords', qs: [
      { q: 'Who sailed into Edo Bay in 1853?', a: 'Commodore Matthew Perry', w: ['Katy Perry', 'Captain Crunch', 'Godzilla'], h: ['Sergei Witte', 'General Kitchener', 'Fukuzawa Yukichi'], why: 'He threatened to fire unless Japan opened to trade.', page: 589 },
      { q: 'What does the name Meiji mean?', a: 'Enlightened', w: ['Extra spicy', 'Sleepy', 'Very tall'], h: ['Isolated', 'Heavenly', 'Victorious'], why: 'The new emperor took over in 1868.', page: 591 },
      { q: 'What did the Meiji government abolish?', a: 'Feudalism', w: ['Karaoke', 'Rice', 'Cherry blossoms'], h: ['The office of emperor', 'The Shinto religion', 'Trade with the West'], why: 'Appointed officials replaced the regional lords.', page: 591 },
      { q: 'What happened to the samurai class?', a: 'It lost its pay and was abolished', w: ['It joined the circus', 'It turned into ninjas', 'It opened a sushi bar'], h: ['It took over the government', 'It moved to Korea', 'It became the new nobility'], why: 'A last samurai uprising failed in 1877.', page: 592 },
      { q: 'What is the Diet?', a: 'Japan\'s parliament', w: ['Only eating salad', 'A soda', 'A sumo rule'], h: ['Japan\'s army', 'Japan\'s constitution', 'Japan\'s largest bank'], why: 'It could advise the government but not control it.', page: 592 },
      { q: 'What were zaibatsu?', a: 'Huge business combines', w: ['Tiny robots', 'Folding fans', 'Wrestlers'], h: ['Village schools', 'Samurai swords', 'Feudal lords'], why: 'They began to form in the 1890s.', page: 594 },
      { q: 'What was Dutch Studies in Japan?', a: 'The study of Western science', w: ['Tulip growing', 'Windmill repair', 'Cheese tasting'], h: ['The study of Chinese poetry', 'A training for samurai', 'A Christian church'], why: 'Dutch traders at Nagasaki were the link to the West.', page: 589 }
    ] },
    { id: 'fleet', name: 'The Battle Fleet', gone: 'The battleship goes down!', topic: 'The empires clash', attack: 'The battleship is turning its guns', qs: [
      { q: 'Who won the Russo-Japanese War?', a: 'Japan', w: ['The referee', 'Switzerland', 'Nobody showed up'], h: ['Russia', 'China', 'Britain'], why: 'It had the better navy. Only Japan expected it.', page: 586 },
      { q: 'What did Russia and Japan fight over in 1904?', a: 'Manchuria and Korea', w: ['The last slice of pizza', 'A parking space', 'The TV remote'], h: ['Poland and Finland', 'Hong Kong and Canton', 'Persia and Afghanistan'], why: 'Both wanted to grow in the same part of Asia.', page: 596 },
      { q: 'Whom did Japan beat in the war of 1894 to 1895?', a: 'China', w: ['Atlantis', 'Canada', 'The Moon'], h: ['Russia', 'Korea', 'Britain'], why: 'It proved Japan was now the strongest in Asia.', page: 596 },
      { q: 'Which country did Japan annex in 1910?', a: 'Korea', w: ['Hawaii', 'Iceland', 'Neverland'], h: ['Manchuria', 'Vietnam', 'The Philippines'], why: 'Japan had joined the empire builders.', page: 596 },
      { q: 'Which power became Japan\'s ally in 1902?', a: 'Britain', w: ['Narnia', 'The Roman Empire', 'Wakanda'], h: ['Russia', 'China', 'The Ottoman Empire'], why: 'It showed the West now saw Japan as an equal.', page: 596 },
      { q: 'What did defeat by Japan set off inside Russia?', a: 'The Revolution of 1905', w: ['A dance party', 'A bake sale', 'A long nap'], h: ['The freeing of the serfs', 'The Crimean War', 'The Decembrist uprising'], why: 'Workers went on strike and peasants rose up.', page: 586 },
      { q: 'Why did Japan want new lands?', a: 'It lacked coal and raw materials', w: ['It ran out of socks', 'To build a zoo', 'For better selfies'], h: ['It had too few people', 'Its emperor was exiled', 'It wanted to spread Buddhism'], why: 'Its new factories needed fuel and supplies.', page: 596 }
    ] }
  ],
  core: { name: 'The Twin Engines', topic: 'Put it together', qs: [
    { q: 'What did Russia and Japan do that others did not?', a: 'Industrialize outside the West', w: ['Land on the Moon', 'Invent pizza', 'Ban all shoes'], h: ['Avoid all Western ideas', 'Give every adult the vote', 'Stay out of all wars'], why: 'No others outside the West did so before the 1960s.', page: 577 },
    { q: 'Who led the way in building their industry?', a: 'The government', w: ['A talking cat', 'The circus', 'Two brothers in a garage'], h: ['The peasants', 'The Church', 'A large middle class'], why: 'Late starters had few rich businesses to do it.', page: 577 },
    { q: 'What good is starting late?', a: 'You can copy what already works', w: ['You get to sleep in', 'The snacks are ready', 'No one is watching'], h: ['You face no rivals', 'You need no money', 'Workers cost nothing at all'], why: 'But you also face strong Western rivals.', page: 577 },
    { q: 'Why did both know how to learn from others?', a: 'Both had borrowed before', w: ['Both cheated on tests', 'Both had good Wi-Fi', 'Both owned parrots'], h: ['Both had been colonies', 'Both had no culture of their own', 'Both were ruled by the West'], why: 'Japan copied China. Russia copied Byzantium.', page: 577 },
    { q: 'Why did Russia have a revolution but not Japan?', a: 'Its workers and peasants stayed angry', w: ['It was too cold', 'It lost the rule book', 'Japan was asleep'], h: ['It had no factories at all', 'It had freed no serfs', 'It had never fought a war'], why: 'Japan changed more deeply and held together.', page: 597 },
    { q: 'About how much Russian industry was foreign owned?', a: 'Half, by 1900', w: ['Just one spoon', 'All the bears', 'Minus ten percent'], h: ['Almost none, by 1900', 'A tenth, by 1900', 'All of it, by 1900'], why: 'Huge loans had made Russia a debtor nation.', page: 583 },
    { q: 'How did Japan guard its own identity?', a: 'Schools taught loyalty to the emperor', w: ['A secret handshake', 'Giant robots', 'A no-tourists sign'], h: ['It sent all foreigners home', 'It banned Western science', 'It brought back the shogun'], why: 'It borrowed tools but kept its own values.', page: 594 }
  ] }
};
