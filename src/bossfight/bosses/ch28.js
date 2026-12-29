// Chapter 28: The Border Drawer. Stearns 8th ed., pages 815 to 845.
// Question fields are explained in ch3.js. Nehru is said NAY-roo, Khomeini is said ko-MAY-nee, Nkrumah is said n-KROO-mah.
// The Border Drawer is a machine, not a people. The silly answers never joke about apartheid, famine or war dead.

export default {
  id: 'ch28-era-of-independence',
  name: 'The Border Drawer',
  art: 'drawer',
  line: 'Empires drew the borders. New nations had to live inside them.',
  rule: 'Borders left alone harden. A part nobody hits for three rounds heals a little.',
  every: 1,
  dmg: 1,
  mendAfter: 3,
  won: 'The pen runs dry, and new nations write their own futures.',
  lost: 'The Border Drawer keeps drawing. Try again!',
  parts: [
    { id: 'gate', name: 'South Asia', gone: 'The striped gate falls down!', topic: 'India and Pakistan', attack: 'The striped gate is swinging up', qs: [
      { q: 'Who was India\'s first prime minister?', a: 'Jawaharlal Nehru', w: ['A Bengal tiger', 'Aladdin', 'A cricket umpire'], h: ['Mohandas Gandhi', 'Rajiv Gandhi', 'Benazir Bhutto'], why: 'He governed India after independence in 1947.', page: 826 },
      { q: 'What happened to British India in 1947?', a: 'It split into India and Pakistan', w: ['It moved to the Moon', 'It turned into a park', 'It sank into the sea'], h: ['It became one large nation', 'It joined the Soviet bloc', 'It split into ten kingdoms'], why: 'Pakistan was mostly Muslim, and the split was violent.', page: 819 },
      { q: 'Which nation broke away from Pakistan?', a: 'Bangladesh', w: ['Atlantis', 'Narnia', 'Iceland'], h: ['Sri Lanka', 'Nepal', 'Burma'], why: 'It had been East Pakistan until 1972.', page: 820 },
      { q: 'What was the Green Revolution?', a: 'Better seeds, fertilizer and watering', w: ['Everyone wore green', 'A revolt led by frogs', 'A big paint sale'], h: ['A revolt by poor farmers', 'A ban on cutting down trees', 'A party that led India'], why: 'It raised harvests, but helped richer farmers most.', page: 837 },
      { q: 'What sets India apart from many new nations?', a: 'It stayed a democracy', w: ['It has no weather', 'It is made of cheese', 'It is always asleep'], h: ['It was ruled by its army', 'It had no poverty', 'It stayed a colony'], why: 'It is the world\'s largest working democracy.', page: 837 },
      { q: 'Who was Indira Gandhi\'s father?', a: 'Jawaharlal Nehru', w: ['Santa Claus', 'King Kong', 'A famous baker'], h: ['Mohandas Gandhi', 'Muhammad Ali Jinnah', 'The last British governor'], why: 'She led India for most of 1966 to 1984.', page: 816 },
      { q: 'What do India and Pakistan both claim?', a: 'The land of Kashmir', w: ['The best curry', 'The North Pole', 'The color blue'], h: ['The city of Delhi', 'The island of Sri Lanka', 'The Suez Canal'], why: 'The argument was never settled.', page: 818 }
    ] },
    { id: 'pump', name: 'The Middle East', gone: 'The oil pump creaks to a stop!', topic: 'Egypt and Iran', attack: 'The oil pump is speeding up', qs: [
      { q: 'What is OPEC?', a: 'A group of oil-selling countries', w: ['A brand of socks', 'A singing octopus', 'A board game'], h: ['An army of Arab states', 'A bank for new nations', 'A treaty with Israel'], why: 'It was formed in 1960.', page: 817 },
      { q: 'How did Nasser\'s group take over Egypt?', a: 'An army coup in 1952', w: ['A game of chess', 'A camel race', 'A magic lamp'], h: ['A vote in 1952', 'A British invasion', 'A religious revolution'], why: 'His group was called the Free Officers.', page: 833 },
      { q: 'What did Nasser win back in 1956?', a: 'The Suez Canal zone', w: ['His lucky hat', 'The Great Sphinx\'s nose', 'A lost sandwich'], h: ['The city of Tehran', 'The oil fields of Iraq', 'The land of Kashmir'], why: 'Britain and France had to leave.', page: 836 },
      { q: 'What did the Aswan Dam do to farmland?', a: 'It kept rich river silt away', w: ['It turned it into candy', 'It painted it purple', 'It made it bouncy'], h: ['It made all of it richer', 'It buried it in salt', 'It gave it to the British'], why: 'Lower Nile fields became less fertile.', page: 836 },
      { q: 'How did Sadat change Egypt?', a: 'He turned to the West and made peace', w: ['He moved the pyramids', 'He banned sand', 'He put wheels on it'], h: ['He joined the Soviet bloc', 'He brought back the king', 'He took over all businesses'], why: 'He ended Egypt\'s costly conflict with Israel.', page: 836 },
      { q: 'Who led Iran\'s revolution in 1979?', a: 'The Ayatollah Khomeini', w: ['A flying carpet', 'Sinbad the Sailor', 'A rock band'], h: ['Shah Muhammad Reza', 'Saddam Hussein', 'Hosni Mubarak'], why: 'He built a government based on Islamic law.', page: 839 },
      { q: 'How did the shah get back his throne in 1953?', a: 'A coup planned by the U.S.', w: ['He asked nicely', 'He won it in a raffle', 'He found it in the attic'], h: ['A free election', 'An army from Egypt', 'A vote by religious leaders'], why: 'The U.S. wanted to protect its access to oil.', page: 839 }
    ] },
    { id: 'truck', name: 'Minority Rule', gone: 'The armored truck breaks down!', topic: 'New Africa', attack: 'The armored truck is revving up', qs: [
      { q: 'What was apartheid?', a: 'Laws forcing the races apart', w: ['A kind of music', 'A type of weather', 'A sports league'], h: ['A plan for shared rule', 'A trade deal with Britain', 'A union of new nations'], why: 'It kept a white minority in power in South Africa.', page: 841 },
      { q: 'Who was South Africa\'s first black president?', a: 'Nelson Mandela', w: ['Julius Caesar', 'Napoleon', 'Christopher Columbus'], h: ['F. W. de Klerk', 'Steve Biko', 'Kwame Nkrumah'], why: 'He was elected in 1994 after many years in prison.', page: 842 },
      { q: 'What did F. W. de Klerk do?', a: 'He helped take apartheid apart', w: ['He invented the telephone', 'He sailed around the world', 'He wrote a cookbook'], h: ['He created apartheid', 'He led Ghana to freedom', 'He refused to free Mandela'], why: 'He worked with Mandela to open the way to elections.', page: 842 },
      { q: 'What was the African National Congress?', a: 'A group that fought apartheid', w: ['A soccer team', 'A shipping company', 'A weather station'], h: ['The party that set up apartheid', 'A group of oil sellers', 'Britain\'s colonial office'], why: 'It was banned for decades, then won in 1994.', page: 842 },
      { q: 'Who led Ghana to independence?', a: 'Kwame Nkrumah', w: ['Marco Polo', 'Robin Hood', 'Genghis Khan'], h: ['Nelson Mandela', 'Idi Amin', 'Gamal Abdel Nasser'], why: 'Ghana became independent in 1957.', page: 831 },
      { q: 'What hurt Ghana\'s economy after freedom?', a: 'Falling cocoa prices', w: ['Too much chocolate cake', 'A shortage of balloons', 'A runaway elephant'], h: ['Falling oil prices', 'A war with Nigeria', 'A drought in the gold mines'], why: 'Cocoa was by far its biggest export.', page: 832 },
      { q: 'What did an international boycott do?', a: 'It weakened South Africa\'s economy', w: ['It changed the tides', 'It moved a mountain', 'It ended the rainy season'], h: ['It made apartheid stronger', 'It started a world war', 'It closed the Suez Canal'], why: 'This helped push leaders toward reform.', page: 842 }
    ] }
  ],
  core: { name: 'The Ink Tank', topic: 'New nations', attack: 'The great pen is filling with ink', qs: [
    { q: 'Why were many new borders a problem?', a: 'They put rival groups in one nation', w: ['They were drawn in crayon', 'They were too ticklish', 'They kept moving at night'], h: ['They followed old kingdoms exactly', 'They were chosen by local voters', 'They left out all the cities'], why: 'Europeans had drawn them without much care.', page: 819 },
    { q: 'What is a neocolonial economy?', a: 'Rich nations still control world trade', w: ['A shop for spaceships', 'A piggy bank for kings', 'A market with no doors'], h: ['Colonies still pay taxes to kings', 'Poor nations set all the prices', 'Every nation trades as an equal'], why: 'The political empires ended, but the trade stayed unequal.', page: 828 },
    { q: 'What are "primary products"?', a: 'Crops and minerals sold abroad', w: ['Crayons and glue', 'The first toys ever made', 'Prizes for first place'], h: ['Cars and computers', 'Goods made in big factories', 'Loans from world banks'], why: 'Their prices jump up and down a lot.', page: 828 },
    { q: 'What often ate up new economic gains?', a: 'Fast population growth', w: ['A hungry hippo', 'A giant caterpillar', 'A very big goat'], h: ['A shortage of people', 'Too many factories', 'Low birth rates'], why: 'There were more people to feed and employ each year.', page: 821 },
    { q: 'Why did so many people move to cities?', a: 'To look for jobs', w: ['To see tall pigeons', 'To ride elevators', 'To collect bus tickets'], h: ['To find farmland', 'To join the colonizers', 'To escape factory work'], why: 'Many cities did not have enough jobs for them.', page: 823 },
    { q: 'What is desertification?', a: 'Good land turning into desert', w: ['Eating too much dessert', 'Leaving a party early', 'Building sandcastles'], h: ['Desert turning into farmland', 'People leaving the cities', 'Rivers flooding the land'], why: 'Cutting forests and overgrazing made it worse.', page: 824 },
    { q: 'What is religious revivalism?', a: 'Basing all of life on sacred texts', w: ['Waking up very early', 'Singing in the shower', 'Fixing old bicycles'], h: ['Keeping religion out of government', 'Mixing many religions together', 'Giving up religion for science'], why: 'It grew in several faiths, including Islam and Hinduism.', page: 826 }
  ] }
};
