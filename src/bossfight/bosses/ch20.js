// Chapter 20: The Marble Warship. Stearns 8th ed., pages 549 to 573.
// Question fields are explained in ch3.js. Cixi is said shur-SHEE, Qing is said ching.

export default {
  id: 'ch20-civilizations-in-crisis',
  name: 'The Marble Warship',
  art: 'marble',
  line: 'Money for real warships went into a boat of stone. It cannot sail.',
  rule: 'The old order creeps back: a cracked part you ignore for 2 rounds grows back.',
  every: 1,
  dmg: 1,
  mendAfter: 2,
  won: 'The marble cracks. The proud stone boat sinks into the lake.',
  lost: 'The stone boat has not moved an inch. Try again!',
  parts: [
    { id: 'guard', name: 'The Janissaries', gone: 'The Janissaries are disbanded!', topic: 'The Ottomans', attack: 'The Janissaries are taking aim', qs: [
      { q: 'Which sultan was toppled by the Janissaries in 1807?', a: 'Selim III', w: ['Sultan of Swing', 'Aladdin', 'King Tut'], h: ['Mahmud II', 'Abdul Hamid', 'Muhammad Ali'], why: 'They saw his new army as a threat.', page: 553 },
      { q: 'How did Mahmud II beat the Janissaries in 1826?', a: 'He secretly built a new army', w: ['He hid their shoes', 'He won a bake-off', 'He sang to them'], h: ['He asked Russia to invade', 'He paid them to retire', 'He moved his capital to Egypt'], why: 'Then he pushed them to revolt and crushed them.', page: 553 },
      { q: 'What were the Tanzimat reforms?', a: 'Western-style changes, 1839 to 1876', w: ['A new dance craze', 'Rules for camel races', 'A soup recipe'], h: ['A return to old Islamic law', 'New taxes on Christians only', 'A plan to free the Balkans'], why: 'They brought schools, mail, railways and new laws.', page: 553 },
      { q: 'Which sultan threw out the 1876 constitution?', a: 'Abdul Hamid', w: ['Genghis Khan', 'Jafar', 'Santa Claus'], h: ['Selim III', 'Mahmud II', 'Suleyman'], why: 'He ruled as a despot until 1908.', page: 554 },
      { q: 'What did the Young Turks want back?', a: 'The 1876 constitution', w: ['Their homework', 'Free baklava', 'A bigger trampoline'], h: ['The Janissary corps', 'Rule by the ulama', 'The 1838 treaty with Britain'], why: 'Their 1908 coup was nearly bloodless.', page: 554 },
      { q: 'Who won independence from the Ottomans by 1830?', a: 'The Greeks', w: ['The Klingons', 'The Martians', 'The Vikings'], h: ['The Turks', 'The Russians', 'The Syrians'], why: 'Their revolt broke out in the early 1820s.', page: 552 },
      { q: 'Why did Britain prop up the Ottomans?', a: 'To keep Russia out of Istanbul', w: ['For the carpets', 'They lost a bet', 'To get free coffee'], h: ['To stop the French in Mexico', 'To protect the Janissaries', 'To win back Hungary'], why: 'Britain feared for its power in the Mediterranean.', page: 552 }
    ] },
    { id: 'guns', name: 'The Khedive\'s Guns', gone: 'The guns are abandoned!', topic: 'Egypt and the Sudan', attack: 'The Khedive\'s guns are being loaded', qs: [
      { q: 'Who invaded Egypt in 1798?', a: 'Napoleon', w: ['The Mummy', 'Captain Hook', 'Julius Caesar'], h: ['Muhammad Ali', 'General Kitchener', 'Selim III'], why: 'He crushed the Mamluk cavalry.', page: 556 },
      { q: 'Who built a Western-style army in Egypt?', a: 'Muhammad Ali', w: ['Cleopatra', 'Indiana Jones', 'The Sphinx'], h: ['Ahmad Arabi', 'Murad', 'Muhammad Abduh'], why: 'He won control in the chaos after the French left.', page: 558 },
      { q: 'Which crop did Egypt come to depend on?', a: 'Cotton', w: ['Popcorn', 'Pineapples', 'Cactus'], h: ['Sugar', 'Tea', 'Silk'], why: 'When its price fell, all of Egypt suffered.', page: 559 },
      { q: 'What opened in Egypt in 1869?', a: 'The Suez Canal', w: ['A water park', 'The Panama Canal', 'A pyramid gift shop'], h: ['The Berlin to Baghdad railway', 'The University of al-Azhar', 'The port of Khartoum'], why: 'It joined the Mediterranean and Red seas.', page: 559 },
      { q: 'What did the khedives owe to Europeans?', a: 'Huge debts', w: ['An apology', 'A library book', 'Ten camels'], h: ['An army of soldiers', 'A tax on silk', 'Land in Syria'], why: 'Debt gave Britain and France a reason to step in.', page: 560 },
      { q: 'Who led an Egyptian army revolt in 1882?', a: 'Ahmad Arabi', w: ['Lawrence of Arabia', 'Ali Baba', 'Moses'], h: ['Muhammad Ali', 'Khalifa Abdallahi', 'Jamal al-Din al-Afghani'], why: 'Britain crushed it, then ruled through the khedives.', page: 560 },
      { q: 'Who led a holy war in the Sudan as the Mahdi?', a: 'Muhammad Ahmad', w: ['Mufasa', 'Robin Hood', 'Sinbad'], h: ['Muhammad Ali', 'Muhammad Abduh', 'Ahmad Arabi'], why: 'Mahdi means a promised deliverer.', page: 560 }
    ] },
    { id: 'junk', name: 'The War Junk', gone: 'The old war junk sinks!', topic: 'Qing China', attack: 'The war junk is turning to fire', qs: [
      { q: 'What did Britain sell China to win back its silver?', a: 'Opium', w: ['Umbrellas', 'Fish and chips', 'Teapots'], h: ['Cotton', 'Porcelain', 'Tea'], why: 'It was grown in India and hooked millions.', page: 567 },
      { q: 'Who was sent to stamp out the opium trade?', a: 'Lin Zexu', w: ['Batman', 'A nosy parrot', 'Sherlock Holmes'], h: ['Zeng Guofan', 'Hong Xiuquan', 'Sun Yat-sen'], why: 'He seized the opium and destroyed it.', page: 568 },
      { q: 'Which port did Britain gain after the Opium War?', a: 'Hong Kong', w: ['Venice', 'Honolulu', 'Liverpool'], h: ['Beijing', 'Nanjing', 'Istanbul'], why: 'China had to open five more ports to trade.', page: 568 },
      { q: 'Who led the Taiping Rebellion?', a: 'Hong Xiuquan', w: ['King Kong', 'Mulan', 'Shrek'], h: ['Lin Zexu', 'Zeng Guofan', 'Puyi'], why: 'He preached his own form of Christianity.', page: 568 },
      { q: 'What was the self-strengthening movement?', a: 'Using Western tools to resist the West', w: ['A gym class', 'A protein diet', 'Morning push-ups'], h: ['Banning all Western machines', 'Giving land to the Taipings', 'Ending the rule of the gentry'], why: 'Provincial leaders built railways and factories.', page: 570 },
      { q: 'What did the Boxers want?', a: 'To drive out the foreigners', w: ['A title belt', 'Bigger gloves', 'More cardboard'], h: ['To make China Christian', 'To open more ports', 'To sell more opium'], why: 'Foreign armies put them down in 1901.', page: 570 },
      { q: 'Who was the last emperor of China?', a: 'Puyi', w: ['Emperor Penguin', 'Emperor Palpatine', 'Kuzco'], h: ['Kangxi', 'Cixi', 'Sun Yat-sen'], why: 'He was a small boy when he lost the throne in 1912.', page: 571 }
    ] }
  ],
  core: { name: 'The Marble Warship', topic: 'Put it together', qs: [
    { q: 'Who spent the navy\'s money on a marble boat?', a: 'The empress Cixi', w: ['A lost pirate', 'Queen Victoria', 'Captain Nemo'], h: ['The emperor Kangxi', 'Sultan Selim III', 'Muhammad Ali'], why: 'So the story goes. She blocked nearly every reform.', page: 570 },
    { q: 'What usually happened to reformers in these empires?', a: 'The old elites struck back', w: ['They got a parade', 'They moved to Mars', 'They won the lottery'], h: ['Everyone welcomed change', 'Europe made them kings', 'The peasants crowned them'], why: 'Selim III and the 1898 reformers both learned this.', page: 553 },
    { q: 'What did China end in 1905?', a: 'The civil service exams', w: ['Mondays', 'Fireworks', 'Noodles'], h: ['The opium trade', 'The Qing dynasty', 'Trade with the West'], why: 'It closed an age of Confucian learning.', page: 571 },
    { q: 'What did al-Afghani urge Muslims to do?', a: 'Borrow Western science', w: ['Take up skiing', 'Buy more hats', 'Learn to juggle'], h: ['Refuse all new ideas', 'Obey the khedives', 'Join the British army'], why: 'He said Europe had once learned from Islam.', page: 559 },
    { q: 'What did the Taipings and the Mahdists share?', a: 'Religion drove their revolts', w: ['The same barber', 'A love of chess', 'Matching socks'], h: ['Both wanted Western rule', 'Both were led by sultans', 'Both won lasting power'], why: 'Both dreamed of a new and purer society.', page: 551 },
    { q: 'Why did both empires escape full conquest?', a: 'European rivals held each other back', w: ['They hid very well', 'They were invisible', 'Nobody had a map'], h: ['They had the strongest navies', 'They had no goods to sell', 'They were too poor to notice'], why: 'No power would let another take it all.', page: 552 },
    { q: 'Who helped lead the 1911 revolt against the Qing?', a: 'Sun Yat-sen', w: ['Sun Tzu', 'Marco Polo', 'The Monkey King'], h: ['Lin Zexu', 'Hong Xiuquan', 'Zeng Guofan'], why: 'He wanted a strong new nation, not a new dynasty.', page: 571 }
  ] }
};
