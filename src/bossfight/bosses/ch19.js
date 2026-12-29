// Chapter 19: The Iron Caudillo. Stearns 8th ed., pages 519 to 545.
// Question fields are explained in ch3.js. Caudillo is said cow-DEE-yo.

export default {
  id: 'ch19-consolidation-of-latin-america',
  name: 'The Iron Caudillo',
  art: 'caudillo',
  line: 'A caudillo (cow-DEE-yo) is a strongman who rules by force.',
  rule: 'His riders go where he points: each round they guard a different part.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  swap: 'riders',
  won: 'The iron strongman topples. The people cheer.',
  lost: 'The strongman still rides. Try again!',
  parts: [
    { id: 'king', name: 'The King\'s Army', gone: 'The king\'s army sails home!', topic: 'Breaking free', attack: 'The king\'s soldiers are taking aim', qs: [
      { q: 'Who led the slave revolt that created Haiti?', a: 'Toussaint L\'Ouverture', w: ['Captain Jack Sparrow', 'Zorro', 'George Washington'], h: ['Simon Bolivar', 'Father Hidalgo', 'Benito Juarez'], why: 'It began in 1791. Haiti was free by 1804.', page: 520 },
      { q: 'Who started Mexico\'s fight for freedom in 1810?', a: 'Father Hidalgo', w: ['Father Christmas', 'Dora the Explorer', 'Hernan Cortes'], h: ['Agustin de Iturbide', 'Santa Anna', 'Benito Juarez'], why: 'This priest called on Indians and mestizos to rise.', page: 520 },
      { q: 'Who freed Venezuela, Colombia and Ecuador?', a: 'Simon Bolivar', w: ['Simon Says', 'Spider-Man', 'Marco Polo'], h: ['Jose de San Martin', 'Dom Pedro I', 'Porfirio Diaz'], why: 'He joined them into Gran Colombia.', page: 521 },
      { q: 'Which mountains did San Martin\'s army cross?', a: 'The Andes', w: ['The Alps', 'Mount Doom', 'The Himalayas'], h: ['The Rockies', 'The Sierra Madre', 'The Guiana Highlands'], why: 'He crossed from Argentina to help free Chile.', page: 522 },
      { q: 'Who were the Creoles?', a: 'American-born whites', w: ['Spicy stews', 'Pirates', 'Palace guards'], h: ['Officials born in Spain', 'People of mixed origins', 'Free people of color'], why: 'They resented new taxes from Spain.', page: 519 },
      { q: 'What did Brazil become when it broke free in 1822?', a: 'An empire under Dom Pedro I', w: ['A theme park', 'A soccer team', 'An island'], h: ['A republic under Bolivar', 'A colony of Spain', 'A state of Argentina'], why: 'Portugal\'s own prince declared it free.', page: 523 },
      { q: 'Which war in Europe shook Spain\'s hold on America?', a: 'Napoleon\'s invasion of Spain', w: ['The Trojan War', 'The War of the Roses', 'Star Wars'], h: ['The Seven Years\' War', 'The Crimean War', 'The Franco-Prussian War'], why: 'With the king gone, who should rule?', page: 520 }
    ] },
    { id: 'riders', name: 'The Caudillo Riders', gone: 'The riders gallop off!', topic: 'Strongmen and reform', attack: 'The riders are about to charge', qs: [
      { q: 'What was a caudillo?', a: 'A leader who ruled by force', w: ['A cheesy snack', 'A small dog', 'A dance teacher'], h: ['A priest who led reforms', 'A judge sent from Spain', 'A merchant in the ports'], why: 'Their soldiers were loyal to them, not to the law.', page: 525 },
      { q: 'What did centralists want?', a: 'A strong national government', w: ['A bigger circle', 'A nap at noon', 'More statues'], h: ['Strong regional governments', 'A return to Spanish rule', 'No government at all'], why: 'Federalists wanted power to stay in the regions.', page: 525 },
      { q: 'Which caudillo dominated Mexico again and again?', a: 'Santa Anna', w: ['Santa Claus', 'Speedy Gonzales', 'Montezuma'], h: ['Juan Manuel de Rosas', 'Rafael Carrera', 'Andres Santa Cruz'], why: 'He was in power when Texas broke away.', page: 529 },
      { q: 'Who led Mexico\'s reform, La Reforma?', a: 'Benito Juarez', w: ['Frida Kahlo', 'Pancho the Parrot', 'Queen Victoria'], h: ['Porfirio Diaz', 'Maximilian', 'Santa Anna'], why: 'He was a Zapotec Indian who became president.', page: 530 },
      { q: 'What did La Reforma cut back?', a: 'Special rights of church and army', w: ['The number of tacos', 'Long haircuts', 'Siestas'], h: ['The power of the courts', 'Rights of small farmers', 'Trade with Europe'], why: 'A new constitution of 1857 made it law.', page: 530 },
      { q: 'Which foreign prince was made emperor of Mexico?', a: 'Maximilian of Austria', w: ['Prince Charming', 'The Fresh Prince', 'Count Dracula'], h: ['Dom Pedro of Portugal', 'Napoleon III of France', 'Ferdinand of Spain'], why: 'French troops put him there. He was executed in 1867.', page: 530 },
      { q: 'Which caudillo ruled Buenos Aires with the gauchos?', a: 'Juan Manuel de Rosas', w: ['Lionel Messi', 'Don Quixote', 'Buffalo Bill'], h: ['Domingo Sarmiento', 'Jose de San Martin', 'Juan Bautista Alberdi'], why: 'Gauchos were the cowboys of the plains.', page: 531 }
    ] },
    { id: 'boat', name: 'The Foreign Gunboat', gone: 'The gunboat is sunk!', topic: 'Foreign power', attack: 'The gunboat is loading its guns', qs: [
      { q: 'How much land did Mexico lose to the US in 1848?', a: 'About half', w: ['One parking lot', 'A few cactuses', 'All of it'], h: ['About a tenth', 'Only Texas', 'About three quarters'], why: 'The Treaty of Guadalupe-Hidalgo took it.', page: 529 },
      { q: 'What was manifest destiny?', a: 'That the US should reach coast to coast', w: ['A horoscope', 'A cruise ship', 'A video game'], h: ['That Europe should stay out', 'That Mexico should have a king', 'The plan for a canal in Panama'], why: 'It led to war with Mexico.', page: 529 },
      { q: 'Which colonies did Spain lose in 1898?', a: 'Cuba, Puerto Rico and the Philippines', w: ['Texas and Alaska', 'The Moon', 'Narnia'], h: ['Mexico, Peru and Chile', 'Haiti, Brazil and Panama', 'Colombia, Venezuela and Ecuador'], why: 'It lost the Spanish-American War.', page: 544 },
      { q: 'What opened in 1914 to join two oceans?', a: 'The Panama Canal', w: ['The Titanic', 'A giant slide', 'The London Bridge'], h: ['The Suez Canal', 'The Andes railroad', 'The port of Veracruz'], why: 'The US first helped Panama break from Colombia.', page: 544 },
      { q: 'What let Argentina sell fresh beef to Europe?', a: 'Refrigerated ships', w: ['Very fast cows', 'Express mail', 'Ice skates'], h: ['Steam railroads', 'Salted meat', 'The Panama Canal'], why: 'Beef, wool and wheat made it rich.', page: 542 },
      { q: 'What does dependency theory say?', a: 'Rich lands grew at the cost of poor ones', w: ['Pets need owners', 'Phones need charging', 'Babies need naps'], h: ['Every land gets rich in the same steps', 'Poor lands grow faster alone', 'Trade helps all lands equally'], why: 'Latin America sold cheap goods and bought costly ones.', page: 541 },
      { q: 'Which US president pushed for the canal?', a: 'Theodore Roosevelt', w: ['Uncle Sam', 'Abraham Lincoln', 'Captain America'], h: ['James Monroe', 'George Washington', 'Thomas Jefferson'], why: 'Colombia had been slow to accept his terms.', page: 544 }
    ] }
  ],
  core: { name: 'The Iron Caudillo', topic: 'Put it together', qs: [
    { q: 'Why were the new nations so unstable?', a: 'Regions, classes and armies pulled apart', w: ['Too many parties', 'Earthquakes every day', 'Nobody had a flag'], h: ['Spain kept taking them back', 'They had no farms or mines', 'Everyone wanted a king'], why: 'Years of war had also wrecked the economy.', page: 525 },
    { q: 'What happened to Bolivar\'s Gran Colombia?', a: 'It split into separate countries', w: ['It sank', 'It joined Canada', 'It was sold online'], h: ['It joined Mexico\'s empire', 'Spain won it back', 'Brazil took it over'], why: 'It broke up in 1830, the year he died.', page: 525 },
    { q: 'Who ruled Mexico for about 35 years until 1911?', a: 'Porfirio Diaz', w: ['Julius Caesar', 'Queen Elizabeth', 'Mickey Mouse'], h: ['Benito Juarez', 'Santa Anna', 'Maximilian'], why: 'His order made some rich and left peasants poor.', page: 542 },
    { q: 'What began in Mexico in 1910?', a: 'The Mexican Revolution', w: ['The Olympics', 'The Ice Age', 'A cooking show'], h: ['La Reforma', 'The war with the United States', 'The French invasion'], why: 'It became a bloody ten-year civil war.', page: 542 },
    { q: 'What did the Monroe Doctrine tell Europe?', a: 'Stay out of the Americas', w: ['Please send cake', 'Learn to surf', 'Turn down the music'], h: ['Trade only with the US', 'Free all slaves', 'Send more settlers'], why: 'The United States announced it in 1823.', page: 519 },
    { q: 'Why did Creole leaders fear Haiti\'s example?', a: 'They feared revolts by the enslaved', w: ['They feared ghosts', 'They disliked beaches', 'They were seasick'], h: ['They feared a Haitian invasion', 'They feared losing the sugar trade', 'They feared French priests'], why: 'Many of them owned plantations.', page: 520 },
    { q: 'What was Latin America\'s economy tied to?', a: 'Selling raw goods to the West', w: ['Selling umbrellas', 'Finding El Dorado', 'Renting llamas'], h: ['Making machines for the West', 'Trading only with itself', 'Selling slaves to Africa'], why: 'It bought its finished goods from abroad.', page: 546 }
  ] }
};
