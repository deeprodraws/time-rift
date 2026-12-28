// Chapter 4 learning minigames. Facts from D's textbook (Stearns ch 4), OCR at
// /mnt/project-files/time-rift/chapter-4/chapter4-ocr.txt. This OCR has no
// page markers, so comments name the printed book page (p.105 and so on).

export const LEARN = {
  // The Persian astronomer at Dadu. Kubilai kept Mongols apart in some ways,
  // took up Chinese ways in others, and leaned on experts from Muslim lands.
  stars: {
    mode: 'sort', party: 'stars',
    goal: "Sort Kubilai's China: Mongol, Chinese or Muslim?",
    bins: ['Kept Mongols apart', 'Took up Chinese ways', 'From Muslim lands'],
    count: 10,
    items: [
      // p.105: Chinese scholars forbidden to learn the Mongol script
      { t: 'Mongol script for top-level records', b: 0, why: 'Kubilai even forbade Chinese scholars to learn the Mongol script used at the top.' },
      // p.105: Mongols forbidden to marry ethnic Chinese
      { t: 'No marrying ethnic Chinese', b: 0, why: 'Kubilai banned Mongols from marrying ethnic Chinese to keep the two groups apart.' },
      // p.105: Mongol military forces stayed separate
      { t: 'Mongol army kept separate', b: 0, why: 'Mongol military forces were kept separate from the Chinese.' },
      // p.105: a tent camp in traditional Mongol style in the imperial city
      { t: 'A tent camp inside the imperial city', b: 0, why: 'Kubilai kept Mongol customs, including a traditional tent camp in the imperial city.' },
      // p.105: refused to bring back the civil service exams
      { t: 'No Chinese civil service exams', b: 0, why: 'Kubilai refused to restore the exams so Confucian scholars could not dominate.' },
      // p.106: Mongols on top of the new social structure
      { t: 'Mongols at the top of society', b: 0, why: 'The Yuan social order put Mongols on top and ethnic Chinese below their allies.' },
      // p.106: capital at Dadu on the site of earlier dynasties
      { t: 'Capital on old Chinese dynasty land', b: 1, why: 'Kubilai built his capital at Dadu, the site earlier Chinese dynasties had used.' },
      // p.106: Chinese rituals and classical music at court
      { t: 'Chinese rituals and classical music', b: 1, why: 'Kubilai brought Chinese rituals and classical music into his court.' },
      // p.106: left his tent enclosure for an imperial palace
      { t: 'Living in a palace, not a tent', b: 1, why: 'Kubilai himself gave up his tent enclosure to live in an imperial palace.' },
      // p.106: adopted the Chinese calendar
      { t: 'Kubilai adopts the Chinese calendar', b: 1, why: 'Kubilai adopted the Chinese calendar for the Yuan Empire.' },
      // p.106: son educated by the best Confucian scholars
      { t: 'His son taught by Confucian scholars', b: 1, why: 'Kubilai had his son taught by top Confucian scholars to be a proper emperor.' },
      // p.106: sacrifices to ancestors at a special temple
      { t: 'Sacrifices at an ancestor temple', b: 1, why: 'Kubilai offered sacrifices to his ancestors at a temple in the imperial city.' },
      // p.107: Muslims designed and supervised the imperial city
      { t: 'Muslim designers plan the capital', b: 2, why: "Muslims designed and supervised the building of Kubilai's Chinese-style city." },
      // p.107: Muslims proposed new tax collection systems
      { t: 'Muslim advisors: better tax systems', b: 2, why: 'Muslim advisors proposed new systems to collect taxes more efficiently.' },
      // p.107: Persian astronomers brought advanced instruments
      { t: 'Middle Eastern star instruments', b: 2, why: 'Persian astronomers brought Middle Eastern instruments to watch the sky.' },
      // p.108: Persian astronomers corrected the Chinese calendar
      { t: 'Persian astronomers fix the calendar', b: 2, why: 'Kubilai adopted the Chinese calendar, but Persian astronomers corrected it.' },
      // p.108: the most accurate maps the Chinese had seen
      { t: 'Persian maps, the most accurate yet', b: 2, why: 'Persian astronomers made some of the most accurate maps China had ever seen.' },
      // p.108: Muslim doctors ran the imperial hospitals
      { t: 'Muslim doctors run the hospitals', b: 2, why: 'Muslim doctors ran the imperial hospitals and added 36 volumes of medicine.' },
    ],
    learn: [
      'Kubilai took up Chinese ways but kept Mongols separate and on top',
      'He refused the civil service exams, which angered the scholar-gentry',
      'Muslim and Persian experts brought maps, medicine and a better calendar',
    ],
  },

  // The Khan's kinswoman, who wrestles her suitors. The textbook does not name
  // her, so the rider is 'You'. Each wave asks for one group of women.
  wrestle: {
    mode: 'lanes',
    scene: 'steppe',
    sprite: 'hero',
    goal: 'Catch only the women the sign names. Dodge the rest.',
    rider: 'You',
    riderColor: 0xd6782e,
    waves: 3,
    perWave: 6,
    cats: [
      {
        name: 'Mongol women in Yuan China',
        items: [
          // p.106: refused to adopt foot-binding
          { t: 'Refused foot-binding', why: 'Mongol women in China refused to bind their feet.' },
          // p.106: kept their rights to property
          { t: 'Kept property rights', why: 'Mongol women kept their rights to property and control in the household.' },
          // p.106: free to move about town and countryside
          { t: 'Moved about freely', why: 'Mongol women kept the freedom to move about the town and countryside.' },
          // p.107: led their own hunting parties
          { t: 'Led hunting parties', why: 'Mongol women rode to the hunt, some at the head of their own hunting parties.' },
          // p.107: a cousin's daughter went to war
          { t: 'Went to war', why: "The daughter of one of Kubilai's cousins went to war." },
          // p.107: she would not marry until a suitor threw her in wrestling
          { t: 'Wrestled her suitors', why: 'She refused to marry until a suitor could throw her in a wrestling match.' },
          // p.107: Chabi was a key political advisor
          { t: 'Chabi advised Kubilai', why: "Chabi, Kubilai's wife, was one of his most important political advisors." },
        ],
      },
      {
        name: 'Chinese women (Confucian)',
        items: [
          // p.112: feet bound from age 5 or 6
          { t: 'Feet bound from age 5', why: "Chinese mothers bound their daughters' feet as early as age 5 or 6." },
          // p.112: easier for husbands to confine wives to the compound
          { t: 'Kept in the compound', why: 'Bound feet made it easier for husbands to keep wives in the family compound.' },
          // p.112: only work inside the household, such as textiles
          { t: 'Textile work at home', why: 'Bound feet meant women could only do household work like making textiles.' },
          // p.113: status hinged on bearing male children
          { t: 'Rank rose with sons', why: "A Chinese woman's status hinged mostly on bearing sons." },
          // p.113: moving from daughter-in-law to mother-in-law
          { t: 'Rose to mother-in-law', why: 'A Chinese woman gained respect by going from daughter-in-law to mother-in-law.' },
          // p.107 and p.113: Neo-Confucian arguments for confining women
          { t: 'Neo-Confucian limits', why: 'As Neo-Confucianism grew, the arguments for confining women multiplied.' },
          // p.113: upper-class daughters wrote poetry and painted
          { t: 'Upper-class poets', why: 'Upper-class Chinese daughters were often taught to read, write poetry and paint.' },
        ],
      },
      {
        name: 'Women in Vietnam',
        items: [
          // p.120: foreign travelers noted women dominated marketing
          { t: 'Ran the town markets', why: 'Travelers noticed that Vietnamese women dominated the markets.' },
          // p.120: Ho Xuan Huong, the famous woman writer
          { t: 'Poet Ho Xuan Huong', why: 'Ho Xuan Huong was a Vietnamese woman writer who mocked Confucian rules.' },
          // p.120: her poem Sharing a Husband ridiculed polygamy
          { t: 'Mocked polygamy', why: 'In Sharing a Husband, Ho Xuan Huong ridiculed polygamy as the norm.' },
          // p.120: nuclear families instead of extended households
          { t: 'Nuclear families', why: 'Vietnamese families were nuclear, not the big extended households of China.' },
          // p.120: resented male-privileging Confucian codes
          { t: 'Hated Confucian codes', why: 'Vietnamese women writers openly resented strict Confucian rules for women.' },
          // p.120: freer, like women across Southeast Asia
          { t: 'Freer, like SE Asia', why: 'Like women across most of Southeast Asia, Vietnamese women had more freedom.' },
        ],
      },
    ],
    learn: [
      'Mongol women in China kept their freedom and refused foot-binding',
      'Confucian China confined women more and more, with foot-binding as the mark',
      'Vietnamese women were freer and pushed back against Confucian rules',
    ],
  },

  // The neighbor's samurai champion. Spot the one fact that is not about
  // warrior Japan. All four cards are true, but one is from China under the
  // Yuan, Vietnam, Korea, the Mongols or Western Europe.
  shout: {
    mode: 'spot',
    goal: 'Find the one fact that is not about samurai Japan',
    count: 6,
    rounds: [
      // p.118 Vietnam exams, p.114 samurai customs
      { q: 'Which is NOT about samurai Japan?', opts: ['Battle times were negotiated', 'Warriors shouted their lineage', 'Seppuku restored family honor', 'Civil service exams began'], odd: 3, why: 'The Tran emperors of Vietnam started civil service exams. Japan had no such exams.' },
      // p.104 Japan's defense, p.117 Vietnam's guerrilla war
      { q: 'Which did NOT happen in Japan?', opts: ['Typhoons wrecked Mongol fleets', 'A wall was built on Kyushu', 'Crops burned, then ambushes', 'Mongol envoys were beheaded'], odd: 2, why: 'Vietnam burned its crops and used ambushes. Japan had typhoons and a coastal wall.' },
      // p.113 bushi duties, p.108 Muslim doctors in Yuan China
      { q: 'Which was NOT a bushi lord job?', opts: ['Administered the local law', 'Ran the imperial hospitals', 'Supervised public works', 'Collected revenue for himself'], odd: 1, why: 'Muslim doctors ran the Yuan imperial hospitals. Bushi ran law, works and taxes.' },
      // p.113 bushi fortresses, p.105 Kubilai's tent camp
      { q: 'Which is NOT part of a bushi fort?', opts: ['A Mongol-style tent camp', 'Granaries for peasant rice', 'Blacksmith forges and stables', 'Earthen walls and ditches'], odd: 0, why: "The tent camp stood in Kubilai's imperial city. Bushi forts had granaries and forges." },
      // p.115 Japanese peasants, p.109 Kubilai's village school plan
      { q: 'Which is NOT about Japanese peasants?', opts: ['Bound to the land as serfs', 'Banned from carrying swords', 'Village schools were planned', 'Turned to pure land Buddhism'], odd: 2, why: "Kubilai's advisors planned village schools in China. Japanese peasants became serfs." },
      // p.114 samurai weapons, p.104 Mongol gunpowder bombs
      { q: 'Which is NOT samurai gear?', opts: ['Curved steel swords', 'Powerful longbows and spears', 'Steel slats and leather armor', 'Ceramic gunpowder bombs'], odd: 3, why: 'The Mongols threw gunpowder bombs at the samurai. Samurai fought with swords and bows.' },
      // p.115 Kamakura, p.117 Vietnam's Tran ruler
      { q: 'Which is NOT about the Kamakura era?', opts: ['The Minamoto set up the bakufu', 'A Tran ruler became a vassal', 'The Hojo held the real power', 'The emperor stayed at Kyoto'], odd: 1, why: "The Tran ruler of Vietnam agreed to be Kubilai's vassal. Japan never did." },
      // p.116 Japanese and Western feudalism compared
      { q: 'Which is NOT Japanese feudalism?', opts: ['Contracts and many lawyers', 'Loyalty to the local lord', 'Group ties with no contract', 'Ritual combat of champions'], odd: 0, why: 'Western feudalism ran on contracts and grew lawyers. Japan relied on group loyalty.' },
      // p.104 and p.105 Japan after the invasions, p.104 Korea's ships
      { q: 'Which is NOT about Japan after the Mongols?', opts: ['Smiths reforged samurai swords', 'Less need to copy China', 'Hojo Tokimune backed Zen', 'A vassal sent ships and sailors'], odd: 3, why: "Korea's ruler gave Kubilai ships and sailors. Japan beat the Mongols and grew confident." },
      // p.114 samurai combat, p.104 the Mongol attack on Kyushu
      { q: 'Which is NOT a samurai battle custom?', opts: ['Duels between local heroes', 'Massed units, poison arrows', 'Lots of shouting, few deaths', 'Fighting for local lords'], odd: 1, why: 'The Mongols attacked in massed units with poison arrows. Samurai dueled one on one.' },
    ],
    learn: [
      'Samurai served local bushi lords, not the emperor at Kyoto',
      'Battles were ritual duels with shouted lineages, and seppuku saved honor',
      'Japan beat the Mongols and moved toward a feudal order like Europe',
    ],
  },
};
