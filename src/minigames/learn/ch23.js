// Chapter 23 learning minigames. Facts from Stearns, World Civilizations, ch 23,
// "The World Between the Wars: Revolutions, Depression, and Authoritarian Response".
export const LEARN = {
  // the muralist's wall: which side of the Mexican Revolution painted each panel
  demands: {
    party: 'mural',
    mode: 'sort',
    goal: 'Paint each panel in the right part of the mural',
    bins: ['Zapata and Villa', 'Diaz and Huerta', 'Constitution of 1917'],
    count: 12,
    // Mural Masters paints one scene for each of these, by their place in this list (mural-art.js)
    items: [
      { t: 'Land and Liberty', b: 0, why: 'Zapata\'s motto. Poor farmers in the south wanted land of their own.' },
      { t: 'Peasant guerrillas of Morelos', b: 0, why: 'Zapata led them: poor farmers who fought in small bands, near big sugar estates.' },
      { t: 'Cowboys and railroaders of the north', b: 0, why: 'They followed Pancho Villa, a former bandit who became a skilled commander.' },
      { t: 'A sweeping land reform now', b: 0, why: 'The new president, Madero, changed too little. So Zapata rose up again for land.' },
      { t: 'Raid across the border', b: 0, why: 'Villa\'s men raided the United States. American troops hunted him, but failed.' },
      { t: '34 years of iron rule', b: 1, why: 'By 1910 Diaz had ruled since 1876. Opponents were jailed or driven out.' },
      { t: 'A rigged election', b: 1, why: 'Diaz had his rival Madero arrested, and then won an unfair vote.' },
      { t: 'Military coup of 1913', b: 1, why: 'The army threw out Madero. General Huerta then tried to rule the way Diaz had.' },
      { t: 'Backed by big landowners', b: 1, why: 'Huerta leaned on rich landowners, the army and foreign companies.' },
      { t: 'Promised land reform', b: 2, why: 'Mexico\'s new highest law promised land to poor farmers, but it came slowly.' },
      { t: 'Limits on foreign ownership', b: 2, why: 'Foreigners owned much of Mexico. The new law limited what they could own.' },
      { t: 'Rights of workers', b: 2, why: 'The new law protected workers. Diaz had used force against those who protested.' },
      { t: 'Limits on church schools', b: 2, why: 'The new law limited church teaching, and how much property the church could own.' },
      { t: 'Promised school reform', b: 2, why: 'The new law promised better schools. Many opened, above all in the countryside.' },
    ],
    teach: [
      { h: 'The old president',
        t: 'Porfirio Diaz took power in Mexico in 1876. Foreign money built railroads and mines, and the rich grew richer. Many farmers lost their land. People who complained risked prison. By 1910 he was 80, and he would not go.',
        facts: [['Porfirio Diaz', 'Ruled Mexico with an iron fist for about 35 years'], ['Victoriano Huerta', 'A general who took over in 1913 and tried to rule the same way']] },
      { h: 'The people rise up',
        t: 'In 1910 a great revolt began, and it drove Diaz out. But the next president changed too little, and the fighting went on for ten years. Most of all, poor farmers wanted land.',
        facts: [['Emiliano Zapata', 'Led the poor farmers of Morelos, in the south'], ['Pancho Villa', 'Led cowboys, railroad workers and small farmers in the north']] },
      { h: 'A new law for Mexico',
        t: 'In 1917 Mexico wrote a constitution, the highest law of a country. It promised land, better schools and rights for workers. It set limits for foreign owners and for the church. Some promises were kept only slowly.' },
      { h: 'History on the walls',
        t: 'After the war, painters covered public buildings with huge pictures called murals. Everybody could see them. They told the story of Mexico and showed what a better future could look like.',
        facts: [['Diego Rivera and Jose Clemente Orozco', 'Two of the famous mural painters']] },
    ],
    learn: [
      'Zapata and Villa led peasants and northerners against the old order',
      'Diaz and then Huerta ruled with the army and big landowners',
      'The Constitution of 1917 promised land, workers\' rights and schools',
    ],
  },

  // the Bolshevik's notice board: put the revolution back in order
  soviet: {
    mode: 'order',
    goal: 'Put each chain in order, first event first',
    rounds: 2,
    chains: [
      {
        title: 'Russia in 1917',
        steps: [
          { t: 'Strikes and food riots', why: 'In March 1917 strikes and food riots broke out in St. Petersburg.' },
          { t: 'A soviet takes the city', why: 'A council of workers, a soviet, took over the city government.' },
          { t: 'The tsar abdicates', why: 'Unable to rely on his soldiers, the tsar gave up the throne.' },
          { t: 'Liberals try to rule', why: 'For eight months a liberal provisional government tried to rule.' },
          { t: 'The Bolsheviks take power', why: 'In November a second revolution brought Lenin and the Bolsheviks to power.' },
        ],
      },
      {
        title: 'Holding on to power',
        steps: [
          { t: 'Peace with Germany', why: 'Lenin signed a harsh treaty and gave up western lands to end the war.' },
          { t: 'Parliament shut down', why: 'The Social Revolutionaries won the vote, and Lenin closed parliament.' },
          { t: 'Civil war and the Red Army', why: 'Trotsky built the Red Army to win a bitter civil war.' },
          { t: 'New Economic Policy, 1921', why: 'Small businesses and peasants got some freedom, and food recovered.' },
          { t: 'The USSR is founded', why: 'By 1923 a new constitution set up the Union of Soviet Socialist Republics.' },
        ],
      },
      {
        grim: true, title: 'Stalin\'s revolution',
        steps: [
          { t: 'Lenin dies', why: 'Lenin\'s death opened a struggle for leadership.' },
          { t: 'Stalin wins the struggle', why: 'Stalin beat Trotsky and took control of the party.' },
          { t: 'Collective farms, from 1928', why: 'Peasants were forced onto large state farms.' },
          { t: 'Famine in Ukraine', why: 'Collectivization brought a terrible famine in the early 1930s.' },
          { t: 'The great purges', why: 'From 1936 to 1938 Stalin purged party leaders and top army officers.' },
        ],
      },
    ],
    learn: [
      'Food riots in 1917 ended the tsar, then the Bolsheviks took power',
      'Lenin ended the war, won the civil war and allowed the New Economic Policy',
      'Stalin forced collectivization, which caused famine, and then the purges',
    ],
  },

  // the mayor's office: steer a country through the Depression
  budget: {
    mode: 'decide',
    goal: 'Choose each policy. Keep all three meters alive',
    meters: [{ name: 'Jobs', start: 5 }, { name: 'Trade', start: 5 }, { name: 'Hope', start: 5 }],
    count: 5,
    keepOrder: true,
    rounds: [
      {
        q: 'October 1929. Stocks crash and banks start to fail. First move?',
        opts: [
          { t: 'Spend on public works', fx: [2, 0, 2], why: 'Spending to make jobs helped. Scandinavia and later the New Deal did this.', best: true },
          { t: 'Cut government spending', fx: [-2, -1, -2], why: 'Cutting spending, as most governments did, made the slump deeper.' },
          { t: 'Wait for the market to fix it', fx: [-2, 0, -2], why: 'Waiting let banks fail and factories close.' },
        ],
      },
      {
        q: 'Foreign goods are cheap. Your factories want help.',
        opts: [
          { t: 'Raise tariffs on imports', fx: [0, -3, -1], why: 'High tariffs, even in Britain, choked trade and made the Depression worse.' },
          { t: 'Keep trade open', fx: [0, 1, 0], why: 'Open trade kept goods moving while others shut their markets.', best: true },
          { t: 'Ban all imports', fx: [-1, -4, -1], why: 'Closing markets hurt every country\'s exports.' },
        ],
      },
      {
        q: 'Millions are out of work and frightened.',
        opts: [
          { t: 'Social insurance for the jobless', fx: [1, 0, 3], why: 'Scandinavian social insurance laid the base of the welfare state.', best: true },
          { t: 'Blame a minority group', fx: [0, 0, -3], why: 'The Nazis used Jews as a scapegoat. It solved nothing and led to horror.' },
          { t: 'Do nothing', fx: [-1, 0, -2], why: 'Despair grew, and people turned to extreme parties.' },
        ],
      },
      {
        q: 'Banks keep collapsing and savings vanish.',
        opts: [
          { t: 'Regulate the banks', fx: [1, 1, 2], why: 'The New Deal set new rules for banks and stock markets.', best: true },
          { t: 'Let them all fail', fx: [-2, -2, -2], why: 'When banks failed, businesses lost credit and more jobs vanished.' },
          { t: 'Borrow more from abroad', fx: [0, -1, -1], why: 'Foreign loans were drying up as lenders pulled their money home.' },
        ],
      },
      {
        q: 'People want a sign that things will improve.',
        opts: [
          { t: 'Old-age pensions and planning', fx: [1, 0, 2], why: 'Social Security and planning restored faith, though the slump lasted.', best: true },
          { t: 'Hand power to a strongman', fx: [0, -1, -3], why: 'Dictators used the crisis to end freedom, as in Germany.' },
          { t: 'Spend on nothing new', fx: [-1, 0, -1], why: 'Without action, confidence kept falling.' },
        ],
      },
    ],
    learn: [
      'Tariffs and spending cuts made the Great Depression worse',
      'Scandinavia and the New Deal spent on jobs and social insurance',
      'The New Deal did not end the Depression but restored confidence',
    ],
  },
  // The Tallest Tower: the boom and the crash. Headlines and reasons are in party/tower-rules.js (textbook PDF pages 701 to 703, 720 and 721).
  tower: {
    party: 'tower',
    mode: 'tower',
    goal: 'Climb the boom, and sell before you lose it all',
    teach: [
      { h: 'The boom', t: 'In the 1920s much of the United States was doing well. Companies grew, cars rolled off assembly lines, and jazz and films spread around the world. That growth was real. But four weak spots were hiding under it.',
        facts: [['Assembly line', 'Each worker does one small job as the car moves past.']] },
      { h: 'Weak spots 1 and 2', t: 'Farms around the world grew more than people could buy, so prices fell and farmers could not pay their debts. Europe had its own problem: it lived on American loans, and needed new ones to pay back the old ones.',
        facts: [['Too much', 'Food, coffee, sugar and rubber.'], ['Loans', 'Germany even paid its war bill with them.']] },
      { h: 'Weak spot 3', t: 'Countries tried to protect their own factories by taxing goods from abroad. Then everybody had fewer places to sell, and trade shrank.',
        facts: [['Tariff  (TAIR-iff)', 'A tax on goods from another country.']] },
      { h: 'Weak spot 4', t: 'People paid far more for stocks than they were worth, hoping the price would go even higher. Banks did it too. In October 1929 the prices crashed, many banks failed, and people lost their savings.',
        facts: [['Stock', 'A small piece of a company that you can buy or sell.'], ['Speculation', 'Betting that a price will keep going up.']] },
    ],
    learn: [
      'The boom of the 1920s stood on weak ground: too much food, too many loans, and taxes on trade',
      'Stock prices were pushed far above their real worth. In October 1929 the New York stock market collapsed',
      'Banks failed and people lost their savings. The Great Depression spread around the world',
    ],
  },
  // The Long March: a chase. The course is in party/march-course.js.
  march: {
    party: 'march',
    mode: 'march',
    goal: 'Outrun the army all the way to the northwest',
    forks: [
      { head: 'China, 1934', fact: 'Chiang Kai-shek\'s army attacks the communists', ask: 'Whose army is chasing you?', yes: 'Chiang Kai-shek\'s', no: 'Japan\'s' },
      { head: 'The communists flee', fact: 'Mao Zedong leads 90,000 people away', ask: 'Who leads the Long March?', yes: 'Mao Zedong', no: 'Chiang Kai-shek' },
      { head: 'Thousands of miles to go', fact: 'They head for the remote northwest', ask: 'Where are you going?', yes: 'The northwest', no: 'The coast' },
      { head: 'Why the northwest?', fact: 'Peasants there already set up communes', ask: 'Who is already there?', yes: 'Peasant communes', no: 'Chiang\'s army' },
      { head: 'What the march did', fact: 'It made Mao the communists\' firm leader', ask: 'What did the march do for Mao?', yes: 'Made him leader', no: 'Cost him his power' },
    ],
    learn: [
      'In 1934 Chiang Kai-shek\'s army attacked the communists\' base in the countryside of south-central China',
      'Mao Zedong led about 90,000 followers thousands of miles to the remote northwest: the Long March','It made Mao the firm leader of Chinese communism, and many followers felt that nobody could defeat them. (The bridge and the avalanche are made up for this game.)',
    ],
  },
};
