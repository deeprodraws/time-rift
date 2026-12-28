// Chapter 12 learning minigames. Facts from D's textbook (Stearns ch 12, Early Latin America),
// OCR at /mnt/project-files/time-rift/ch12/chapter12-text.txt
export const LEARN = {
  // The Admiral at Havana. The convoy is loading. Sail the galleon and catch only the cargo
  // that fits the call: the Spanish fleet's cargo, Brazil's exports, or goods that stayed
  // in the Americas. Traps are true goods from the other two groups.
  convoy: {
    party: 'fleet',
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Sail and catch only the cargo that fits the call",
    rider: "Galleon",
    riderColor: 0x7a4a24,
    waves: 3,
    perWave: 6,
    speed: 64,
    cats: [
      {
        name: "Spain's treasure fleet cargo",
        items: [
          // p-14: Potosi in upper Peru, the largest mine of all
          { t: "Potosi silver", why: "Potosi in upper Peru was the biggest silver mine, and silver was the fleet's main cargo." },
          // p-14: Mexico's Zacatecas became a wealthy mining center
          { t: "Zacatecas silver", why: "Zacatecas in Mexico was a rich silver town, and its silver sailed for Spain." },
          // p-15: galleons carried the silver belonging to the crown
          { t: "The crown's silver", why: "Big armed galleons carried the silver that belonged to the Spanish crown." },
          // p-15: Manila galleons brought Chinese silks to Mexico, then the convoy took them to Spain
          { t: "Chinese silk", why: "Manila galleons brought Chinese silk to Mexico, and the convoy took it on to Spain." },
          // p-15: porcelain from Manila, shipped on with the silver
          { t: "Chinese porcelain", why: "Porcelain crossed the Pacific from Manila, then sailed to Spain with the silver." },
          // p-15: lacquer from Manila
          { t: "Lacquer from Manila", why: "Lacquer came on the Manila galleons and joined the silver fleet to Spain." },
        ],
      },
      {
        name: "Brazil's exports",
        items: [
          // p-19: at first only the dyewood trees in the forests drew interest
          { t: "Dyewood", why: "At first the only thing in Brazil that drew the Portuguese was dyewood." },
          // p-20: Brazil was the world's leading sugar producer for most of a century
          { grim: true, t: "Plantation sugar", why: "Brazil was the world's leading sugar producer, worked by enslaved Africans." },
          // p-21: gold strikes in Minas Gerais started a gold rush
          { t: "Minas Gerais gold", why: "Gold strikes in Minas Gerais made Brazil the West's biggest gold source." },
          // p-21: the discovery of gold and later of diamonds
          { t: "Diamonds", why: "After gold, diamonds were found in Brazil's interior too." },
          // p-21: exports of sugar and tobacco stayed important during the gold boom
          { t: "Brazilian tobacco", why: "Tobacco, with sugar, stayed an important Brazilian export during the gold boom." },
          // p-28: Pombal's monopoly company started cotton plantations in the Amazon region
          { t: "Amazon cotton", why: "Under Pombal, a monopoly company started cotton plantations in the Amazon." },
          // p-28: the export of wild cacao from the Amazonian forests
          { t: "Wild Amazon cacao", why: "Pombal's Amazon company also exported wild cacao from the forests." },
        ],
      },
      {
        name: "Goods kept in the Americas",
        items: [
          // p-15: haciendas produced grains for consumers in America
          { t: "Hacienda grain", why: "Haciendas grew grain mostly for buyers in America, not for Europe." },
          // p-15: haciendas produced grapes
          { t: "Hacienda grapes", why: "Hacienda grapes were for people in the colonies, not for export." },
          // p-15: haciendas produced livestock
          { t: "Hacienda livestock", why: "Hacienda livestock fed the colonies, which became self-sufficient in food." },
          // p-15: sheep raising led to small textile sweatshops making common cloth
          { t: "Common cloth", why: "Small sweatshops, mostly worked by women, made common cloth for the colonies." },
          // p-14: Peru's mines were supplied from distant regions with mules
          { t: "Mules for the mines", why: "Peru's high mines were supplied with mules from distant regions." },
          // p-14: coca leaves dulled hunger and eased work at high altitude
          { t: "Coca for miners", why: "Coca leaves went to the mines to dull hunger and ease work up high." },
          // p-14: mercury from Huancavelica was used to get silver out of the ore
          { t: "Huancavelica mercury", why: "Mercury from Huancavelica was used in American mines to pull silver from ore." },
        ],
      },
    ],
    learn: [
      "Silver was the heart of Spain's empire and sailed home in armed convoys",
      "Manila galleons linked China to Mexico, and their silk went on to Spain",
      "Haciendas fed the colonies, while Brazil exported sugar, then gold",
    ],
  },
};
