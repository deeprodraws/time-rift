// Chapter 25 learning minigames. Facts from Stearns, World Civilizations, ch 25,
// "Globalization and Industrial Growth", in our own words.
export const LEARN = {
  halls: {
    mode: 'sort',
    goal: 'Which world body does each job belong to?',
    bins: ['IMF', 'World Bank', 'United Nations'],
    count: 10,
    items: [
      { t: 'Steadies world currencies', b: 0, why: 'The IMF was set up to keep currencies stable between countries.' },
      { t: 'Lends for short money troubles', b: 0, why: 'The IMF helps countries through temporary economic problems.' },
      { t: 'Agreed at Bretton Woods', b: 0, why: 'A 1944 conference at Bretton Woods agreed to form the IMF.' },
      { t: 'Paid to rebuild after the war', b: 1, why: 'The World Bank first funded recovery after the Second World War.' },
      { t: 'Loans to help regions grow', b: 1, why: 'Later the World Bank lent to help poorer regions develop.' },
      { t: 'Funds for development', b: 1, why: 'The World Bank was given funds to encourage economic development.' },
      { t: 'Security Council', b: 2, why: 'Its five permanent members must agree on any major UN action.' },
      { t: 'Declaration of Human Rights', b: 2, why: 'The UN declaration of 1948 named rights like freedom of religion.' },
      { t: 'World conferences on women', b: 2, why: 'The UN held them from 1965 onward.' },
      { t: 'Treaty on the rights of the child', b: 2, why: 'The UN treaty of 1989 targeted the worst child labor.' },
      { t: 'Peacekeeping forces', b: 2, why: 'The UN sent forces into conflicts 68 times between 1945 and 2013.' },
      { t: 'A General Assembly of all members', b: 2, why: 'All UN members meet in the General Assembly.' },
    ],
    learn: [
      'IMF: steady currencies and short-term loans',
      'World Bank: money for rebuilding and development',
      'United Nations: peace, rights and world conferences',
    ],
  },

  order: {
    mode: 'order',
    goal: 'Tap the events in the order they happened',
    rounds: 2,
    time: 8,
    chains: [
      { title: 'One burger chain goes global', steps: [
        { t: 'Starts in Illinois', why: 'The chain began in Illinois in 1955.' },
        { t: 'Opens in Canada and Puerto Rico', why: 'Its first outlets abroad opened in 1967.' },
        { t: 'Opens in Tokyo\'s Ginza', why: 'It reached Tokyo in 1971 and won its largest foreign audience in Japan.' },
        { t: 'Opens in the Soviet Union', why: 'Its entry in 1990 was a sign the Cold War was ending.' },
        { t: 'Runs in 109 countries', why: 'By 1998 it was in 109 countries.' },
      ] },
      { title: 'The road to the battle for Seattle', steps: [
        { t: 'Bretton Woods forms the IMF', why: 'The conference met in 1944, before the war ended.' },
        { t: 'China opens to the world', why: 'China\'s leaders chose to open up in 1978.' },
        { t: 'The WTO is created', why: 'The World Trade Organization was added in 1995.' },
        { t: 'Kyoto sets emission limits', why: 'The Kyoto conference on greenhouse gases came in 1997.' },
        { t: 'Protests at the WTO in Seattle', why: 'The protests came in 1999.' },
      ] },
    ],
    learn: [
      'The burger chain spread from Illinois to 109 countries',
      'Local places changed the menu, like vegetarian items in India',
      'In 1999 unions and environmentalists marched together in Seattle',
    ],
  },

  lanes: {
    party: 'crane',
    // Harbor Crane shows these pages first; the textbook tells it on pages 743 to 746
    teach: [
      { h: 'New factories of the world', t: 'For a long time most factory goods came from Europe, the United States and Japan. From the 1970s on, newer factory countries grew fast and sold their goods all over the world. Three of the biggest were China, India and Brazil.' },
      { h: 'China opens its doors', t: 'For years China traded little with other countries. In 1978 its leaders decided to open up. Low pay and huge numbers of workers made its goods cheap, and its cities grew at great speed.', facts: [['The Yellow Dragon', 'a nickname for the dirty factory air over Chinese cities']] },
      { h: 'India and Brazil', t: 'Each country found its own way to grow.', facts: [['India', 'made computer programs, and helped callers by phone in English'], ['Brazil', 'sold steel, and built its own computers instead of buying costly foreign ones']] },
    ],
    mode: 'lanes',
    goal: 'Steer and catch only what fits the country called',
    rider: 'Trader',
    riderColor: 0xd8722e,
    waves: 3,
    perWave: 6,
    speed: 60,
    cats: [
      { name: 'China', items: [
        { t: 'Cheap toys', why: 'By the 1990s almost half of the toys sold in the United States came from China.' },
        { t: 'Cell phone factories', why: 'China began with simple goods like toys, then its factories learned to make cell phones too.' },
        { t: 'The Yellow Dragon', why: 'People gave this name to the dirty factory air that choked China\'s cities.' },
        { t: 'World\'s top coal miner', why: 'China came to dig more coal than any other country, to power its growth. Burning it dirties the air.' },
        { t: 'Half the world\'s concrete', why: 'In 2003 China used half of all the concrete made in the world, for factories, homes and roads.' },
      ] },
      { name: 'India', items: [
        { t: 'Software sold abroad', why: 'Software means computer programs. After 1992 India made them for companies all over the world.' },
        { t: 'Phone help in English', why: 'Companies ran phone centers in India that sold things to English speakers everywhere and helped them.' },
        { t: 'English skills', why: 'Many workers in India knew English and computers, so they could do service jobs for faraway countries.' },
        { t: '80 million middle class', why: 'Middle class means neither rich nor poor. In India it grew to 80 million people or more by the early 2000s.' },
        { t: 'Vegetarian burgers', why: 'A big American burger chain added meatless food to its menu in India to suit local customs.' },
      ] },
      { name: 'Brazil', items: [
        { t: 'Navy computer research', why: 'From 1959 Brazil\'s government paid for computer research together with its navy.' },
        { t: 'Its own computer model', why: 'By 1971 Brazil was ready to build its own computer, so it would not depend on costly foreign ones.' },
        { t: 'Computer chips from Japan', why: 'Brazil built its own computers, but still bought the tiny chips inside them from places like Japan.' },
        { t: 'Steel for the US, 1970s', why: 'Steel from Brazil and South Korea took business away from American steel makers by the late 1970s.' },
        { t: 'TVs and fridges by 1990', why: 'By 1990 more than half of Brazil\'s people had a TV, and even more had a fridge. About one in five had a car.' },
      ] },
    ],
    learn: [
      'China: cheap labor, huge exports and heavy pollution',
      'India: software and phone services in English',
      'Brazil: steel, and computers of its own',
    ],
  },
};
