// Chapter 23 learning minigames. Facts from Stearns, World Civilizations, ch 23,
// "The World Between the Wars: Revolutions, Depression, and Authoritarian Response".
export const LEARN = {
  // the muralist's wall: which side of the Mexican Revolution painted each panel
  demands: {
    mode: 'sort',
    goal: 'Paint each panel in the right part of the mural',
    bins: ['Zapata and Villa', 'Diaz and Huerta', 'Constitution of 1917'],
    count: 12,
    items: [
      { t: 'Land and Liberty', b: 0, why: 'Zapata\'s motto, Tierra y Libertad, said what his peasants wanted.' },
      { t: 'Peasant guerrillas of Morelos', b: 0, why: 'Zapata led a peasant movement in Morelos, home of big sugar estates.' },
      { t: 'Cowboys and railroaders of the north', b: 0, why: 'Small farmers, railroaders and cowboys gathered under Villa in the north.' },
      { t: 'A sweeping land reform now', b: 0, why: 'Zapata rose against Madero to demand a sweeping land reform.' },
      { t: 'Raid across the border', b: 0, why: 'Villa\'s raid led the United States to send troops to catch him.' },
      { t: '34 years of iron rule', b: 1, why: 'Diaz held power from 1876 and jailed or exiled his opponents.' },
      { t: 'A rigged election', b: 1, why: 'Diaz had Madero arrested and won again in a rigged election.' },
      { t: 'Military coup of 1913', b: 1, why: 'A coup removed Madero in 1913, and Huerta tried to rule like Diaz.' },
      { t: 'Backed by big landowners', b: 1, why: 'Huerta leaned on large landowners, the army and foreign companies.' },
      { t: 'Promised land reform', b: 2, why: 'The 1917 Constitution promised land reform, though it came slowly.' },
      { t: 'Limits on foreign ownership', b: 2, why: 'It limited foreign ownership of key resources.' },
      { t: 'Rights of workers', b: 2, why: 'The Constitution guaranteed the rights of workers.' },
      { t: 'Limits on church schools', b: 2, why: 'It placed restrictions on clerical education and church property.' },
      { t: 'Promised school reform', b: 2, why: 'It promised education reforms, and rural schools followed.' },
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
};
