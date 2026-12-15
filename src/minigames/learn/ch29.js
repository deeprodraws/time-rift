// Chapter 29 learning minigames. Facts from Stearns, World Civilizations, ch 29,
// "Rebirth and Revolution: Nation-Building in East Asia and the Pacific Rim".
export const LEARN = {
  rim: {
    mode: 'sort',
    goal: 'Which land of the Pacific Rim does each story belong to?',
    bins: ['Japan', 'South Korea', 'Taiwan, Singapore, Hong Kong'],
    count: 10,
    items: [
      { t: 'Liberal Democratic Party', b: 0, why: 'Two moderate parties merged in 1955 and ruled Japan into the 1990s.' },
      { t: 'Lifetime jobs, company unions', b: 0, why: 'Japanese firms kept workers loyal with company unions and lifetime jobs.' },
      { t: 'Group exercise before work', b: 0, why: 'Japanese workers began the day with group exercises that built loyalty.' },
      { t: 'Growth of 10 percent a year', b: 0, why: 'From the mid-1950s Japan\'s growth beat every other nation.' },
      { t: 'Hardly any army to pay for', b: 0, why: 'Relying on U.S. protection, Japan put its money into industry.' },
      { t: 'Hyundai and Daewoo', b: 1, why: 'Huge Korean industrial groups that wielded great political power.' },
      { t: 'Chung Ju-yung', b: 1, why: 'He walked 150 miles to Seoul at 16 and built Hyundai.' },
      { t: '1,000 people per square mile', b: 1, why: 'By the 1980s Korea had one of the densest populations on earth.' },
      { t: 'Steel that passed Japan\'s', b: 1, why: 'Korea\'s up-to-date steel mills and low wages pushed past Japan.' },
      { t: 'Lee Kuan Yew', b: 2, why: 'Singapore\'s prime minister from 1965 for three decades, with tight controls.' },
      { t: 'Chiang Ching-kuo', b: 2, why: 'Chiang Kai-shek\'s son, who led Taiwan from 1978.' },
      { t: 'Bridge to communist China', b: 2, why: 'Hong Kong\'s banks linked communist China with the wider world.' },
      { t: 'Fourth largest port', b: 2, why: 'Singapore, where electronics, oil refining and shipbuilding grew too.' },
      { t: 'Land reform for small farmers', b: 2, why: 'On Taiwan land reform helped small commercial farmers.' },
    ],
    learn: [
      'Japan grew fastest, with strong government help and loyal company workers',
      'South Korea grew through huge firms like Hyundai',
      'Taiwan, Singapore and Hong Kong mixed planning, tight control and free trade',
    ],
  },

  purge: {
    mode: 'order',
    goal: 'Put each chain in order, first step first',
    rounds: 2,
    chains: [
      {
        title: 'The Cultural Revolution',
        steps: [
          { t: 'Pragmatists scale back the communes', why: 'In the early 1960s Deng Xiaoping and others allowed private plots.' },
          { t: 'Mao launches the campaign', why: 'In late 1965 Mao turned on the capitalist-roaders in the party.' },
          { t: 'Red Guards wave little red books', why: 'Student brigades ridiculed and abused Mao\'s rivals.' },
          { t: 'Professors sent to the communes', why: 'Many were forced into manual labor on rural communes.' },
          { t: 'The army calls a halt', why: 'Mao called off the campaign by late 1968.' },
        ],
      },
      {
        title: 'After Mao',
        steps: [
          { t: 'Zhou Enlai dies', why: 'Early in 1976 China lost the leader who backed the pragmatists.' },
          { t: 'Mao dies', why: 'Later in 1976 the rival factions clashed openly.' },
          { t: 'The Gang of Four is arrested', why: 'Jiang Qing and her allies were seized before they could take power.' },
          { t: 'Deng opens China to trade', why: 'The communes were dismantled and private farming for markets encouraged.' },
        ],
      },
    ],
    learn: [
      'Mao used the Red Guards to tear down his rivals in the Cultural Revolution',
      'The army forced the campaign to end by 1968',
      'After Mao died in 1976, Deng\'s pragmatists took over',
    ],
  },

  people: {
    mode: 'match',
    goal: 'Match each person or place to what they did',
    left: 'Who or where',
    right: 'What they did',
    count: 5,
    rounds: 2,
    pairs: [
      { a: 'Ho Chi Minh', b: 'Declared Vietnam free in 1945', why: 'In Hanoi in August 1945 he proclaimed an independent Vietnam.' },
      { a: 'Vo Nguyen Giap', b: 'Led the guerrilla war', why: 'Giap used tactics like Mao\'s against the French and then the Americans.' },
      { a: 'The Viet Minh', b: 'Won the rural north', why: 'Land reform and help in hard times won the peasants to their side.' },
      { a: 'The French', b: 'Retook Saigon after the war', why: 'With British help they reoccupied the south and in 1946 rejected Vietnam\'s freedom.' },
      { a: 'Dien Bien Phu', b: 'French fortress taken in 1954', why: 'Its fall brought the Geneva conference and a free north.' },
      { a: 'Geneva, 1954', b: 'Promised elections in 2 years', why: 'The elections to reunite Vietnam never took place.' },
      { a: 'Ngo Dinh Diem', b: 'U.S.-backed ruler of the south', why: 'He held rigged elections and hunted down his rivals.' },
      { a: 'Viet Cong', b: 'Communist fighters in the south', why: 'They were reorganized as the National Liberation Front in 1960.' },
      { a: 'The United States', b: 'Sent nearly 500,000 troops', why: 'By 1968 its force was huge, but it could not win.' },
      { a: 'April 30, 1975', b: 'Saigon falls', why: 'The Viet Cong entered Saigon and the war ended.' },
    ],
    learn: [
      'The Viet Minh beat the French at Dien Bien Phu in 1954',
      'The United States backed Diem in the south and then sent its own army',
      'The communists won in 1975 and united Vietnam',
    ],
  },
};
