// Chapter 21 learning minigames. Facts from Stearns, World Civilizations, 8th
// ed., chapter 21 (Russia and Japan: Industrialization Outside the West), in
// our own words.
export const LEARN = {
  // The staff officer in the Crimea. Three belong together, one does not.
  war: {
    mode: "spot",
    goal: "Find the one that does not belong",
    count: 6,
    time: 10,
    rounds: [
      { q: "Fought Russia in the Crimea", opts: ["Britain", "France", "Ottoman Empire", "Prussia"], odd: 3,
        why: "Britain and France joined the Ottoman sultan. Prussia was not in that list." },
      { q: "Members of the Holy Alliance", opts: ["Russia", "Prussia", "Austria", "Britain"], odd: 3,
        why: "The Holy Alliance joined Russia, Prussia and Austria." },
      { q: "Why the West won the war", opts: ["Better artillery", "Ships to carry supplies", "Industrial strength", "Clever new tactics"], odd: 3,
        why: "The West won through industry, not better tactics." },
      { q: "Russia under Nicholas I", opts: ["More secret police", "Tighter censorship", "Watched schools", "A free parliament"], odd: 3,
        why: "Nicholas I tightened control. Russia had no parliament then." },
      { q: "Russia before reform", opts: ["Mostly farming", "Serf labor", "Behind in technology", "Many big factories"], odd: 3,
        why: "Russia was a farming society of serfs and lagged behind in industry." },
      { q: "Nicholas I crushed or opposed", opts: ["Decembrist officers", "Polish rebels", "Hungary's revolution", "His own secret police"], odd: 3,
        why: "He beat the Decembrists and Poles and helped Austria in Hungary. The police served him." },
      { q: "Writers and ideas in Russia", opts: ["Pushkin was admired", "Western art was welcome", "Radicals were censored", "Critics spoke freely"], odd: 3,
        why: "Western art was welcome, but political critics mostly worked in exile." },
    ],
    learn: [
      "Britain and France helped the Ottomans beat Russia in the Crimea",
      "The West won with industry: weapons, ships and supplies",
      "The defeat pushed Alexander II toward reform",
    ],
  },

  // The zemstvo doctor. Choose as Alexander II did.
  tsar: {
    mode: "decide",
    goal: "Choose as Alexander II chose",
    keepOrder: true,
    meters: [{ name: "Modern economy", start: 4 }, { name: "Nobles' support", start: 6 }, { name: "Tsar's power", start: 7 }],
    rounds: [
      { q: "Russia lost the war. What about the serfs?", opts: [
        { t: "Free them", fx: [2, -1, 0], best: true, why: "He freed the serfs in 1861, which helped build an urban labor force." },
        { t: "Keep serfdom as it is", fx: [-3, 1, -1], why: "He chose to free them. Russia needed workers who could move." },
      ] },
      { q: "Who gets the land?", opts: [
        { t: "Serfs get much land but must pay for it", fx: [0, 1, 0], best: true, why: "Redemption payments went to the nobles and tied peasants to their villages." },
        { t: "Serfs get all the land for free", fx: [0, -4, -1], why: "He did not. Peasants had to make redemption payments." },
        { t: "Serfs get freedom but no land", fx: [0, 1, -3], why: "That was closer to freed slaves elsewhere. Russian serfs got land." },
      ] },
      { q: "Towns and regions need roads and schools.", opts: [
        { t: "Create local councils, the zemstvos", fx: [1, 0, 0], best: true, why: "Zemstvos ran local matters but had no say in national policy." },
        { t: "Create a national parliament", fx: [0, -2, -4], why: "He did not share national power. The Duma came only after 1905." },
      ] },
      { q: "The army must do better next time.", opts: [
        { t: "Promote by merit and recruit more widely", fx: [2, -1, 0], best: true, why: "Army reform also taught many peasants new skills." },
        { t: "Change nothing", fx: [-3, 0, -2], why: "The Crimean defeat showed that the army had to change." },
      ] },
      { q: "Former serfs are now legally free. And the courts?", opts: [
        { t: "New law codes that cut old punishments", fx: [1, 0, 0], best: true, why: "New codes reduced the traditional punishments." },
        { t: "Keep every old punishment", fx: [-1, 0, -2], why: "His new law codes cut back the old punishments." },
      ] },
    ],
    learn: [
      "Serfs were freed in 1861 but had to make redemption payments",
      "Zemstvos gave local power only, never national power",
      "Reform changed much, but the tsar kept control",
    ],
  },

  // The striking worker in St. Petersburg.
  who: {
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      { a: "Witte", b: "Finance minister", why: "Sergei Witte pushed industry with tariffs and Western money." },
      { a: "Lenin", b: "Led the Bolsheviks", why: "Lenin adapted Marxism for Russia and led the Bolsheviks." },
      { a: "Bakunin", b: "Anarchist", why: "Anarchists such as Bakunin wanted to end all formal government." },
      { a: "Duma", b: "National parliament", why: "The tsar created the Duma after the Revolution of 1905." },
      { a: "Zemstvos", b: "Local councils", why: "Zemstvos ran roads, schools and regional matters." },
      { a: "Kulaks", b: "Go-getting farmers", why: "Kulaks bought more land and grew more after the Stolypin reforms." },
      { a: "Intelligentsia", b: "Educated radicals", why: "The intelligentsia were educated Russians who wanted deep change." },
      { a: "Pogroms", b: "Attacks on Jews", why: "Pogroms drove many Jews to leave Russia." },
      { a: "Trans-Siberian", b: "Railway to the Pacific", why: "It linked European Russia with the Pacific." },
      { a: "Stolypin", b: "Peasant land reforms", why: "His reforms eased redemption payments and freed land sales." },
      { a: "Pavlov", b: "Studied reflexes", why: "Ivan Pavlov did research on conditioned reflexes." },
      { a: "Tchaikovsky", b: "Composer", why: "Tchaikovsky's music was part of Russia's cultural flowering." },
    ],
    learn: [
      "Witte used tariffs and foreign money to speed up industry",
      "Lenin's Bolsheviks were Marxist revolutionaries",
      "The Duma came from 1905 but was soon stripped of power",
    ],
  },

  // The boatman in Edo Bay.
  ships: {
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Row out and catch only what fits the call",
    rider: "Boatman",
    riderColor: 0x3a5a7a,
    waves: 3,
    perWave: 6,
    speed: 62,
    cats: [
      {
        name: "Perry and the West",
        items: [
          { t: "Squadron in Edo Bay", why: "Perry brought his ships into Edo Bay in 1853." },
          { t: "Threat of bombardment", why: "Perry used the threat of his guns to insist on trade." },
          { t: "A consul in 1854", why: "In 1854 the United States won the right to station a consul." },
          { t: "Two ports in 1856", why: "Two ports were opened to trade in 1856." },
          { t: "Wants open markets", why: "The United States wanted markets for its growing economy." },
          { t: "Britain asks too", why: "Britain, Russia and Holland soon won similar rights." },
        ],
      },
      {
        name: "Schools and scholars",
        items: [
          { t: "Terakoya schools", why: "Terakoya taught commoners reading, writing and Confucianism." },
          { t: "Dutch Studies", why: "Dutch Studies scholars learned Western science through Dutch books." },
          { t: "National studies", why: "The national studies school praised Japanese traditions." },
          { t: "Neo-Confucianism", why: "Neo-Confucianism gained ground among the elite." },
          { t: "Western books allowed", why: "The ban on Western books ended in 1720." },
          { t: "Praise of Shinto", why: "National studies scholars honored Shinto and the emperor." },
        ],
      },
      {
        name: "Trouble at home",
        items: [
          { t: "Samurai stipends", why: "Paying the samurai strained the shogun's money." },
          { t: "Taxes rest on farms", why: "The shogun's taxes rested on farming, not on trade." },
          { t: "Rural riots", why: "Riots grew against rich peasants, merchants and landlords." },
          { t: "Daimyo resist opening", why: "Conservative daimyo opposed opening the country." },
          { t: "Appeal to the emperor", why: "The shogun turned to the emperor, who gained new importance." },
          { t: "Civil war in 1866", why: "Civil war broke out in Japan in 1866." },
        ],
      },
    ],
    learn: [
      "Perry forced Japan to open in 1853 and 1854",
      "Terakoya and Dutch Studies spread reading and Western science",
      "Money troubles, riots and foreign pressure sank the shogunate",
    ],
  },

  // The former samurai in Tokyo.
  meiji: {
    mode: "order",
    goal: "Put each story in order",
    time: 9,
    chains: [
      {
        title: "The shogun falls",
        after: "Japan began its Meiji reforms in the emperor's name.",
        steps: [
          { t: "Perry enters Edo Bay", why: "Perry arrived in 1853." },
          { t: "Two ports are opened", why: "Two ports opened to trade in 1856." },
          { t: "Civil war breaks out", why: "Civil war began in 1866." },
          { t: "Meiji emperor proclaimed", why: "The reformers proclaimed Mutsuhito in 1868." },
        ],
      },
      {
        title: "A new state",
        after: "The emperor still held great powers under the constitution.",
        steps: [
          { t: "Ministry of Industry", why: "The Ministry of Industry was set up in 1870." },
          { t: "Prefects replace daimyo", why: "Appointed prefects replaced the daimyo in 1871." },
          { t: "Last samurai uprising", why: "The final samurai uprising came in 1877." },
          { t: "A constitution", why: "The constitution was issued in 1889." },
          { t: "The Diet first meets", why: "Parliament first met in 1890." },
        ],
      },
      {
        title: "Japan expands",
        after: "Japan had joined the imperialist powers.",
        steps: [
          { t: "War with China", why: "Japan fought China in 1894 and 1895." },
          { t: "Alliance with Britain", why: "The alliance with Britain came in 1902." },
          { t: "War with Russia", why: "Japan went to war with Russia in 1904." },
          { t: "Korea is annexed", why: "Japan annexed Korea in 1910." },
        ],
      },
    ],
    learn: [
      "The Meiji government replaced daimyo with prefects in 1871",
      "The constitution of 1889 created the Diet",
      "Japan beat China, then Russia, and annexed Korea",
    ],
  },

  // Fukuzawa. Russia, Japan, or both?
  compare: {
    mode: "sort",
    goal: "Russia, Japan, or both?",
    bins: ["Russia", "Both", "Japan"],
    count: 12,
    items: [
      { t: "Freed the serfs in 1861", b: 0, why: "Emancipation was Russia's great reform." },
      { t: "Redemption payments", b: 0, why: "Russian peasants had to pay for their land." },
      { t: "Revolution of 1905", b: 0, why: "Russia had a revolution. Japan avoided one." },
      { t: "About half of industry foreign owned", b: 0, why: "By 1900 foreigners owned about half of Russian industry." },
      { t: "Trans-Siberian railroad", b: 0, why: "Russia built it to reach the Pacific." },
      { t: "The state led industry", b: 1, why: "In both, the government took the lead." },
      { t: "Industrialized outside the West", b: 1, why: "Both began full industrialization outside the West." },
      { t: "Had borrowed from others before", b: 1, why: "Japan had learned from China, Russia from Byzantium and the West." },
      { t: "Expanded into Manchuria or Korea", b: 1, why: "Both pushed into East Asia, which led to war in 1904." },
      { t: "Built railroads", b: 1, why: "Railroads were part of both industrial drives." },
      { t: "Samurai class abolished", b: 2, why: "Japan ended the samurai class between 1873 and 1876." },
      { t: "Zaibatsu combines", b: 2, why: "Huge industrial combines formed in Japan." },
      { t: "Business leaders joined government", b: 2, why: "Japan brought business leaders into government." },
      { t: "Schooling for all children", b: 2, why: "Meiji Japan set up universal primary schools." },
      { t: "Silk paid for machines", b: 2, why: "Japan exported silk to pay for imports." },
    ],
    learn: [
      "Both industrialized late with the state in the lead",
      "Japan changed more deeply and avoided revolution",
      "Russia leaned heavily on foreign owners",
    ],
  },
};
