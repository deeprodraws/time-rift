// Chapter 9 learning minigames. Facts from D's textbook (Stearns ch 9, "The World in 1450"),
// OCR at /mnt/project-files/time-rift/ch9/chapter9-text.txt.
export const LEARN = {
  // Brunelleschi in Florence. Match the people of the 1400s to what they did.
  dome: {
    mode: "match",
    goal: "Match each person to what they did",
    left: "Person",
    right: "What they did",
    count: 5,
    rounds: 1,
    pairs: [
      // p-10: Petrarch took pride in his city and age, explored personal achievement
      { a: "Francesco Petrarch", b: "Wrote of personal glory", why: "Petrarch took pride in his city and his age and explored personal achievement with new confidence." },
      // p-11: Brunelleschi solved the dome with ribs and ties, no wooden scaffolding
      { a: "Filippo Brunelleschi", b: "Built Florence's dome", why: "Brunelleschi raised the cathedral dome on ribs and ties, with no wooden scaffolding." },
      // p-11: Giotto led the way, departing from medieval formalism and stiffness
      { a: "Giotto", b: "Made painting lifelike", why: "Giotto led painting away from medieval stiffness, toward nature and real people." },
      // p-11: Cimabue repeatedly tried to swat the fly Giotto painted
      { a: "Cimabue", b: "Swatted a painted fly", why: "Cimabue kept swatting a fly that his apprentice Giotto had painted on a portrait." },
      // p-13: Henry sponsored about a third of Portuguese voyages of exploration
      { a: "Henry the Navigator", b: "Sponsored sea voyages", why: "Prince Henry paid for about a third of Portugal's voyages of exploration." },
      // p-12: Vasco da Gama, first European to reach India by sea
      { a: "Vasco da Gama", b: "Reached India by sea", why: "Vasco da Gama was the first European to reach India by sea." },
      // p-05: Zheng He commanded the Ming expeditions
      { a: "Zheng He", b: "Led Ming treasure fleet", why: "Zheng He, a Muslim admiral from Western China, commanded the Ming trading fleets." },
      // p-05: Zhu Yuanzhang seized Beijing and proclaimed the Ming dynasty
      { a: "Zhu Yuanzhang", b: "Founded Ming dynasty", why: "Zhu Yuanzhang, a rebel from a peasant family, took Beijing and proclaimed the Ming." },
      // p-12: the Vivaldis sailed west for the Indies and were never heard from again
      { a: "The Vivaldi brothers", b: "Vanished seeking Indies", why: "Two Genoese brothers sailed west to find the Indies and were never heard from again." },
      // p-12, p-03: marriage of Ferdinand and Isabella united Castile and Aragon
      { a: "Ferdinand and Isabella", b: "United Castile, Aragon", why: "Their marriage joined Castile and Aragon and began the Spanish monarchy." },
    ],
    learn: [
      "The Renaissance began in Florence and revived Greek and Roman styles",
      "China sailed first under Zheng He, then Portugal and Spain took the lead",
    ],
  },

  // Young Giotto and the painted fly. Spot the card that does not belong.
  fly: {
    mode: "spot",
    goal: "Find the one card that does not fit",
    count: 6,
    time: 9,
    rounds: [
      // p-11: art moved toward nature, perspective, classical style. Gothic fell out of favor
      { q: "Not a Renaissance art change?", opts: ["Realistic people in art", "Perspective in painting", "Gothic style buildings", "Greek and Roman styles"], odd: 2, why: "Renaissance architects turned away from the Gothic, toward the classical styles of Greece and Rome." },
      // p-11: subject matter moved to nature, people, cityscapes, portraits. Giotto left medieval stiffness
      { q: "Not a new Renaissance art subject?", opts: ["Cityscapes", "Portraits of the rich", "Stiff medieval saints", "Nature and real people"], odd: 2, why: "Giotto and later painters left medieval stiffness behind for nature, people and cities." },
      // p-10: Italy led because of lively cities, Roman contact, banking. p-12: Iberian mission drove Spain
      { q: "Not a reason Italy led the Renaissance?", opts: ["Lively, independent cities", "Closer to the Roman past", "Led the West in banking", "A mission to spread faith"], odd: 3, why: "A religious mission drove Spain and Portugal. Italy led because of its cities, banks and Roman past." },
      // p-11: impact must not be exaggerated: little influence outside Italy, high culture, little science
      { q: "Not a limit of the early Renaissance?", opts: ["Little influence outside Italy", "Mostly high culture", "Little interest in science", "Revived classical styles"], odd: 3, why: "Reviving classical styles was the Renaissance itself. The other three show its limits." },
      // p-12: compass, astrolabe, mapmaking solved navigation. Oar galleys were the old problem
      { q: "Not a help for sailing the Atlantic?", opts: ["The compass", "The astrolabe", "Better maps", "Oar-driven galleys"], odd: 3, why: "Shallow, oar-driven galleys could not handle the Atlantic. Europe needed new sailing ships." },
      // p-06, p-07: famine after 1300, plague, uprisings. Strong monarchies were a strength
      { q: "Not one of Europe's troubles near 1400?", opts: ["Famine after 1300", "The Black Death", "Peasant uprisings", "Stronger monarchies"], odd: 3, why: "Stronger feudal monarchies were a gain that the troubles did not undo. The rest were crises." },
      // p-07: monarchies, cities, ironwork and timekeeping kept advancing. p-08: gold famine was a problem
      { q: "Not one of Europe's strengths near 1400?", opts: ["Growing cities", "Ironwork and clocks", "Strong monarchies", "A gold famine"], odd: 3, why: "Gold kept draining to Asia to pay for luxuries, so the gold famine was a weakness, not a strength." },
      // p-05: Ming pushed Mongols north, won tribute, sent fleets. p-03: Ottomans took Constantinople
      { q: "Not something the early Ming did?", opts: ["Pushed the Mongols north", "Tribute from Korea", "Treasure fleets", "Took Constantinople"], odd: 3, why: "The Ottoman Turks took Constantinople. The early Ming secured borders and sent out fleets." },
      // p-05, p-06: costs, Mongol campaigns, the wall, the new capital, rival officials
      { q: "Not a reason China halted the voyages?", opts: ["Costs of Mongol wars", "A new northern wall", "A new capital at Beijing", "Fear of the Ottomans"], odd: 3, why: "Europe feared the Ottomans. China stopped because of costs at home and rival officials." },
      // p-07: Mongol-era access to printing, compass and explosive powder. Gothic was European
      { q: "Not learned by Europe from Asia?", opts: ["Printing", "The compass", "Explosive powder", "Gothic cathedrals"], odd: 3, why: "Gothic building was Europe's own. Printing, the compass and powder were learned from Asia." },
    ],
    learn: [
      "Renaissance art turned to nature, real people and classical styles",
      "Europe around 1400 had both crises and strengths, and copied Asian technology",
    ],
  },

  // Ship's Navigator, Portugal. Rebuild each chain of causes and events.
  sail: {
    mode: "order",
    goal: "Tap the steps in the order they happened",
    rounds: 2,
    chains: [
      {
        title: "Iberia pushes into the Atlantic",
        steps: [
          // p-12: Vivaldis sailed through Gibraltar seeking the Indies
          { t: "Vivaldis sail west, vanish", why: "Two Genoese brothers tried a western route to the Indies very early and vanished." },
          // p-12: early fourteenth century, Genoese rediscover the Canaries
          { t: "Genoese find the Canaries", why: "Early explorers from Genoa rediscovered the Canary Islands in the Atlantic." },
          // p-12: soon after, Barcelona ships reach Sierra Leone
          { t: "Ships reach Sierra Leone", why: "Ships from Barcelona then sailed down the African coast as far as Sierra Leone." },
          // p-12: until 1430 they lacked ships and instruments, then compass and astrolabe
          { t: "Compass and astrolabe in use", why: "Better instruments finally let Europeans risk wider voyages into the Atlantic." },
          // p-13: Portugal took the Azores and gave land to colonists
          { t: "Portugal settles the Azores", why: "Portugal took control of the Azores and granted land to colonists." },
          // p-12: da Gama first European to India by sea
          { t: "Da Gama reaches India by sea", why: "Vasco da Gama capped the push by reaching India, opening the Indian Ocean to Portugal." },
        ],
      },
      {
        title: "China's treasure fleets rise and stop",
        steps: [
          // p-05: Zhu Yuanzhang proclaims the Ming
          { t: "Zhu Yuanzhang starts the Ming", why: "Rebels drove out the Mongols and Zhu Yuanzhang proclaimed the Ming dynasty." },
          // p-05: initial Ming rulers secured borders
          { t: "Ming push the Mongols north", why: "The first Ming rulers secured the borders by pushing the Mongols far north." },
          // p-05: first fleet of 62 ships sails to India
          { t: "First fleet sails to India", why: "Zheng He's first fleet carried thousands of men to India." },
          // p-05: later voyages reach the Middle East and East Africa, giraffes for the zoo
          { t: "Giraffes come from Africa", why: "Later voyages reached East Africa and brought giraffes back for the imperial zoo." },
          // p-05: emperors called the expeditions to a halt
          { t: "Emperors halt the voyages", why: "Costs, the Mongol wars and jealous officials led the emperors to stop the fleets." },
          // p-06: the halt cleared the way for Europe
          { t: "Europe fills the gap", why: "China's retreat cleared the way for Western Europe to expand its trade role." },
        ],
      },
      {
        grim: true, title: "Europe's road to the Black Death",
        steps: [
          // p-06: population outstripped food, no new farming techniques
          { t: "People outgrow their food", why: "Europe's population grew faster than its food supply, and farming did not improve." },
          // p-06: recurrent famine after 1300
          { t: "Famines hit again and again", why: "Recurrent famine followed, starting soon after 1300." },
          // p-06: famine reduced disease resistance
          { t: "Hunger weakens resistance", why: "Famine weakened people, so Europe was more open to plague from Asia." },
          // p-07: one third of Europe's population died
          { t: "Black Death kills a third", why: "The Black Death killed about one third of Europe's people." },
          // p-07: dislocation produced strikes and peasant uprisings
          { t: "Strikes and peasant uprisings", why: "The economic chaos after the plague led to bitter strikes and peasant revolts." },
        ],
      },
      {
        title: "Europe's gold problem",
        steps: [
          // p-08: elites grew used to Asian luxuries
          { t: "Elites crave Asian luxuries", why: "Since the Crusades, Europe's elites wanted spices, silks, sugar and jewels from Asia." },
          // p-08: Europe offered cruder goods: wool, tin, copper, honey, salt
          { t: "Europe has only cruder goods", why: "Europe could offer only wool, tin, copper, honey and salt in return." },
          // p-08: unfavorable balance made up in gold
          { t: "Gold drains away to Asia", why: "Exports never matched imports, so Europe paid the difference in gold." },
          // p-08: a gold famine threatened the economy
          { t: "A gold famine hits Europe", why: "Europe's limited gold ran short, threatening its whole economy." },
          // p-08: explore routes to Asia that bypass the Middle East
          { t: "Seek routes around Muslims", why: "Europe began exploring sea routes to Asia that skipped the Muslim middlemen." },
        ],
      },
    ],
    learn: [
      "Europe sailed out to fix a gold drain and to get around Muslim traders",
      "China's fleets were bigger, but China chose to stop them",
      "Famine weakened Europe before the Black Death killed a third of it",
    ],
  },

  // Keeper of Genealogies, Hawaii. Catch what fits the region named each wave.
  chant: {
    mode: "lanes",
    scene: "sea",
    sprite: "canoe",
    goal: "Catch what fits the region at the top",
    rider: "Canoe",
    riderColor: 0x8a5a3a,
    waves: 3,
    perWave: 6,
    cats: [
      {
        name: "Inside the world network",
        items: [
          // p-05: Zheng He's fleets in the Indian Ocean
          { t: "Zheng He's fleet", why: "Ming fleets traded across the Indian Ocean, deep inside the world network." },
          // p-03, p-04: Ottomans took Constantinople and mastered old caliphate lands
          { t: "Ottoman Turks", why: "The Ottomans ruled lands at the center of Afro-Eurasian trade." },
          // p-11: Genoa ships ready for new roles
          { t: "Genoese ships", why: "By the 1400s Genoa's ships were ready for new roles in world trade." },
          // p-08: Venice conquered the Adriatic coast for trade
          { t: "Venice merchants", why: "Venice traded with Asia through the Eastern Mediterranean." },
          // p-04: Indian and Southeast Asian merchants rivaled Arabs
          { t: "Indian Ocean traders", why: "Merchants from India and Southeast Asia rivaled the Arabs in the Indian Ocean." },
          // p-17: Songhay arose in Africa, merchants dealt with North Africa and the Middle East
          { t: "Songhay kingdom", why: "African merchants stayed connected to North Africa and the Middle East." },
          // p-12: Portuguese explorers reached India
          { t: "Portuguese explorers", why: "Portugal was pushing into the network and soon reached India." },
        ],
      },
      {
        name: "Americas, outside the network",
        items: [
          // p-14: Aztec and Inca empires ran into difficulties
          { t: "Aztec Empire", why: "The Aztecs developed with no contact with Afro-Eurasia." },
          { t: "Inca Empire", why: "The Incas built their empire entirely outside the world network." },
          // p-14: Aztec exploitation of subject peoples for gold, slaves, sacrifices
          { t: "Aztec subject peoples", why: "Aztec demands for gold, slaves and sacrifices made subject peoples resentful." },
          { t: "Aztec sacrifices", why: "Aztec religious sacrifices took victims from subject peoples." },
          // p-14: tension between Inca central leadership and local initiative
          { t: "Inca local leaders", why: "Tension between Inca rulers and local leaders made the vast empire hard to control." },
          // p-14: Inca overextension, the empire was already receding
          { t: "Overstretched Incas", why: "The Inca Empire was overextended and already shrinking before Europeans came." },
        ],
      },
      {
        name: "Polynesia, outside network",
        items: [
          // p-15: Hawaii cut off even from Polynesia after about 1400
          { t: "Hawaiian chiefs", why: "From about 1400 Hawaii was cut off even from the rest of Polynesia." },
          // p-15: Maori in New Zealand, total isolation
          { t: "Maori tribes", why: "The Maori built their society in New Zealand in total isolation." },
          // p-15: base islands Tahiti, Samoa, Fiji
          { t: "Tahiti", why: "Tahiti was part of the home base Polynesians spread out from." },
          { t: "Samoa", why: "Samoa was one of the home islands of Polynesian migration." },
          // p-15: grass fabrics and fishing nets
          { t: "Grass fishing nets", why: "Hawaiians wove fabrics and fishing nets from grass and used no metals." },
          // p-15: oral genealogies back to the war canoes
          { t: "Genealogy chants", why: "With no writing, Hawaiians traced chiefly families back to the first war canoes." },
          // p-15: Maori art, the most elaborate in Polynesia
          { t: "Maori art", why: "The Maori made the most elaborate art in all of Polynesia." },
        ],
      },
    ],
    learn: [
      "Around 1450 the Americas and Polynesia were outside the Afro-Eurasian network",
      "Hawaii kept its history in chanted genealogies, not writing",
    ],
  },
};
