// Chapter 18: The Iron Leviathan. Stearns 8th ed., pages 488 to 512.
// Question fields are explained in ch3.js.

export default {
  id: 'ch18-industrialization-imperialism',
  name: 'The Iron Leviathan',
  art: 'leviathan',
  line: 'A warship of iron and steam, built to take the world.',
  rule: 'Big guns load slowly. They take 2 rounds, then cost 2 hearts. Hit the glowing part in time.',
  every: 2,
  dmg: 2,
  mendAfter: 0,
  won: 'The iron ship goes dark and drifts away.',
  lost: 'The iron ship steams on. Try again!',
  parts: [
    { id: 'fort', name: 'The Company Fort', gone: 'The fort falls!', topic: 'The British in India', attack: 'The fort is loading its cannon', qs: [
      { q: 'Which battle gave the British control of Bengal in 1757?', a: 'Plassey', w: ['Waterloo', 'Gettysburg', 'The Battle of the Bands'], h: ['Isandlwana', 'Omdurman', 'Delhi'], why: 'Bribed allies left the ruler of Bengal alone.', page: 493 },
      { q: 'Who led the British at Plassey?', a: 'Robert Clive', w: ['Robin Hood', 'James Bond', 'Napoleon'], h: ['Cecil Rhodes', 'Charles Napier', 'Thomas Macaulay'], why: 'He paid off the enemy\'s chief general first.', page: 493 },
      { q: 'What were sepoys?', a: 'Indian troops serving the British', w: ['Spicy snacks', 'Small sailboats', 'Tea merchants'], h: ['British officers in India', 'Princes who fought the British', 'Tax collectors in Java'], why: 'They outnumbered British soldiers about five to one.', page: 494 },
      { q: 'What set off the great rebellion of 1857?', a: 'Rifle cartridges greased with animal fat', w: ['A cricket match', 'Cold tea', 'A lost elephant'], h: ['A new tax on salt', 'The ban on sati', 'The loss of Bengal'], why: 'Cow and pig fat offended Hindus and Muslims.', page: 499 },
      { q: 'What did the British outlaw in the 1830s?', a: 'Sati, the burning of widows', w: ['Curry', 'Kite flying', 'Monsoons'], h: ['English schools', 'The caste system', 'Hindu temples'], why: 'Ram Mohan Roy and other Indian leaders helped.', page: 498 },
      { q: 'What began in India in 1885?', a: 'The Indian National Congress', w: ['Bollywood', 'The World Cup', 'The Space Race'], h: ['The East India Company', 'The Mughal Empire', 'The Great Mutiny'], why: 'It grew into the movement for independence.', page: 500 },
      { q: 'What did Macaulay want Indian schools to teach?', a: 'English learning and manners', w: ['Juggling', 'Pirate songs', 'Snake charming'], h: ['Hindu scripture', 'Islamic law', 'Farming only'], why: 'He looked down on all the writings of Asia.', page: 498 }
    ] },
    { id: 'gun', name: 'The Machine Gun', gone: 'The gun falls apart!', topic: 'Africa divided', attack: 'The gun crew is loading a new belt', qs: [
      { q: 'Who beat the British at Isandlwana in 1879?', a: 'The Zulus', w: ['The Vikings', 'The Aztecs', 'The penguins'], h: ['The Boers', 'The Xhosa', 'The Germans'], why: 'Over 20,000 Zulu soldiers surrounded the camp.', page: 488 },
      { q: 'Who built the powerful Zulu kingdom?', a: 'Shaka', w: ['Shakespeare', 'Simba', 'Cleopatra'], h: ['Cetshwayo', 'Samory', 'Cecil Rhodes'], why: 'He built it in the early 1800s, in Natal.', page: 488 },
      { q: 'Which African country stayed independent?', a: 'Ethiopia', w: ['Atlantis', 'Wakanda', 'Brazil'], h: ['Algeria', 'Kenya', 'The Congo'], why: 'Almost all the rest of Africa was divided up.', page: 490 },
      { q: 'Who were the Boers?', a: 'Settlers of Dutch descent', w: ['People who tell dull stories', 'Wild pigs', 'Drill makers'], h: ['British gold miners', 'Zulu soldiers', 'French missionaries'], why: 'Boer means farmer.', page: 510 },
      { q: 'What was the Great Trek?', a: 'Boers leaving British rule for inland', w: ['A space adventure', 'A fun run', 'A school trip'], h: ['Zulus marching on Cape Town', 'Britain\'s march on Ulundi', 'Miners rushing to the coast'], why: 'They wanted to escape British rule.', page: 510 },
      { q: 'What drew the British into the Boer Republics?', a: 'Diamonds and gold', w: ['Free pizza', 'Good surfing', 'Lost socks'], h: ['Cotton and tea', 'Ivory and slaves', 'Oil and rubber'], why: 'Diamonds came first, in 1867. Gold came in 1885.', page: 511 },
      { q: 'Whose private colony was the Congo?', a: 'King Leopold II of Belgium', w: ['Santa Claus', 'King Kong', 'Captain Hook'], h: ['Cecil Rhodes of Britain', 'Napoleon III of France', 'The German emperor'], why: 'His cruel forced labor caused a world scandal.', page: 508 }
    ] },
    { id: 'boats', name: 'The Landing Boats', gone: 'The boats turn back!', topic: 'The Pacific islands', attack: 'The boats are rowing for the beach', qs: [
      { q: 'Who are the Maori?', a: 'The first people of New Zealand', w: ['Italian chefs', 'A rock band', 'Sea monsters'], h: ['The first people of Hawaii', 'British settlers in New Zealand', 'Traders from Java'], why: 'They came close to dying out, but recovered.', page: 512 },
      { q: 'What killed the most people on the Pacific islands?', a: 'New diseases', w: ['Boredom', 'Coconuts', 'Sharks'], h: ['Volcanoes', 'Famine', 'Slave raids'], why: 'They had no protection against outside illness.', page: 511 },
      { q: 'What made Maori wars far deadlier?', a: 'European firearms', w: ['Surfboards', 'Ukuleles', 'Bigger hats'], h: ['War horses', 'Steel swords', 'Steamships'], why: 'The Maori traded wood and food for them.', page: 512 },
      { q: 'How did the Maori later defend their land?', a: 'With European laws', w: ['With a giant wall', 'By hiding it', 'With trained sheep'], h: ['With help from France', 'By moving to Australia', 'With machine guns'], why: 'They used the settlers\' own courts and politics.', page: 512 },
      { q: 'Which two island groups were hit hard by settlers?', a: 'New Zealand and Hawaii', w: ['Mars and Venus', 'Iceland and Ireland', 'Legoland and Disneyland'], h: ['Java and Sumatra', 'Cuba and Puerto Rico', 'Japan and Taiwan'], why: 'Both cultures nearly broke, then rebounded.', page: 512 },
      { q: 'What is a settlement colony?', a: 'A place many Europeans moved to for good', w: ['A camp for ants', 'A holiday resort', 'A town on the moon'], h: ['A colony ruled by a few officials', 'A port used only for trade', 'A land ruled by its own king'], why: 'Australia and Canada are two examples.', page: 504 },
      { q: 'What did settlers and islanders fight over most?', a: 'Land', w: ['Board games', 'The weather', 'Parking'], h: ['Slaves', 'Gold mines', 'Trade with China'], why: 'Settlers took the most fertile parts.', page: 512 }
    ] }
  ],
  core: { name: 'The Iron Leviathan', topic: 'Put it together', qs: [
    { q: 'Why did Europe grab so many colonies after 1870?', a: 'Rivalry, raw materials and markets', w: ['It was bored', 'It lost its map', 'To find better beaches'], h: ['Fear of Muslim empires', 'To end poverty overseas', 'Its own people had died out'], why: 'Each nation feared the others would get ahead.', page: 500 },
    { q: 'What gave Europe\'s armies such an edge?', a: 'Machine guns, railroads and steamships', w: ['Louder trumpets', 'Magic spells', 'Better sandwiches'], h: ['Much larger armies', 'Better knowledge of the land', 'War elephants'], why: 'Industry made its wars very lopsided.', page: 501 },
    { q: 'What opened in 1869 and sped ships to Asia?', a: 'The Suez Canal', w: ['The first airport', 'A water park', 'The Channel Tunnel'], h: ['The Panama Canal', 'The Cape railroad', 'The port of Batavia'], why: 'Steam then replaced the sail.', page: 501 },
    { q: 'Who made up most of the armies that took colonies?', a: 'Soldiers from Africa and Asia', w: ['Robots', 'Knights in armor', 'Pirates'], h: ['Soldiers from Europe', 'Settlers from Australia', 'American volunteers'], why: 'Colonized peoples were recruited to conquer others.', page: 502 },
    { q: 'What were colonies made to produce?', a: 'Raw materials for Europe', w: ['Video games', 'Snow', 'Fine Swiss watches'], h: ['Finished goods for Europe', 'Food only for themselves', 'Steel for railroads'], why: 'Rubber, palm oil and cocoa were shipped away.', page: 508 },
    { q: 'What idea was used to excuse colonial rule?', a: 'White racial supremacy', w: ['Finders keepers', 'The Force', 'Beginner\'s luck'], h: ['The equality of nations', 'The rights of man', 'Religious freedom'], why: 'It was false, and was passed off as science.', page: 507 },
    { q: 'What was Java\'s place in the Dutch empire?', a: 'It was the center', w: ['It sold the coffee machines', 'It was a prison', 'It was a rumor'], h: ['It was lost to France early', 'It was a small fishing port', 'It was ruled from India'], why: 'The Dutch won it by stepping into wars over the throne.', page: 492 }
  ] }
};
