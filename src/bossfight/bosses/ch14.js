// Chapter 14: The Autocrat. Stearns 8th ed., pages 360 to 372.
// Question fields are explained in ch3.js.

export default {
  id: 'ch14-rise-of-russia',
  name: 'The Autocrat',
  art: 'autocrat',
  line: 'The tsar of all the Russias. An autocrat is a ruler who shares power with nobody.',
  rule: 'His secret police guard the others. Drive them off and everything cracks faster.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The tsar sits down. The snow goes quiet.',
  lost: 'The tsar\'s word is law. Try again!',
  parts: [
    { id: 'cossacks', name: 'The Cossacks', gone: 'The Cossacks ride home!', topic: 'Russia grows', attack: 'The Cossacks are about to charge', guard: 'police', qs: [
      { q: 'Who were the Cossacks?', a: 'Peasant pioneers who fought on horseback', w: ['Ballet dancers', 'Penguins with swords', 'Pirates of the Caribbean'], h: ['Nobles who ran the tsar\'s government', 'Priests who refused the new rules', 'German soldiers hired by the tsar'], why: 'They farmed and won new land for Russia.', page: 363 },
      { q: 'Who freed Russia from the Mongols?', a: 'Ivan III', w: ['Santa Claus', 'Robin Hood', 'Ivan the Plumber'], h: ['Peter the Great', 'Michael Romanov', 'Catherine the Great'], why: 'By 1480 Moscow paid the Mongols nothing.', page: 361 },
      { q: 'Which huge region did the Cossacks move into?', a: 'Siberia', w: ['Florida', 'The bottom of the sea', 'Antarctica'], h: ['Manchuria', 'Persia', 'Poland'], why: 'They crossed the Ural Mountains.', page: 363 },
      { q: 'What did the expansion of Russia end?', a: 'Independent Central Asia', w: ['Winter', 'The color blue', 'Bedtime'], h: ['The Ottoman Empire', 'Trade with China', 'The Swedish monarchy'], why: 'Nomads from there had long invaded others.', page: 363 },
      { q: 'What does the title tsar come from?', a: 'Caesar', w: ['Star', 'Bizarre', 'Guitar'], h: ['Khan', 'Shah', 'Kaiser'], why: 'Russia claimed to be the third Rome.', page: 362 },
      { q: 'What far land did Catherine the Great claim for Russia?', a: 'Alaska', w: ['Hawaii', 'Egypt', 'Mars'], h: ['Greenland', 'Mongolia', 'Quebec'], why: 'Explorers even went down to California.', page: 371 },
      { q: 'Who divided up Poland with Russia?', a: 'Prussia and Austria', w: ['Peru and Chile', 'Elves and dwarves', 'Texas and Ohio'], h: ['France and Britain', 'Sweden and Denmark', 'The Ottomans and Persia'], why: 'After three partitions Poland was gone.', page: 371 }
    ] },
    { id: 'boyars', name: 'The Boyars', gone: 'The boyars back down!', topic: 'The Time of Troubles', attack: 'The boyars are raising their axes', guard: 'police', qs: [
      { q: 'Who were the boyars?', a: 'Russian nobles', w: ['Boy scouts', 'Circus bears', 'Snowmen'], h: ['Russian priests', 'Runaway serfs', 'Swedish soldiers'], why: 'These landlords fought the tsars for power.', page: 362 },
      { q: 'Why was Ivan IV called "the Terrible"?', a: 'He killed or exiled many nobles', w: ['He sang badly', 'He was messy', 'He never did homework'], h: ['He lost every war he fought', 'He sold Moscow to the Mongols', 'He closed all the churches'], why: 'He suspected the boyars of plotting.', page: 362 },
      { q: 'What started the Time of Troubles?', a: 'Ivan IV died without an heir', w: ['Somebody lost a key', 'A clock broke', 'The soup got cold'], h: ['The Mongols burned Moscow', 'Peter moved the capital', 'The serfs took over the army'], why: 'Nobles fought each other for the throne.', page: 365 },
      { q: 'Which countries attacked during the Time of Troubles?', a: 'Sweden and Poland', w: ['Canada and Brazil', 'Narnia and Oz', 'Fiji and Peru'], h: ['France and Britain', 'Prussia and Austria', 'China and Persia'], why: 'They took advantage of the chaos.', page: 365 },
      { q: 'Which family ruled Russia from 1613 to 1917?', a: 'The Romanovs', w: ['The Simpsons', 'The Romans', 'The Smiths'], h: ['The Ruriks', 'The Habsburgs', 'The Bourbons'], why: 'The boyars themselves chose Michael Romanov.', page: 365 },
      { q: 'What did Peter make noble men shave off?', a: 'Their beards', w: ['Their eyebrows', 'Their dogs', 'Their carpets'], h: ['Their mustaches only', 'All of their hair', 'Their sideburns only'], why: 'He wanted them to look Western.', page: 369 },
      { q: 'Who were the Old Believers?', a: 'People who refused church reforms', w: ['Very old wizards', 'Fans of old movies', 'Cave painters'], h: ['Nobles who wanted a Mongol khan', 'Monks who came from Byzantium', 'Serfs who followed Stepan Razin'], why: 'Many were exiled to Siberia.', page: 365 }
    ] },
    { id: 'police', name: 'The Secret Police', gone: 'The secret police scatter!', topic: 'Copying the West', attack: 'The secret police are taking aim', qs: [
      { q: 'Which tsar created the secret police?', a: 'Peter the Great', w: ['Batman', 'King Arthur', 'Ivan the Friendly'], h: ['Ivan the Great', 'Catherine the Great', 'Alexis Romanov'], why: 'They stopped anyone from speaking against him.', page: 366 },
      { q: 'What was Peter\'s new capital city?', a: 'St. Petersburg', w: ['Petersville', 'New York', 'Pizzaburg'], h: ['Moscow', 'Kiev', 'Warsaw'], why: 'It gave Russia a window on the West.', page: 367 },
      { q: 'What did Peter create for the first time in Russia?', a: 'A navy', w: ['A zoo for dragons', 'A subway', 'An air force'], h: ['An army', 'A church', 'A parliament'], why: 'Western advisors helped him build it.', page: 367 },
      { q: 'Which country lost the Baltic coast to Peter?', a: 'Sweden', w: ['Spain', 'Australia', 'Disneyland'], h: ['Poland', 'Denmark', 'Prussia'], why: 'Sweden was no longer a leading power.', page: 367 },
      { q: 'What did Peter NOT copy from the West?', a: 'Parliaments', w: ['Clothes', 'Boats', 'Haircuts'], h: ['Army organization', 'Shipbuilding', 'Science academies'], why: 'He wanted to keep all the power himself.', page: 366 },
      { q: 'What did Peter work as in Holland?', a: 'A ship\'s carpenter', w: ['A tulip', 'A pizza chef', 'A clown'], h: ['A court painter', 'A university teacher', 'A cannon maker'], why: 'He traveled in secret to learn Western skills.', page: 366 },
      { q: 'Whose lives did Peter\'s changes barely touch?', a: 'Ordinary peasants', w: ['His horses', 'The fish', 'The Vikings'], h: ['Army officers', 'Noble women', 'Government officials'], why: 'Westernization was mostly for the upper class.', page: 369 }
    ] }
  ],
  core: { name: 'The Autocrat', topic: 'Put it together', qs: [
    { q: 'What did the law of 1649 do to serfs?', a: 'Made serfdom pass from parent to child', w: ['Gave them all ponies', 'Sent them to space', 'Made them invisible'], h: ['Set every one of them free', 'Let them buy land from nobles', 'Moved them all into the cities'], why: 'Anyone born a serf had to stay one.', page: 372 },
    { q: 'Which order is right?', a: 'Ivan III, Ivan IV, Peter, Catherine', w: ['Catherine, Peter, Ivan IV, Ivan III', 'Peter, Ivan III, Catherine, Ivan IV', 'Catherine, Ivan III, Peter, Ivan IV'], h: ['Ivan IV, Ivan III, Peter, Catherine', 'Ivan III, Peter, Ivan IV, Catherine', 'Ivan III, Ivan IV, Catherine, Peter'], why: '1462, then 1533, then 1689, then 1762.', page: 361 },
    { q: 'Who led a great rebellion against Catherine?', a: 'Emelian Pugachev', w: ['Bugs Bunny', 'A polar bear', 'Zeus'], h: ['Stepan Razin', 'Michael Romanov', 'Radishchev'], why: 'He was a Cossack who claimed to be the tsar.', page: 370 },
    { q: 'Where was Catherine the Great born?', a: 'Prussia', w: ['Hollywood', 'Under the sea', 'Mexico'], h: ['Moscow', 'Sweden', 'Poland'], why: 'She was a German princess who married the heir.', page: 370 },
    { q: 'How did Catherine keep the nobles loyal?', a: 'More power over their serfs', w: ['Free cookies', 'Magic tricks', 'Funny hats'], h: ['Seats in a new parliament', 'Lower prices for Western goods', 'Land taken from the church'], why: 'In return they served the government.', page: 370 },
    { q: 'What did Catherine do after the French Revolution?', a: 'She banned Western political writing', w: ['She moved to Paris', 'She learned to juggle', 'She ate a cake'], h: ['She freed the serfs at once', 'She gave up her throne', 'She called a national parliament'], why: 'She feared the same thing at home.', page: 370 },
    { q: 'How were Russia\'s new factories staffed?', a: 'With forced serf labor', w: ['With robots', 'With trained bears', 'With ghosts'], h: ['With paid city workers', 'With captured Swedes', 'With skilled Dutch families'], why: 'The West was turning to paid workers.', page: 369 }
  ] }
};
