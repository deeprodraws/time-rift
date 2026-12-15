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

  // the sculptor's yard: what Nkrumah promised, what went wrong, how he held on
  ghana: {
    mode: 'sort',
    goal: 'Put each piece of Ghana\'s story in the right yard',
    bins: ['The big plans', 'What went wrong', 'Holding on to power'],
    count: 12,
    items: [
      { t: 'Schooling for everyone', b: 0, why: 'Nkrumah planned universal education.' },
      { t: 'Build new industry', b: 0, why: 'He pushed schemes for industrial development.' },
      { t: 'An African socialism', b: 0, why: 'He spoke of a uniquely African brand of socialism.' },
      { t: 'The name Ghana', b: 0, why: 'He named the new nation after an ancient African kingdom far to the north.' },
      { t: 'Lead the nonaligned nations', b: 0, why: 'He took a big role in the nonaligned movement.' },
      { t: 'Cocoa prices fall', b: 1, why: 'Soon after 1957 the price of cocoa, Ghana\'s biggest export, fell sharply.' },
      { t: 'Western investors stay away', b: 1, why: 'His leftist leanings frightened away Western investors with more capital.' },
      { t: 'Rival parties block plans', b: 1, why: 'Regional and ethnic parties fought his plans.' },
      { t: 'Missing supplies', b: 1, why: 'Many schemes failed for lack of key supplies.' },
      { t: 'Mismanagement', b: 1, why: 'Official mismanagement wrecked many projects.' },
      { t: 'Rival parties banned', b: 2, why: 'In the early 1960s he banned rival parties.' },
      { t: 'Opponents jailed', b: 2, why: 'He jailed other political leaders.' },
      { t: 'Giant statues of himself', b: 2, why: 'Monuments to the revolution were often giant statues of Nkrumah.' },
      { t: 'Staged events and invented traditions', b: 2, why: 'He mobilized people with staged events and symbols said to come from Ghana\'s past.' },
      { t: 'Rule through one party', b: 2, why: 'He ruled through officials of his Convention People\'s Party.' },
    ],
    learn: [
      'Nkrumah led Ghana to independence in 1957 with big plans for schools and industry',
      'Falling cocoa prices and scared investors left the plans without money',
      'He banned rivals and built statues of himself, and a coup ended his rule in 1966',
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
};
