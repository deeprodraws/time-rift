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
    mode: 'lanes',
    goal: 'Steer and catch only what fits the country called',
    rider: 'Trader',
    riderColor: 0xd8722e,
    waves: 3,
    perWave: 6,
    speed: 60,
    cats: [
      { name: 'China', items: [
        { t: 'Cheap toys', why: 'By the 1990s China made almost half the toys sold in the US.' },
        { t: 'Cell phones', why: 'China moved into high-tech goods like cell phones.' },
        { t: 'The Yellow Dragon', why: 'That was the name for the industrial smog over Chinese cities.' },
        { t: 'Coal mines', why: 'China became the world\'s largest coal-mining nation.' },
        { t: 'Half the world\'s concrete', why: 'China\'s building boom used about half the world\'s concrete.' },
      ] },
      { name: 'India', items: [
        { t: 'Software', why: 'India exported software after it opened its economy in 1992.' },
        { t: 'Phone services', why: 'Sales and phone services for the English-speaking world ran from India.' },
        { t: 'English skills', why: 'English and high-tech skills helped India into global services.' },
        { t: '80 million middle class', why: 'India\'s middle class reached 80 million or more.' },
        { t: 'Vegetarian burgers', why: 'The burger chain added vegetarian items in India.' },
      ] },
      { name: 'Brazil', items: [
        { t: 'Navy computer research', why: 'Brazil\'s navy backed computer research from 1959.' },
        { t: 'Its own computer model', why: 'By 1971 Brazil was ready to build its own computer model.' },
        { t: 'Chips from Japan', why: 'Brazil\'s computer makers still imported microchips from Japan.' },
        { t: 'Steel exports', why: 'Brazilian and Korean steel cut into American output by the late 1970s.' },
        { t: 'Cars, TVs, fridges', why: 'By 1990 many Brazilians owned cars, TVs and fridges.' },
      ] },
    ],
    learn: [
      'China: cheap labor, huge exports and heavy pollution',
      'India: software and phone services in English',
      'Brazil: a home-grown computer industry',
    ],
  },
};
