// Chapter 30: The Rift Storm, the last boss. Stearns 8th ed., pages 881 to 909.
// Question fields are explained in ch3.js. Glasnost is said GLAHZ-nohst, perestroika is said peh-ruh-STROY-kuh.
// Terror attacks, genocide and refugees are never joked about: those questions have plain wrong answers only.
import c16 from './ch16.js'; import c17 from './ch17.js'; import c18 from './ch18.js'; import c19 from './ch19.js';
import c20 from './ch20.js'; import c21 from './ch21.js'; import c22 from './ch22.js'; import c23 from './ch23.js';
import c24 from './ch24.js'; import c25 from './ch25.js'; import c26 from './ch26.js'; import c27 from './ch27.js';
import c28 from './ch28.js'; import c29 from './ch29.js';

// The core brings back one question from each chapter from 16 to 29.
const back = [[c16, 6], [c17, 2], [c18, 2], [c19, 4], [c20, 6], [c21, 1], [c22, 0], [c23, 3], [c24, 0], [c25, 0], [c26, 1], [c27, 1], [c28, 1], [c29, 2]].map(([c, i]) => c.core.qs[i]);

export default {
  id: 'ch30-power-conflict',
  name: 'The Rift Storm',
  art: 'riftstorm',
  line: 'The Cold War ends, and the last rift in time breaks open.',
  rule: 'Its heart brings back questions from all the chapters since 16.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The storm fades and the last rift closes. Time is whole again.',
  lost: 'The storm still turns. Try again!',
  parts: [
    { id: 'star', name: 'The Soviet Fall', gone: 'The iron star crashes down!', topic: 'End of the Cold War', attack: 'The iron star is shaking loose', qs: [
      { q: 'Who began to reform the Soviet Union in 1985?', a: 'Mikhail Gorbachev', w: ['A dancing bear', 'Ivan the Terrible', 'A chess robot'], h: ['Boris Yeltsin', 'Vladimir Putin', 'Nikita Khrushchev'], why: 'He attacked old Stalinist ways and sought better ties.', page: 885 },
      { q: 'What was glasnost?', a: 'A policy of openness', w: ['A glass window', 'A type of soup', 'A winter hat'], h: ['A plan to rebuild the economy', 'A secret police force', 'A new kind of missile'], why: 'It gave people more freedom to speak and criticize.', page: 885 },
      { q: 'What was perestroika?', a: 'Rebuilding the Soviet economy', w: ['A folk dance', 'A stuffed cabbage', 'A space dog'], h: ['Freedom of the press', 'The war in Afghanistan', 'Union with East Germany'], why: 'It allowed more private business and local control.', page: 886 },
      { q: 'Which war drained the Soviets after 1979?', a: 'The war in Afghanistan', w: ['A snowball fight', 'The Trojan War', 'A war of words'], h: ['The Korean War', 'The Vietnam War', 'The Gulf War'], why: 'It was costly, hard to win and unpopular at home.', page: 883 },
      { q: 'What came down in Germany in 1989?', a: 'The Berlin Wall', w: ['The Moon', 'A giant pretzel', 'London Bridge'], h: ['The Eiffel Tower', 'The Kremlin', 'The Winter Palace'], why: 'East and West Germany united the next year.', page: 888 },
      { q: 'What happened to the Soviet Union in 1991?', a: 'It broke apart into many nations', w: ['It moved to Florida', 'It became a circus', 'It was put on sale'], h: ['It took over Poland again', 'It joined the European Union', 'It united with China'], why: 'Boris Yeltsin then led Russia.', page: 890 },
      { q: 'How did Vladimir Putin rule Russia?', a: 'He tightened his control', w: ['By flipping coins', 'From a submarine', 'Only on Mondays'], h: ['He gave up power in 2001', 'He brought back the tsar', 'He let rivals run the news'], why: 'He limited rival parties and the press.', page: 891 }
    ] },
    { id: 'heli', name: 'New Conflicts', gone: 'The gunship\'s blades stop turning!', topic: 'War after 1990', attack: 'The gunship is warming up', qs: [
      { q: 'What started the 1991 war with Iraq?', a: 'Iraq invaded Kuwait', w: ['A camel escaped', 'A traffic jam', 'A lost key'], h: ['Iran invaded Iraq', 'Iraq attacked the United States', 'Kuwait invaded Iraq'], why: 'Many nations joined together to push Iraq out.', page: 896 },
      { q: 'What happened to Yugoslavia in the 1990s?', a: 'It broke apart in ethnic wars', w: ['It ruled the ocean', 'It built the pyramids', 'It moved to Asia'], h: ['It joined the Soviet Union', 'It took over Greece', 'It became one strong nation'], why: 'Slovenia and Croatia were the first to leave.', page: 896 },
      { q: 'What happened in Rwanda in 1994?', a: 'A genocide', w: ['A gold rush', 'A royal wedding', 'An earthquake'], h: ['A peaceful election', 'A war with South Africa', 'A communist revolution'], why: 'Hundreds of thousands died. No outside power stopped it.', page: 897 },
      { q: 'What did the U.S. do first after 9/11?', a: 'It invaded Afghanistan', w: ['It left the United Nations', 'It bought Alaska', 'It closed all its schools'], h: ['It invaded Iran', 'It invaded Kuwait', 'It made peace with Iraq'], why: 'Afghanistan\'s rulers had sheltered Al Qaeda.', page: 900 },
      { q: 'Why did many object to the Iraq War of 2003?', a: 'The evidence for it was mostly wrong', w: ['It was too cloudy', 'It was on a holiday', 'It was too far to walk'], h: ['Iraq had joined NATO', 'Iraq had attacked first', 'The U.S. had already lost'], why: 'Iraq was said to have dangerous weapons and terror ties.', page: 900 },
      { q: 'What was the United States after 1991?', a: 'The only superpower', w: ['A tiny island', 'A kingdom', 'A desert'], h: ['One of three equal powers', 'Weaker than Russia', 'A part of the European Union'], why: 'It spent more on defense than the next 25 nations.', page: 898 },
      { q: 'What was the Arab Spring?', a: 'Protests against harsh rulers', w: ['A water fountain', 'A flower show', 'A bouncy mattress'], h: ['A union of Arab kings', 'A war against Israel', 'An oil price deal'], why: 'It began in Tunisia, but most uprisings were put down.', page: 895 }
    ] },
    { id: 'ice', name: 'A Warming World', gone: 'The ice cliff stops cracking!', topic: 'Climate and trade', attack: 'The ice cliff is cracking', qs: [
      { q: 'What is the greenhouse effect?', a: 'Gases trap heat around the Earth', w: ['Plants grow in glass', 'Houses turn green', 'Frogs wear sunglasses'], h: ['The Sun grows hotter each year', 'Ice cools the oceans', 'Clouds block all the sunlight'], why: 'Carbon dioxide is one of the main gases.', page: 907 },
      { q: 'What happens when polar ice melts?', a: 'Sea levels rise', w: ['Penguins learn to drive', 'The Earth gets a brain freeze', 'Lemonade gets cold'], h: ['Sea levels fall', 'Forests grow back', 'Storms stop forming'], why: 'Islands and coasts are in danger.', page: 908 },
      { q: 'What was the 2016 Paris climate pact?', a: 'A deal to limit warming', w: ['A plan to paint the Eiffel Tower', 'A croissant recipe', 'A fashion show'], h: ['A ban on all cars', 'A treaty to end the Cold War', 'A new kind of money'], why: 'Signed by 196 nations.', page: 908 },
      { q: 'What was the Paris pact\'s weak point?', a: 'Nobody could enforce it', w: ['It was written in crayon', 'A dog ate it', 'It was invisible'], h: ['Only one country signed it', 'It covered only Europe', 'It made pollution legal'], why: 'Each country set its own goals.', page: 908 },
      { q: 'What does burning coal and gas add to the air?', a: 'Carbon dioxide', w: ['Glitter', 'Popcorn smell', 'Tiny bubbles'], h: ['Oxygen', 'Fresh water', 'Ozone for safety'], why: 'Homes, factories and cars are the main sources.', page: 907 },
      { q: 'What did the 2008 recession do?', a: 'It cost many people their jobs', w: ['It gave recess to all', 'It made money chewy', 'It turned banks into gyms'], h: ['It ended all world trade', 'It made everyone richer', 'It started in Russia'], why: 'It began with housing prices and risky banks in the U.S.', page: 905 },
      { q: 'What was Brexit?', a: 'Britain voting to leave the EU', w: ['A breakfast cereal', 'An emergency door', 'A new dance'], h: ['Britain joining the EU', 'Scotland leaving Britain', 'France leaving NATO'], why: 'It won a vote in 2016 by a small margin.', page: 907 }
    ] }
  ],
  core: { name: 'The Last Rift', topic: 'Chapters 16 to 30', attack: 'The storm is pulling everything in', qs: [
    { q: 'What spread to many countries after 1989?', a: 'Democracy', w: ['Pirate ships', 'Knights in armor', 'Dinosaurs'], h: ['Communism', 'Colonial rule', 'Monarchy'], why: 'It grew in Latin America, Africa and Eastern Europe.', page: 891 },
    { q: 'How did China answer protests in 1989?', a: 'It crushed them with the army', w: ['It moved the capital', 'It ignored the news', 'It changed its flag'], h: ['It held free elections', 'It ended communist rule', 'It asked the UN for help'], why: 'Students in Tiananmen Square had asked for democracy.', page: 893 },
    { q: 'What is China\'s Belt and Road plan?', a: 'Loans and building projects abroad', w: ['A fashion line', 'A racing game', 'A long hiking trail'], h: ['A wall along its border', 'An army to take Taiwan', 'A ban on foreign trade'], why: 'It began in 2013 to boost China\'s trade and influence.', page: 903 },
    { q: 'What is the euro?', a: 'Money shared by many EU nations', w: ['A flying horse', 'A tiny car', 'A song contest'], h: ['A European army', 'Britain\'s new constitution', 'A trade deal with Russia'], why: 'It let much of Europe use one currency.', page: 899 },
    { q: 'What grew stronger in many nations after 2008?', a: 'Nationalism', w: ['Tulips', 'Trampolines', 'Gravity'], h: ['Trust in free trade', 'Support for open borders', 'Faith in communism'], why: 'Many people blamed global trade and immigration.', page: 907 },
    { q: 'What is religious fundamentalism?', a: 'A call to put religious law first', w: ['A love of old hats', 'A way to build towers', 'A math problem'], h: ['A mix of all religions', 'A ban on religion', 'Faith without any rules'], why: 'It grew in several faiths, partly against global culture.', page: 906 },
    { q: 'Which order is right?', a: 'Berlin Wall falls, 9/11, Paris pact', w: ['Lunch, breakfast, bedtime', 'Pyramids, email, dinosaurs', 'Robots, cavemen, pizza'], h: ['9/11, Berlin Wall falls, Paris pact', 'Paris pact, 9/11, Berlin Wall falls', 'Berlin Wall falls, Paris pact, 9/11'], why: 'The years were 1989, 2001 and 2016.', page: 884 },
    ...back
  ] }
};
