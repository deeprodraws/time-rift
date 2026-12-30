// Chapter 29 learning minigames. Facts from Stearns, World Civilizations, ch 29,
// "Rebirth and Revolution: Nation-Building in East Asia and the Pacific Rim".
export const LEARN = {
  rim: {
    party: 'homer',
    teach: [
      { h: 'After the wars', t: "In 1945 World War II ended, and Japan's cities lay in ruins. Then a war in Korea lasted from 1950 to 1953. Yet by the 1980s these lands sold cars, ships and electronics all over the world.",
        facts: [['The Pacific Rim', 'the lands at the edge of the Pacific Ocean. Here we mean five of them in East Asia.']] },
      { h: 'Japan and South Korea', t: 'Japan grew rich first. Its government helped business, and big firms gave many workers a job for life. South Korea began much poorer, but its giant firms soon built ships, steel and cars.',
        facts: [['Hyundai', 'one of the giant firms of South Korea'], ['Seoul', 'the capital of South Korea']] },
      { h: 'Three small places', t: 'Three much smaller places grew fast too. In this game they share one stand.',
        facts: [['Taiwan', "an island near China. The side that lost China's civil war in 1949 ruled it."], ['Singapore', 'one city that is also a country, since 1965'], ['Hong Kong', 'a port city in China that Britain ruled until 1997']] },
    ],
    mode: 'sort',
    goal: 'Which land of the Pacific Rim does each story belong to?',
    bins: ['Japan', 'South Korea', 'Taiwan, Singapore, Hong Kong'],
    count: 10,
    items: [
      { t: 'Liberal Democratic Party', b: 0, why: 'Japan: two parties joined to make this one in 1955. It then governed Japan without a break until 1993.' },
      { t: 'Lifetime jobs, company unions', b: 0, why: 'Big firms in Japan kept many workers until they retired. Each firm had its own union, which took care not to hurt the firm.' },
      { t: 'A new law: no army for war', b: 0, why: 'After World War II, Japan gave up having an army for war. The United States protected it, so its money could go into factories.' },
      { t: 'One of the top three economies on earth', b: 0, why: 'Japan grew by about 10 percent a year from the mid-1950s on. The world bought its cars and electronics.' },
      { t: 'An emperor who is only a symbol', b: 0, why: 'Japan kept its emperor after World War II, but he lost all power. An elected parliament makes the laws.' },
      { t: 'Hyundai and Daewoo', b: 1, why: 'Two giant firms in South Korea. Hyundai made cars and ships, and even built homes and schools for its workers.' },
      { t: 'Chung Ju-yung, who built a giant firm', b: 1, why: "At 16 he walked 150 miles to Seoul, South Korea's capital, to find work. Later he built Hyundai, a giant maker of cars and ships." },
      { t: "New steel mills that beat Japan's", b: 1, why: "By the 1970s South Korea had the newest steel mills, skilled engineers and low wages. Its steel pushed past Japan's." },
      { t: '40 million people in a land the size of Indiana', b: 1, why: 'By the 1980s South Korea was one of the most crowded countries: over 40 million people in a land the size of one U.S. state.' },
      { t: 'General Park Chung-hee', b: 1, why: 'An army general who took power in South Korea in 1961 and ruled until 1979. The government put business growth first.' },
      { t: 'Lee Kuan Yew, a strict prime minister', b: 2, place: 'Singapore', why: 'He led Singapore, one city that became a country in 1965, for three decades. He set strict rules, and the city grew rich.' },
      { t: "Chiang Ching-kuo, a ruler's son", b: 2, place: 'Taiwan', why: "He led the island of Taiwan from 1978. His father, Chiang Kai-shek, fled there after losing China's civil war in 1949." },
      { t: 'Banks that link communist China to the world', b: 2, place: 'Hong Kong', why: 'Hong Kong: a rich port city on the coast of China. Its banks worked with communist China and with the rest of the world.' },
      { t: 'A British colony until 1997', b: 2, place: 'Hong Kong', why: 'Hong Kong: Britain ruled this port city for a long time. In 1997 it gave the city back to China.' },
      { t: 'One port city, a new country in 1965', b: 2, place: 'Singapore', why: "Singapore: a single city that became its own country in 1965. Its port was the world's fourth largest." },
    ],
    learn: [
      'Japan grew rich first, with strong government help and loyal company workers',
      'South Korea grew through huge firms like Hyundai',
      'Taiwan and Singapore mixed planning, tight control and free business. Hong Kong grew through trade and banks',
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

  // Last Truck South: the Korean War. The front's path, dates and reasons are in party/korea-rules.js (textbook PDF pages 890 and 891).
  korea: {
    party: 'korea',
    mode: 'korea',
    goal: 'Get families away from the war',
    learn: [
      'In June 1950 North Korea attacked the South. U.S. and UN troops pushed it back, almost to China',
      'China then sent in soldiers it called volunteers and forced the Americans back south',
      'The war ended in 1953 near the old border, and Korea is still divided. Hundreds of thousands had to flee, often in winter, and many died',
    ],
  },

  // The Last Sparrows: the Great Leap Forward (textbook PDF pages 903 and 904). The nets, the gongs and the valley are not in the book
  sparrows: {
    party: 'sparrows',
    teach: [
      { h: 'A plan to get rich fast', t: 'Mao Zedong led China. In the late 1950s he started a huge plan called the Great Leap Forward. Villages had to grow more food and make steel, all at once.',
        facts: [['Mao Zedong  (mow dzuh-DONG)', 'The communist leader of China.'], ['Backyard furnace', 'A small oven where villagers melted steel at home.']] },
      { h: 'The war on sparrows', t: 'Sparrows eat seeds. So people were told to get rid of every one. But sparrows also eat insects...',
        facts: [['Your job', 'Keep your flock alive. You will need every bird at the last field.']] },
    ],
    mode: 'sparrows',
    goal: 'Keep the flock alive, then save the rice from the insects',
    learn: [
      'China wiped out its sparrows for eating seeds, and then insects did far more damage',
      'The Great Leap Forward pushed villages to make steel in backyard furnaces',
      'The plan failed, the worst famine of communist China followed, and Mao lost his post as head of state',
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
