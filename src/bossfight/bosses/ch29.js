// Chapter 29: The Dividing Line. Stearns 8th ed., pages 847 to 878.
// Question fields are explained in ch3.js. Kim Il-sung is said kim eel-soong, Zhou Enlai is said joh en-lie, Dien Bien Phu is said dyen byen foo.
// The famine, the Red Guard attacks and the war dead are not joked about. The alternate-day guns are from page 853.

export default {
  id: 'ch29-east-asia-pacific-rim',
  name: 'The Dividing Line',
  art: 'divider',
  line: 'After 1945, lines on the map split Korea, China and Vietnam in two.',
  rule: 'Its guns fire only every other round, but each hit costs two hearts.',
  every: 1,
  rest: 2,
  resting: 'The guns are quiet today. Strike freely!',
  dmg: 2,
  mendAfter: 0,
  won: 'The wire runs out. The great machine that split Asia is still.',
  lost: 'The line still holds. Try again!',
  parts: [
    { id: 'cars', name: 'The Pacific Rim', gone: 'The car factory shuts its doors!', topic: 'Japan and Korea', attack: 'The car factory is starting up', qs: [
      { q: 'Who ran Japan just after World War II?', a: 'U.S. forces under MacArthur', w: ['Godzilla', 'A team of ninjas', 'A robot dog'], h: ['Soviet forces under Stalin', 'Chiang Kai-shek\'s army', 'The Japanese generals'], why: 'The occupation lasted until 1952.', page: 850 },
      { q: 'What did Japan\'s new constitution give up?', a: 'A military built for war', w: ['Raw fish', 'All its volcanoes', 'Tuesdays'], h: ['The office of emperor', 'All trade with the West', 'The right to vote'], why: 'The emperor stayed, but only as a symbol.', page: 851 },
      { q: 'What helped Japan\'s economy grow so fast?', a: 'Government and business worked together', w: ['A money tree', 'A lucky cat', 'Free video games'], h: ['It spent most on its army', 'It banned all exports', 'It had huge oil fields'], why: 'People called the country "Japan, Incorporated."', page: 854 },
      { q: 'How did the Korean War start in 1950?', a: 'North Korea attacked South Korea', w: ['Over a ping-pong game', 'A cat stole a fish', 'Someone sneezed'], h: ['South Korea attacked China', 'Japan attacked both Koreas', 'The U.S. attacked the Soviets'], why: 'The North wanted to unite Korea on its own terms.', page: 851 },
      { q: 'How did the Korean War end?', a: 'In a stalemate near the old border', w: ['In a pillow fight', 'With a dance contest', 'In a game of tag'], h: ['The North won all of Korea', 'The South won all of Korea', 'China took over both halves'], why: 'An armistice was signed in 1953. Korea stayed split.', page: 852 },
      { q: 'What is Hyundai?', a: 'A giant South Korean company', w: ['A type of noodle', 'A cartoon panda', 'A yoga pose'], h: ['A Japanese political party', 'A North Korean leader', 'A city in Taiwan'], why: 'It builds cars and ships, and ran homes and schools.', page: 858 },
      { q: 'What did Pacific Rim leaders often stress?', a: 'Hard work and group loyalty', w: ['Longer naps', 'Louder karaoke', 'Bigger hats'], h: ['Free speech above all', 'Standing out from the group', 'Less schooling'], why: 'Confucian ideas were used to support this.', page: 861 }
    ] },
    { id: 'furnace', name: 'Mao\'s Campaigns', gone: 'The clay furnace cracks and goes cold!', topic: 'Communist China', attack: 'The clay furnace is roaring hot', qs: [
      { q: 'What happened in China in 1949?', a: 'Mao\'s communists won the civil war', w: ['Pandas took over', 'The Great Wall moved', 'Kung fu was invented'], h: ['Chiang Kai-shek won the civil war', 'Japan took over all of China', 'The last emperor returned'], why: 'Mao proclaimed the People\'s Republic of China.', page: 863 },
      { q: 'Where did Chiang Kai-shek\'s army flee?', a: 'Taiwan', w: ['The Moon', 'Disneyland', 'A treehouse'], h: ['Japan', 'Hong Kong', 'Vietnam'], why: 'It ruled the island as the Republic of China.', page: 863 },
      { q: 'What was the Great Leap Forward?', a: 'A failed plan to build up China fast', w: ['A jumping contest', 'A frog race', 'A moon landing'], h: ['A long march to escape Chiang', 'A war against Vietnam', 'A plan to open China to trade'], why: 'It ended in disaster and a terrible famine.', page: 866 },
      { q: 'What did villagers make in backyard furnaces?', a: 'Steel', w: ['Pizza', 'Marshmallows', 'Pottery ducks'], h: ['Silk', 'Glass', 'Gunpowder'], why: 'Most of it was of very poor quality.', page: 866 },
      { q: 'Who were the Red Guards?', a: 'Student brigades loyal to Mao', w: ['Tomato farmers', 'Traffic lights', 'A soccer team'], h: ['Soldiers of Chiang Kai-shek', 'Soviet spies in China', 'Police in Hong Kong'], why: 'They attacked Mao\'s rivals in the Cultural Revolution.', page: 869 },
      { q: 'How did Deng Xiaoping change China?', a: 'He allowed private business', w: ['He painted it green', 'He turned it upside down', 'He gave it wheels'], h: ['He held free elections', 'He built more communes', 'He closed China to the West'], why: 'The economy boomed, but not democracy.', page: 870 },
      { q: 'Who were the "pragmatists"?', a: 'Leaders who cared about what worked', w: ['A magic act', 'A rock band', 'Secret wizards'], h: ['Students who loved Mao', 'Generals who fled to Taiwan', 'Members of the Gang of Four'], why: 'Zhou Enlai and Deng Xiaoping were two of them.', page: 867 }
    ] },
    { id: 'fort', name: 'War in Vietnam', gone: 'The hill fort falls silent!', topic: 'Vietnam', attack: 'The hill fort is loading its gun', qs: [
      { q: 'Who led Vietnam\'s communists?', a: 'Ho Chi Minh', w: ['Bruce Lee', 'Winnie the Pooh', 'A water buffalo'], h: ['Ngo Dinh Diem', 'Kim Il-sung', 'Lee Kuan Yew'], why: 'He declared Vietnam independent in 1945.', page: 874 },
      { q: 'Which country had ruled Vietnam as a colony?', a: 'France', w: ['Mars', 'Switzerland', 'Santa\'s village'], h: ['Britain', 'Portugal', 'The Netherlands'], why: 'The whole country was under French control by the 1890s.', page: 872 },
      { q: 'What happened at Dien Bien Phu in 1954?', a: 'The Viet Minh beat the French', w: ['A cooking show', 'A dragon boat race', 'A kite festival'], h: ['The French beat the Viet Minh', 'The U.S. sent in its army', 'Vietnam was reunited'], why: 'It ended French hopes of keeping Vietnam.', page: 874 },
      { q: 'How was Vietnam divided in 1954?', a: 'North and south at the 17th parallel', w: ['Into jigsaw pieces', 'By a coin flip', 'With a giant pizza cutter'], h: ['East and west at a river', 'Into French and British zones', 'Into four equal parts'], why: 'Elections to reunite it were promised but never held.', page: 875 },
      { q: 'Why did the U.S. back Ngo Dinh Diem?', a: 'To keep the south from turning communist', w: ['He told great jokes', 'He had a nice boat', 'He was good at chess'], h: ['To help France come back', 'To unite Vietnam under Ho', 'To start free elections'], why: 'He became very unpopular and was overthrown.', page: 875 },
      { q: 'Who won the Vietnam War?', a: 'The communists of North Vietnam', w: ['The referee', 'Nobody showed up', 'The home crowd'], h: ['The United States', 'The French', 'South Vietnam\'s army'], why: 'They reunited the country in 1975.', page: 876 },
      { q: 'How did Vietnam change in the late 1980s?', a: 'It opened up its markets', w: ['It moved to Hawaii', 'It banned rice', 'It became an island'], h: ['It ended all foreign trade', 'It joined with China', 'It went back to French rule'], why: 'Japanese and European companies came in.', page: 877 }
    ] }
  ],
  core: { name: 'The Wire Engine', topic: 'East Asia today', attack: 'The wire engine is winding up', qs: [
    { q: 'How was Korea split after World War II?', a: 'Soviet north and American south', w: ['Cats and dogs', 'Left socks and right socks', 'Sweet and sour'], h: ['Chinese north and Japanese south', 'British east and French west', 'It was not split until 1990'], why: 'Each side built its own government in 1948.', page: 851 },
    { q: 'Which places boomed along the Pacific Rim?', a: 'South Korea, Taiwan and Singapore', w: ['Atlantis and Lemuria', 'The North Pole', 'Three tiny sandbars'], h: ['North Korea, Laos and Burma', 'India, Pakistan and Nepal', 'Mongolia and Manchuria'], why: 'They grew by selling factory goods abroad.', page: 859 },
    { q: 'What happened to Hong Kong in 1997?', a: 'Britain gave it back to China', w: ['It floated away', 'It became a theme park', 'It was sold on a website'], h: ['It became independent', 'It joined Taiwan', 'Japan bought it'], why: 'China promised to respect its free market and rights.', page: 860 },
    { q: 'What was the government like in Singapore?', a: 'Strict, but the economy did very well', w: ['Run by parrots', 'Hidden in a cave', 'Closed on weekends'], h: ['Free, but the economy collapsed', 'Communist and very poor', 'A French colony'], why: 'Lee Kuan Yew led it for about 30 years.', page: 859 },
    { q: 'What did China do in 1955 and 1958?', a: 'It bombarded two islands held by Taiwan', w: ['It threw a beach party', 'It hid the islands', 'It built a sandcastle'], h: ['It captured all of Taiwan', 'It gave the islands to Japan', 'It joined the United Nations force'], why: 'Later both sides agreed: shells only every other day.', page: 853 },
    { q: 'What did Mao mean by "half of the heavens"?', a: 'Women matter as much as men', w: ['Half the sky was missing', 'The Moon was cut in two', 'It rained half the time'], h: ['China should rule half of Asia', 'Farmers owned half the land', 'Religion was half of life'], why: 'He said women "hold up half of the heavens."', page: 868 },
    { q: 'What was China\'s economy like by the 2000s?', a: 'The second largest in the world', w: ['Powered by hamsters', 'Paid in noodles', 'Lost in the mail'], h: ['Smaller than Vietnam\'s', 'Closed to all outsiders', 'Based only on farming'], why: 'It grew by about 10 percent a year.', page: 870 }
  ] }
};
