// Chapter 26 learning minigames. Facts from Stearns, World Civilizations, ch 26,
// "Western Society and Eastern Europe in the Decades of the Cold War".
export const LEARN = {
  // Berlin, 1948: the mapmaker colours in the two camps.
  bloc: {
    mode: 'sort',
    goal: 'Which camp does each belong to?',
    bins: ['NATO', 'Warsaw Pact'],
    count: 10,
    items: [
      { t: 'United States', b: 0, why: 'NATO was formed in 1949 under U.S. leadership.' },
      { t: 'Canada', b: 0, why: 'NATO grouped most of Western Europe plus Canada.' },
      { t: 'Great Britain', b: 0, why: 'The United States pushed old allies like Britain to spend more on arms.' },
      { t: 'France', b: 0, why: 'France was in NATO, though it later pulled its forces out of the joint command.' },
      { t: 'West Germany', b: 0, why: 'NATO let West Germany rearm within agreed limits.' },
      { t: 'The nuclear umbrella', b: 0, why: 'U.S. nuclear weapons were meant to shield Western Europe.' },
      { t: 'Poland', b: 1, why: 'Poland was part of the eastern bloc the Soviets built.' },
      { t: 'Czechoslovakia', b: 1, why: 'Czechoslovakia was in the eastern bloc.' },
      { t: 'Hungary', b: 1, why: 'Hungary was one of the eastern bloc countries.' },
      { t: 'Bulgaria', b: 1, why: 'Bulgaria kept a hardline communist government.' },
      { t: 'Romania', b: 1, why: 'Romania sent oil to the Soviets on easy terms.' },
      { t: 'East Germany', b: 1, why: 'East Germany grew out of the Soviet zone of Germany.' },
    ],
    learn: [
      'NATO, 1949: the United States, Canada and most of Western Europe',
      'Warsaw Pact: the Soviet Union and its Eastern European satellites',
      'Each camp had a superpower with troops based in Europe',
    ],
  },

  // The protest streets: who is known for what.
  rights: {
    mode: 'match',
    goal: 'Match each person or group to what they are known for',
    left: 'Who',
    right: 'Known for',
    count: 5,
    rounds: 2,
    pairs: [
      { a: 'Martin Luther King Jr.', b: 'Spoke at the 1963 rally', why: 'Over 250,000 people came to Washington, and the day was peaceful.' },
      { a: 'Southern marchers', b: 'Fought segregation', why: 'They also attacked limits on African American voting.' },
      { a: 'Simone de Beauvoir', b: 'Wrote The Second Sex', why: 'Her 1949 book began a new wave of feminism.' },
      { a: 'Betty Friedan', b: 'Wrote The Feminine Mystique', why: 'Her book carried the new feminism in the United States.' },
      { a: 'French students', b: 'A near revolution', why: 'The student uprising in France in 1968 came close to revolution.' },
      { a: 'American students', b: 'Protests against the war', why: 'Campus unrest in the United States focused on Vietnam.' },
      { a: 'Green deputies', b: 'No coats and ties', why: 'They defied old habits and opposed unlimited growth.' },
      { a: 'Margaret Thatcher', b: 'Cut welfare spending', why: 'From 1979 she cut welfare and housing costs and backed free enterprise.' },
      { a: 'Guest workers', b: 'Faced low wages', why: 'They came from Turkey, North Africa, Pakistan and the West Indies.' },
      { a: 'Christian Democrats', b: 'Harmony in Europe', why: 'They pushed for peace among European nations after the war.' },
    ],
    learn: [
      'The civil rights movement attacked segregation in the United States',
      'Students in the 1960s protested war, materialism and injustice',
      'A new feminism began with Simone de Beauvoir in 1949',
    ],
  },

  // East Berlin: the state plan decides what gets made.
  plan: {
    mode: 'lanes',
    goal: 'Catch only what fits the call at the top',
    rider: 'Planner',
    riderColor: 0x8a3a34,
    waves: 3,
    perWave: 6,
    speed: 60,
    cats: [
      { name: 'Put first by the plan', items: [
        { t: 'Heavy industry', why: 'Soviet planners kept heavy industry at the top of the list.' },
        { t: 'Weapons', why: 'The Soviets built an armaments industry to rival the United States.' },
        { t: 'Rockets', why: 'The military buildup added more and more advanced rockets.' },
        { t: 'Space program', why: 'The space program was unusually successful.' },
        { t: 'Olympic teams', why: 'A big sports program won many Olympic victories.' },
      ] },
      { name: 'Short in the shops', items: [
        { t: 'Cars', why: 'Cars were a Western staple the Soviets put far down the list.' },
        { t: 'New housing', why: 'Housing construction lagged behind heavy industry.' },
        { t: 'Bathtub plugs', why: 'Even simple items like bathtub plugs were hard to find.' },
        { t: 'Consumer goods', why: 'Consumer industries were poorly funded and behind in technology.' },
        { t: 'Well-made goods', why: 'People complained of poor products and long lines.' },
      ] },
      { name: 'Farm troubles', items: [
        { t: 'Collective farms', why: 'Peasants had little reason to work hard on collective farms.' },
        { t: 'Siberian grain plan', why: 'Khrushchev\'s plan to farm new Siberian land failed.' },
        { t: 'Harsh climate', why: 'The cold north doomed many efforts to grow more grain.' },
        { t: 'Grain from the West', why: 'Poor harvests forced costly grain deals with the West.' },
        { t: 'Few tractors', why: 'Money for farm equipment often went to weapons instead.' },
      ] },
    ],
    learn: [
      'Planners put heavy industry and weapons before consumer goods',
      'Shoppers faced poor goods and long lines',
      'Collective farms struggled, so food supply stayed a problem',
    ],
  },

  // Moscow: put the thaw and the hard years in order.
  thaw: {
    mode: 'order',
    goal: 'Tap the events in the order they happened',
    rounds: 2,
    time: 8,
    chains: [
      { title: 'The Khrushchev years', steps: [
        { t: 'Stalin dies', why: 'A ruling committee took over after Stalin died.' },
        { t: 'Khrushchev attacks Stalin', why: 'His speech to the party congress came in 1956.' },
        { t: 'Sputnik goes up', why: 'The first satellite flew in 1957, ahead of the Americans.' },
        { t: 'The Berlin Wall', why: 'East Germany built the wall in 1961.' },
        { t: 'Missiles leave Cuba', why: 'The Soviets backed down in 1962.' },
      ] },
      { title: 'The eastern bloc', steps: [
        { t: 'The Marshall Plan', why: 'The Soviets saw the 1947 plan as a U.S. power grab.' },
        { t: 'Workers rise in East Germany', why: 'Tight controls caused an uprising in 1953.' },
        { t: 'Hungary crushed', why: 'The Soviet army put down the Hungarian revolt in 1956.' },
        { t: 'Czech reforms crushed', why: 'Soviet troops ended the reforms in Czechoslovakia in 1968.' },
        { t: 'Solidarity in Poland', why: 'The Polish labor movement grew in the late 1970s.' },
      ] },
      { title: 'Western Europe changes', steps: [
        { t: 'The Second Sex', why: 'Simone de Beauvoir\'s book came out in 1949.' },
        { t: 'The Common Market', why: 'Six nations set it up in 1957.' },
        { t: 'Algeria goes free', why: 'De Gaulle let Algeria go in 1962.' },
        { t: 'Students rise in France', why: 'The French student uprising came in 1968.' },
        { t: 'Thatcher takes office', why: 'She became Britain\'s prime minister in 1979.' },
      ] },
    ],
    learn: [
      'Stalin\'s death in 1953 opened a slow thaw',
      'Khrushchev attacked Stalin, launched Sputnik and backed down over Cuba',
      'Revolts in East Germany, Hungary and Czechoslovakia were put down',
    ],
  },
};
