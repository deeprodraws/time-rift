// Chapter 8 learning minigames. Facts from D's textbook (Stearns ch 8, The Americas),
// OCR at /mnt/project-files/time-rift/ch8/chapter8-text.txt
export const LEARN = {
  // The Mother at the Metate in Tenochtitlan. While the corn is ground, sort what
  // belonged to the Aztecs and what belonged to the Incas far to the south.
  metate: {
    mode: "sort",
    goal: "Aztec or Inca? Sort each one",
    bins: ["Aztecs", "Incas"],
    count: 10,
    items: [
      // p-08: chinampas, floating gardens in the lake
      { t: "Chinampa floating gardens", b: 0, why: "Aztecs built chinampas in the lakes, with up to four corn crops a year." },
      // p-09: calpulli clans gave out land and kept a temple and school
      { t: "Calpulli clans hand out land", b: 0, why: "Aztec calpulli gave land to households and kept a temple and a school." },
      // p-09: the great daily market at Tlatelolco
      { t: "Huge daily market at Tlatelolco", b: 0, why: "Tlatelolco's daily market was run by the Aztec merchant class." },
      // p-09: pochteca, long-distance merchants
      { t: "Pochteca long-distance traders", b: 0, why: "Aztec pochteca traded luxuries like tropical plumes and cacao." },
      // p-09: cacao beans and gold dust as currency
      { t: "Cacao beans used as money", b: 0, why: "Aztecs sometimes paid with cacao beans and gold dust, but often bartered." },
      // p-06: flower wars staged to get captives
      { t: "Flower wars for captives", b: 0, why: "Aztecs left some lands unconquered to stage wars for sacrifice victims." },
      // p-06: Huitzilopochtli, the Aztec tribal god
      { t: "Huitzilopochtli, the war sun", b: 0, why: "Huitzilopochtli was the Aztec tribal god, seen as a warrior sun." },
      // p-09 and p-16: Aztecs took tribute in goods like cotton cloth
      { t: "Tribute paid in cotton cloth", b: 0, why: "Aztec subjects sent goods, over 120,000 cotton mantles a year." },
      // p-18: ayllu clans controlled the land
      { t: "Ayllu clans control the land", b: 1, why: "In the Andes each community's ayllus controlled its land." },
      // p-19: quipu knotted strings
      { t: "Quipu knotted-string records", b: 1, why: "The Incas had no writing but kept censuses on knotted quipu strings." },
      // p-16: mita labor turns
      { t: "Mita turns of work for the state", b: 1, why: "Incas took labor, not goods, as tribute through mita work turns." },
      // p-16: tambos a day's walk apart
      { t: "Tambo inns a day's walk apart", b: 1, why: "Inca tambos along the roads were inns, storehouses and relay posts." },
      // p-14 and p-15: mummies of past rulers honored
      { t: "Dead rulers kept as mummies", b: 1, why: "Inca mummies were paraded at festivals and consulted by oracles." },
      // p-16: Quechua spread on purpose
      { t: "Quechua spread on purpose", b: 1, why: "The Incas spread Quechua to tie their huge empire together." },
      // p-19: no distinct merchant class
      { t: "Almost no merchant class", b: 1, why: "Inca self-sufficiency and state control limited trade and merchants." },
      // p-20: rope suspension bridges over gorges
      { t: "Rope bridges over gorges", b: 1, why: "Inca roads crossed mountain gorges on rope suspension bridges." },
    ],
    learn: [
      "Both empires rested on farming, tribute and a rising nobility",
      "Aztecs took tribute in goods and had busy markets and merchants",
      "Incas took tribute in labor and tied their empire with roads",
    ],
  },

  // The Chinampa Farmer. Put the chain in order: how the Aztecs rose, how the
  // chinampas came back, and how the Incas grew and why they kept conquering.
  harvest: {
    mode: "order",
    goal: "Tap the steps in the order they happened",
    rounds: 2,
    chains: [
      {
        title: "How the Aztecs rose to power",
        steps: [
          // p-04: Toltec Empire destroyed by northern nomads who sacked Tula
          { t: "Nomads sack the Toltecs", why: "Northern invaders ended the Toltec Empire and left a power vacuum." },
          // p-05: Mexica wander the lake shores, settled then driven out
          { t: "Mexica wander the lake shores", why: "Disliked and distrusted, the Mexica settled and got driven out again." },
          // p-05: eagle on a cactus, Tenochtitlan founded on an island
          { t: "Eagle sign, city on an island", why: "Their legend said to settle where an eagle sat on a cactus, so they founded Tenochtitlan." },
          // p-05: mercenaries, then allies
          { t: "Fight as hired mercenaries", why: "Lake powers hired their tough fighters, then took them on as allies." },
          // p-05: alliance with two other city-states
          { t: "Alliance with two city-states", why: "Tenochtitlan joined two cities but took the biggest share of power." },
          // p-05: subjects forced to pay tribute
          { t: "Conquered peoples pay tribute", why: "Conquered peoples paid tribute, gave land and sometimes fought for them." },
        ],
      },
      {
        title: "How chinampas came back",
        steps: [
          // p-08: chinampas used in preclassical days
          { t: "Chinampas used in early days", why: "This kind of lake farming was already used before the classic era." },
          // p-08: rising lake levels made it impossible
          { t: "Lakes rise, chinampas stop", why: "Higher water made chinampa farming impossible for a long time." },
          // p-08: lowering water levels after 1200
          { t: "Lake levels drop again", why: "Falling water opened the shallows to chinampa building once more." },
          // p-08: Aztecs build on a grand scale
          { t: "Aztecs build them by the acre", why: "The Aztecs built over 20,000 acres of chinampas in the south of the lake." },
          // p-08: four corn crops a year fed the city
          { t: "Four corn crops a year", why: "Water reached every root, so chinampas fed Tenochtitlan's huge population." },
        ],
      },
      {
        title: "How the Inca Empire grew",
        steps: [
          // p-14: Quechua-speaking clans living around Cuzco
          { t: "Quechua clans live by Cuzco", why: "Inca legend says 10 related clans came from caves to Cuzco." },
          // p-14: defeat of hostile neighbors
          { t: "Incas beat nearby enemies", why: "Winning around Cuzco gave the Incas a secure base to grow from." },
          // p-14: Pachacuti's campaigns
          { t: "Pachacuti launches campaigns", why: "The ruler Pachacuti used alliances and wars to expand from Cuzco." },
          // p-14: Topac Yupanqui takes Chimor by seizing its irrigation
          { t: "Topac Yupanqui takes Chimor", why: "Pachacuti's son conquered the coastal kingdom by seizing its irrigation." },
          // p-14: Huayna Capac consolidates and crushes frontier revolts
          { t: "Huayna Capac crushes rebels", why: "The next ruler held the conquests together and put down revolts." },
          // p-19: royal multiple marriages created rivals and civil war
          { t: "Rival heirs fight a civil war", why: "Many royal marriages made rival claimants, and war broke out." },
        ],
      },
      {
        title: "Why the Incas kept conquering",
        steps: [
          // p-14: deceased rulers were mummified
          { t: "An Inca ruler dies", why: "Dead rulers were mummified and treated as links to the gods." },
          // p-15: split inheritance, wealth stays with the male descendants for the mummy cult
          { t: "His wealth goes to his mummy", why: "Split inheritance kept a dead Inca's lands to support his mummy's cult." },
          // p-15: the successor gets the titles but must find his own land and wealth
          { t: "New Inca needs his own land", why: "The heir got power and titles but none of the old ruler's wealth." },
          // p-15: land and wealth normally came from new conquests
          { t: "New Inca conquers new lands", why: "Land and wealth for each new Inca's own cult came from new conquests." },
          // p-15: more past rulers meant more royal courts to support
          { t: "More royal courts to support", why: "Each dead ruler added a court, so demand for land and labor kept rising." },
        ],
      },
    ],
    learn: [
      "The Aztecs rose from wandering mercenaries to rulers of a tribute empire",
      "Chinampas made the lake farmland that fed Tenochtitlan",
      "Split inheritance and the mummy cult pushed the Incas to keep conquering",
    ],
  },
};
