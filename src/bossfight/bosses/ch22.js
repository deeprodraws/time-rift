// Chapter 22: The Endless Stalemate. Stearns 8th ed., pages 627 to 658.
// Question fields are explained in ch3.js. Satyagraha is said suh-TYAH-grah-huh, Wafd is said waft.
// No jokes here about the dead, the Armenian genocide or the influenza.

export default {
  id: 'ch22-world-war-one',
  name: 'The Endless Stalemate',
  art: 'stalemate',
  line: 'World War I: both sides dug in, and nobody could win.',
  rule: 'The Alliances cover a different part each round. Watch who they guard.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  swap: 'allies',
  won: 'The great machine sinks in the mud and goes quiet.',
  lost: 'The stalemate drags on. Try again!',
  parts: [
    { id: 'allies', name: 'The Alliances', gone: 'The alliances fall apart!', topic: 'How the war began', attack: 'The allied soldiers are taking aim', qs: [
      { q: 'Which three powers formed the Triple Entente?', a: 'Britain, France and Russia', w: ['Red, white and blue', 'Three lost tourists', 'Rock, paper and scissors'], h: ['Germany, Austria-Hungary and Italy', 'Britain, Germany and Japan', 'France, Italy and Turkey'], why: 'They were worried about Germany\'s growing power.', page: 631 },
      { q: 'Which country was one of the Central Powers?', a: 'Austria-Hungary', w: ['Atlantis', 'Antarctica', 'Disneyland'], h: ['Serbia', 'Belgium', 'Japan'], why: 'Germany leaned on it more and more.', page: 632 },
      { q: 'Whose killing set off the war?', a: 'Archduke Franz Ferdinand\'s', w: ['A chess king\'s', 'A snowman\'s', 'A movie villain\'s'], h: ['Kaiser Wilhelm II\'s', 'Tsar Nicholas II\'s', 'Gavrilo Princip\'s'], why: 'He was next in line for the Austro-Hungarian throne.', page: 633 },
      { q: 'In which city was he shot?', a: 'Sarajevo', w: ['Gotham', 'Bikini Bottom', 'Oz'], h: ['Vienna', 'Belgrade', 'Istanbul'], why: 'It was the capital of the Bosnian province.', page: 633 },
      { q: 'What did the kaiser give Austria-Hungary?', a: 'A "blank check" to punish Serbia', w: ['A birthday cake', 'A box of kittens', 'A bus ticket'], h: ['A loan to build a navy', 'Alsace and Lorraine', 'A warning to stay calm'], why: 'It meant Germany would back it whatever it did.', page: 633 },
      { q: 'What did Germany build that alarmed Britain?', a: 'A big navy', w: ['A giant sandcastle', 'A roller coaster', 'A chocolate factory'], h: ['A canal through Egypt', 'A wall around Belgium', 'A railway to India'], why: 'It touched off a huge arms race at sea.', page: 632 },
      { q: 'Germany invaded which neutral country first?', a: 'Belgium', w: ['The Moon', 'Narnia', 'Hawaii'], h: ['Switzerland', 'Denmark', 'Spain'], why: 'Britain had promised to protect it.', page: 633 }
    ] },
    { id: 'trench', name: 'The Trenches', gone: 'The trench line breaks!', topic: 'Stuck in the mud', attack: 'The trench gun is loading', qs: [
      { q: 'Which battle saved Paris in 1914?', a: 'The Marne', w: ['Hoth', 'The food fight', 'Helm\'s Deep'], h: ['Jutland', 'Gallipoli', 'Dinshawai'], why: 'Paris taxis even carried soldiers to the front.', page: 634 },
      { q: 'Why did soldiers dig trenches?', a: 'To hide from big guns', w: ['To find pirate gold', 'To plant potatoes', 'To make a pool'], h: ['To drain farmland', 'To stop tanks', 'To mark the border'], why: 'New weapons helped whoever was defending.', page: 634 },
      { q: 'Where did the Western Front run?', a: 'From Belgium to Switzerland', w: ['Around a shopping mall', 'Across the Moon', 'Along a race track'], h: ['From Poland to Romania', 'From Spain to Italy', 'From Denmark to Austria'], why: 'The line barely moved for more than three years.', page: 634 },
      { q: 'What is a war of attrition?', a: 'Wearing the other side down', w: ['A pillow fight', 'A staring contest', 'A dance-off'], h: ['A quick surprise attack', 'A war fought only at sea', 'A war between colonies'], why: 'The hope is that the enemy runs out first.', page: 634 },
      { q: 'What happened at Gallipoli in 1915?', a: 'The Turks beat a British-led attack', w: ['A cooking contest', 'A soccer final', 'A boat race'], h: ['Germany lost its fleet', 'The Arabs rose in revolt', 'Russia left the war'], why: 'Many of the attackers came from Australia.', page: 639 },
      { q: 'What did Germany use against Britain\'s blockade?', a: 'Submarines', w: ['Rubber ducks', 'Trained dolphins', 'Paper boats'], h: ['Tanks', 'Poison gas', 'Horse cavalry'], why: 'Their attacks helped bring in the United States.', page: 640 },
      { q: 'What made this the first "total war"?', a: 'Whole nations were put to work for it', w: ['Everyone wore a cape', 'It was on every TV', 'It had a theme song'], h: ['Every country took part', 'It was fought only by volunteers', 'It lasted one hundred years'], why: 'Governments ran industry, news and food supplies.', page: 637 }
    ] },
    { id: 'peace', name: 'Broken Promises', gone: 'The torn treaties blow away!', topic: 'A failed peace', attack: 'The diplomats are tearing up a promise', qs: [
      { q: 'Which treaty punished Germany in 1919?', a: 'Versailles', w: ['The Pizza Pact', 'Hogwarts', 'The Homework Deal'], h: ['Brest-Litovsk', 'Lausanne', 'Nanjing'], why: 'Germany had no say in writing it.', page: 642 },
      { q: 'What is self-determination?', a: 'A people choosing its own government', w: ['Finishing your peas', 'Winning at solitaire', 'Setting an alarm'], h: ['A king ruling alone', 'A country refusing to trade', 'An army choosing its general'], why: 'Colonized peoples hoped it was meant for them too.', page: 642 },
      { q: 'What did Clemenceau want from Germany?', a: 'Huge payments', w: ['A sausage recipe', 'A cuckoo clock', 'An autograph'], h: ['A seat in the League', 'A trade alliance', 'Its colonies set free'], why: 'He led France, which felt it had suffered most.', page: 642 },
      { q: 'What group was made to keep the peace?', a: 'The League of Nations', w: ['The Justice League', 'The Avengers', 'A chess club'], h: ['The Triple Entente', 'The Wafd Party', 'The Comintern'], why: 'The United States never joined it.', page: 643 },
      { q: 'What had Britain promised the Arabs?', a: 'Independence', w: ['Free ice cream', 'A theme park', 'A pet dragon'], h: ['Control of the Suez Canal', 'The city of Istanbul', 'Seats in Parliament'], why: 'Britain and France took over the lands instead.', page: 652 },
      { q: 'What did the Balfour Declaration support?', a: 'A Jewish homeland in Palestine', w: ['A longer weekend', 'A new flavor of tea', 'A trip to space'], h: ['An Arab kingdom in Iraq', 'A free Egypt', 'A Turkish republic'], why: 'Arabs had been promised the same region.', page: 652 },
      { q: 'What were the mandates?', a: 'Lands run by Britain and France', w: ['Lists of chores', 'Secret handshakes', 'Movie tickets'], h: ['Payments owed by Germany', 'New rules for the war at sea', 'Seats in the League'], why: 'Syria, Iraq, Lebanon and Palestine were mandates.', page: 652 }
    ] }
  ],
  core: { name: 'The Engine', topic: 'Empires shaken', attack: 'The great machine is firing', qs: [
    { q: 'What was satyagraha?', a: 'Gandhi\'s nonviolent protest', w: ['A yoga pose', 'A curry spice', 'A video game'], h: ['An Indian war loan', 'A British law for India', 'A Hindu holiday'], why: 'The word means "truth force".', page: 648 },
    { q: 'What did the Rowlatt Act do in India?', a: 'It cut rights like a free press', w: ['It banned Mondays', 'It taxed smiles', 'It outlawed naps'], h: ['It gave women the vote', 'It ended British rule', 'It freed all prisoners'], why: 'It undid the hopes raised by reforms that same year.', page: 648 },
    { q: 'Who led the new Turkish republic?', a: 'Ataturk (Mustafa Kemal)', w: ['Captain Turkey', 'A talking camel', 'Indiana Jones'], h: ['Sharif Hussein', 'Sa\'d Zaghlul', 'Muhammad Ali'], why: 'He brought in a Latin alphabet and votes for women.', page: 651 },
    { q: 'Which Egyptian party grew out of a 1919 revolt?', a: 'The Wafd Party', w: ['The pajama party', 'The pyramid club', 'The Mummy fan club'], h: ['The National Congress Party', 'The Young Turks', 'The Social Revolutionaries'], why: 'Its delegates were kept out of the peace talks.', page: 653 },
    { q: 'What angered Egyptians at Dinshawai in 1906?', a: 'Harsh British punishments', w: ['A lost kite', 'A bad haircut', 'A cancelled concert'], h: ['A tax on salt', 'The sale of the canal', 'A ban on newspapers'], why: 'It began when officers went to shoot pigeons.', page: 651 },
    { q: 'How did the war change the United States?', a: 'It became the top creditor', w: ['It moved to Mars', 'It got a king', 'It banned hot dogs'], h: ['It lost its Pacific empire', 'It became a British ally for good', 'It fell deep into debt'], why: 'It had lent huge sums to Britain and France.', page: 640 },
    { q: 'What did many women gain after the war?', a: 'The vote', w: ['A spaceship', 'A pet unicorn', 'A secret lair'], h: ['Equal pay by law', 'Their wartime jobs for good', 'Command of armies'], why: 'This happened in Britain, Germany and the U.S.', page: 638 }
  ] }
};
