// Chapter 20 learning minigames. Every fact is from the owner's textbook (Stearns, World
// Civilizations, 8th ed., chapter 20: Civilizations in Crisis: The Ottoman Empire, the Islamic
// Heartlands, and Qing China). Each comment names the section it comes from.
export const LEARN = {
  // The sultan's agent in Istanbul, 1826. Put each story in order. (20.1, 20.1.1)
  kettles: {
    mode: "order",
    goal: "Put each story in order",
    time: 9,
    chains: [
      {
        title: "Mahmud II breaks the Janissaries",
        after: "With the Janissaries gone, Mahmud II could reform on Western lines.",
        steps: [
          { t: "A secret army is trained", why: "Mahmud II secretly built a small trained army, coached by European experts." },
          { t: "Agents stir up a mutiny", why: "In 1826 Mahmud ordered his agents to stir the Janissaries into a mutiny." },
          { t: "Soup kettles are tipped over", why: "The mutiny began when angry Janissaries overturned their giant soup pots at the barracks." },
          { t: "Janissaries fill the streets", why: "They surged through Istanbul like a crowd rather than an army." },
          { t: "The new army meets them", why: "The sultan's drilled new troops was waiting, and the Janissaries were destroyed." },
        ],
      },
      {
        title: "Ottoman reform, step by step",
        after: "The Tanzimat reforms ran until the constitution of 1876.",
        steps: [
          { t: "First printing press", why: "The first Ottoman printing press was set up in 1727." },
          { t: "Selim III plans a new army", why: "Selim III, sultan from 1789, wanted a new army and navy." },
          { t: "Janissaries topple Selim", why: "A Janissary revolt toppled Selim III in 1807." },
          { t: "Mahmud ends the Janissaries", why: "Mahmud II destroyed the Janissaries in 1826." },
          { t: "Tanzimat reforms begin", why: "The Tanzimat reforms ran from 1839 to 1876." },
        ],
      },
      {
        title: "The Balkans slip away",
        after: "After that, Istanbul itself was threatened again and again.",
        steps: [
          { t: "Serbia rises in revolt", why: "Serbs launched a big rebellion in 1804." },
          { t: "Greece revolts", why: "The Greek revolt broke out in the early 1820s. Force could not stop it." },
          { t: "Greece is independent", why: "By 1830 the Greeks had won back their independence." },
          { t: "Serbia wins its freedom", why: "Serbia gained its freedom in 1867." },
          { t: "Most of the Balkans are lost", why: "Near 1880 the Ottomans had lost almost the whole Balkan region." },
        ],
      },
    ],
    learn: [
      "Selim III's reforms cost him his throne in 1807",
      "Mahmud II built a secret army, then destroyed the Janissaries in 1826",
      "Serbia and Greece broke away, and most of the Balkans followed",
    ],
  },

  // The newspaper editor in Istanbul, 1908. Who did what? (20.1.1, 20.1.2)
  reforms: {
    mode: "sort",
    goal: "Who did it? Send each card to the right bin",
    bins: ["Tanzimat reforms", "Abdul Hamid", "Young Turks"],
    count: 10,
    items: [
      { t: "University on Western lines", b: 0, why: "In the Tanzimat years universities were rebuilt on a Western model." },
      { t: "State post and telegraph", b: 0, why: "A government post and telegraph were Tanzimat reforms." },
      { t: "Railways in the 1860s", b: 0, why: "Railways were built in the 1860s, during the Tanzimat reforms." },
      { t: "Constitution of 1876", b: 0, why: "The Tanzimat era ended with a constitution in 1876, based on European models." },
      { t: "Newspapers in major towns", b: 0, why: "Newspapers were set up in the major towns during the Tanzimat reforms." },
      { t: "Legal reforms that helped religious minorities", b: 0, why: "Tanzimat new laws did much to help religious minorities." },
      { t: "Cancelled the constitution", b: 1, why: "Abdul Hamid nullified the constitution and ruled as a despot." },
      { t: "Limited freedom of the press", b: 1, why: "Abdul Hamid restricted civil liberties, above all the freedom of the press." },
      { t: "Jailed suspected troublemakers", b: 1, why: "Under Abdul Hamid dissidents were jailed, and some were tortured or killed." },
      { t: "Railway from Berlin to Baghdad", b: 1, why: "The famous Berlin to Baghdad line was built under Abdul Hamid." },
      { t: "German military advisors", b: 1, why: "Under Abdul Hamid the army learned European methods, more and more from Germans." },
      { t: "Founded in Paris in 1889", b: 2, why: "Exiles founded the Society for Union and Progress, the Young Turks, in Paris in 1889." },
      { t: "Secret printing presses", b: 2, why: "The Young Turks ran secret presses that printed tracts against the regime." },
      { t: "The coup of 1908", b: 2, why: "The Young Turks took power in 1908, with hardly any blood spilled." },
      { t: "Brought the constitution back", b: 2, why: "The Young Turk officers restored the constitution and press freedoms." },
      { t: "Kept the sultan as a figurehead", b: 2, why: "After 1908 the sultan stayed only as a figurehead and religious authority." },
      { t: "Lost Libya to Italy", b: 2, why: "The Young Turks lost a war with Italy over Libya." },
    ],
    learn: [
      "Tanzimat reforms (1839-1876): schools, post, telegraph, railways, a constitution",
      "Abdul Hamid cancelled the constitution but kept modernizing the army and railways",
      "The Young Turks restored the constitution in the coup of 1908",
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

  // The river pilot at Canton, 1839. Sail and catch only what fits the call. (20.3.1, 20.3.3)
  opium: {
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Sail and catch only what fits the call",
    rider: "River pilot",
    riderColor: 0x7a4a2a,
    waves: 3,
    perWave: 6,
    speed: 60,
    cats: [
      {
        name: "What China sold",
        items: [
          { t: "Tea", why: "British merchants had long sought Chinese tea." },
          { t: "Silk textiles", why: "Silk was one of China's great exports, paid for in silver." },
          { t: "Fine porcelain", why: "Fine porcelain was one of the goods Britain wanted from China." },
        ],
      },
      {
        name: "The British side",
        items: [
          { t: "Opium from India", why: "British merchants sold opium raised in upland eastern India." },
          { t: "Gunboats", why: "British gunboats routed China's old war junks." },
          { t: "Hong Kong", why: "After the first war, Hong Kong became a center of British trade." },
          { t: "Cry of free trade", why: "The British said Lin's seizures broke the principles of free trade." },
          { t: "Troops sent ashore", why: "A British expeditionary force also beat the Chinese on land." },
        ],
      },
      {
        name: "Lin Zexu's campaign",
        items: [
          { t: "Blockade at Canton", why: "Lin blockaded the European trading areas in Canton." },
          { t: "Warehouses searched", why: "Lin had the foreign warehouses searched for opium." },
          { t: "Opium destroyed", why: "Lin had all the opium he seized destroyed." },
          { t: "Sent into exile", why: "After China lost, the emperor sent Lin to a remote province." },
          { t: "Famous for honesty", why: "Lin was famous for being impossible to corrupt." },
        ],
      },
    ],
    learn: [
      "Britain paid silver for tea, silk and porcelain until it began selling opium",
      "Lin Zexu blockaded Canton and destroyed the opium in 1839",
      "Britain won the Opium War, and Hong Kong and other ports were opened",
    ],
  },

  // The old examiner in Beijing, 1900. Match each name to what it means. (20.3)
  names: {
    mode: "match",
    goal: "Match each name to what it means",
    left: "Name",
    right: "What it means",
    count: 5,
    rounds: 2,
    pairs: [
      { a: "Kangxi", b: "Scholar emperor", why: "The Kangxi emperor was a Confucian scholar in his own right." },
      { a: "Compradors", b: "Import-export merchants", why: "Compradors handled goods in and out along southern China." },
      { a: "Lin Zexu", b: "Destroyed the opium", why: "Lin Zexu blockaded Canton and destroyed the opium." },
      { a: "Hong Xiuquan", b: "Prophet of the Taipings", why: "Hong Xiuquan, who failed the exams four times, led the Taiping Rebellion." },
      { a: "Nanjing", b: "Taiping capital", why: "The Taipings made Nanjing their capital in 1853." },
      { a: "Zeng Guofan", b: "Raised a provincial army", why: "Zeng Guofan raised provincial forces that helped stop the Taipings." },
      { a: "Self-strengthening", b: "Modern armies and railways", why: "Self-strengthening leaders modernized armies and welcomed railways and factories." },
      { a: "Cixi", b: "Crushed the 1898 reforms", why: "The dowager empress Cixi crushed the reforms of 1898." },
      { a: "Boxers", b: "Rose to expel foreigners", why: "The Boxer Rebellion of 1898 aimed to drive foreigners out of China." },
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
