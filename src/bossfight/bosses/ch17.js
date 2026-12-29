// Chapter 17: The Iron Overseer. Stearns 8th ed., pages 457 to 473.
// Question fields are explained in ch3.js.

export default {
  id: 'ch17-industrial-west',
  name: 'The Iron Overseer',
  art: 'overseer',
  line: 'A steam engine that never rests, and never lets anyone else rest.',
  rule: 'It works like an assembly line: its attacks always come in the same order.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  order: 1,
  won: 'The furnace goes dark. The workers go home early.',
  lost: 'The machine never stops. Try again!',
  parts: [
    { id: 'barricade', name: 'The Barricade', gone: 'The barricade comes down!', topic: 'The age of revolution', attack: 'The barricade cannon is being loaded', qs: [
      { q: 'What was stormed in Paris on July 14, 1789?', a: 'The Bastille', w: ['The Eiffel Tower', 'A bakery', 'The White House'], h: ['The palace of Versailles', 'The Tower of London', 'The Kremlin'], why: 'This prison became the symbol of the revolution.', page: 460 },
      { q: 'Which king of France was executed?', a: 'Louis XVI', w: ['King Kong', 'Burger King', 'King Tut'], h: ['Louis XIV', 'Napoleon', 'Friedrich Wilhelm IV'], why: 'He died by guillotine in the radical phase.', page: 461 },
      { q: 'Who led France during the Reign of Terror?', a: 'Robespierre', w: ['Count Dracula', 'Mickey Mouse', 'Mozart'], h: ['Napoleon', 'Rousseau', 'Voltaire'], why: 'In the end he was guillotined too.', page: 461 },
      { q: 'Where did Napoleon\'s army perish in 1812?', a: 'Russia', w: ['Hawaii', 'The Sahara', 'Atlantis'], h: ['Prussia', 'Spain', 'Austria'], why: 'The Russian winter destroyed it.', page: 462 },
      { q: 'What did the American colonists protest in 1765?', a: 'The Stamp Act', w: ['The Homework Act', 'Bad weather', 'Broccoli'], h: ['The Reform Bill', 'The Union Act', 'The Congress of Vienna'], why: 'It taxed papers, and they had no vote on it.', page: 460 },
      { q: 'What did the Congress of Vienna want in 1815?', a: 'No more revolutions', w: ['More dancing', 'Free chocolate', 'A longer summer'], h: ['Votes for all men', 'A united Germany', 'An end to all kings'], why: 'It restored kings and balanced the powers.', page: 463 },
      { q: 'What is nationalism?', a: 'Strong loyalty to your nation', w: ['Love of stamps', 'Fear of maps', 'A kind of dance'], h: ['Belief that all wars are wrong', 'Loyalty to your king and church', 'Belief in sharing all property'], why: 'It began to replace loyalty to church or town.', page: 462 }
    ] },
    { id: 'loom', name: 'The Power Loom', gone: 'The loom falls apart!', topic: 'The first factories', attack: 'The loom is about to spit its shuttles', qs: [
      { q: 'Who built the better steam engine of the 1770s?', a: 'James Watt', w: ['Thomas the Tank', 'Iron Man', 'Mario'], h: ['Edmund Cartwright', 'Ned Ludd', 'Louis Pasteur'], why: 'His engine could run factory machines.', page: 465 },
      { q: 'Where did the Industrial Revolution begin?', a: 'Britain', w: ['Antarctica', 'Hogwarts', 'Hawaii'], h: ['France', 'Germany', 'The United States'], why: 'It had plenty of coal and money to invest.', page: 448 },
      { q: 'What was the first steam engine used for in 1700?', a: 'Pumping water out of mines', w: ['Making hot cocoa', 'Popping popcorn', 'Drying hair'], h: ['Pulling trains', 'Weaving cotton cloth', 'Driving ships'], why: 'Britain was digging much more coal.', page: 464 },
      { q: 'What did the flying shuttle do?', a: 'It sped up weaving', w: ['It flew to the Moon', 'It delivered pizza', 'It scared birds'], h: ['It spun raw cotton', 'It carried coal', 'It pumped water'], why: 'It nearly doubled what one weaver could make.', page: 464 },
      { q: 'Why were workers grouped in factories?', a: 'To be near the steam engine', w: ['To keep warm', 'To play games', 'To hide from bears'], h: ['To protect them from war', 'To give them schooling', 'To be close to the farms'], why: 'Owners could also watch and discipline them.', page: 465 },
      { q: 'What happened to work in the early factories?', a: 'It got faster and pay fell', w: ['It became a game', 'It was all naps', 'Robots did it'], h: ['It got slower and safer', 'It paid more each year', 'It needed more training'], why: 'Owners wanted cheap labor, even children.', page: 465 },
      { q: 'What did Luddites do?', a: 'They smashed machines', w: ['They built castles', 'They flew kites', 'They sold ice cream'], h: ['They invented looms', 'They ran for parliament', 'They owned factories'], why: 'They feared machines would take their jobs.', page: 469 }
    ] },
    { id: 'train', name: 'The Locomotive', gone: 'The train leaves the rails!', topic: 'The industrial age', attack: 'The locomotive is building up steam', qs: [
      { q: 'By 1850, how much of Britain lived in cities?', a: '50 percent', w: ['Nobody', '1,000 percent', 'One person'], h: ['5 percent', '20 percent', '90 percent'], why: 'That had never happened before in history.', page: 465 },
      { q: 'What did the Bessemer process make cheaper?', a: 'Steel', w: ['Ice cream', 'Kittens', 'Wigs'], h: ['Cotton', 'Coal', 'Glass'], why: 'It was part of a second Industrial Revolution.', page: 468 },
      { q: 'Who discovered that germs cause disease?', a: 'Louis Pasteur', w: ['Dr. Dolittle', 'Sherlock Holmes', 'A clever cat'], h: ['James Watt', 'Karl Marx', 'Charles Darwin'], why: 'Doctors then began to keep things clean.', page: 468 },
      { q: 'What did trade unions win for workers?', a: 'Better pay and shorter hours', w: ['Free rockets', 'Longer Mondays', 'Gold teeth'], h: ['Ownership of all factories', 'An end to steam engines', 'Free land in the country'], why: 'Their strength was in their numbers.', page: 469 },
      { q: 'What did Karl Marx think would happen?', a: 'Workers would rise up in revolution', w: ['Everyone would get a pony', 'Cats would take over', 'The Sun would go out'], h: ['Kings would return to power', 'Factories would slowly close', 'Owners would share by choice'], why: 'He saw history as a struggle between classes.', page: 472 },
      { q: 'Who united Germany in 1871?', a: 'Otto von Bismarck', w: ['Hansel and Gretel', 'Beethoven', 'Santa'], h: ['Count Cavour', 'Napoleon', 'Benjamin Disraeli'], why: 'He used three wars to do it.', page: 471 },
      { q: 'What did Emmeline Pankhurst fight for?', a: 'Votes for women', w: ['More holidays', 'Taller hats', 'Bigger cakes'], h: ['A free Ireland', 'An end to factories', 'Cheaper bread'], why: 'She led feminists in Britain.', page: 473 }
    ] }
  ],
  core: { name: 'The Iron Overseer', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'French Revolution, Vienna, 1848 revolts', w: ['1848 revolts, Vienna, French Revolution', 'Vienna, 1848 revolts, French Revolution', '1848 revolts, French Revolution, Vienna'], h: ['Vienna, French Revolution, 1848 revolts', 'French Revolution, 1848 revolts, Vienna', '1848 revolts, French Revolution, Vienna'], why: '1789, then 1815, then 1848.', page: 465 },
    { q: 'What did the Chartists want?', a: 'The vote for workers', w: ['Better charts', 'More pirates', 'A new color'], h: ['A republic without a king', 'An end to all machines', 'Free land for farmers'], why: 'The Reform Bill of 1832 had left them out.', page: 465 },
    { q: 'What new crop helped Europe\'s population grow?', a: 'The potato', w: ['The cupcake', 'The pineapple', 'The cactus'], h: ['The tomato', 'Rice', 'Sugar cane'], why: 'Better food meant more children survived.', page: 459 },
    { q: 'What was the demographic transition?', a: 'Both birth and death rates fell', w: ['Everyone got taller', 'People turned blue', 'People moved to Mars'], h: ['Birth rates rose very sharply', 'People moved back to farms', 'More men were born than women'], why: 'Population became steady again.', page: 468 },
    { q: 'What did Bismarck start in the 1880s?', a: 'Social insurance for workers', w: ['A rock band', 'A bakery chain', 'A dog show'], h: ['The first trade union', 'A ban on child labor', 'The Socialist Party'], why: 'He hoped to turn workers away from socialism.', page: 472 },
    { q: 'What was the early industrial city like?', a: 'Smoky and crowded', w: ['Made of candy', 'Silent and empty', 'Underwater'], h: ['Clean and well planned', 'Green, with many parks', 'Small and surrounded by walls'], why: 'The haze blocked out the sunlight.', page: 465 },
    { q: 'What did schools do after 1870 in the West?', a: 'Became required up to about age 12', w: ['Taught only magic', 'Closed forever', 'Moved to the beach'], h: ['Took only the children of nobles', 'Were run only by factories', 'Taught only religion and law'], why: 'By 1900 nearly every adult could read.', page: 471 }
  ] }
};
