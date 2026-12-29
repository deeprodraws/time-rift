// Chapter 26: The Iron Warden. Stearns 8th ed., pages 753 to 786.
// Question fields are explained in ch3.js. Khrushchev is said KROOSH-chef, Tito is said TEE-toh.
// The crushed uprisings of 1953, 1956 and 1968 and the labor camps are left to the lessons, not joked about here.

export default {
  id: 'ch26-cold-war-west-east',
  name: 'The Iron Warden',
  art: 'warden',
  line: 'After World War II, a guarded border cut Europe into West and East.',
  rule: 'It is an arms race! Break one part and the missiles roll in.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The searchlight goes out and the way across is open.',
  lost: 'The Warden still watches. Try again!',
  parts: [
    { id: 'wall', name: 'The Iron Curtain', gone: 'The wall comes down!', topic: 'A divided Europe', attack: 'The wall is shaking loose', qs: [
      { q: 'What was the Iron Curtain?', a: 'Europe\'s free and communist divide', w: ['A very heavy shower curtain', 'A stage for robots', 'A metal blanket'], h: ['A wall around the whole Soviet Union', 'A fence between France and Germany', 'A line of forts on the English coast'], why: 'Winston Churchill came up with the phrase in 1946.', page: 757 },
      { q: 'What was the Marshall Plan?', a: 'U.S. loans to rebuild Western Europe', w: ['A recipe for marshmallows', 'A plan for a sheriff', 'A treasure map'], h: ['A Soviet plan for new factories', 'A plan to split up Germany', 'A plan to invade Eastern Europe'], why: 'Growth was also meant to keep communism from spreading.', page: 757 },
      { q: 'What did the U.S. do when Berlin was blockaded?', a: 'It flew in supplies', w: ['It sent a pizza', 'It dug with spoons', 'It mailed a letter to Santa'], h: ['It gave up the city', 'It invaded East Germany', 'It built the Berlin Wall'], why: 'A huge airlift kept the city going.', page: 758 },
      { q: 'What was NATO formed to do?', a: 'Defend its members from Soviet attack', w: ['Pick the best cheese', 'Run a dance contest', 'Name new planets'], h: ['Share one European currency', 'Rule the old colonies', 'Spread communism in the West'], why: 'It joined the U.S., Canada and most of Western Europe.', page: 758 },
      { q: 'What was the Warsaw Pact?', a: 'The Soviet alliance in Eastern Europe', w: ['A promise about pickles', 'A band from Poland', 'A pinky swear'], h: ['A peace deal with the U.S.', 'A trade deal with France', 'A treaty that ended World War II'], why: 'It was the Soviet answer to NATO.', page: 758 },
      { q: 'Why was the Berlin Wall built in 1961?', a: 'To stop people from leaving for the West', w: ['To hang pictures on', 'To play handball', 'To keep out the wind'], h: ['To stop an American invasion', 'To keep Western tourists in', 'To mark the edge of France'], why: 'Many East Germans had been moving to West Germany.', page: 776 },
      { q: 'Which communist country refused Soviet orders?', a: 'Yugoslavia, led by Tito', w: ['Candyland', 'Atlantis', 'The North Pole'], h: ['Bulgaria, led by Stalin', 'East Germany, led by Churchill', 'Romania, led by de Gaulle'], why: 'It stayed neutral in the Cold War.', page: 776 }
    ] },
    { id: 'guards', name: 'The Eastern Bloc', gone: 'The border guards walk away!', topic: 'The Soviet bloc', attack: 'The guards are taking aim', qs: [
      { q: 'What did Soviet shoppers often face?', a: 'Long lines and poor goods', w: ['Free ice cream', 'Dancing shopping carts', 'Too many coupons'], h: ['The most cars in Europe', 'Low quality weapons', 'Stores full of American goods'], why: 'Weapons and heavy industry came first.', page: 780 },
      { q: 'What did Khrushchev do in 1956?', a: 'He attacked Stalin\'s way of ruling', w: ['He opened a bakery', 'He joined the Beatles', 'He moved to Hawaii'], h: ['He ended the Communist Party', 'He joined NATO', 'He tore down the Berlin Wall'], why: 'He blamed Stalin for taking too much power.', page: 782 },
      { q: 'What did Khrushchev call his new policy?', a: 'Peaceful coexistence', w: ['Peas and quiet', 'Hide and seek', 'Finders keepers'], h: ['Containment', 'Total war', 'The Great Society'], why: 'He hoped to beat the West with a better economy.', page: 782 },
      { q: 'What was Solidarity in Poland?', a: 'An independent workers\' movement', w: ['A brand of glue', 'A card game', 'A very solid table'], h: ['The Polish secret police', 'A Soviet army base', 'The ruling communist party'], why: 'It challenged the Soviet-backed government.', page: 777 },
      { q: 'What happened to farms under Soviet rule?', a: 'They were joined into collective farms', w: ['The cows took over', 'They grew only candy', 'They were moved to the Moon'], h: ['They were given to nobles', 'They were sold to Americans', 'They became private businesses'], why: 'Farmers had little reason to work harder.', page: 780 },
      { q: 'What was a hidden cost of Soviet factories?', a: 'Badly polluted land', w: ['Too much confetti', 'Squeaky shoes', 'Bored pigeons'], h: ['Too many consumer goods', 'The end of heavy industry', 'A shortage of weapons'], why: 'Up to a quarter of Soviet land was damaged.', page: 780 },
      { q: 'Which country invaded Afghanistan in 1979?', a: 'The Soviet Union', w: ['Iceland', 'Monaco', 'Fiji'], h: ['The United States', 'Britain', 'China'], why: 'Its army was stuck there for most of the 1980s.', page: 783 }
    ] },
    { id: 'missile', name: 'The Arms Race', sleeps: 1, gone: 'The missile truck shuts down!', topic: 'Cold War crises', attack: 'The missile is tilting up', qs: [
      { q: 'What happened in Cuba in 1962?', a: 'The Soviets put missiles there', w: ['A beach ball contest', 'A sandwich was invented', 'A parrot became king'], h: ['The Soviets lost an air battle', 'The U.S. bought the island', 'NATO built its main base'], why: 'They were taken out after a firm U.S. response.', page: 782 },
      { q: 'What was containment?', a: 'Keeping communism from spreading', w: ['Putting leftovers in boxes', 'Closing a jar tightly', 'Holding your breath'], h: ['Taking back lost colonies', 'Giving up nuclear weapons', 'Uniting East and West Germany'], why: 'The U.S. built alliances around the Soviet Union.', page: 768 },
      { q: 'What did the Soviets develop by 1949?', a: 'Their own atomic bomb', w: ['A talking bear', 'A better sock', 'The first yo-yo'], h: ['The first jet airliner', 'The World Wide Web', 'The first computer'], why: 'The world then had two nuclear rivals.', page: 758 },
      { q: 'How did the Korean War end in 1953?', a: 'With a border close to the old one', w: ['With a coin toss', 'With a big hug', 'With a spelling bee'], h: ['With one communist Korea', 'With one democratic Korea', 'With Korea joined to Japan'], why: 'Neither side had gained much land.', page: 768 },
      { q: 'What did Eisenhower warn about in 1961?', a: 'The military and arms makers\' power', w: ['Homework on weekends', 'Pineapple on pizza', 'Loud ringtones'], h: ['The power of the colonies', 'The danger of free trade', 'The end of all armies'], why: 'He called it the military-industrial complex.', page: 785 },
      { q: 'Who won the Vietnam War by 1975?', a: 'The communists of North Vietnam', w: ['Nobody showed up', 'A team of penguins', 'The referee'], h: ['The French army', 'The United States', 'The Soviet army'], why: 'The U.S. pulled out after a 1973 cease-fire.', page: 768 },
      { q: 'What did the test ban treaty of 1963 limit?', a: 'Testing nuclear weapons', w: ['Math tests', 'Taste tests', 'Eye tests'], h: ['Building warships', 'Sending people into space', 'Selling grain'], why: 'People around the world had protested the tests.', page: 755 }
    ] }
  ],
  core: { name: 'The Searchlight', topic: 'The West after the war', attack: 'The searchlight is burning brighter', qs: [
    { q: 'What is a welfare state?', a: 'A state that helps pay for basic needs', w: ['A state that says farewell', 'A state shaped like a well', 'A state of sleepiness'], h: ['A state run by its army', 'A state with no taxes', 'A state that owns every shop'], why: 'Health care and family aid spread after the war.', page: 760 },
    { q: 'What did the Common Market become?', a: 'The European Union', w: ['A giant grocery store', 'A flea market', 'A board game'], h: ['The Warsaw Pact', 'The United Nations', 'The World Bank'], why: 'Its members dropped trade barriers between them.', page: 762 },
    { q: 'What did Thatcher and Reagan want to cut?', a: 'Welfare spending', w: ['The birthday cake', 'Everyone\'s hair', 'A long ribbon'], h: ['Military spending', 'Private business', 'Ties to each other'], why: 'Both favored free enterprise.', page: 762 },
    { q: 'What did the U.S. civil rights movement fight?', a: 'Unequal treatment of African Americans', w: ['Bad radio songs', 'Itchy sweaters', 'Early bedtimes'], h: ['The creation of the welfare state', 'Trade with Western Europe', 'The space program'], why: 'Huge peaceful protests led to new laws.', page: 761 },
    { q: 'Who wrote "The Second Sex" in 1949?', a: 'Simone de Beauvoir', w: ['A very smart owl', 'Dr. Seuss', 'The tooth fairy'], h: ['Margaret Thatcher', 'Betty Friedan', 'Lech Walesa'], why: 'Her book helped start a new wave of feminism.', page: 772 },
    { q: 'What changed most for Western women after 1950?', a: 'Many more worked outside the home', w: ['They all became astronauts', 'They learned to juggle', 'They moved to castles'], h: ['They lost the right to vote', 'They had larger families', 'They left the cities for farms'], why: 'This was especially true of married women.', page: 770 },
    { q: 'What did West European workers gain by the 1960s?', a: 'Money for cars and televisions', w: ['Wings', 'A pet dinosaur each', 'Magic beans'], h: ['Longer work weeks', 'Land in the colonies', 'Free land in America'], why: 'Economies grew fast, and more people could buy more.', page: 766 }
  ] }
};
