// Chapter 24 learning minigames. Facts from Stearns, World Civilizations, ch 24,
// "A Second Global Conflict and the End of the European World Order".
export const LEARN = {
  // The Shadow Speaker: Indonesia between two empires. The story lines and reasons are in party/wayang-rules.js (textbook PDF pages 740 to 760).
  wayang: {
    party: 'wayang', mode: 'wayang', goal: 'Bring out the right shadow, and fool the officer',
    teach: [
      { h: 'Islands ruled from far away', t: 'Indonesia is a chain of islands in Southeast Asia. For centuries the Dutch, from a small country in Europe, ruled it. They took its riches and looked down on its people.',
        facts: [['The Dutch', 'People of the Netherlands, in Europe.'], ['Java  (JAH-vuh)', 'Indonesia\'s most crowded island.']] },
      { h: 'A new ruler in a few weeks', t: 'Late in 1941 Japan attacked, and in a few weeks the Dutch were beaten. Many fled. Others were marched to prison camps. People saw that their old rulers were not so strong. Japan said it had come as a fellow Asian, to set everyone free.',
        facts: [['1942', 'Japan rules Indonesia.']] },
      { h: 'Not free at all', t: 'The new ruler was even harsher. It needed food and oil for its war, and it forced people to work. It also used well known leaders to win over the crowds. One of them was Sukarno.',
        facts: [['Romusha  (ROH-moo-shah)', 'The forced work for Japan.'], ['Sukarno  (soo-KAR-no)', 'A great speaker who wanted a free Indonesia.']] },
      { h: 'The secret in the shadows', t: 'Officers followed Sukarno everywhere. So he filled his speeches with tales from the shadow puppet plays, and in them he mocked Japan as a cruel king. The crowd understood. The officers did not. Then submarines sank Japan\'s supply ships, and by 1945 it was losing. The Dutch hoped to come back.',
        facts: [['Wayang  (WAH-yahng)', 'Indonesia\'s shadow puppet plays.']] },
    ],
    learn: [
      'Japan beat the Dutch in Indonesia in a few weeks in 1942. That broke the idea that Europeans could not be beaten',
      'Japan promised freedom, but it took food and oil and forced people to work',
      'Sukarno used shadow puppet stories to stir up the crowds without his guards understanding',
      'In 1945, with Japan beaten, he declared Indonesia free. The Dutch fought to get it back until 1949, and lost',
    ],
  },

  zones: {
    party: 'press',
    // The textbook says 1956 for Austria (page 717); most books say 1955. "Mid-1950s" is right for both.
    teach: [
      { h: 'Three leaders, one war', t: 'By 1943 the Second World War had raged for four years. Three big countries fought Germany together. People called them the Allies. Their leaders met to plan the end of the war.', facts: [['Roosevelt and Churchill', 'led the United States and Britain'], ['Stalin', 'ruled the Soviet Union (Russia and its neighbors)']] },
      { h: 'Three meetings', t: 'They wanted a better peace than the angry one after the First World War.', facts: [['Tehran, 1943', 'in Iran: plan a landing in France'], ['Yalta, early 1945', 'by the Black Sea: get help against Japan'], ['Potsdam, July 1945', 'near Berlin: draw new borders']] },
      { h: 'Friends no longer', t: 'Soviet armies now stood in Eastern Europe, and Stalin wanted to stay in charge there. Britain and the United States did not. This quarrel grew into the Cold War.', facts: [['Zone', 'a part of a country run by foreign soldiers'], ['Neutral', 'taking no side'], ['Veto', 'the right to say no and stop a plan']] },
    ],
    mode: 'match',
    goal: 'Match each meeting or leader to what they wanted or agreed',
    left: 'Meeting or leader',
    right: 'Wanted or agreed',
    count: 5,
    rounds: 2,
    pairs: [
      { a: 'Tehran, 1943', b: 'A new front in France', why: 'The three leaders agreed to land armies in France, so that Germany had to fight on two sides at once.' },
      { a: 'Yalta, 1945', b: 'Soviets to fight Japan', why: 'Stalin promised to join the war against Japan. In return he was promised land: Manchuria (north China) and northern islands of Japan.' },
      { a: 'Potsdam, 1945', b: 'Poland moved west', why: 'The Soviet Union kept most of eastern Poland. To make up for it, Poland got a piece of eastern Germany.' },
      { a: 'Franklin Roosevelt', b: 'A new United Nations', why: 'The U.S. President wanted a club of all countries that would settle quarrels by talking, not by war.' },
      { a: 'Winston Churchill', b: 'A free Eastern Europe', why: 'Britain\'s leader feared that Stalin would control Poland and its neighbors. He wanted them free to vote.' },
      { a: 'Joseph Stalin', b: 'Safe western borders', why: 'Germany had invaded and killed millions of Soviet people. The Soviet leader wanted friendly countries along his border.' },
      { a: 'Atlantic Charter, 1941', b: 'Choose your own rulers', why: 'In this promise Britain and the United States said that all people may choose their own government.' },
      { a: 'Germany after the war', b: 'Four zones of occupation', why: 'The winners cut Germany into four parts, run by the United States, Britain, the Soviet Union and France.' },
      { a: 'Austria after the war', b: 'Divided, then neutral', why: 'The winners split Austria too. In the mid-1950s it became one free country, after it promised to take no side.' },
      { a: 'United Nations', b: 'Big powers hold a veto', why: 'Five great powers sit in its Security Council for good. Each can say no and stop a decision: that is a veto.' },
    ],
    learn: [
      'Tehran planned the landings in France',
      'Yalta traded Soviet help against Japan for gains in Asia',
      'At Potsdam, Poland lost land in the east and gained some of Germany',
    ],
  },

  quit: {
    mode: 'order',
    goal: 'Put each chain in order, first step first',
    rounds: 2,
    chains: [
      {
        title: 'India\'s road to freedom',
        steps: [
          { t: 'The Cripps talks collapse', why: 'In early 1942 a British mission failed to win Congress support for the war.' },
          { t: 'Quit India begins', why: 'In summer 1942 Congress called on Britain to leave India at once.' },
          { t: 'Leaders go to prison', why: 'Britain arrested Gandhi, Nehru and others for most of the war.' },
          { t: 'Labour wins in Britain', why: 'The 1945 election brought a government ready to deal with India.' },
          { t: 'India and Pakistan are free', why: 'Britain handed over power in the summer of 1947.' },
          { t: 'Gandhi is shot', why: 'A Hindu fanatic killed Gandhi in January 1948.' },
        ],
      },
      {
        title: 'Why India was split',
        steps: [
          { t: 'The League backs the war', why: 'Jinnah\'s Muslim League supported Britain to win a hearing.' },
          { t: 'Fear of a Hindu majority', why: 'The League warned Muslims would face discrimination in one India.' },
          { t: 'Rioting spreads', why: 'Fighting between communities broke out across India.' },
          { t: 'Leaders accept partition', why: 'Congress agreed two nations were the only way to avoid a bloodbath.' },
          { t: 'Millions flee their homes', why: 'Perhaps 10 million crossed the new borders, and many were killed.' },
        ],
      },
    ],
    learn: [
      'Quit India began in 1942 and its leaders were jailed',
      'Partition made a secular India and a Muslim Pakistan in 1947',
      'Burma and Ceylon soon won freedom peacefully',
    ],
  },

  roads: {
    mode: 'sort',
    goal: 'Did freedom come by war or by talks?',
    bins: ['Settlers, war', 'Few settlers, talks'],
    count: 10,
    items: [
      { t: 'Kenya', b: 0, why: 'White settlers blocked reform and revolt broke out in the 1950s.' },
      { t: 'Algeria', b: 0, why: 'Over a million settlers lived there and the FLN fought a long war.' },
      { t: 'Land and Freedom Army', b: 0, why: 'Kenyans who took to the forests, called Mau Mau by the British.' },
      { t: 'The FLN', b: 0, why: 'Algeria\'s independence fighters waged a guerrilla war.' },
      { t: 'The OAS', b: 0, why: 'A settler group that used terror and nearly killed de Gaulle.' },
      { t: 'Settlers topple Paris', b: 0, why: 'Algeria\'s settlers helped bring down the French government in 1958.' },
      { t: 'Gold Coast', b: 1, why: 'Mass rallies and elections led to freedom as Ghana in 1957.' },
      { t: 'Kwame Nkrumah', b: 1, why: 'He won with boycotts, rallies and votes, not with guns.' },
      { t: 'Convention People\'s Party', b: 1, why: 'Nkrumah\'s mass party in the Gold Coast.' },
      { t: 'Senghor in Senegal', b: 1, why: 'Senegal\'s leader won reforms through talks with France.' },
      { t: 'Houphouet-Boigny', b: 1, why: 'Ivory Coast\'s leader talked with France and kept close ties.' },
      { t: 'French West Africa', b: 1, why: 'France took a gentler line there and every colony was free by 1960.' },
    ],
    learn: [
      'Where few settlers lived, freedom mostly came by talks',
      'Where many settlers held the land, it came by war',
      'Ghana led the way to freedom in Africa in 1957',
    ],
  },
  // The Battle of Britain: a night dogfight over London. The raids are in party/britain-raids.js.
  britain: {
    party: 'britain',
    mode: 'britain',
    goal: 'Keep London standing until morning',
    asks: [
      { head: 'London, 1940', fact: 'Nazi Germany sends its air force against Britain', ask: 'Who is bombing London?', yes: 'Nazi Germany', no: 'The Soviet Union' },
      { head: 'The prime minister', fact: 'Winston Churchill leads Britain', ask: 'Who leads Britain?', yes: 'Winston Churchill', no: 'Franklin Roosevelt' },
      { head: 'A new invention', fact: 'Radar tracks the German planes', ask: 'How can you see them coming?', yes: 'Radar', no: 'Spies in Berlin' },
      { head: 'What Hitler wants', fact: 'He must win the sky before he can invade', ask: 'Why does Hitler need the sky?', yes: 'To invade Britain', no: 'To reach America' },
      { head: 'The people of London', fact: 'The bombing seems to make them even braver', ask: 'What did bombing do to their spirit?', yes: 'Made it stronger', no: 'Broke it' },
    ],
    learn: [
      'By 1940 Britain was the last Western democracy in Europe holding out against Nazi Germany',
      'A smaller British air force won the Battle of Britain, helped by Winston Churchill\'s leadership, radar and the people\'s high spirits',
      'Without control of the sky, Hitler had to give up his plan to invade Britain',
    ],
  },
};
