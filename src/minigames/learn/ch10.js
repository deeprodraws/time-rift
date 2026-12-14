// Chapter 10 learning minigames. Facts from D's textbook (Stearns ch 10, "The World Economy"),
// OCR at /mnt/project-files/time-rift/ch10/chapter10-text.txt.
export const LEARN = {
  // Prince Henry's caravel sails south, all the way to da Gama in India.
  // Meters: Ships, Gold, Crew. Best choices are what the textbook says made it work.
  voyage: {
    mode: "decide",
    goal: "Get Portugal to India. Keep every meter alive",
    keepOrder: true,
    count: 8,
    meters: [
      { name: "Ships", start: 5 },
      { name: "Gold", start: 5 },
      { name: "Crew", start: 5 },
    ],
    rounds: [
      // p-04: from 1434 each expedition went a little farther than its predecessor
      {
        q: "Prince Henry sends caravels down the African coast every year. How far should each one try to go?",
        opts: [
          { t: "A little farther than the last one", fx: [0, 1, 1], best: true, why: "Each Portuguese expedition went a bit farther and came home with pepper and stories of gold." },
          { t: "Straight to India in a single trip", fx: [-3, -1, -2], why: "Europeans still knew little of the wider world. Portugal pushed south step by step instead." },
          { t: "Just stay near the Azores", fx: [0, -2, -1], why: "The island colonies raised hopes, but staying there would never find a sea route to the Indies." },
        ],
      },
      // p-03, p-04: oar ships could not go far. New sails, hulls and the compass allowed mid-ocean sailing
      {
        q: "Far from land, the coast is gone and the wind keeps shifting. What gets the caravel through?",
        opts: [
          { t: "Its new mix of sails, plus a compass", fx: [1, 0, 1], best: true, why: "Caravel sails worked with different winds, and the compass let ships leave coastal waters." },
          { t: "Oars, like a Mediterranean galley", fx: [-3, 0, -1], why: "Small oar-driven Mediterranean ships could not travel far into the oceans." },
          { t: "Hug the coast and never lose sight of land", fx: [-1, -1, 0], why: "Better hulls, sails and compasses freed European ships from depending on coastal waters." },
        ],
      },
      // p-08: voyages lasted months or years, scurvy, one expedition took only bachelors
      {
        q: "Voyages last for months. Scurvy spreads and the sailors are always tired. Who do you sign on?",
        opts: [
          { t: "Only unmarried men", fx: [0, 0, 1], best: true, why: "One expedition took only bachelors, since married men would miss their families too much." },
          { t: "Married men who miss their families", fx: [0, 0, -3], why: "Captains feared married men would miss home too much on voyages lasting months or years." },
        ],
      },
      // p-04: they rounded the Cape in 1488, but weary sailors forced the expedition back
      {
        q: "Your ships round the Cape of Good Hope, but the worn-out sailors demand to go home. What now?",
        opts: [
          { t: "Turn back now and try again later", fx: [0, -1, 1], best: true, why: "Weary sailors forced the expedition that rounded the Cape back home. India had to wait." },
          { t: "Force them on toward India", fx: [-1, 0, -4], why: "The sailors were too weary to go on. Even the real expedition had to turn back." },
        ],
      },
      // p-04: after news of Columbus in 1492, Portugal redoubled its efforts to beat Spain
      {
        q: "News arrives: Columbus has found new lands in the west for Spain. What should Portugal do?",
        opts: [
          { t: "Push even harder for India", fx: [2, -1, 0], best: true, why: "Portugal redoubled its efforts, hoping to stay ahead of the new Spanish competition." },
          { t: "Switch to Spain's western route", fx: [-1, -2, 0], why: "Portugal kept to the route around Africa, and that is the one that reached India." },
          { t: "Stop the voyages to save money", fx: [-2, 0, -2], why: "Portugal did the opposite. Spanish competition made it push harder." },
        ],
      },
      // p-04: da Gama reached India with the aid of a Hindu pilot picked up in East Africa
      {
        q: "In East Africa, da Gama's four ships face the open Indian Ocean. How do you find India?",
        opts: [
          { t: "Hire a Hindu pilot who knows the way", fx: [0, 0, 1], best: true, why: "Da Gama's fleet reached India with a Hindu pilot picked up in East Africa." },
          { t: "Ask the Muslim merchants for help", fx: [0, -1, -2], why: "Muslim merchants had long run this trade and were hostile to the Portuguese." },
          { t: "Sail east and hope for land", fx: [-2, 0, -2], why: "The Portuguese needed local knowledge. A Hindu pilot guided da Gama across." },
        ],
      },
      // p-04: they brought only crude goods like iron pots, but had some gold, and got a small load of spices
      {
        q: "In India, buyers shrug at your iron pots, and Muslim traders work against you. How do you get spices?",
        opts: [
          { t: "Pay with the gold you brought along", fx: [0, -1, 0], best: true, why: "The Portuguese had only crude goods to sell, but some gold bought them a small load of spices." },
          { t: "Keep trying to sell the iron pots", fx: [0, -3, -1], why: "Indian buyers had little use for crude European goods like iron pots." },
          { t: "Sail home with an empty hold", fx: [-1, -2, -1], why: "Da Gama did not go home empty. His gold bought a small load of spices." },
        ],
      },
      // p-04: on a later trip Europeans substituted force. Da Gama used ships' guns to intimidate
      {
        q: "On a later trip you still have little that India wants to buy. What did da Gama do?",
        opts: [
          { t: "Used the ships' guns to force his way in", fx: [1, 3, -1], best: true, why: "Da Gama's guns frightened merchants and his men killed many. Force made up for weak trade goods." },
          { t: "Brought finer goods from Europe", fx: [0, -2, 0], why: "Europe had few goods Asians wanted. That is exactly why the Portuguese turned to force." },
        ],
      },
    ],
    learn: [
      "Caravels, the compass and guns let Europe sail and fight far from home",
      "Portugal reached India step by step, with help from a Hindu pilot",
      "Europe had little Asia wanted to buy, so it used gold, silver and force",
    ],
  },

  // Porcelain Merchant, Macao. A galleon carries cargo. Catch what fits the flow named each wave.
  porcelain: {
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Catch the cargo that fits the order at the top",
    rider: "Galleon",
    riderColor: 0x8a5a3a,
    waves: 3,
    perWave: 6,
    cats: [
      {
        name: "Asian goods Europe wanted",
        items: [
          // p-02: silver used to buy Indian spices and Chinese porcelain and silk
          { t: "Chinese porcelain", why: "Europeans loved it so much they called fine porcelain china." },
          { t: "Chinese silk", why: "American silver paid for the Chinese silk Europeans had long wanted." },
          { t: "Indian spices", why: "Spices were why Europe wanted a sea route to India." },
          // p-14: India sold manufactured cotton textiles for New World silver
          { t: "Indian cotton cloth", why: "India sold cotton textiles to Europeans in return for American silver." },
          // p-05: Indonesia, the center of spice production
          { t: "Indonesian spices", why: "The islands of Indonesia were the center of spice production." },
          // p-14: Chinese took orders for porcelain designs through Indonesia
          { t: "Porcelain to order", why: "Chinese merchants took design orders through Indonesia and made them at home." },
        ],
      },
      {
        name: "Carried INTO the Americas",
        items: [
          // p-08: smallpox and measles killed millions of Native Americans
          { t: "Smallpox", why: "Native Americans had no immunity to smallpox, and millions died." },
          { t: "Measles", why: "Measles was an Afro-Eurasian disease new to the Americas." },
          // p-10: horses and cattle introduced to the New World
          { t: "Horses", why: "Europeans brought horses to the Americas." },
          { t: "Cattle", why: "Cattle came over with Europeans, making animal raising more alike worldwide." },
          // p-10: sheep grazing devastated vegetation
          { t: "Sheep", why: "Sheep grazed so close that they wrecked plant life in parts of the Americas." },
          // p-10: Old World grains, African yams, fruit trees like the apple
          { t: "Apple trees", why: "Fruit trees like the apple were brought to the Americas." },
          { t: "African yams", why: "African yams were carried across the Atlantic to the Americas." },
          // p-11: slave trade with Africa supplied labor
          { t: "Enslaved Africans", why: "With native workers lost to disease, Europeans shipped millions of enslaved Africans." },
        ],
      },
      {
        name: "Shipped OUT of the Americas",
        items: [
          // p-02: Potosi silver, Mexican silver
          { t: "Potosi silver", why: "Potosi in Bolivia had an enormous silver vein that fed world trade." },
          { t: "Mexican silver", why: "Mexican mines also shipped silver out to the world." },
          // p-08: corn and sweet potatoes spread to China, the Mediterranean and Africa
          { t: "Corn", why: "American corn spread to China and became a staple in Africa." },
          { t: "Sweet potatoes", why: "Chinese merchants learned of sweet potatoes from Spaniards in the Philippines." },
          // p-10: potato introduced to Europe, French fries in Paris
          { t: "Potatoes", why: "When Europeans took up the potato around 1700, their population jumped too." },
          // p-12, p-13: sugar from the West Indies, Antigua plantations
          { t: "Sugar", why: "Plantations in the West Indies grew sugar for export to Europe." },
          // p-11: North American fur trade
          { t: "Beaver furs", why: "The fur trade cut beaver numbers in North America by nearly half." },
          // p-12: cash crops like tobacco from dependent areas
          { t: "Tobacco", why: "Dependent areas like the Americas grew cash crops such as tobacco." },
        ],
      },
    ],
    learn: [
      "American silver flowed to China and India to pay for Asian goods",
      "Disease, animals and slaves went into the Americas, silver and crops came out",
    ],
  },
};
