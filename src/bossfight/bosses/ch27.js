// Chapter 27: The Iron General. Stearns 8th ed., pages 789 to 812.
// Question fields are explained in ch3.js. Allende is said ah-YEN-day, Arbenz is said AR-bens, Peron is said peh-ROHN.
// The General is no real person. The people killed and "disappeared" are never joked about: that history stays in the lessons.

export default {
  id: 'ch27-latin-america',
  name: 'The Iron General',
  art: 'general',
  line: 'Latin America tried reform, revolution and army rule, and then voted again.',
  rule: 'Prices boom, then crash. Every fourth round the General cannot attack.',
  every: 1,
  rest: 4,
  resting: 'Prices have crashed! The General has no attack.',
  dmg: 1,
  mendAfter: 0,
  won: 'The iron cap falls off and the palace belongs to the people.',
  lost: 'The General still gives the orders. Try again!',
  parts: [
    { id: 'train', name: 'The Export Trade', gone: 'The banana train rolls to a stop!', topic: 'Exports and debt', attack: 'The banana train is building up steam', qs: [
      { q: 'What did United Fruit own in Guatemala?', a: 'Huge areas of farmland', w: ['A giant fruit bowl', 'A smoothie shop', 'One lonely banana'], h: ['All the gold mines', 'The national army', 'The country\'s only port'], why: 'It was the biggest foreign company there.', page: 796 },
      { q: 'Why were export economies risky?', a: 'World prices could suddenly fall', w: ['Bananas are slippery', 'The coffee was too hot', 'Boats get seasick'], h: ['Nobody wanted to buy crops', 'Exports were against the law', 'Farms had too few workers'], why: 'Prices for coffee, bananas and sugar jumped around.', page: 795 },
      { q: 'What was a "banana republic"?', a: 'A weak state serving U.S. interests', w: ['A country made of bananas', 'A monkey kingdom', 'A clothes shop'], h: ['A state run by banana farmers', 'A rich state with no debts', 'A republic free of all foreign trade'], why: 'The name also came from depending on tropical crops.', page: 806 },
      { q: 'What crop did Cuba depend on?', a: 'Sugar', w: ['Bubble gum', 'Glitter', 'Pickles'], h: ['Coffee', 'Wheat', 'Cotton'], why: 'Falling sugar prices hurt the island badly.', page: 797 },
      { q: 'What problem grew from loans of the 1970s?', a: 'Crushing foreign debt', w: ['Too much pocket money', 'Heavy wallets', 'A shortage of piggy banks'], h: ['A lack of any industry', 'Falling prices for everything', 'An end to world trade'], why: 'It threatened Brazil, Peru, Mexico and others.', page: 803 },
      { q: 'What did Mexico hope to gain from NAFTA?', a: 'More industry', w: ['A longer beach', 'A bigger hat', 'More holidays'], h: ['Freedom from Spain', 'Its own atomic bomb', 'Control of Cuba'], why: 'Trade with the United States did grow.', page: 794 },
      { q: 'What are favelas?', a: 'Poor, crowded city neighborhoods', w: ['Fancy umbrellas', 'Spicy beans', 'Dance shoes'], h: ['Large sugar estates', 'Rich seaside suburbs', 'Army bases near cities'], why: 'Brazil\'s cities grew faster than jobs did.', page: 810 }
    ] },
    { id: 'mural', name: 'The Revolutions', gone: 'The painted wall crumbles!', topic: 'Reform and revolt', attack: 'The painted wall is starting to glow', qs: [
      { q: 'Who led the Cuban Revolution?', a: 'Fidel Castro', w: ['Captain Hook', 'A very brave crab', 'Zorro'], h: ['Fulgencio Batista', 'Juan Peron', 'Vicente Fox'], why: 'His rebels took Havana in January 1959.', page: 798 },
      { q: 'What did Castro do with foreign property?', a: 'He took it for the state', w: ['He painted it pink', 'He lost the keys', 'He sold it for seashells'], h: ['He sold it to Americans', 'He gave it back to Batista', 'He left it alone'], why: 'Cuba also set up collective farms.', page: 798 },
      { q: 'Why did Guatemala\'s Arbenz fall in 1954?', a: 'The CIA helped rebels invade', w: ['He slipped on a peel', 'He lost a bet', 'He forgot to wake up'], h: ['He lost a fair election', 'Cuba invaded', 'He gave the land to United Fruit'], why: 'His land reform had angered United Fruit.', page: 797 },
      { q: 'Who were the Zapatistas of 1994?', a: 'Rebels in southern Mexico', w: ['A mariachi band', 'Shoe collectors', 'A circus family'], h: ['Mexico\'s ruling party', 'Soldiers from Guatemala', 'Leaders of the drug trade'], why: 'They rose up in Chiapas, where people were very poor.', page: 793 },
      { q: 'What did liberation theology stress?', a: 'Justice for the poor', w: ['Free donuts', 'Longer sermons', 'Louder church bells'], h: ['Obeying the army', 'Leaving the Catholic Church', 'Keeping priests out of politics'], why: 'It joined Catholic faith with socialist ideas.', page: 801 },
      { q: 'What did the Cuban Revolution improve most?', a: 'Schools and health care', w: ['Surfing lessons', 'Cigar box design', 'Hammock comfort'], h: ['Freedom of the press', 'Trade with the U.S.', 'Private business'], why: 'But basic freedoms were sharply limited.', page: 798 },
      { q: 'Who took power in Nicaragua in 1979?', a: 'The Sandinistas', w: ['The sandcastle club', 'The sandwich makers', 'The sand crabs'], h: ['The Peronists', 'The Zapatistas', 'The PRI'], why: 'They were named after the rebel Augusto Sandino.', page: 806 }
    ] },
    { id: 'junta', name: 'The Juntas', gone: 'The soldiers go back to barracks!', topic: 'Army rule', attack: 'The soldiers are taking aim', qs: [
      { q: 'What was the 1973 coup in Chile?', a: 'The army overthrew President Allende', w: ['A chicken coop fell over', 'A soup cooking contest', 'A car with two doors'], h: ['Allende took over the army', 'Voters removed Pinochet', 'Argentina invaded Chile'], why: 'Augusto Pinochet then ruled for years.', page: 790 },
      { q: 'Why did armies start taking over in the 1960s?', a: 'They feared more Cuban-style revolts', w: ['They were bored', 'They wanted new hats', 'They liked parades'], h: ['Voters asked them to', 'The Soviets paid them to', 'They wanted to join Cuba'], why: 'Officers believed they could run things best.', page: 802 },
      { q: 'What did army governments do to critics?', a: 'They silenced them by force', w: ['They sent them flowers', 'They baked them cakes', 'They asked for tips'], h: ['They let them vote freely', 'They gave them government jobs', 'They mostly ignored them'], why: 'Thousands of people were jailed, killed or exiled.', page: 802 },
      { q: 'What did Argentina fight Britain over in 1982?', a: 'The Falkland Islands', w: ['The last cookie', 'A lost kite', 'A soccer trophy'], h: ['The Panama Canal', 'The island of Cuba', 'The coast of Brazil'], why: 'Argentina calls them the Islas Malvinas.', page: 793 },
      { q: 'What happened after Argentina lost that war?', a: 'The army lost its hold on power', w: ['Everyone got a prize', 'The penguins cheered', 'They asked for a rematch'], h: ['Britain ruled Argentina', 'Peron came back from exile', 'The army grew more popular'], why: 'Elections were held in 1983.', page: 802 },
      { q: 'Which country\'s army took over in 1964?', a: 'Brazil', w: ['Legoland', 'Antarctica', 'Hogwarts'], h: ['Mexico', 'Costa Rica', 'Cuba'], why: 'It acted after the president called for big reforms.', page: 802 },
      { q: 'What did army rulers say they wanted most?', a: 'Order and economic growth', w: ['Better marching music', 'Shinier boots', 'More naps'], h: ['Free elections', 'A communist economy', 'Shorter army service'], why: 'In Brazil, industry grew but so did inequality.', page: 802 }
    ] }
  ],
  core: { name: 'The General\'s Star', topic: 'Votes and big powers', attack: 'The palace guns are swinging around', qs: [
    { q: 'Who were Juan Peron\'s strongest supporters?', a: 'Workers in Argentina\'s cities', w: ['Tango shoes', 'Lost tourists', 'Sleepy llamas'], h: ['Large landowners', 'British bankers', 'Army generals'], why: 'He and his wife Evita were hugely popular.', page: 792 },
    { q: 'What was the PRI?', a: 'The party that ran Mexico for decades', w: ['A kind of pie', 'A prize for running', 'A pretty red igloo'], h: ['A rebel army in Chiapas', 'A trade deal with Canada', 'A union of coffee farmers'], why: 'It lost the presidency for the first time in 2000.', page: 793 },
    { q: 'What did the Good Neighbor Policy promise?', a: 'No more direct U.S. interventions', w: ['Lending cups of sugar', 'Quieter lawn mowers', 'Free fences'], h: ['More U.S. troops in Cuba', 'An open border with Mexico', 'War on communism'], why: 'It came from President Franklin Roosevelt.', page: 807 },
    { q: 'What was the Alliance for Progress?', a: 'U.S. aid to head off revolutions', w: ['A team of superheroes', 'A video game club', 'A marching band'], h: ['A Cuban army in Bolivia', 'A union of army rulers', 'A trade bloc without the U.S.'], why: 'It spent over $10 billion, with limited success.', page: 807 },
    { q: 'What did a 1970s treaty give Panama?', a: 'Future control of the canal', w: ['A million hats', 'A new volcano', 'The Pacific Ocean'], h: ['A seat in the U.S. Senate', 'Control of Colombia', 'United Fruit\'s farms'], why: 'President Carter signed it.', page: 807 },
    { q: 'What spread across the region by the 1990s?', a: 'Elected civilian governments', w: ['Giant sombreros', 'Dancing llamas', 'Free guitars'], h: ['New army governments', 'Communist rule', 'Spanish colonial rule'], why: 'Voters picked leaders again in most countries.', page: 803 },
    { q: 'Where did most people move in the 20th century?', a: 'From the country to the cities', w: ['Into treehouses', 'Under the sea', 'To the top of a pyramid'], h: ['From the cities to farms', 'From America to Europe', 'From the coast to the Amazon'], why: 'Mexico City passed 20 million people by 2012.', page: 810 }
  ] }
};
