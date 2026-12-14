// Chapter 13 learning minigames. Facts from D's textbook (Stearns ch 13, Africa and the Africans
// in the Age of the Atlantic Slave Trade), OCR at /mnt/project-files/time-rift/ch13/chapter13-text.txt
export const LEARN = {
  // The bronze caster in Benin. The plaques will remember the rulers who faced the Europeans.
  // Advise them one by one, in order: Kongo, Benin, Asante, Dahomey. The best choice is what
  // the ruler did and the text shows working. The text is honest about the costs, so the
  // People meter shows them too.
  cast: {
    mode: "decide",
    goal: "Advise African rulers as the Europeans arrive",
    keepOrder: true,
    count: 6,
    meters: [
      { name: "Power", start: 5 },
      { name: "Trade", start: 5 },
      { name: "People", start: 5 },
    ],
    rounds: [
      // p-05: Kongo royals converted, Portugal and Kongo exchanged ambassadors with a certain equality.
      // Trade was the basis of Portuguese relations with Africans.
      {
        q: "Kongo, early 1500s. Portuguese missionaries and advisors arrive. What does King Nzinga Mvemba do?",
        opts: [
          { t: "Become Christian and swap ambassadors with Portugal", fx: [1, 2, 0], best: true,
            why: "Nzinga Mvemba converted, and at first Kongo and Portugal dealt with each other almost as equals." },
          { t: "Let missionaries in but refuse all trade", fx: [0, -2, 0],
            why: "Kongo did trade. Trade was the whole basis of Portugal's dealings with African kingdoms." },
          { t: "Turn the Portuguese away from the coast", fx: [-1, -2, 0],
            why: "Nzinga Mvemba welcomed them, and with Portuguese help he brought all of Kongo to Christianity." },
        ],
      },
      // p-05: enslavement of his subjects led Nzinga Mvemba to try to end the slave trade and limit
      // the Portuguese. Only partly successful because Portugal controlled Kongo's trade and contacts.
      {
        q: "Now the Portuguese are enslaving Kongo's own people. What does Nzinga Mvemba try to do?",
        opts: [
          { t: "Try to end the slave trade and limit the Portuguese", fx: [-1, -1, 2], best: true,
            why: "He tried, but it only partly worked, since Portugal controlled Kongo's trade and contacts." },
          { t: "Let the trade grow for more Portuguese goods", fx: [0, 1, -3],
            why: "The enslavement of his own subjects is exactly what pushed Nzinga Mvemba to fight the trade." },
        ],
      },
      // p-14: as early as 1516 the ruler of Benin limited the slave trade. Most trade was controlled by
      // the king and was in pepper, textiles and ivory. European pressure and noble goals later grew a
      // slave trade, but Benin never made it its main source of revenue.
      {
        q: "Benin, 1516. Portuguese traders admire your court and want to trade. What does the ruler of Benin do?",
        opts: [
          { t: "Limit slave sales and trade pepper, cloth and ivory", fx: [2, 1, 1], best: true,
            why: "Benin's ruler limited the slave trade and kept most trade with Europeans under the king's control." },
          { t: "Let the nobles trade with Europeans as they like", fx: [-2, 1, -1],
            why: "The king kept control. Later, noble goals and European pressure did grow a slave trade in Benin." },
          { t: "Make selling captives the kingdom's main income", fx: [0, 1, -3],
            why: "Benin never made the slave trade its main source of revenue or its state policy." },
        ],
      },
      // p-13: about 20 small Akan states. Oyoko clans cooperated and got firearms after 1650. Osei Tutu
      // took the title asantehene, the golden stool united the clans, subordinate areas kept autonomy,
      // and an all-Asante council advised the ruler. p-14: Dahomey eliminated conquered royal families.
      {
        q: "Gold Coast, late 1600s. The Akan live in about 20 small clan states. How does Osei Tutu build power?",
        opts: [
          { t: "Unite the clans under one ruler, keep local rights", fx: [3, 0, 1], best: true,
            why: "Osei Tutu became asantehene. The golden stool united the clans, and local areas kept some autonomy." },
          { t: "Wipe out the royal families of every clan", fx: [1, 0, -2],
            why: "That was Dahomey's way. Osei Tutu linked the clans and was advised by an all-Asante council." },
          { t: "Keep the clans apart, each trading alone", fx: [-2, -1, 0],
            why: "Asante's rise began when the Oyoko clans cooperated and got firearms after 1650." },
        ],
      },
      // p-13: military reforms, conquest and control of the trade routes. By 1700 the Dutch dealt
      // directly with Asante. Slaves became almost two-thirds of Asante's trade.
      // p-12: states just beyond the coast redirected trade toward it and expanded.
      {
        q: "Asante is united, but the Dutch on the coast still ignore it. What does Asante do next?",
        opts: [
          { t: "Reform the army and seize the main trade routes", fx: [2, 2, -1], best: true,
            why: "The Dutch began to deal directly with Asante, but slaves became almost two-thirds of its trade." },
          { t: "Ask Portugal for missionaries and advisors", fx: [-1, -2, 0],
            why: "That was Kongo's path, and Portugal ended up dominating Kongo's trade." },
          { t: "Stay inland and leave coastal trade to others", fx: [-1, -2, 0],
            why: "States just beyond the coast grew strong by pulling trade toward the Europeans." },
        ],
      },
      // p-14: King Agaja seized Whydah. Dahomey eliminated the royal families and customs of conquered
      // areas, forming a unified state with a professional army that outlasted some neighbors. Oyo had
      // a council that shared power. p-15: Dahomey became a slaving state, with negative effects on society.
      {
        q: "Dahomey, 1720s. King Agaja has taken the port of Whydah. What does he do with the lands he conquers?",
        opts: [
          { t: "Remove their royal families, impose Dahomey's ways", fx: [2, 0, -2], best: true,
            why: "It built a unified state that outlasted neighbors, but its slave trade dependence harmed its society." },
          { t: "Keep their kings as partners in a loose league", fx: [-2, 0, 0],
            why: "Agaja did the opposite. Dahomey removed conquered royal families to make one unified state." },
          { t: "Share power with a ruling council, like Oyo", fx: [-1, 0, 1],
            why: "Oyo's council shared power, but by the 1720s firearms let Dahomey's kings rule alone." },
        ],
      },
    ],
    learn: [
      "Benin limited the slave trade and traded pepper, cloth and ivory instead",
      "Kongo's king tried to end the trade, but Portugal controlled Kongo's trade",
      "Guns for captives built Asante and Dahomey but harmed African societies",
    ],
  },

  // Zumbi at Palmares. Guard the roads and catch only what fits the call: ways enslaved people
  // resisted, African culture that survived in the Americas, or steps toward abolition.
  defend: {
    mode: "lanes",
    scene: "jungle",
    sprite: "ff_spear",
    goal: "Guard Palmares and catch only what fits the call",
    rider: "Zumbi",
    riderColor: 0x5a3a22,
    waves: 3,
    perWave: 6,
    speed: 64,
    cats: [
      {
        name: "Ways people resisted slavery",
        items: [
          // p-25: running away was present wherever slaves were held
          { t: "Running away", why: "Running away and direct confrontation happened wherever people were enslaved." },
          // p-25: Palmares, a kingdom of runaways, held out for a century
          { t: "Palmares", why: "Palmares, a runaway kingdom in Brazil, fought off Portugal and the Dutch for a century." },
          // p-26: Suriname runaways fought an almost endless war in the rain forest until a truce
          { t: "Suriname Maroons", why: "Runaways in Suriname fought expeditions in the rain forest until a truce." },
          // p-20: the horror of the voyage sometimes led to resistance and mutiny on the ships
          { t: "Mutiny on slave ships", why: "Captives on the Middle Passage sometimes rose up in mutiny on the ships." },
          // p-23: several Akan-led rebellions in Jamaica
          { t: "Akan-led rebellions", why: "Jamaica saw several rebellions led by Akan people from West Africa." },
          // p-25: the largest slave rebellion in Brazil, in Bahia, by Muslim Yoruba and Hausa slaves
          { t: "Bahia rebellion", why: "Muslim Yoruba and Hausa slaves led Brazil's largest slave rebellion in Bahia." },
          // p-25: African runaways disrupted communications on Hispaniola
          { t: "Hispaniola runaways", why: "Very early on, runaways on Hispaniola disrupted communications." },
          // p-25: a plot to rebel was uncovered in Mexico City
          { t: "Mexico City plot", why: "A plot to rebel was uncovered in Mexico City." },
        ],
      },
      {
        name: "African culture kept alive",
        items: [
          // p-25: candomble, Yoruba religion in Brazil, still flourishes
          { t: "Candomble in Brazil", why: "Candomble is a full African religion, from the Yoruba, still alive in Brazil." },
          // p-25: vodun in Haiti, from the Aja
          { t: "Vodun in Haiti", why: "Haitian vodun grew from Aja religion and still flourishes today." },
          // p-25: obeah in the English islands
          { t: "Obeah in the islands", why: "Obeah was the name for African religious practice in the English islands." },
          // p-20: Africans arrived keeping their languages
          { t: "African languages", why: "The Middle Passage did not strip people of their languages." },
          // p-20: they kept memories of their past
          { t: "Memories of home", why: "Enslaved Africans arrived still holding memories of their past." },
          // p-20: they kept their artistic traditions
          { t: "Artistic traditions", why: "African artistic traditions crossed the ocean with the captives." },
          // p-25: many held Christianity and African beliefs at once and fused them
          { t: "Blending two faiths", why: "Many enslaved people held Christian and African beliefs at once and fused them." },
          // p-23: African nobles and religious leaders kept authority among the enslaved
          { t: "Nobles kept respect", why: "Enslaved African nobles and religious leaders still had authority in slave communities." },
        ],
      },
      {
        name: "Steps toward abolition",
        items: [
          // p-26: Rousseau wrote against slavery
          { t: "Rousseau's writing", why: "The French philosopher Rousseau wrote against slavery." },
          // p-26: Adam Smith wrote against it
          { t: "Adam Smith's writing", why: "The economist Adam Smith in England also wrote against slavery." },
          // p-26: John Wesley, a religious humanitarian, led the movement
          { t: "John Wesley", why: "John Wesley was one of the religious leaders of Britain's abolition movement." },
          // p-26: William Wilberforce led abolitionists in Parliament
          { t: "William Wilberforce", why: "Wilberforce led the abolitionists in Parliament against the merchants." },
          // p-26: the British slave trade was abolished
          { t: "British trade ban", why: "After long debate, Britain abolished its slave trade, then pushed others to." },
          // p-26: the British navy enforced the bans by capturing illegal slave ships
          { t: "Navy seizes slavers", why: "The British navy captured illegal slave ships to enforce the bans." },
          // p-22 and p-27: Equiano's book was widely read and helped change opinion
          { t: "Equiano's book", why: "Equiano's story of the Middle Passage was a sensation and helped turn opinion." },
          // p-27: writings of ex-slaves like Baquaqua contributed to the change of opinion
          { t: "Baquaqua's book", why: "Writings by ex-slaves like Baquaqua helped change opinion against slavery." },
        ],
      },
    ],
    learn: [
      "Enslaved people resisted by running away, revolts and runaway kingdoms",
      "African religions lived on in the Americas as candomble, vodun and obeah",
      "Abolition grew from new ideas, religious reformers, revolts and ex-slaves' books",
    ],
  },
};
