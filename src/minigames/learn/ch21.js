// Chapter 21 learning minigames. Facts from Stearns, World Civilizations, 8th
// ed., chapter 21 (Russia and Japan: Industrialization Outside the West), in
// our own words.
export const LEARN = {
  // The Emperor's Rider: Japan takes the old order apart. Orders and reasons are in party/rider-rules.js (textbook PDF pages 631 to 635).
  fog: {
    party: 'fog', mode: 'fog', goal: 'Find the ship that carries the right answer',
    teach: [
      { h: 'Japan grows strong', t: 'After 1868 Japan built a modern army, and with help from Western advisors, a modern navy. In 1894 it fought China for power over Korea, the land between them, and by 1895 it had won. In 1902 Britain became its ally.',
        facts: [['Liaodong  (lyow-DONG)', 'Land Japan won from China in 1895. Russia and others forced Japan to give it back.']] },
      { h: 'Russia comes closer', t: 'Russia built a railway all the way from Europe to the Pacific Ocean, and began moving into Manchuria, in the north of China. Japan feared that Korea would be next.',
        facts: [['Manchuria  (man-CHOOR-ee-uh)', 'The north of China.'], ['Trans-Siberian railway', 'It joined European Russia to the Pacific.']] },
      { h: 'War breaks out in 1904', t: 'Japan attacked the Russian ships at Port Arthur, a harbor in China. Almost everyone thought Russia would win. But Japan had the better navy, and Russia was too far away to send help quickly.',
        facts: [['Nicholas II', 'The last tsar, or emperor, of Russia.'], ['Baltic Sea', 'The sea in Europe the Russian fleet came from.']] },
      { h: 'What the war changed', t: 'At Tsushima Strait the Russian fleet was crushed, and that ended the war. Angry Russians rose up in the Revolution of 1905, so the tsar had to allow a parliament. In 1910 Japan took over Korea.',
        facts: [['Tsushima  (tsoo-SHEE-mah)', 'The water between Japan and Korea.'], ['The Duma  (DOO-mah)', 'Russia\'s new parliament.']] },
    ],
    learn: [
      'Japan and Russia both wanted power in Manchuria and Korea. In 1904 they went to war over it',
      'The Russian fleet had to come all the way from the Baltic Sea. Japan\'s better navy crushed it at Tsushima Strait, and that ended the war',
      'Losing set off the Revolution of 1905 in Russia, and the tsar had to allow a parliament, the Duma. Japan took over Korea in 1910',
    ],
  },
  rider: {
    party: "rider",
    mode: "rider",
    goal: "Ride for the emperor, and cut down only what the new Japan has ended",
    teach: [
      { h: "The shogun falls", t: "For centuries a general called the shogun ran Japan. Lords ruled the regions under him, and samurai were their warriors. In 1868 the shogun lost power, and a new emperor took over.",
        facts: [["Meiji  (MAY-jee)", "The new emperor's reign. It means Enlightened."], ["Shogun", "The general who used to rule. His flags and orders are over."]] },
      { h: "One country, open for trade", t: "In 1871 the government took the regions away from the lords and sent its own officials. Then it cleared away the old rules that got in the way of buying and selling.",
        facts: [["Guild", "A closed club of sellers. It chose who could sell. Ended."], ["Toll gate", "You had to pay to pass with goods. Ended."]] },
      { h: "Modern ways, old heart", t: "Japan copied useful things from the West, like the calendar, the metric system and haircuts. It also built schools, post offices and railroads. But it kept its own beliefs.",
        facts: [["Topknot", "The old samurai hairstyle. Western haircuts replaced it."], ["Shinto", "Japan's own religion. Its shrines stayed."]] },
      { h: "The end of the samurai", t: "By 1876 the samurai were no longer a special class, and their pay had stopped. Some rose up in 1877. A new army stopped them.",
        facts: [["The new army", "It drafted ordinary men, not only samurai."]] },
    ],
    learn: [
      "For centuries a general called the shogun ran Japan, with lords under him and samurai as his warriors",
      "In 1868 a new emperor took over. His reign is called Meiji, which means Enlightened. Officials soon replaced the lords",
      "To grow strong, Japan freed its trade and copied Western ways. It kept its emperor, its Shinto faith and its family life",
      "By 1876 the samurai had lost their rank and pay. Some rose up in 1877 and lost to a new army of drafted men",
    ],
  },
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
    party: 'express',
    // story pages for somebody who has not read the chapter (teach.js). In the pairs below, `plain` says the answer in easier words.
    teach: [
      { h: "A railway across Russia",
        t: "Russia is huge, and in the late 1800s most of its people were poor farmers. Its ruler, the tsar, wanted factories and railways like those in Western Europe. The proudest project was a railway through the forests of Siberia, all the way to the Pacific Ocean.",
        facts: [["Witte", "Say VIT-uh. The tsar's money minister, who got factories built"]] },
      { h: "Free, but still poor",
        t: "Most farmers had been serfs: they belonged to a noble's land and could not leave. In 1861 Tsar Alexander II freed them. But they had to pay for their land for years, so many stayed poor and angry.",
        facts: [["Zemstvos", "Say ZEMST-vohs. New councils that ran local roads and schools"]] },
      { h: "New ideas, and dark times",
        t: "The tsar kept all the power, and some people planned to end his rule. In 1881 a bomb killed Alexander II. The next tsars ruled harder. Jewish people suffered mass attacks, called pogroms, and many left Russia.",
        facts: [["Bakunin", "He wanted no government at all"], ["Lenin", "He planned a revolution made by the workers"]] },
      { h: "1905: the people rise up",
        t: "Russia lost a war against Japan. Workers stopped working and farmers rebelled. The tsar gave in a little and allowed a parliament. Later he took away most of its power.",
        facts: [["Duma", "Say DOO-ma. Russia's new parliament"], ["Stolypin", "A minister who changed the rules about farm land"]] },
    ],
    partyLearn: [
      "Witte used tariffs and foreign money to speed up industry",
      "Lenin's Bolsheviks were Marxist revolutionaries",
      "The Duma came from 1905 but was soon stripped of power",
    ],
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      { a: "Witte", b: "Finance minister", plain: "in charge of the tsar's money", why: "Sergei Witte pushed industry with tariffs and Western money." },
      { a: "Lenin", b: "Led the Bolsheviks", plain: "rebels who wanted the workers to rule", why: "Lenin adapted Marxism for Russia and led the Bolsheviks." },
      { a: "Bakunin", b: "Anarchist", plain: "somebody who wants no government", why: "Anarchists such as Bakunin wanted to end all formal government." },
      { a: "Duma", b: "National parliament", plain: "a meeting that has a say in the laws", why: "The tsar created the Duma after the Revolution of 1905." },
      { a: "Zemstvos", b: "Local councils", plain: "people who ran their own district", why: "Zemstvos ran roads, schools and regional matters." },
      { a: "Kulaks", b: "Go-getting farmers", plain: "a few who got ahead of the rest", why: "Kulaks bought more land and grew more after the Stolypin reforms." },
      { a: "Intelligentsia", b: "Educated radicals", plain: "thinkers and students who wanted change", why: "The intelligentsia were educated Russians who wanted deep change." },
      { solemn: true, a: "Pogroms", b: "Attacks on Jews", plain: "crowds hurt people and took what they owned", why: "Pogroms drove many Jews to leave Russia." },
      { a: "Trans-Siberian", b: "Railway to the Pacific", plain: "the very line you are driving on", why: "It linked European Russia with the Pacific." },
      { a: "Stolypin", b: "Peasant land reforms", plain: "a minister with new rules for farm land", why: "His reforms eased redemption payments and freed land sales." },
      { a: "Pavlov", b: "Studied reflexes", plain: "what a body does without thinking", why: "Ivan Pavlov did research on conditioned reflexes." },
      { a: "Tchaikovsky", b: "Composer", plain: "he wrote music", why: "Tchaikovsky's music was part of Russia's cultural flowering." },
    ],
    learn: [
      "Witte used tariffs and foreign money to speed up industry",
      "Lenin's Bolsheviks were Marxist revolutionaries",
      "The Duma came from 1905 but was soon stripped of power",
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
