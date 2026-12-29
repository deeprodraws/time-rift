// Chapter 25: The Yellow Dragon. Stearns 8th ed., pages 731 to 750.
// Question fields are explained in ch3.js. The book uses "Yellow Dragon" for the factory smog in China's cities (p. 745).

export default {
  id: 'ch25-globalization',
  name: 'The Yellow Dragon',
  art: 'dragonyard',
  line: 'After World War II, trade, news and smoke all began to cross every border.',
  rule: 'When the Smog hits you, the other parts are repaired. Clear it first!',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The smoke stops and the dragon settles into a stack of boxes.',
  lost: 'The dragon still smokes. Try again!',
  parts: [
    { id: 'crane', name: 'World Trade', gone: 'The great crane folds and falls!', topic: 'Trade and business', attack: 'The crane is swinging a steel box', qs: [
      { q: 'What is a multinational corporation?', a: 'A company working in many countries', w: ['A flag with many colors', 'A very tall sandwich', 'A choir on a boat'], h: ['A company owned by the UN', 'A company run by a king', 'A bank for poor countries'], why: 'They make and sell goods across many borders.', page: 736 },
      { q: 'What did the Bretton Woods meeting create?', a: 'The International Monetary Fund', w: ['A camping club', 'A brand of maple syrup', 'A forest for squirrels'], h: ['The League of Nations', 'The European Union', 'The World Health Organization'], why: 'It was agreed in 1944 to steady the world\'s money.', page: 734 },
      { q: 'What does the World Bank do?', a: 'Lends money to help regions grow', w: ['Keeps the world\'s piggy banks', 'Counts all the coins', 'Sells shiny pens'], h: ['Prints money for every country', 'Sets the price of oil', 'Pays for armies'], why: 'It began by helping countries rebuild after the war.', page: 734 },
      { q: 'What is the World Trade Organization for?', a: 'Lowering barriers to trade', w: ['Trading baseball cards', 'Swapping lunches', 'Judging yard sales'], h: ['Raising taxes on imports', 'Setting one world wage', 'Running every port'], why: 'It joined the older money groups in 1995.', page: 734 },
      { q: 'Why did firms move factories to poorer places?', a: 'Wages were low and rules were loose', w: ['The snacks were better', 'They liked the weather', 'They lost their maps'], h: ['Workers there cost more', 'The UN ordered it', 'Their home countries banned factories'], why: 'Many moved again when wages were lower elsewhere.', page: 736 },
      { q: 'Which countries joined in NAFTA?', a: 'Canada, Mexico and the United States', w: ['Narnia, Oz and Wonderland', 'Three small islands', 'The Moon and Mars'], h: ['Britain, France and Germany', 'China, Japan and Korea', 'Brazil, Chile and Peru'], why: 'It was a free trade deal for North America.', page: 743 },
      { q: 'What happened in Seattle in 1999?', a: 'Crowds protested against the WTO', w: ['It stopped raining forever', 'A coffee cup exploded', 'The fish went on strike'], h: ['The WTO was founded', 'NAFTA was signed', 'The first McDonald\'s opened'], why: 'Union workers and environmentalists marched together.', page: 741 }
    ] },
    { id: 'dish', name: 'World Links', gone: 'The great dish goes quiet!', topic: 'Tech and culture', attack: 'The dish is turning toward you', qs: [
      { q: 'What was Sputnik?', a: 'The first Soviet satellite', w: ['A brand of potato', 'A dance move', 'A very cold soup'], h: ['An American jet', 'A Soviet submarine', 'A German rocket'], why: 'It was launched in 1957.', page: 734 },
      { q: 'What did satellites carry around the world?', a: 'Phone calls and TV pictures', w: ['Hot pizza', 'Lost socks', 'Sleepy pilots'], h: ['Oil and coal', 'Mail and passengers', 'Paper money'], why: 'A regular satellite system was working by the 1960s.', page: 734 },
      { q: 'What did the World Wide Web make possible?', a: 'Messages that arrive almost instantly', w: ['Bigger spiders', 'Free sandwiches', 'Homework that does itself'], h: ['The first phone calls', 'The first radio shows', 'The first telegrams'], why: 'It was set up by 1990.', page: 734 },
      { q: 'What did the 1948 UN declaration list?', a: 'Human rights for everyone', w: ['The best ice cream', 'Rules for hopscotch', 'The tallest trees'], h: ['Borders for new nations', 'Prices for world trade', 'Limits on greenhouse gases'], why: 'It named freedom of religion and access to education.', page: 735 },
      { q: 'What did Amnesty International work for?', a: 'Human rights', w: ['Longer naps', 'Better hats', 'Free balloons'], h: ['Lower tariffs', 'Faster jets', 'Oil drilling'], why: 'It began in London in 1961.', page: 743 },
      { q: 'What is Bollywood?', a: 'India\'s huge film industry', w: ['A forest of bowling pins', 'A kind of plywood', 'A ball for dogs'], h: ['A studio in Hollywood', 'Japan\'s music business', 'Britain\'s TV network'], why: 'It mixed Indian themes with some Hollywood methods.', page: 739 },
      { q: 'How did McDonald\'s change its food in India?', a: 'It added vegetarian items', w: ['It served only napkins', 'It sold soup in shoes', 'It hid the fries'], h: ['It changed nothing', 'It sold only American food', 'It sold only beef'], why: 'Global brands were often fitted to local customs.', page: 740 }
    ] },
    { id: 'smog', name: 'The Smog', mends: 'all', gone: 'The chimneys go cold. Clear air!', topic: 'The environment', attack: 'The chimneys are puffing yellow smog', qs: [
      { q: 'What was the "Yellow Dragon"?', a: 'Factory smog in China\'s cities', w: ['A lizard with a cold', 'A banana parade', 'A spicy noodle'], h: ['A Chinese warship', 'A name for Mao Zedong', 'A high-speed railroad'], why: 'Industrial gases choked the cities.', page: 745 },
      { q: 'What did taller smokestacks really do?', a: 'Sent the smoke to other places', w: ['Tickled the clouds', 'Scared the birds', 'Held up the sky'], h: ['Cleaned the smoke', 'Ended air pollution', 'Made factories use less coal'], why: 'Forests in Scandinavia and Canada were harmed.', page: 748 },
      { q: 'What did the Montreal Protocol protect?', a: 'The ozone layer', w: ['Maple syrup', 'Hockey rinks', 'A secret pancake'], h: ['The rain forests', 'The oil supply', 'The world\'s fishing fleets'], why: 'It phased out harmful chemicals, and the layer healed.', page: 749 },
      { q: 'What does the ozone layer block?', a: 'Unhealthy ultraviolet light', w: ['Bad jokes', 'Homework', 'Loud neighbors'], h: ['Rain and snow', 'Oil spills', 'Radio signals'], why: 'Gases from refrigerators had made gaps in it.', page: 749 },
      { q: 'What did the Kyoto meeting try to limit?', a: 'Greenhouse gases', w: ['Loud karaoke', 'Very long naps', 'Green houses'], h: ['Nuclear weapons', 'Guest workers', 'Fast-food restaurants'], why: 'The goal was to slow global warming.', page: 749 },
      { q: 'Why did some nations oppose the Kyoto limits?', a: 'They feared harm to their economies', w: ['They lost the pen', 'They wanted more penguins', 'They could not spell Kyoto'], h: ['They wanted stricter limits', 'They had no factories', 'They had already cut all pollution'], why: 'The United States opposed them from 2001 to 2009.', page: 749 },
      { q: 'How did Mexico City\'s air get better by 2012?', a: 'Pollution rules, mostly for vehicles', w: ['A giant fan', 'Everyone held their breath', 'A very big vacuum'], h: ['Taller smokestacks', 'Closing the whole city', 'Moving its people to the coast'], why: 'It was one of a few local success stories.', page: 749 }
    ] }
  ],
  core: { name: 'The Factory Heart', topic: 'New industrial powers', attack: 'The furnace is roaring', qs: [
    { q: 'What did China decide to do in 1978?', a: 'Open up to world trade', w: ['Repaint the Great Wall', 'Ban all noodles', 'Move to the Moon'], h: ['Close every private business', 'Leave the United Nations', 'Start the Great Leap Forward'], why: 'Its leaders thought isolation was slowing growth.', page: 734 },
    { q: 'What helped India\'s economy take off after 1992?', a: 'Selling software and services', w: ['Selling clouds', 'A very lucky coin', 'Teaching cows to type'], h: ['Closing off foreign trade', 'Finding new oil fields', 'Banning private business'], why: 'Many workers had English and high-tech skills.', page: 746 },
    { q: 'What did China mostly sell the world by the 1990s?', a: 'Low-cost goods such as toys', w: ['Used chewing gum', 'Invisible hats', 'Bottled wind'], h: ['Crude oil', 'Jet planes', 'Hollywood films'], why: 'It filled almost half of the U.S. toy market.', page: 745 },
    { q: 'What did Brazil build in the 1970s?', a: 'Its own computer industry', w: ['A robot parrot', 'A chocolate bridge', 'A soccer ball zoo'], h: ['The first satellite', 'The World Wide Web', 'The world\'s first car'], why: 'The government backed it to avoid costly imports.', page: 744 },
    { q: 'How did Japan lose second place by 2010?', a: 'China\'s economy passed it', w: ['It took a nap', 'It forgot to count', 'It tripped at the finish'], h: ['Germany\'s economy passed it', 'It stopped making goods', 'It left world trade'], why: 'China was then second only to the United States.', page: 745 },
    { q: 'What happened to factory work in the West?', a: 'Its share of the economy shrank', w: ['Robots ate it', 'It moved to the beach', 'It became a sport'], h: ['It doubled in size', 'It was banned by law', 'It stayed just the same'], why: 'Factories grew in China, India, Mexico and Brazil.', page: 744 },
    { q: 'Where did half the world\'s people live by 2009?', a: 'In cities', w: ['In tree houses', 'In submarines', 'On the couch'], h: ['On farms', 'In China', 'In the West'], why: 'It was a sign of how far industry had spread.', page: 743 }
  ] }
};
