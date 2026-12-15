// Chapter 30 learning minigames. Every fact is from the owner's textbook (Stearns, World
// Civilizations, chapter 30: Power, Politics, and Conflict in World History, 1990-2019).
// Each comment names the section it comes from.
// The other three games of this chapter are in src/chapters/ch30/games.js.
export const LEARN = {
  // The West Berliner at the Wall, 1989. (30.1.4 Dismantling the Soviet Empire)
  bloc: {
    mode: 'match',
    goal: 'Match each country to how it changed around 1989',
    left: 'Country',
    right: 'What changed',
    count: 5,
    rounds: 1,
    pairs: [
      { a: 'Poland', b: 'Solidarity took the lead', why: 'Solidarity, labor leaders and Catholic intellectuals, became the main political force.' },
      { a: 'Hungary', b: 'Party renamed Socialist', why: 'Hungary installed a noncommunist president and its Communist Party renamed itself Socialist.' },
      { a: 'Czechoslovakia', b: 'A playwright led', why: 'Its new government of 1989 was headed by a playwright.' },
      { a: 'East Germany', b: 'Joined the West in 1990', why: 'It removed its communist government, and German unification came in 1990.' },
      { a: 'Romania', b: 'The one violent overthrow', why: 'Only in Romania was a harsh communist leader swept out by force.' },
      { a: 'Bulgaria', b: 'Party leader ousted', why: 'In 1989 the Bulgarian party leader was ousted and free elections were arranged.' },
      { a: 'Albania', b: 'Stalinists replaced', why: 'Its Stalinist regime gave way to a more flexible communist leadership.' },
      { a: 'Latvia', b: 'Lenin statues toppled', why: 'After the failed 1991 coup, Latvians toppled statues of Soviet leaders.' },
    ],
    learn: [
      'Gorbachev\'s new approach let Eastern Europe push for independence',
      'Most of the 1989 changes came through mass demonstrations, not war',
      'The Berlin Wall came down and Germany was unified in 1990',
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
