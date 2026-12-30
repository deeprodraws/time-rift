// Chapter 20 learning minigames. Every fact is from the owner's textbook (Stearns, World
// Civilizations, 8th ed., chapter 20: Civilizations in Crisis: The Ottoman Empire, the Islamic
// Heartlands, and Qing China). Each comment names the section it comes from.
// The other three games of this chapter are in src/chapters/ch20/games.js.
export const LEARN = {
  // Rooftops of Canton. The rules, dates and reasons are in party/canton.js (textbook PDF pages 607 and 608).
  canton: {
    party: 'canton',
    mode: 'canton',
    goal: 'Grab the opium, leave honest trade',
    // the story pages, checked against textbook PDF pages 607 and 608
    teach: [
      { h: 'Silver for tea', t: 'Britain wants tea, silk and porcelain from China. But China wants almost nothing Britain makes, so Britain has to pay in silver, more and more of it.',
        facts: [['Porcelain', 'Fine, hard pottery from China, like cups and vases.'], ['Canton', 'A big port city in South China. The British ships wait here.']] },
      { h: 'The deadly trade', t: 'British merchants find something that sells: opium, a strong drug grown in India. People cannot stop using it. Now China pays, and its silver sails away.',
        facts: [['Lin Zexu', 'The honest official the emperor sends in the late 1830s to end the opium trade.'], ['Blockade', 'Closing a place off, so nothing gets in or out.']] },
    ],
    learn: [
      'Britain bought tea, silk and porcelain with silver, then sold opium from India to get its silver back',
      'In 1839 the official Lin Zexu had the opium in Canton seized and destroyed',
      'Britain went to war for its opium trade. China lost, and Hong Kong became a British port',
    ],
  },

  // The khedive's treasurer in Cairo. Rule Egypt from Muhammad Ali to 1882. (20.2.1, 20.2.2)
  khedive: {
    mode: "decide",
    goal: "Rule Egypt. Do not let any meter run out",
    keepOrder: true,
    count: 7,
    meters: [
      { name: "Treasury", start: 5 },
      { name: "Army", start: 5 },
      { name: "Freedom", start: 5 },
    ],
    rounds: [
      {
        q: "The French are gone and you are Muhammad Ali. Their guns impressed you. How do you build your army?",
        opts: [
          { t: "Draft peasants and hire French officers", fx: [-1, 3, 1], best: true,
            why: "He brought in Western-style conscription, hired French officers and imported Western arms." },
          { t: "Trust cavalry with armor and spears", fx: [0, -3, -1],
            why: "Napoleon's guns had just crushed Mamluk cavalry like that at the Pyramids." },
          { t: "Ask the Ottoman sultan for soldiers", fx: [0, -1, -2],
            why: "Muhammad Ali did the opposite. He defied the sultan and invaded Syria." },
        ],
      },
      {
        q: "The new army costs money. What do you order Egypt's peasants to do?",
        opts: [
          { t: "Grow more cotton, hemp and indigo", fx: [2, 0, 0], best: true,
            why: "He ordered more cotton, hemp and indigo, crops in growing demand in industrial Europe." },
          { t: "Grow only what each village eats", fx: [-2, -1, 0],
            why: "Muhammad Ali needed revenue for his army, so he pushed crops Europe would buy." },
          { t: "Make all Egypt's cloth in new factories", fx: [-2, 0, 0],
            why: "His textile factory plans were frustrated by the European powers and cheap imports." },
        ],
      },
      {
        q: "How else can Muhammad Ali's Egypt earn more?",
        opts: [
          { t: "Improve Alexandria's harbor, extend irrigation", fx: [2, 0, 0], best: true,
            why: "Better harbors and more irrigation had some success and raised revenue a little." },
          { t: "Spend it all on an empire beyond Egypt", fx: [-2, -1, 0],
            why: "Europe blocked his expansion. His empire beyond Egypt was crumbling when he died in 1849." },
          { t: "Count on grand plans for new schools", fx: [-1, 0, 0],
            why: "His plans for schools were bold, but not much came of them." },
        ],
      },
      {
        q: "Now you are one of his heirs. Cotton sells well in Europe. What about the farmland?",
        opts: [
          { t: "Keep growing food beside the cotton", fx: [0, 0, 1], best: true,
            why: "The heirs did not. Cotton spread at the expense of food, and Egypt leaned on one export." },
          { t: "Plant cotton in place of food grains", fx: [1, 0, -2],
            why: "That is what happened. Egypt depended on one export, and most peasants went hungry." },
        ],
      },
      {
        q: "The treasury is short again. Where does the money go?",
        opts: [
          { t: "Balance the books first", fx: [1, 0, 1], best: true,
            why: "The khedives could not balance their books, so they fell into debt to European financiers." },
          { t: "Pastimes for the idle palace elite", fx: [-3, 0, 0],
            why: "Much of the khedives' revenue was squandered on costly amusements of the idle elite." },
          { t: "Campaigns to rule the upper Nile", fx: [-2, -1, 0],
            why: "Most of the rest was squandered on fruitless campaigns in the Sudan." },
        ],
      },
      {
        q: "European financiers offer loans. They want cheap cotton and a share in a canal at Suez.",
        opts: [
          { t: "Borrow as little as you can", fx: [-1, 0, 1], best: true,
            why: "The khedives borrowed heavily instead, and the bankers ended up with much of the canal." },
          { t: "Borrow freely and sell canal shares", fx: [2, 0, -3],
            why: "Debt and the canal gave the British and French ever more interest in Egypt." },
        ],
      },
      {
        q: "1882. To save money you dismissed Egyptian officers, and Ahmad Arabi has risen in revolt.",
        opts: [
          { t: "Listen to your Egyptian officers", fx: [0, 1, 1], best: true,
            why: "The khedive did not. He asked the British for help, and their control of Egypt began." },
          { t: "Call in the British", fx: [0, -2, -4],
            why: "He did. Britain crushed Arabi, then ran Egypt through puppet khedives." },
        ],
      },
    ],
    learn: [
      "Muhammad Ali built a Western-style army but could not transform Egypt",
      "Cotton and debt made Egypt depend on Europe",
      "The Suez Canal (1869) and Arabi's revolt (1882) brought British control",
    ],
  },

  // The Mahdist judge in the Sudan. One of four does not belong. (20.2.3)
  mahdi: {
    mode: "spot",
    goal: "Three belong together. Find the one that does not",
    count: 6,
    time: 14,
    rounds: [
      { q: "Which was NOT forbidden in the Mahdist state?", opts: ["Smoking", "Dancing", "Alcoholic drink", "Slavery"], odd: 3,
        why: "Smoking, dancing and drink were forbidden. The ban on slavery was lifted." },
      { q: "Which did NOT mark Muhammad Ahmad as the Mahdi?", opts: ["A cleft between his teeth", "A mole on his right cheek", "Descent from the Prophet", "A degree from the exams"], odd: 3,
        why: "He had the signs people expected and a Sufi teacher. The exams belong to China." },
      { q: "Which was NOT a complaint about Egypt's rule?", opts: ["Corrupt officials", "Heavy taxes on peasants", "Favorites among the tribes", "Too many soup kettles"], odd: 3,
        why: "Egypt's rule was corrupt, taxed heavily and played favorites. The kettles were the Janissaries'." },
      { q: "Which did NOT belong to Kitchener's army?", opts: ["Machine guns", "Artillery", "An expeditionary force", "Spears and charms"], odd: 3,
        why: "The Mahdists' spears and magical garments were no match for machine guns and artillery." },
      { q: "Which is NOT true of the Khalifa Abdallahi?", opts: ["One of the Mahdi's commanders", "Led after the Mahdi died", "Built a strong state", "Dug the Suez Canal"], odd: 3,
        why: "Abdallahi followed the Mahdi and built a strong state. The canal is Egypt's story." },
      { q: "Which is NOT a place in the Sudan's story?", opts: ["Khartoum", "Omdurman", "The upper Nile", "Nanjing"], odd: 3,
        why: "Nanjing was the Taiping capital in China. The others are on the upper Nile." },
      { q: "Which was NOT the Mahdi's way?", opts: ["Purge Islam of superstition", "Guerrilla tactics", "A jihad against the Egyptians", "Borrow Western science"], odd: 3,
        why: "Borrowing Western science was the answer of al-Afghani and Abduh, not the Mahdi." },
      { q: "Which did NOT anger people in the northern Sudan?", opts: ["Egypt's corrupt rule", "Egypt's heavy taxes", "Egypt's move to end the slave trade", "The Mahdi's victories"], odd: 3,
        why: "Egyptian rule and its attack on the slave trade angered them. The Mahdi's victories thrilled them." },
    ],
    learn: [
      "Muhammad Ahmad, the Mahdi, proclaimed a jihad against the Egyptians and the British",
      "The Khalifa Abdallahi built a strict Mahdist state",
      "Kitchener's machine guns destroyed it at Omdurman in 1898",
    ],
  },

  // The old examiner in Beijing, 1900. Match each name to what it means. (20.3)
  names: {
    party: 'dragon',
    mode: "match",
    goal: "Match each name to what it means",
    left: "Name",
    right: "What it means",
    count: 5,
    rounds: 2,
    teach: [
      { h: "A great empire",
        t: "From 1644 one royal house, the Qing (say \"ching\"), ruled China. Around 1700 the country was strong and rich. Ships came from Europe to buy its tea, silk and porcelain, and paid with silver.",
        facts: [["Kangxi", "Emperor around 1700, and a great scholar"], ["Compradors", "Merchants who traded with the foreigners"]] },
      { h: "The Opium War",
        t: "British traders began to sell opium in China. It is a drug, and people could not stop taking it. China ordered an end to it. In 1839 Britain answered with warships, and won. China had to open its ports.",
        facts: [["Lin Zexu", "The honest official who destroyed the opium"]] },
      { h: "A war inside China",
        t: "In the 1850s a huge rebellion broke out. The rebels, called Taipings, promised land for the poor and a better life for women. It was one of the deadliest risings of the 1800s, and it failed.",
        facts: [["Hong Xiuquan", "Their leader, a failed student and preacher"], ["Nanjing", "The city they made their capital"], ["Zeng Guofan", "The official whose army helped to stop them"]] },
      { h: "The last emperor",
        t: "Some leaders wanted to change China, so that it could stand up to Europe. The palace said no. More rebels rose. In 1912 the last emperor, a small boy, lost his throne.",
        facts: [["Cixi", "She ruled from behind the throne, against change"], ["Boxers", "Rebels who wanted all foreigners out"], ["Sun Yat-sen", "He wanted a new nation, with no emperor"]] },
    ],
    pairs: [
      { a: "Kangxi", b: "Scholar emperor", why: "The Kangxi emperor was a Confucian scholar in his own right." },
      { a: "Compradors", b: "Import-export merchants", why: "Compradors handled goods in and out along southern China." },
      { a: "Lin Zexu", b: "Destroyed the opium", why: "Lin Zexu blockaded Canton and destroyed the opium.", solemn: true },
      { a: "Hong Xiuquan", b: "Prophet of the Taipings", why: "Hong Xiuquan, who failed the exams four times, led the Taiping Rebellion.", solemn: true },
      { a: "Nanjing", b: "Taiping capital", why: "The Taipings made Nanjing their capital in 1853.", solemn: true },
      { a: "Zeng Guofan", b: "Raised a provincial army", why: "Zeng Guofan raised provincial forces that helped stop the Taipings.", solemn: true },
      { a: "Self-strengthening", b: "Modern armies and railways", why: "Self-strengthening leaders modernized armies and welcomed railways and factories." },
      { a: "Cixi", b: "Crushed the 1898 reforms", why: "The dowager empress Cixi crushed the reforms of 1898." },
      { a: "Boxers", b: "Rose to expel foreigners", why: "The Boxer Rebellion of 1898 aimed to drive foreigners out of China.", solemn: true },
      { a: "Triads", b: "A secret society", why: "The Triads were one of the secret societies that opposed the Qing." },
      { a: "Sun Yat-sen", b: "Voice of the revolutionaries", why: "Sun Yat-sen spoke for rebels who wanted a new nation, not a new dynasty." },
      { a: "Puyi", b: "Last emperor, a small boy", why: "Puyi, a small boy, was deposed in February 1912." },
      { a: "Liang Qichao", b: "Wrote A People Made New", why: "The reformer Liang Qichao published the journal A People Made New." },
    ],
    learn: [
      "The Taiping Rebellion nearly toppled the Qing in the 1850s and 1860s",
      "Cixi blocked reform, and the Boxer Rebellion failed",
      "The exams ended in 1905, and the last emperor was deposed in 1912",
    ],
  },
};
