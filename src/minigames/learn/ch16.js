// Chapter 16 learning minigames. Facts from D's textbook (Stearns ch 16, Asian Transitions in an
// Age of Global Change), text at /mnt/project-files/time-rift/ch16/chapter16-text.txt.
// Each comment gives the line number in that file.
// The Calicut and Malacca games are the chapter's own (src/chapters/ch16/games.js).
export const LEARN = {
  // The chief examiner in Beijing. Match each name of Ming China to what it was.
  exam: {
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      // 988: a peasant leader who expelled the Mongols became the Hongwu emperor
      { a: "Hongwu", b: "Drove out the Mongols", why: "Hongwu, a peasant leader, drove out the Mongols and began the Ming." },
      // 1225: the third Ming emperor, Yongle
      { a: "Yongle", b: "Third Ming emperor", why: "Yongle was the third Ming emperor, who sent out the great fleets." },
      // 1226: Zheng He led seven expeditions between 1405 and 1433
      { a: "Zheng He", b: "Led seven great voyages", why: "Admiral Zheng He led seven voyages between 1405 and 1433." },
      // 1317: Matteo Ricci and Adam Schall at the Ming court
      { a: "Matteo Ricci", b: "Jesuit at the Ming court", why: "Matteo Ricci was a Jesuit who worked at the Ming court." },
      // 2001: the last Ming emperor, Chongzhen
      { a: "Chongzhen", b: "Last Ming emperor", why: "Chongzhen was the last Ming emperor. Rebels took Beijing in 1644." },
      // 1203: ink brush paintings of artists such as Xu Wei
      { a: "Xu Wei", b: "Ink brush painter", why: "Xu Wei kept up the old style of ink brush painting." },
      // 1213: Ming novels such as The Water Margin
      { a: "The Water Margin", b: "A great Ming novel", why: "The Water Margin, Monkey and The Golden Lotus were Ming novels." },
      // 1999: the Manchus northeast of the Great Wall founded the Qing
      { a: "Manchus", b: "Founded the Qing dynasty", why: "The Manchus from beyond the Great Wall took over and ruled as the Qing." },
      // 1029: scholar-gentry paid no land taxes and rode in sedan chairs
      { a: "Scholar-gentry", b: "Paid no land tax", why: "Scholar-gentry families paid no land tax and rode in sedan chairs." },
      // 1401: thousands of eunuchs came to dominate the Forbidden City
      { a: "Eunuchs", b: "Ran the Forbidden City", why: "Late in the Ming, eunuchs came to dominate life in the Forbidden City." },
      // 970: Europeans could trade only at Macao and Canton
      { a: "Macao and Canton", b: "Only ports for Europeans", why: "Europeans could only trade at Macao and Canton." },
      // 959: the population grew to as many as 150 million by 1600
      { a: "Maize and sweet potato", b: "New crops from America", why: "American crops grew on poor soil and helped China's population grow." },
    ],
    learn: [
      "Hongwu drove out the Mongols and began the Ming",
      "Zheng He's voyages stopped after 1433, and China turned inward",
      "Rebels toppled the Ming in 1644, and the Manchus ruled as the Qing",
    ],
  },

  // Last Ship to Nagasaki: the harbor cannon. The bans, dates and reasons are in party/harbor.js (textbook PDF pages 468 to 470).
  harbor: {
    party: 'harbor',
    mode: 'harbor',
    goal: 'Turn back every banned ship',
    // the story pages, checked against textbook PDF pages 468 to 470
    teach: [
      { h: 'Ships from far away', t: 'In 1543, sailors from Portugal reach Japan. Traders follow with silk, guns and clocks, and missionaries come to spread Christianity. Many Japanese become Christians.',
        facts: [['Missionary', 'Someone sent to spread a religion.'], ['Nagasaki', 'A port city in Japan. You guard its harbor.']] },
      { h: 'The rulers grow afraid', t: 'Some new Christians will not obey orders that go against their faith. And what if European soldiers follow the traders? So the rulers begin to shut ships out, one kind at a time.',
        facts: [['Shogun', 'The general who rules Japan.'], ['Your job', 'Turn back each ship once it is banned.']] },
    ],
    learn: [
      'From the late 1580s, Japan\'s rulers drove out the missionaries. Christianity was banned in 1614',
      'In the 1630s Japanese ships could no longer trade or even sail overseas',
      'By the 1640s only a few Dutch and Chinese ships could trade, only at Nagasaki. The Dutch had to stay on Deshima island',
    ],
  },

  // The old samurai at Nagasaki. Put each story in order.
  unify: {
    party: 'castle',
    // the castle only climbs the two Japan stories, so its results page skips Portugal
    partyLearn: [
      "Nobunaga, then Hideyoshi, then Ieyasu united Japan",
      "Ieyasu became shogun in 1603, and his family ruled from Edo",
      "Japan banned Christianity in 1614 and kept only Dutch and Chinese traders",
    ],
    // the story pages of Castle Climb, checked against textbook pages 427 to 430
    teach: [
      { h: 'Japan at war with itself', t: "It is about 1550. For many years, Japan's great warrior families have fought each other, and nobody wins. There is still a shogun, the general who should rule all of Japan. But he rules in name only.",
        facts: [['Samurai', "Japan's warriors."], ['Daimyo', 'A lord who rules his own region.'], ['Ashikaga', 'The old family of shoguns, now weak.']] },
      { h: 'Three men unite Japan', t: 'Three leaders, one after another, end the wars. Nobunaga starts it, with daring attacks and new guns. His best general, Hideyoshi, carries on. Last comes Ieyasu. His family, the Tokugawa, will rule from the city of Edo, now called Tokyo.',
        facts: [['Nobunaga', 'Bold lord, among the first to use many guns.'], ['Hideyoshi', "A peasant's son who rose to the very top."], ['Ieyasu  (ee-YAH-soo)', 'Named shogun in 1603. His family stays in power.']] },
      { h: 'Strangers from the sea', t: 'Meanwhile, sailors from Portugal are shipwrecked on Kyushu. More ships follow. They bring guns, clocks and priests, and many Japanese become Christians. The rulers start to worry. Will these people still obey us? Will Europe send an army next?',
        facts: [['Kyushu', "The southernmost of Japan's main islands."], ['Missionary', 'Someone sent to spread a religion.']] },
      { h: 'The doors close', t: "So, step by step, Japan's rulers shut the country. First they turn on the missionaries, then on the whole religion, then they keep Japan's own ships at home. In the end only a few Chinese and Dutch ships may come, to one single port.",
        facts: [['Deshima', 'A tiny island in Nagasaki Bay, for the Dutch.']] },
    ],
    mode: "order",
    goal: "Put each story in order",
    time: 9,
    chains: [
      {
        title: "Japan is united",
        after: "The Tokugawa shoguns ruled a united Japan from Edo.",
        steps: [
          // 2035: in 1573 Nobunaga deposed the last Ashikaga shogun
          { t: "Nobunaga ends the Ashikaga", why: "In 1573 Nobunaga deposed the last Ashikaga shogun." },
          // 2052: in 1582 Nobunaga was caught in a temple and killed
          { t: "Nobunaga is killed", why: "In 1582 a vassal general trapped Nobunaga in a Kyoto temple." },
          // 2121: Hideyoshi was military master of Japan by 1590
          { t: "Hideyoshi masters Japan", why: "By 1590 Hideyoshi, a peasant's son, was military master of Japan." },
          // 2132: Hideyoshi attacked Korea in 1592 and 1597
          { t: "Invasions of Korea", why: "Hideyoshi attacked Korea in 1592 and 1597. He died in 1598." },
          // 2146: in 1603 Ieyasu was named shogun
          { t: "Ieyasu becomes shogun", why: "Tokugawa Ieyasu was named shogun in 1603." },
        ],
      },
      {
        title: "Japan closes its doors",
        after: "Japan stayed closed to the West for nearly two and a half centuries.",
        steps: [
          // 2189: in 1543 shipwrecked Portuguese reached Kyushu
          { t: "Portuguese reach Kyushu", why: "Shipwrecked Portuguese sailors reached Kyushu in 1543." },
          // 2240: in the late 1580s Hideyoshi ordered the missionaries to leave
          { t: "Missionaries told to leave", why: "In the late 1580s Hideyoshi ordered the missionaries out." },
          // 2245: Ieyasu banned Christianity in 1614
          { t: "Christianity banned", why: "Ieyasu officially banned Christianity in 1614." },
          // 2275: in the 1630s Japanese ships were forbidden to trade overseas
          { t: "Japanese ships kept home", why: "In the 1630s Japanese ships were forbidden to sail overseas." },
          // 2280: Dutch traders were confined to Deshima
          { t: "Dutch kept on Deshima", why: "By the 1640s only Dutch and Chinese ships came, and the Dutch lived on Deshima." },
        ],
      },
      {
        title: "Portugal in Asia",
        after: "Later the Dutch and English broke Portugal's trading empire.",
        steps: [
          // 79: da Gama reached Calicut in 1498
          { t: "Da Gama reaches Calicut", why: "Da Gama's ships reached Calicut in 1498." },
          // 455: da Gama's second voyage in 1502 forced ports into tribute
          { t: "Ports forced into tribute", why: "On his second voyage in 1502, da Gama forced ports to pay tribute." },
          // 457: a combined Egyptian and Indian fleet was beaten off Diu in 1509
          { t: "Fleet beaten off Diu", why: "An Egyptian and Indian fleet was beaten off Diu in 1509." },
          // 497: Goa was captured in 1510
          { t: "Goa is captured", why: "The Portuguese captured Goa in 1510." },
          // 498: Malacca was stormed the next year
          { t: "Malacca is stormed", why: "The Portuguese stormed Malacca in 1511." },
        ],
      },
      {
        title: "Ming China",
        after: "The Manchus ruled China as the Qing dynasty.",
        steps: [
          // 988: Hongwu expelled the Mongols
          { t: "Hongwu drives out the Mongols", why: "Hongwu drove out the Mongols and became the first Ming emperor." },
          // 1226: Zheng He's voyages from 1405
          { t: "Zheng He's voyages begin", why: "Zheng He's seven voyages began in 1405." },
          // 1234: after 1433 the voyages were abandoned
          { t: "The voyages are stopped", why: "After 1433 the Ming gave up the voyages and rebuilt the Great Wall." },
          // 1317: Jesuits at court from the 1580s
          { t: "Jesuits arrive at court", why: "From the 1580s Jesuits such as Ricci worked at the Ming court." },
          // 2000: toppled in 1644 by rebels from within
          { t: "Rebels topple the Ming", why: "In 1644 rebels from inside China toppled the Ming." },
        ],
      },
    ],
    learn: [
      "Nobunaga, Hideyoshi and Ieyasu united Japan",
      "Japan banned Christianity in 1614 and kept only Dutch and Chinese traders",
      "Portugal took Goa in 1510 and Malacca in 1511",
    ],
  },
};
