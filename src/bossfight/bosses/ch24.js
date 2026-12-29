// Chapter 24: The Axis of Aggression. Stearns 8th ed., pages 699 to 729.
// Question fields are explained in ch3.js. Nkrumah is said ehn-KROO-muh, Vichy is said VEE-shee.
// The Holocaust, Nanjing and the atomic bombs are left to the lessons: they do not belong in a quiz fight.

export default {
  id: 'ch24-second-world-war',
  name: 'The Axis of Aggression',
  art: 'axis',
  line: 'World War II: the Axis won fast at first, then ran out of strength.',
  rule: 'The Blitz and the Fleet tire out. Every attack costs them strength.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The great guns droop and the fortress goes dark.',
  lost: 'The fortress still stands. Try again!',
  parts: [
    { id: 'panzer', name: 'The Blitz', gone: 'The tank runs dry and stops!', topic: 'War in Europe', attack: 'The tank is swinging its gun around', sails: 4, qs: [
      { q: 'What does blitzkrieg mean?', a: 'Lightning war', w: ['Cheese sandwich', 'Loud sneeze', 'Fast food'], h: ['Total war', 'Trench war', 'War at sea'], why: 'Tanks, trucks and planes struck fast together.', page: 708 },
      { q: 'What began World War II in Europe?', a: 'Germany invaded Poland', w: ['A dropped ice cream', 'A bad chess game', 'A noisy neighbor'], h: ['Germany invaded Belgium', 'Italy invaded Ethiopia', 'An archduke was shot'], why: 'It happened on September 1, 1939.', page: 706 },
      { q: 'With whom did Hitler sign a pact in 1939?', a: 'Stalin', w: ['Dracula', 'Darth Vader', 'The Joker'], h: ['Churchill', 'Roosevelt', 'De Gaulle'], why: 'They agreed not to fight, and split up Poland.', page: 706 },
      { q: 'What was Vichy?', a: 'A Nazi-backed government in France', w: ['A fizzy drink', 'A fancy hat', 'A dance step'], h: ['A British air base', 'A French resistance army', 'A German secret weapon'], why: 'It ran the south after France fell in 1940.', page: 709 },
      { q: 'What helped Britain win the Battle of Britain?', a: 'Radar', w: ['Umbrellas', 'Extra strong tea', 'A wizard school'], h: ['Submarines', 'Poison gas', 'The atomic bomb'], why: 'It showed where German planes were coming from.', page: 709 },
      { q: 'Which battle turned the war in the east?', a: 'Stalingrad', w: ['Endor', 'Pillow Fort', 'Mount Doom'], h: ['Midway', 'The Bulge', 'The Marne'], why: 'A whole German army was destroyed there.', page: 710 },
      { q: 'Where did the Allies land in June 1944?', a: 'Normandy', w: ['Narnia', 'Legoland', 'The Moon'], h: ['Gallipoli', 'Singapore', 'Okinawa'], why: 'From there they pushed on to free France.', page: 712 }
    ] },
    { id: 'carrier', name: 'The Fleet', gone: 'The great ship sinks away!', topic: 'War in the Pacific', attack: 'The carrier is opening fire', sails: 4, qs: [
      { q: 'What did Japan attack in December 1941?', a: 'Pearl Harbor', w: ['Pearl\'s bakery', 'A fish market', 'Skull Island'], h: ['San Francisco', 'Midway Island', 'The Panama Canal'], why: 'It brought the United States into the war.', page: 712 },
      { q: 'What did Japan invade in 1937?', a: 'China', w: ['Candy Land', 'Jurassic Park', 'The North Pole'], h: ['Korea', 'Hawaii', 'Australia'], why: 'Asia was at war two years before Europe was.', page: 705 },
      { q: 'Which three nations were the Axis powers?', a: 'Germany, Italy and Japan', w: ['Salt, pepper and ketchup', 'Larry, Curly and Moe', 'Fire, water and grass'], h: ['Germany, Russia and Italy', 'Japan, China and Korea', 'Britain, France and Russia'], why: 'They signed the Tripartite Pact in 1940.', page: 706 },
      { q: 'Which 1942 battle was a big U.S. win at sea?', a: 'Midway', w: ['Rubber Duck Bay', 'Bikini Bottom', 'Splash Mountain'], h: ['Pearl Harbor', 'Jutland', 'Trafalgar'], why: 'Japan lost much of its powerful carrier force.', page: 714 },
      { q: 'Why did Japan want Southeast Asia?', a: 'For its oil and food', w: ['For the beaches', 'For the fruit smoothies', 'For a holiday home'], h: ['To reach the Suez Canal', 'To spread communism', 'To free the Philippines'], why: 'Its own islands were short of raw materials.', page: 714 },
      { q: 'What did Japan\'s early wins show colonized people?', a: 'Europeans could be beaten', w: ['Boats can float', 'Water is wet', 'Rice is tasty'], h: ['Empires last forever', 'Britain would protect them', 'Japan would set them free'], why: 'The fall of Singapore was a great shock.', page: 719 },
      { q: 'What cut Japan off from its supplies?', a: 'American submarines', w: ['A giant octopus', 'A traffic jam', 'Pirates with parrots'], h: ['A Soviet blockade', 'A Chinese navy', 'German U-boats'], why: 'They sank much of the food and fuel on its way.', page: 714 }
    ] },
    { id: 'empire', name: 'The Old Empires', gone: 'The colonial guards pack up and leave!', topic: 'Colonies break free', attack: 'The colonial guards are taking aim', qs: [
      { q: 'What two nations did British India become?', a: 'India and Pakistan', w: ['Salt and Pepper', 'Curry and Rice', 'Tom and Jerry'], h: ['India and Burma', 'India and Nepal', 'Pakistan and Ceylon'], why: 'The split came in the summer of 1947.', page: 720 },
      { q: 'What was the Quit India movement?', a: 'Mass protest to end British rule', w: ['A travel agency', 'A lazy vacation', 'A cricket team'], h: ['A plan to move Muslims out', 'A British plan to leave', 'A strike by the army'], why: 'Britain answered it with mass arrests.', page: 719 },
      { q: 'Who led the Muslim League?', a: 'Muhammad Ali Jinnah', w: ['Aladdin', 'A cricket umpire', 'Sherlock Holmes'], h: ['Jawaharlal Nehru', 'Mohandas Gandhi', 'Stafford Cripps'], why: 'He became Pakistan\'s first president.', page: 720 },
      { q: 'Who led Ghana to independence?', a: 'Kwame Nkrumah', w: ['Black Panther', 'Mufasa', 'Superman'], h: ['Jomo Kenyatta', 'Leopold Senghor', 'Charles de Gaulle'], why: 'He used rallies and boycotts to win in 1957.', page: 723 },
      { q: 'Why was freedom harder in Kenya and Algeria?', a: 'Settlers fought to stay in control', w: ['They lost the paperwork', 'The clocks were wrong', 'It rained all year'], h: ['Nobody there wanted it', 'They had no leaders', 'The UN said no'], why: 'Many Europeans there had made it their home.', page: 723 },
      { q: 'What was the FLN?', a: 'Algeria\'s independence fighters', w: ['A TV channel', 'A flower shop', 'A fishing club'], h: ['The French settlers\' army', 'Kenya\'s main party', 'Ghana\'s first parliament'], why: 'They fought France, and Algeria was free in 1962.', page: 724 },
      { q: 'What was apartheid?', a: 'Strict racial segregation', w: ['A flat to rent', 'A board game', 'A kind of dance'], h: ['A plan for shared rule', 'A war between settlers', 'A tax on gold mines'], why: 'It ruled life in South Africa after 1948.', page: 726 }
    ] }
  ],
  core: { name: 'The Iron Fortress', topic: 'After the war', attack: 'The fortress guns are firing', qs: [
    { q: 'What replaced the League of Nations?', a: 'The United Nations', w: ['The League of Legends', 'The X-Men', 'A group chat'], h: ['The Axis powers', 'The Comintern', 'The Triple Entente'], why: 'This time the United States joined.', page: 716 },
    { q: 'Where did the Big Three meet in early 1945?', a: 'Yalta', w: ['A pizza place', 'The Bat Cave', 'Hogwarts'], h: ['Versailles', 'Munich', 'Geneva'], why: 'They planned to split Germany into four zones.', page: 717 },
    { q: 'What did the Atlantic Charter say?', a: 'People may choose their government', w: ['No running by the pool', 'Fish have rights too', 'Boats must be blue'], h: ['Colonies must obey', 'The Allies may keep new land', 'Germany must pay the most'], why: 'It gave hope to people under colonial rule.', page: 719 },
    { q: 'What happened to Korea after the war?', a: 'It was split into two zones', w: ['It floated away', 'It became a theme park', 'It was sold online'], h: ['It joined China', 'It stayed part of Japan', 'It became a U.S. state'], why: 'The Soviets held one side, the U.S. the other.', page: 718 },
    { q: 'What did the UN approve for Palestine?', a: 'An Arab state and a Jewish state', w: ['A giant sandbox', 'A new flavor of hummus', 'A camel race'], h: ['Rule by Egypt', 'A return to British rule', 'One state with no borders'], why: 'War followed, and many Palestinians became refugees.', page: 727 },
    { q: 'What was the Cold War?', a: 'A long U.S. and Soviet standoff', w: ['A snowball fight', 'A broken heater', 'An ice hockey final'], h: ['A war fought in Russia\'s winter', 'A fight over Antarctica', 'A war of Britain and France'], why: 'The two never fought each other directly.', page: 717 },
    { q: 'Why did Europe\'s empires fall after the war?', a: 'The war drained their strength', w: ['They lost the map', 'They overslept', 'They forgot the password'], h: ['The Axis took them for good', 'The UN bought them', 'They ran out of settlers'], why: 'Colonized people were also ready to fight back.', page: 719 }
  ] }
};
