// Chapter 24 learning minigames. Facts from Stearns, World Civilizations, ch 24,
// "A Second Global Conflict and the End of the European World Order".
export const LEARN = {
  zones: {
    mode: 'match',
    goal: 'Match each meeting or leader to what they wanted or agreed',
    left: 'Meeting or leader',
    right: 'Wanted or agreed',
    count: 5,
    rounds: 2,
    pairs: [
      { a: 'Tehran, 1943', b: 'A new front in France', why: 'The Allies agreed to open a second front by landing in France.' },
      { a: 'Yalta, 1945', b: 'Soviets to fight Japan', why: 'Stalin promised to join the Pacific war for gains in Manchuria and islands.' },
      { a: 'Potsdam, 1945', b: 'Poland moved west', why: 'The Soviets took eastern Poland and Poland gained part of Germany.' },
      { a: 'Franklin Roosevelt', b: 'A new United Nations', why: 'Roosevelt pushed for a new world body to keep the peace.' },
      { a: 'Winston Churchill', b: 'A free Eastern Europe', why: 'Churchill feared Soviet rule over Poland and its neighbors.' },
      { a: 'Joseph Stalin', b: 'Safe western borders', why: 'After huge losses, Stalin wanted friendly states on his border.' },
      { a: 'Atlantic Charter, 1941', b: 'Choose your own rulers', why: 'Britain and the United States said all people may pick their government.' },
      { a: 'Germany after the war', b: 'Four zones of occupation', why: 'The winners split Germany into zones, France got one too.' },
      { a: 'Austria after the war', b: 'Divided, then neutral', why: 'Austria was divided, then united in 1956 on condition of neutrality.' },
      { a: 'United Nations', b: 'Big powers hold a veto', why: 'The great powers on the Security Council could block any action.' },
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
};
