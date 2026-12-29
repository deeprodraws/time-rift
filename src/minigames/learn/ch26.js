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
    party: 'orbit',
    mode: 'order',
    goal: 'Tap the events in the order they happened',
    rounds: 2,
    time: 8,
    // tag: two words that explain a bare name.
    // y: the year, checked in Stearns pp. 754-782. solemn: people died; the game goes quiet for these.
    chains: [
      { title: 'The Khrushchev years', steps: [
        { t: 'Stalin dies', y: 1953, why: 'Stalin, the harsh ruler of the Soviet Union (Russia and its neighbors), died in 1953.' },
        { t: 'Khrushchev attacks Stalin', y: 1956, why: 'In 1956 Khrushchev, the new Soviet leader, said in a speech that Stalin had been a tyrant.' },
        { t: 'Sputnik goes up', y: 1957, why: 'In 1957 the Soviets sent up Sputnik, the first satellite ever, before the Americans had one.' },
        { t: 'The Berlin Wall', y: 1961, why: 'In 1961 communist East Germany built a wall in Berlin to stop its people from leaving for the West.' },
        { t: 'Missiles leave Cuba', y: 1962, why: 'The Soviets had put missiles in Cuba, near the United States. In 1962 they had to take them away.' },
      ] },
      { title: 'The eastern bloc', steps: [
        { t: 'The Marshall Plan', tag: 'loans', y: 1947, why: 'In 1947 the United States offered loans to rebuild Europe. The Soviets saw it as a grab for power.' },
        { t: 'Workers rise in East Germany', y: 1953, solemn: true, why: 'Communist rule in East Germany was very strict. In 1953 workers rose up, and Soviet troops stopped them.' },
        { t: 'Hungary crushed', y: 1956, solemn: true, why: 'In 1956 Hungary tried to win more freedom from the Soviets. The Soviet army crushed it cruelly.' },
        { t: 'Czech reforms crushed', y: 1968, solemn: true, why: 'In 1968 new leaders gave Czechoslovakia more freedom. The Soviet army came and threw them out.' },
        { t: 'Solidarity in Poland', tag: 'a union', y: 1980, why: 'Unrest grew in Poland in the late 1970s. In 1980 workers there formed Solidarity, a free union.' },
      ] },
      { title: 'Western Europe changes', steps: [
        { t: 'The Second Sex', tag: 'a book', y: 1949, why: 'In 1949 Simone de Beauvoir of France wrote this book. It helped start a new fight for women\'s rights.' },
        { t: 'The Common Market', tag: 'for trade', y: 1957, why: 'In 1957 six countries, France and West Germany among them, agreed to trade as if they were one.' },
        { t: 'Algeria goes free', y: 1962, solemn: true, why: 'France ruled Algeria, in Africa. After a long and bitter war, France let it go free in 1962.' },
        { t: 'Students rise in France', y: 1968, why: 'In 1968 students in France protested for a fairer country. It almost became a revolution.' },
        { t: 'Thatcher takes office', y: 1979, why: 'In 1979 Margaret Thatcher became leader of Britain. She cut what the state spent on helping people.' },
      ] },
    ],
    teach: [
      { h: 'Two giants', t: 'After the Second World War the United States and the Soviet Union became rivals. They never fought each other directly, so it was called the Cold War. They raced instead: for weapons, for friends, and for space.', facts: [['Soviet Union', 'Russia and its neighbors, under communist rule'], ['Stalin, then Khrushchev', 'its leaders']] },
      { h: 'The eastern bloc', t: 'The Soviets controlled most of Eastern Europe. When people in East Germany, Hungary and Czechoslovakia asked for more freedom, Soviet soldiers stopped them by force.', facts: [['Bloc', 'a group of countries on one side'], ['Solidarity', 'a union of workers in Poland, free of the state']] },
      { h: 'Changes in the West', t: 'Western Europe rebuilt itself, and old enemies became partners. Women asked for equal rights, students protested, and France lost its colony Algeria.', facts: [['Common Market', 'six countries that made trade between them easy'], ['Margaret Thatcher', 'leader of Britain from 1979']] },
    ],
    learn: [
      'Stalin died in 1953. After that, Soviet rule slowly became a little less harsh',
      'Khrushchev spoke against Stalin, sent up Sputnik and took his missiles out of Cuba',
      'Revolts in East Germany, Hungary and Czechoslovakia were put down by Soviet soldiers',
    ],
  },

  // Save the City: the Berlin Airlift as a team game. The rules are in party/city-rules.js.
  airlift: {
    party: 'city',
    mode: 'airlift',
    goal: 'Keep Berlin warm and fed, together',
    learn: [
      'After World War II Germany and its capital, Berlin, were split among the winners. The city sat in the middle of the Soviet zone',
      'When the West gave Germany a stable currency, the Soviet Union answered by blockading Berlin. The United States kept the city supplied with a massive airlift',
      'Two separate Germanies, East and West, took shape, with a tense and heavily guarded border between them',
    ],
  },

  // Jump to Freedom: the Berlin Wall. (26.2, and 30.1 for 1989) The jumps, the net and what people shout are not in the book
  berlin: {
    party: 'berlin',
    teach: [
      { h: 'A city cut in two', t: 'After World War II Germany was split. The Soviet Union controlled the East. The United States and its friends stood behind the West. The city of Berlin was split too, so in Berlin the two sides were only a street apart.',
        facts: [['East Berlin', 'Ruled by communists, with the Soviet Union behind them.'], ['West Berlin', 'Part of the West.']] },
      { h: 'Why people left', t: 'In the East the shops had little to buy, and the rulers kept tight control over work and politics. So more and more people went over to West Berlin and stayed there.',
        facts: [['Spot the guard', 'He says that life in the East is great and the border is open.']] },
      { h: 'The wall', t: 'In 1961 the East built the Berlin Wall, to stop its own people from leaving. It stood until 1989, when East Germany threw out its communist government. In 1990 Germany was one country again.',
        facts: [['In this game', 'People jump from a house on the border, and you catch them.']] },
    ],
    mode: 'berlin',
    goal: 'Catch the people who jump, and stay away from guards',
    learn: [
      'The Berlin Wall was built in 1961 to stop people from leaving East Berlin for the West',
      'They left because there was little to buy and the Soviets kept tight control of work and politics',
      'The wall came down after 1989, and in 1990 Germany was one country again',
    ],
  },
};
