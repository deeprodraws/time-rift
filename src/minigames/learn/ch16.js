// Chapter 16 learning minigames. Facts from D's textbook (Stearns ch 16, Asian Transitions in an
// Age of Global Change), text at /mnt/project-files/time-rift/ch16/chapter16-text.txt.
// Each comment gives the line number in that file.
export const LEARN = {
  // The market master at Calicut. Goods fall toward the three zones of the Asian sea trade.
  zones: {
    mode: "sort",
    goal: "Send each good to the part of the trade it comes from",
    bins: ["Arab zone", "India", "China"],
    count: 10,
    items: [
      // 324: an Arab zone anchored on the glass, carpets and tapestries of the Islamic heartlands
      { t: "Glass", b: 0, why: "Glass came from the Islamic heartlands, the Arab zone of the trade." },
      { t: "Carpets", b: 0, why: "Carpets were a great product of the Arab zone in the west." },
      { t: "Tapestries", b: 0, why: "Tapestries came from the Islamic lands of the Arab zone." },
      // 324: at the head of the Red Sea and the Persian Gulf
      { t: "Head of the Persian Gulf", b: 0, why: "The Arab zone sat at the head of the Red Sea and the Persian Gulf." },
      { t: "Head of the Red Sea", b: 0, why: "The Arab zone was anchored at the head of the Red Sea and the Persian Gulf." },
      // 325: India, with its superb cotton textiles, dominated the central portions of the system
      { t: "Cotton textiles", b: 1, why: "India's superb cotton textiles were famous across the whole trade." },
      { t: "Middle of the network", b: 1, why: "India dominated the central part of the Asian sea trade." },
      // 81: Calicut, an ancient emporium on the Malabar Coast of India
      { t: "Calicut's market", b: 1, why: "Calicut was a great old market on India's Malabar Coast." },
      // 603: the English concentrated along the coasts of India and on the cotton cloth trade
      { t: "English cloth trade", b: 1, why: "The English traded along India's coasts, mostly in cotton cloth." },
      // 326: China excelled in producing paper, porcelain and silk textiles
      { t: "Paper", b: 2, why: "China excelled at making paper, at the eastern end of the trade." },
      { t: "Porcelain", b: 2, why: "Porcelain was one of China's finest products." },
      { t: "Silk textiles", b: 2, why: "China excelled at silk, and it formed the eastern pole of the trade." },
      // 966: Chinese silk, tea, ceramics and lacquer ware were in high demand
      { t: "Tea and lacquer ware", b: 2, why: "Chinese tea and lacquer ware were wanted all over Asia and Europe." },
      // 326: China formed the eastern pole of the trading network
      { t: "Eastern end of the trade", b: 2, why: "China formed the eastern pole of the Asian sea trade." },
    ],
    learn: [
      "The Asian sea trade had three zones: Arab, Indian and Chinese",
      "Arab glass and carpets, Indian cotton, Chinese paper, porcelain and silk",
      "Spices came mainly from Ceylon and the eastern Indonesian islands",
    ],
  },

  // The Dutch captain at Malacca. Sail through the Indian Ocean and catch only what belongs
  // to the European power called out at the top.
  sail: {
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Sail and catch only what fits the call",
    rider: "Dutch captain",
    riderColor: 0xe8802e,
    waves: 3,
    perWave: 6,
    speed: 64,
    cats: [
      {
        name: "Portuguese",
        items: [
          // 496: in 1507 they took Ormuz at the southern end of the Persian Gulf
          { t: "Fort at Ormuz", why: "The Portuguese took Ormuz in 1507 and built a fort there." },
          // 497: in 1510 they captured Goa
          { t: "Took Goa in 1510", why: "The Portuguese captured Goa on India's west coast in 1510." },
          // 498: the next year they stormed Malacca
          { t: "Stormed Malacca", why: "The Portuguese stormed Malacca in 1511." },
          // 522: sought, with little success, to impose a licensing system
          { t: "Licenses for ships", why: "The Portuguese tried to make every ship buy a license. It mostly failed." },
          // 455: da Gama's second expedition in 1502 forced ports into a tribute regime
          { t: "Tribute from ports", why: "In 1502 da Gama forced ports in Africa and India to pay Portugal tribute." },
          // 2189: in 1543 shipwrecked Portuguese sailors washed up on Kyushu
          { t: "Shipwreck on Kyushu", why: "Shipwrecked Portuguese sailors reached Japan in 1543." },
          // 457: an Egyptian and Indian fleet was defeated off Diu in 1509
          { t: "Victory off Diu", why: "In 1509 the Portuguese beat an Egyptian and Indian fleet off Diu." },
        ],
      },
      {
        name: "Dutch",
        items: [
          // 577: the Dutch built a port at Batavia on Java in 1620
          { t: "Batavia on Java", why: "The Dutch built Batavia on Java in 1620, close to the spice islands." },
          // 575: the Dutch captured Malacca
          { t: "Took Malacca", why: "The Dutch captured Malacca from the Portuguese." },
          // 592: they uprooted clove, nutmeg and mace plants on islands they did not control
          { t: "Uprooted spice plants", why: "The Dutch uprooted spice plants on islands they did not control." },
          // 771: in the hills of Java the Dutch took to growing coffee
          { t: "Coffee in Java", why: "The Dutch moved into western Java's hills, where coffee grew well." },
          // 2280: Dutch traders were confined to Deshima in Nagasaki Bay
          { t: "Deshima island", why: "Japan kept the Dutch traders on Deshima, a tiny island at Nagasaki." },
          // 597: spice profits helped sustain Holland's golden age
          { t: "Holland's golden age", why: "Spice profits helped pay for Holland's golden age." },
          // 599: they came to rely on fees for carrying goods within Asia
          { t: "Fees for carrying goods", why: "Later the Dutch made most money carrying goods between Asian ports." },
        ],
      },
      {
        name: "Spanish",
        items: [
          // 777: the conquest of Luzon and the northern islands in the 1560s
          { t: "Conquest of Luzon", why: "Spain conquered Luzon and the northern Philippines in the 1560s." },
          // 794: Mindanao, a Muslim kingdom, resisted the Spanish
          { t: "Failed on Mindanao", why: "The Muslim kingdom of Mindanao beat off the Spanish." },
          // 776: the pope had given them half of the world in 1493
          { t: "Pope's grant of 1493", why: "In 1493 the pope gave Spain half the world to explore and settle." },
          // 903: friars ran towns and served as officials
          { t: "Friars as officials", why: "In the Philippines, Spanish friars often acted as officials." },
          // 906: Christian teachings were taught in Spanish
          { t: "Prayers in Spanish", why: "Filipinos were taught the faith in Spanish, not their own languages." },
          // 2278: the Spanish were excluded from Japan
          { t: "Shut out of Japan", why: "Japan shut the Spanish out when it closed its ports." },
        ],
      },
    ],
    learn: [
      "Portugal took ports by force and built forts: Ormuz, Goa, Malacca",
      "The Dutch built Batavia and held the clove, nutmeg and mace trade",
      "Spain conquered Luzon, but Muslim Mindanao held out",
    ],
  },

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

  // The old samurai at Nagasaki. Put each story in order.
  unify: {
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
        after: "Japan stayed closed to the West for about two centuries.",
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
