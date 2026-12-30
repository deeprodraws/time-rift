// Chapter 28 learning minigames. Facts from Stearns, World Civilizations, ch 28,
// "The Era of Independence", in our own words.
export const LEARN = {
  // the planning clerk's wall: put India's story back in order
  india: {
    mode: 'order',
    goal: 'Put each chain in order, first event first',
    rounds: 2,
    chains: [
      {
        title: 'India after 1947',
        steps: [
          { t: 'India and Pakistan become free', why: 'In 1947 India gained independence, and mostly Muslim Pakistan split away amid great bloodshed.' },
          { t: 'The first five-year plan', why: 'In 1951 India launched its first five-year plan for economic development.' },
          { t: 'Indira Gandhi becomes prime minister', why: 'In 1966 Congress Party bosses backed Nehru\'s daughter, thinking they could control her.' },
          { t: 'Bangladesh is born', why: 'After a revolt in East Pakistan and a war with Pakistan, Bangladesh became independent in 1972.' },
          { t: 'Indira Gandhi is killed', why: 'In 1984, after troops cleared Sikh separatists from the Golden Temple, two of her Sikh guards shot her.' },
        ],
      },
      {
        title: 'The Green Revolution in the Punjab',
        steps: [
          { t: 'Farmers invest in new seed', why: 'Ambitious farmers in the Punjab bought improved seed strains, fertilizers and irrigation.' },
          { t: 'Harvests grow', why: 'Yields of rice, wheat and corn went up.' },
          { t: 'Revenue for village schemes', why: 'Growth helped pay for literacy, village electrification and family planning.' },
          { t: 'The gap widens', why: 'Farmers with money to invest gained most, and the gap between rich and poor grew.' },
        ],
      },
      {
        title: 'Why so many stayed poor',
        steps: [
          { t: 'Landlords back independence', why: 'Wealthy landlords supported the drive for independence.' },
          { t: 'Landlords keep their power', why: 'After 1947 they still dominated tenants and landless laborers.' },
          { t: 'Population grows fast', why: 'Population growth kept cancelling out economic gains.' },
          { t: 'Half gain little', why: 'As much as half of India\'s people gained little from the plans and the growth.' },
        ],
      },
    ],
    learn: [
      'India became the world\'s largest working democracy, with a free press and free elections',
      'Nehru mixed state planning with private business and foreign investment',
      'The Green Revolution raised harvests but widened the gap between rich and poor',
    ],
  },

  // off the beach at Accra: what Nkrumah promised, what went wrong, how he held on
  // (The name Ghana and his words about an African socialism are in the story pages and the first line of the
  // round, not among the pieces: the textbook names both also as ways to win loyalty, so they fit two groups.)
  ghana: {
    party: 'canoe',
    teach: [
      { h: 'A new country', t: 'Ghana lies on the coast of West Africa. Britain ruled it and called it the Gold Coast. In 1957 it became free, with a new name taken from an ancient African kingdom. Its first leader had big plans for schools and factories.',
        facts: [['Kwame Nkrumah  (KWAH-mee n-KROO-muh)', 'Led Ghana from 1957 to 1966.'], ['Nonaligned', 'On neither side in the Cold War.']] },
      { h: 'Trouble', t: 'Ghana sold more cocoa than any other crop. Soon after 1957 its price fell, and the money for the plans dried up. Rich Western investors stayed away. Most of the plans failed.',
        facts: [['Socialism', 'The government runs much of the economy, to share the wealth.']] },
      { h: 'He would not let go', t: 'Nkrumah kept his plans and crushed everyone who opposed him. He banned other parties, jailed their leaders and put up giant statues of himself. In 1966, while he was on a trip, the army took over. He never came home.',
        facts: [['Coup  (koo)', 'The army or a small group takes power by force.']] },
    ],
    mode: 'sort',
    goal: 'Put each piece of Ghana\'s story in the right group',
    bins: ['The big plans', 'What went wrong', 'Holding on to power'],
    count: 12,
    items: [
      { t: 'Schooling for everyone', b: 0, why: 'Kwame Nkrumah, the first leader of free Ghana, wanted every child to go to school.' },
      { t: 'Build new industry', b: 0, why: 'Ghana lived from farming and cocoa. Nkrumah planned factories, to make the new country richer.' },
      { t: 'Share wealth through socialism', b: 0, why: 'Socialism: the government runs much of the economy, to share the wealth. Nkrumah hoped it would lift up the poor.' },
      { t: 'Lead the nonaligned nations', b: 0, why: '"Nonaligned" nations took neither America\'s side nor the Soviet Union\'s in the Cold War. Nkrumah was one of their leaders.' },
      { t: 'Cocoa prices fall', b: 1, why: 'Cocoa was what Ghana sold most. Soon after 1957 its price fell, and the money for the plans dried up.' },
      { t: 'Western investors stay away', b: 1, why: 'Investors lend money to build things. Nkrumah\'s socialist ideas scared the rich Western ones away.' },
      { t: 'Rival parties block his plans', b: 1, why: 'Some regions and peoples of Ghana had long been against Nkrumah. Their parties tried to stop his plans.' },
      { t: 'Missing supplies', b: 1, why: 'Many projects could not be finished or run, because important supplies were missing.' },
      { t: 'Badly run projects', b: 1, why: 'Officials managed the big projects badly, and most of them failed.' },
      { t: 'Rival parties banned', b: 2, why: 'In the early 1960s Nkrumah banned all other parties, so that nobody could stand against him.' },
      { t: 'Opponents jailed', b: 2, solemn: true, why: 'In the early 1960s Nkrumah put other political leaders in prison, to crush all who opposed him.' },
      { t: 'Giant statues of himself', b: 2, why: 'Statues of Nkrumah went up in towns and villages, to keep people loyal while his plans failed.' },
      { t: 'Staged shows, made-up traditions', b: 2, why: 'Nkrumah held grand events with "old" customs that were mostly invented, to keep people loyal to him.' },
      { t: 'Rule through one party', b: 2, why: 'Only Nkrumah\'s own party was left. Its officials ran the country for him, and he ruled as a dictator.' },
    ],
    learn: [
      'Kwame Nkrumah led Ghana to independence in 1957, with big plans for schools and industry',
      'Cocoa prices fell and investors stayed away, so there was no money and most plans failed',
      'He banned rivals, jailed opponents and built statues of himself. In 1966 the army overthrew him: a coup',
    ],
  },

  // the township teacher's chalkboard: apartheid and its end
  africa: {
    mode: 'order',
    goal: 'Put each chain in order, first event first',
    rounds: 2,
    chains: [
      {
        title: 'Building apartheid',
        steps: [
          { t: 'The Nationalist Party wins', why: 'In 1948 the Afrikaner Nationalist Party came to power. Black South Africans could not vote.' },
          { t: 'Thousands of apartheid laws', why: 'Laws split every part of life by race, from schools to jobs to hospitals.' },
          { t: 'Pass books and homelands', why: 'Nonwhites carried passes, and homelands left the majority a small share of poor land.' },
          { t: 'The ANC is banned', why: 'The government banned the African National Congress and crushed even peaceful protest.' },
          { t: 'Mandela goes to prison', why: 'Leaders like Walter Sisulu and Nelson Mandela were sent to maximum security prisons.' },
        ],
      },
      {
        title: 'A country under pressure',
        steps: [
          { t: 'Peaceful protest is closed off', why: 'With every legal road blocked, many turned to guerrilla resistance from the 1960s.' },
          { t: 'A state of emergency', why: 'In the 1980s the government declared a state of emergency.' },
          { t: 'A world boycott', why: 'An international boycott badly weakened the economy.' },
          { t: 'Costly wars next door', why: 'The army\'s long wars in Namibia and Angola went nowhere.' },
        ],
      },
      {
        title: 'The road to 1994',
        steps: [
          { t: 'De Klerk leads reform', why: 'Moderate Afrikaner leaders led by F. W. de Klerk began to take apartheid apart.' },
          { t: 'Mandela walks free', why: 'Nelson Mandela was released in 1990.' },
          { t: 'Mass marches allowed', why: 'Peaceful mass demonstrations were finally permitted.' },
          { t: 'All adults vote', why: 'In 1994 every adult South African could vote for the first time.' },
          { t: 'President Mandela', why: 'The ANC won, and Mandela became the first black president.' },
        ],
      },
    ],
    learn: [
      'From 1948 apartheid split South African life by race and kept the majority from voting',
      'Bans, prisons and a police state crushed protest, but boycotts and wars wore the regime down',
      'De Klerk freed Mandela in 1990, and in 1994 all adults voted Mandela into office',
    ],
  },

  // Run the Country: no questions, only choices. The rules are in party/nation-rules.js.
  lead: {
    party: 'nation',
    mode: 'lead',
    goal: 'Lead Ghana from 1957 to 1966',
    learn: [
      'New countries like Ghana often lived from one crop. When the price of cocoa fell, the money for the big plans was gone',
      'Kwame Nkrumah answered with force: he banned his rivals and jailed their leaders',
      'In 1966 the army overthrew him. Such a takeover is called a coup',
    ],
  },

  // Voting Day Flight: the end of apartheid. (28.3) The helicopter, the boxes and the places are not in the book
  flight: {
    party: 'flight',
    teach: [
      { h: 'South Africa, before 1994', t: 'A small group of white people ruled the country. Their laws kept Black and white people apart, and Black people could not vote.',
        facts: [['Apartheid  (a-PAR-tide)', 'The name for those old laws. It means keeping people apart.']] },
      { h: 'The old laws', t: 'Three things to know. The radio will remind you while you fly.',
        facts: [['Pass', 'A paper Black people had to carry. No pass meant jail.'], ['Homelands', 'Poor areas where Black people were sent to live.'], ['The ANC', 'The party that fought these laws. It was forbidden.']] },
      { h: 'Then it all changed', t: 'Nelson Mandela led the ANC and spent many years in prison. He was set free in 1990. In 1994 every adult could vote, and Mandela won.',
        facts: [['Your job', 'If a place shouts an old law, give it no box. Everyone else gets one!']] },
    ],
    mode: 'flight',
    goal: 'Bring ballot boxes to places where everyone may vote',
    learn: [
      'In 1994 all adults in South Africa could vote, and Nelson Mandela became the first Black president',
      'Apartheid had split life by race, with passes, homelands and no vote for Black people',
      'De Klerk set Mandela free in 1990 and helped to end apartheid',
    ],
  },
};
