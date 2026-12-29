// Chapter 30 learning minigames. Every fact is from the owner's textbook (Stearns, World
// Civilizations, chapter 30: Power, Politics, and Conflict in World History, 1990-2019).
// Each comment names the section it comes from.
// The other three games of this chapter are in src/chapters/ch30/games.js.
export const LEARN = {
  // The West Berliner at the Wall, 1989. (30.1.4 Dismantling the Soviet Empire)
  bloc: {
    party: 'wall',
    teach: [
      { h: 'Behind the Wall', t: 'After 1945 the Soviet Union controlled most of Eastern Europe. Only the communist party was allowed to rule. So many East Germans left for the West that in 1961 their rulers built a wall through the city of Berlin to keep people in.',
        facts: [['Communist party', 'Ran the government, the factories and the shops.'], ['The Berlin Wall', 'Concrete slabs, guarded by armed patrols.']] },
      { h: '1989: the year it opened', t: 'The Soviet leader Gorbachev let these countries choose their own way. No Soviet army came to stop the change. Huge crowds marched, and one country after another changed its rulers. In November 1989 the Wall opened.',
        facts: [['Mikhail Gorbachev  (gor-buh-CHOFF)', 'Led the Soviet Union from 1985 to 1991.']] },
      { h: 'Each in its own way', t: 'A workers\' movement, a writer of plays, a new party name: every country found its own path. Most changes were peaceful. Romania\'s was not.',
        facts: [['Solidarity', 'A free workers\' movement in Poland.'], ['Stalin', 'A harsh Soviet ruler. Albania kept to his ways for decades.'], ['Latvia', 'Not just controlled by the Soviet Union, but made a part of it.']] },
    ],
    mode: 'match',
    goal: 'Match each country to how it changed around 1989',
    left: 'Country',
    right: 'What changed',
    count: 5,
    rounds: 1,
    pairs: [
      { a: 'Poland', b: 'Workers of Solidarity led', why: 'Solidarity began as a movement of workers and Catholic thinkers. In the late 1980s it became the strongest force in Poland.' },
      { a: 'Hungary', b: 'Honored its 1956 uprising', why: 'In 1956 the Soviet army crushed an uprising here. Now Hungary honored it, and its Communist Party renamed itself Socialist.' },
      { a: 'Czechoslovakia', b: 'A writer of plays led', why: 'Vaclav Havel, who wrote plays for the theater, headed the new government in 1989.' },
      { a: 'East Germany', b: 'Two halves became one', why: 'The communist rulers fell in 1989 and the Wall opened. In 1990 East and West Germany became one country.' },
      { a: 'Romania', b: 'Ruler driven out by force', solemn: true, why: 'Only here was the change of 1989 violent. The harsh ruler was driven out by force, and many people were killed.' },
      { a: 'Bulgaria', b: '1987 plan blocked by Moscow', why: 'In 1987 Bulgaria planned a freer economy, but the Soviets held it back. In 1989 its party leader was pushed out.' },
      { a: 'Albania', b: 'Gave up Stalin\'s strict way', why: 'Albania had kept to the harsh ways of Stalin. Now milder leaders took over, but they were still communists.' },
      { a: 'Latvia', b: 'Left the Soviet Union', why: 'Latvia had been a part of the Soviet Union itself. In 1991 it became free, and people pulled down statues of Lenin.' },
    ],
    learn: [
      'Gorbachev\'s new approach let Eastern Europe push for independence',
      'Most of the 1989 changes came through mass demonstrations, not war',
      'The Berlin Wall opened in 1989 and Germany was unified in 1990',
    ],
  },

  // Black Tide: the oil spill in the Gulf of Mexico, and the bigger problem behind it. (30.7) The rules are in party/oil-rules.js
  oil: {
    party: 'oil',
    teach: [
      { h: 'Oil in the sea', t: 'People drill for oil under the sea from huge platforms. We burn oil to run cars and factories. In the Gulf of Mexico, between the United States and Mexico, something went very wrong. Almost 5 million barrels of oil poured into the water. It was the biggest accident of its kind in history.',
        facts: [['Barrel', 'How oil is measured. One barrel holds 42 gallons, about a bathtub full.'], ['Your job', 'Pull a floating rope around the oil before it reaches the beach.']] },
      { h: 'The whole planet', t: 'Dirty air and oil spills hurt one place at a time. Global warming touches every place. Gases from burning fuel trap heat around the Earth, and cutting down tropical forests makes it worse. No country can fix that alone.',
        facts: [['Global warming', 'The slow rise in temperature all over the Earth.'], ['The Paris pact, 2016', '196 nations promised to try to slow the warming.']] },
    ],
    mode: 'oil',
    goal: 'Trap the oil before 5 patches reach the beach',
    learn: [
      'A spill in the Gulf of Mexico poured almost 5 million barrels of oil into the sea',
      'Gases from burning fuel and the loss of tropical forests make the Earth warmer',
      'In 2016, 196 nations signed a pact in Paris, but nobody could force them to keep it',
    ],
  },

  // First Burger in Moscow: the last years of the Soviet Union. (30.1.2, 30.1.3, 30.1.5 and figure 30.3) The news and reasons are in party/moscow-rules.js
  moscow: {
    party: 'moscow',
    teach: [
      { h: 'The plan decides', t: 'The Soviet Union was a huge country led from Moscow. Planners there decided what every factory and shop should make. Shoppers did not get to choose. By the 1980s the army took nearly a third of the money, and good things to buy were hard to find.',
        facts: [['The plan', 'Orders from the government about what to make.']] },
      { h: 'Gorbachev opens the door', t: 'Mikhail Gorbachev became leader in 1985. At first the planners still ran the shops. Two Russian words tell what he changed. They sound alike, but they are not the same.',
        facts: [['Glasnost  (GLAHZ-nost)', 'Openness. People could say what was wrong. The shops did not change.'], ['Perestroika  (pehr-uh-STROY-kuh)', 'Rebuilding. The plan got looser and private owners got more room.']] },
      { h: 'Burgers, then trouble', t: 'In 1990 the first McDonald\'s opened in Moscow, with a line around the block. In August 1991 some army and police men tried to grab power and stop the changes. Huge crowds stood up, and they failed. By the end of 1991 the Soviet Union was gone.',
        facts: [['Boris Yeltsin', 'Leader of Russia who stood up to the men who tried to grab power.']] },
    ],
    mode: 'moscow',
    goal: 'Serve the right side: the plan or the people',
    learn: [
      'Glasnost let people speak openly. Perestroika loosened the planned economy',
      'The first McDonald\'s in Moscow opened in 1990, with a line around the block',
      'In August 1991 a power grab failed, and the Soviet Union ended that year',
    ],
  },

  // The voter in Guatemala City, 1998. (30.2 The Spread of Democracy)
  vote: {
    mode: 'sort',
    goal: 'Did each place move toward democracy, or not?',
    bins: ['Moved toward democracy', 'Stayed harsh'],
    count: 10,
    items: [
      { t: 'Mexico, 2000', b: 0, why: 'Mexico elected its first president from a party other than the PRI.' },
      { t: 'South Africa', b: 0, why: 'Democracy triumphed over apartheid in the 1990s.' },
      { t: 'Nigeria, 1999', b: 0, why: 'Africa\'s most populous country turned to democracy in 1999.' },
      { t: 'Indonesia', b: 0, why: 'A near-revolution brought in competitive elections.' },
      { t: 'The Philippines', b: 0, why: 'Popular pressure cast aside an authoritarian ruler for an elected government.' },
      { t: 'Georgia, 2004', b: 0, why: 'A largely peaceful uprising replaced the leaders with democratic elections.' },
      { t: 'Ukraine, 2004', b: 0, why: 'A largely peaceful uprising brought democratic elections, against Russian opposition.' },
      { t: 'Kuwait', b: 0, why: 'Kuwait granted women the vote.' },
      { t: 'South Korea', b: 0, why: 'Democratic systems gained ground in South Korea in the 1980s.' },
      { t: 'Belarus', b: 1, why: 'It was the one former European communist state that did not turn democratic.' },
      { t: 'Uzbekistan, 2005', b: 1, why: 'Stirrings for democracy in Uzbekistan were brutally repressed.' },
      { t: 'Egypt', b: 1, why: 'Egypt kept repressing political opposition.' },
      { t: 'Cuba, 1990s', b: 1, why: 'In the 1990s every Latin American country except Cuba was in the democratic camp.' },
      { t: 'China, 1989', b: 1, why: 'Its democracy protests of 1989 were brutally put down.' },
    ],
    learn: [
      'After 1990 democracy spread to Latin America, Africa, Asia and Eastern Europe',
      'Some states, like Belarus and Egypt, stayed authoritarian',
      'Peaceful uprisings in Georgia and Ukraine brought elections in 2004 and 2005',
    ],
  },

  // The visitor in New York. (30.3 The United States as Superpower, 30.4 Economic challenges)
  chains: {
    mode: 'order',
    goal: 'Put each chain in the order it happened',
    rounds: 2,
    time: 40,
    chains: [
      { title: 'From September 11 to Iraq',
        steps: [
          { t: 'Attacks kill about 3,000', why: 'On September 11, 2001, hijacked airliners struck the towers and the Pentagon.' },
          { t: 'A "War on Terror" begins', why: 'The attacks focused U.S. policy on a war against terrorism.' },
          { t: 'Afghan regime toppled', why: 'The first response toppled the regime that had harbored Al Qaeda.' },
          { t: 'Millions protest, 2003', why: 'In February 2003 millions protested the coming war in Iraq.' },
          { t: 'Iraq invaded', why: 'The U.S. and allies, including Britain, invaded and quickly conquered Iraq.' },
          { t: 'A troubled occupation', why: 'Insurgents made restoring order very hard.' },
        ] },
      { title: 'The 2008 recession',
        steps: [
          { t: 'Real estate prices inflate', why: 'The recession began with inflated real estate markets.' },
          { t: 'Banks speculate', why: 'Bank speculation in the United States added to the bubble.' },
          { t: 'The 2008 crash', why: 'The bubble burst into a global recession in 2008.' },
          { t: 'U.S. output falls 4%', why: 'U.S. gross domestic product fell more than 4 percent.' },
          { t: 'A slow recovery', why: 'Recovery was slow, and new jobs often paid less.' },
        ] },
      { title: 'The end of the Soviet Union',
        steps: [
          { t: 'Glasnost and perestroika', why: 'From 1985 Gorbachev opened up speech and restructured the economy.' },
          { t: 'A new constitution, 1988', why: 'It created an elected Congress of People\'s Deputies.' },
          { t: 'A coup, summer 1991', why: 'Military and police elements tried to seize power.' },
          { t: 'Massive demonstrations', why: 'Crowds showed the strong democratic current since 1986.' },
          { t: 'Baltic states break free', why: 'The three Baltic states used the moment to win full independence.' },
          { t: 'The Soviet Union ends', why: 'At the end of 1991 republic leaders, Yeltsin among them, proclaimed its end.' },
        ] },
    ],
    learn: [
      'The September 11 attacks turned U.S. policy toward a War on Terror',
      'The 2008 recession began with real estate and bank speculation',
      'A failed coup in 1991 sped the end of the Soviet Union',
    ],
  },
};
