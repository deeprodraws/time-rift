// Chapter 23: The Architect of Order. Stearns 8th ed., pages 659 to 698.
// Question fields are explained in ch3.js. Kulak is said KOO-lahk, Guomindang is said gwoh-mihn-dohng.
// No jokes here about famine, the purges, the camps or the attacks on Jews.

export default {
  id: 'ch23-between-the-wars',
  name: 'The Architect of Order',
  art: 'architect',
  line: 'Between the wars: hard times came, and strongmen promised order.',
  rule: 'When the Depression\'s attack lands, Fascism grows back. Block it!',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The stone giant cracks and stops.',
  lost: 'The giant still stands. Try again!',
  parts: [
    { id: 'bank', name: 'The Depression', gone: 'The broken bank comes down!', topic: 'The money crash', attack: 'The failing bank is shaking', mends: 'truck', qs: [
      { q: 'What crashed in New York in October 1929?', a: 'The stock market', w: ['King Kong', 'A pizza truck', 'A computer'], h: ['The Social Security system', 'The housing market', 'The price of gold'], why: 'Banks that had bought stocks went down with it.', page: 681 },
      { q: 'What had already gone wrong for farmers?', a: 'Too much food, so prices fell', w: ['The cows went on strike', 'The scarecrows left', 'The barns flew away'], h: ['Too little land to plant', 'A ban on selling abroad', 'A shortage of workers'], why: 'They had borrowed to buy machines during the war.', page: 680 },
      { q: 'What is protectionism?', a: 'Taxing imports to help local makers', w: ['Wearing a helmet', 'Hiring a bodyguard', 'Locking your diary'], h: ['Lending money to poor nations', 'Guarding a border with soldiers', 'Giving out free food'], why: 'It cut world trade and made things worse.', page: 681 },
      { q: 'Why did the crash spread to Europe?', a: 'Europe depended on American loans', w: ['Bad news travels by bird', 'It took a boat', 'It was contagious'], h: ['Europe used the dollar', 'Europe had no factories', 'Europe sold only coffee'], why: 'Big banks in Austria and Germany soon failed.', page: 681 },
      { q: 'How many Western blue-collar workers lost jobs?', a: 'Up to one-third', w: ['Only Bob', 'Eleven', 'A baker\'s dozen'], h: ['About one in fifty', 'Nearly all of them', 'About one in ten'], why: 'People without pay could not buy what others made.', page: 682 },
      { q: 'What was the New Deal?', a: 'Roosevelt\'s plan to help Americans', w: ['A card trick', 'Two pizzas for one', 'A TV game show'], h: ['Hoover\'s plan to cut spending', 'A peace treaty with Germany', 'A trade pact with Britain'], why: 'It made jobs and began Social Security.', page: 684 },
      { q: 'What is import substitution?', a: 'Making at home what you used to buy', w: ['Swapping lunches', 'A soccer switch', 'Using fake cheese'], h: ['Selling only one crop', 'Buying from one country only', 'Borrowing to pay for imports'], why: 'Much of Latin America turned to it after the crash.', page: 688 }
    ] },
    { id: 'guards', name: 'Red Guards', gone: 'The guards put down their rifles!', topic: 'Russia and its rebels', attack: 'The guards are taking aim', qs: [
      { q: 'Who took power in Russia in late 1917?', a: 'Lenin and the Bolsheviks', w: ['A band of bears', 'The Beatles', 'Santa and the elves'], h: ['Kerensky and the liberals', 'The Social Revolutionaries', 'The tsar\'s generals'], why: 'A liberal government had lasted only eight months.', page: 670 },
      { q: 'What was a soviet?', a: 'A council of workers', w: ['A soup spoon', 'A fur slipper', 'A sled dog'], h: ['A secret police force', 'A state-run farm', 'A Russian noble'], why: 'One took over the city government in 1917.', page: 670 },
      { q: 'Who built the Red Army?', a: 'Leon Trotsky', w: ['Red Riding Hood', 'The Red Baron', 'Mario'], h: ['Joseph Stalin', 'Alexander Kerensky', 'Nicholas II'], why: 'It let people from poor families rise high.', page: 671 },
      { q: 'What did the New Economic Policy allow?', a: 'Some small private business', w: ['Free sleigh rides', 'Longer naps', 'Casual Fridays'], h: ['Sale of factories to the West', 'The return of the nobles', 'Rival political parties'], why: 'Lenin started it in 1921 so food output could recover.', page: 672 },
      { q: 'What was collectivization?', a: 'Joining farms into state-run ones', w: ['Trading stamps', 'Saving bottle caps', 'A group photo'], h: ['Giving each peasant a farm', 'Moving factories to villages', 'Taxing city workers'], why: 'Stalin forced it, and millions suffered.', page: 693 },
      { q: 'What did Stalin\'s five-year plans build most?', a: 'Heavy industry', w: ['Snow forts', 'Toy trains', 'Ice rinks'], h: ['Consumer goods', 'Private farms', 'Overseas colonies'], why: 'Goods for ordinary shoppers came last.', page: 695 },
      { q: 'What did Stalin mean by his slogan?', a: 'Build "socialism in one country"', w: ['One sock is enough', 'Bring a friend', 'Eat more beets'], h: ['Spread revolt to every nation', 'Rejoin the world market', 'Bring back the tsar'], why: 'He put Russia ahead of world revolution.', page: 674 }
    ] },
    { id: 'truck', name: 'Fascism', gone: 'The loudspeakers go silent!', topic: 'The strongmen', attack: 'The loudspeakers are starting to roar', qs: [
      { q: 'What did fascists want?', a: 'A strong state under one leader', w: ['More karaoke', 'Shorter hats', 'A longer summer'], h: ['A state run by workers\' councils', 'Freedom from all government', 'More power for parliament'], why: 'They said democracy was weak.', page: 665 },
      { q: 'Who led the first fascist government?', a: 'Mussolini', w: ['Luigi', 'Pinocchio', 'A pasta chef'], h: ['Hitler', 'Franco', 'Vargas'], why: 'Italy\'s king asked him to form it in 1922.', page: 665 },
      { q: 'How did Hitler come to power in 1933?', a: 'Legally, through political deals', w: ['He won a raffle', 'He found a magic ring', 'He drew straws'], h: ['By marching on Rome', 'By winning most of the votes', 'By killing the king'], why: 'His party had won the largest share, not a majority.', page: 685 },
      { q: 'What is a totalitarian state?', a: 'One that controls nearly all of life', w: ['One good at adding up', 'One made of blocks', 'One that is very small'], h: ['One ruled by its army abroad', 'One with many strong parties', 'One owned by a company'], why: 'Germany, Italy and the Soviet Union had them.', page: 685 },
      { q: 'What was the Gestapo?', a: 'The Nazi secret police', w: ['A bus company', 'A cooking school', 'A postcard shop'], h: ['The Nazi youth club', 'The German parliament', 'The German air force'], why: 'It arrested hundreds of thousands of opponents.', page: 685 },
      { q: 'Which general won the Spanish Civil War?', a: 'Franco', w: ['Zorro', 'Don Quixote', 'Puss in Boots'], h: ['Mussolini', 'Peron', 'Cardenas'], why: 'Germany and Italy helped him.', page: 687 },
      { q: 'What did Mussolini attack in 1935?', a: 'Ethiopia', w: ['A giant meatball', 'A windmill', 'Jupiter'], h: ['Spain', 'Manchuria', 'Austria'], why: 'The League objected but did not act.', page: 686 }
    ] }
  ],
  core: { name: 'The Stone Heart', topic: 'Revolutions and order', attack: 'The stone giant is moving', qs: [
    { q: 'What was Zapata\'s motto in Mexico?', a: '"Land and Liberty"', w: ['"Tacos for all"', '"Just do it"', '"Finders keepers"'], h: ['"Order and Progress"', '"Socialism in one country"', '"Truth force"'], why: 'He led peasants who wanted their land back.', page: 668 },
    { q: 'What did Mexico\'s 1917 constitution promise?', a: 'Land reform and workers\' rights', w: ['A pinata a day', 'Two summers', 'Free sombreros'], h: ['A return to Diaz\'s rule', 'Land for foreign companies', 'Union with the United States'], why: 'The land came slowly, mostly in the 1930s.', page: 668 },
    { q: 'What set off the May Fourth movement?', a: 'Japan keeping land in China', w: ['A Star Wars movie', 'A lost panda', 'A kite contest'], h: ['The Long March', 'The fall of the Qing', 'The death of Sun Yat-sen'], why: 'The peace talks gave Japan the old German areas.', page: 676 },
    { q: 'Who led the Long March of 1934?', a: 'Mao Zedong', w: ['Forrest Gump', 'A marching band', 'Kung Fu Panda'], h: ['Chiang Kai-shek', 'Sun Yat-sen', 'Yuan Shikai'], why: 'It saved the communists and made him their leader.', page: 680 },
    { q: 'Whom did Mao count on for revolution?', a: 'The peasants', w: ['The penguins', 'The dentists', 'The night owls'], h: ['The city workers', 'The warlords', 'The merchants'], why: 'Marx had expected factory workers to lead.', page: 679 },
    { q: 'What did Japan\'s army seize in 1931?', a: 'Manchuria', w: ['The Moon', 'The remote control', 'A sushi bar'], h: ['Hong Kong', 'The Philippines', 'Shanghai'], why: 'It did not ask the government at home first.', page: 690 },
    { q: 'How did Peron win support in Argentina?', a: 'He helped the workers', w: ['He juggled', 'He won the World Cup', 'He gave away llamas'], h: ['He broke up the unions', 'He sold the railroads abroad', 'He gave land to the church'], why: 'His wife Evita was loved by the poor.', page: 690 }
  ] }
};
