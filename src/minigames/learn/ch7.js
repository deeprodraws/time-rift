// Chapter 7 learning minigames. Facts from D's textbook (Stearns ch 7, African Civilizations
// and the Spread of Islam), OCR at /mnt/project-files/time-rift/ch7/chapter7-text.txt
export const LEARN = {
  // Ishak al-Sahili patching the clay mosque in Mali. He came back from Mecca with Mansa Musa.
  // Match the people and places of the chapter to what they are known for.
  clay: {
    mode: "match",
    goal: "Match each person or place to its story",
    left: "Person or place",
    right: "Known for",
    count: 5,
    rounds: 1,
    pairs: [
      // p-07 and p-08: Sundiata, the Lion Prince, created the unified state of Mali
      { a: "Sundiata", b: "The Lion Prince of Mali", why: "Griots call Sundiata the Lion Prince, the founder who shaped Mali's rules and clans." },
      // p-02 and p-08: Mansa Musa's pilgrimage spent so much gold its price fell in Cairo
      { a: "Mansa Musa", b: "Lavish hajj to Mecca", why: "Mansa Musa spent so much gold in Cairo on his hajj that its price dropped." },
      // p-10: Sunni Ali forged the Songhay Empire and took Timbuktu and Djenne
      { a: "Sunni Ali", b: "Forged Songhay's empire", why: "Sunni Ali's cavalry seized Timbuktu and Djenne and built the Songhay Empire." },
      // p-13: Ibn Battuta called Kilwa one of the most beautiful towns in the world
      { a: "Ibn Battuta", b: "Praised Kilwa's beauty", why: "The traveler Ibn Battuta called Kilwa one of the most beautiful towns in the world." },
      // p-08: Ishak al-Sahili, architect from Muslim Spain, beaten-clay mosques
      { a: "Ishak al-Sahili", b: "Clay mosque architect", why: "Ishak al-Sahili came from Muslim Spain, and a beaten-clay mosque style grew from his work." },
      // p-08: Timbuktu's Sankore mosque held a library and university
      { a: "Timbuktu", b: "Sankore mosque library", why: "Timbuktu's Sankore mosque had a library and university, and books sold best of all." },
      // p-13: Kilwa had access to gold and was the farthest port India ships could reach
      { a: "Kilwa", b: "Swahili coast gold port", why: "Kilwa had gold from the interior and was as far south as Indian ships could sail." },
      // p-10: Fakoli struck Sumaworo in the ravine
      { a: "Fakoli", b: "Struck Sumaworo's head", why: "In the epic, Fakoli went back to the ravine and struck Sumaworo with his axe." },
      // p-06: King Lalibela had 11 churches sculpted from rock
      { a: "King Lalibela", b: "Churches cut from rock", why: "Lalibela of Ethiopia had 11 great churches carved out of solid rock." },
      // p-10: Gao on the Niger became Songhay's capital
      { a: "Gao", b: "Songhay's capital", why: "Gao, on the Niger River, was Songhay's capital and a big trading city." },
    ],
    learn: [
      "Mali grew rich from gold and control of the caravan routes",
      "Mansa Musa's hajj made Mali famous across the Muslim world",
      "Islam linked West and East Africa to the wider Muslim world",
    ],
  },

  // The griot tells how Sundiata's mare jumped the ravine. Now ride across Africa with him
  // and catch only the things from the region called out at the top.
  ravine: {
    mode: "lanes",
    scene: "savanna",
    sprite: "ff_rider",
    goal: "Ride and catch only what fits the call",
    rider: "Sundiata",
    riderColor: 0x8a5a3a,
    waves: 3,
    perWave: 6,
    cats: [
      {
        name: "Mali and the Sudanic states",
        items: [
          // p-08: Mansa Musa
          { t: "Mansa Musa", why: "Mansa Musa was Mali's most famous king after Sundiata." },
          // p-10: Sunni Ali
          { t: "Sunni Ali", why: "Sunni Ali built Songhay, the state that came after Mali." },
          // p-08: Timbuktu on the Niger bend
          { t: "Timbuktu", why: "Timbuktu was a trade and learning city on the Niger." },
          // p-08: Djenne's clay mosque
          { t: "Djenne", why: "Djenne was a Niger trade city with a great clay mosque." },
          // p-10: Gao, capital of Songhay
          { t: "Gao", why: "Gao on the Niger was Songhay's capital." },
          // p-07: juula merchants of Mali
          { t: "Juula merchants", why: "Juula were Malinke traders who spread across West Africa." },
          // p-08: griots kept Mali's history
          { t: "Griots", why: "Griots kept Mali's history and advised its kings." },
          // p-08: Sankore mosque in Timbuktu
          { t: "Sankore mosque", why: "The Sankore mosque in Timbuktu held a library and university." },
        ],
      },
      {
        name: "Swahili coast",
        items: [
          // p-13: Kilwa
          { t: "Kilwa", why: "Kilwa was a Swahili port rich from interior gold." },
          // p-13 and p-14: Mombasa
          { t: "Mombasa", why: "Mombasa was a Swahili port on the Kenya coast." },
          // p-13: Mogadishu, mosque begun in 1231
          { t: "Mogadishu", why: "Mogadishu was a Swahili port with an early mosque." },
          // p-13: Zanzibar
          { t: "Zanzibar", why: "Zanzibar was one of about 30 Swahili port towns." },
          // p-14: Malindi
          { t: "Malindi", why: "Trade shifted to Malindi and Mombasa by about 1500." },
          // p-13: palaces of cut stone and coral
          { t: "Coral stone palaces", why: "Swahili rulers built mosques and palaces of coral stone." },
          // p-13: Chinese porcelain traded for ivory and gold
          { t: "Chinese porcelain", why: "Swahili ports traded ivory and gold for Chinese porcelain." },
          // p-13: ruling families claimed roots in Shiraz, Persia
          { t: "Shiraz family claims", why: "Swahili rulers claimed Persian roots in Shiraz." },
        ],
      },
      {
        name: "Christian Ethiopia",
        items: [
          // p-06: King Lalibela
          { t: "King Lalibela", why: "Lalibela was a king of Christian Ethiopia." },
          // p-06: 11 churches sculpted from rock
          { t: "Rock-cut churches", why: "Ethiopia carved 11 churches out of solid rock." },
          // p-06: Ge'ez as the religious language
          { t: "Ge'ez holy language", why: "Ethiopia used the old Ge'ez of Axum for religion." },
          // p-06: Amharic as the common speech
          { t: "Amharic speech", why: "Amharic was the everyday language of Ethiopia." },
          // p-06: dynasty traced to Solomon and Sheba
          { t: "Solomon-Sheba dynasty", why: "Ethiopia's kings traced their line to Solomon and Sheba." },
          // p-06: terraced hillsides in the highlands
          { t: "Terraced hillsides", why: "Ethiopians farmed terraces in their fortified highlands." },
          // p-05 and p-06: the kingdom grew from Axum
          { t: "Heirs of Axum", why: "The Ethiopian kingdom grew out of Christian Axum." },
          // p-06: a Portuguese expedition helped Ethiopia against a Muslim state
          { t: "Portuguese allies", why: "Portuguese troops helped Ethiopia beat a Muslim rival." },
        ],
      },
    ],
    learn: [
      "Mali and Songhay mixed Islam with old savanna traditions of kingship",
      "The Swahili ports linked Africa's gold and ivory to the Indian Ocean",
      "Christian Ethiopia stayed independent, surrounded by Muslim neighbors",
    ],
  },

  // The Stonemason at Great Zimbabwe, which grew on its own Bantu path.
  // Sort each feature by what shaped that African kingdom.
  wall: {
    mode: "sort",
    goal: "What shaped each kingdom? Sort the feature",
    bins: ["Shaped by Islam", "Christian lands", "Own way, little Islam"],
    count: 10,
    items: [
      // p-11: Sudanic ruling families used titles like emir or caliph
      { t: "Kings took titles like emir", b: 0, why: "Sudanic rulers used Islamic titles to back up their authority." },
      // p-08: Timbuktu's Sankore mosque held a university
      { t: "A mosque with a university", b: 0, why: "The Sankore mosque in Timbuktu held a library and university." },
      // p-13: Swahili rulers claimed descent from Shiraz in Persia
      { t: "Rulers claimed Persian roots", b: 0, why: "Swahili ruling families claimed Shiraz roots to look properly Muslim." },
      // p-11: Kano's first Muslim ruler made it a center of learning
      { t: "Kano became a learning center", b: 0, why: "Kano's first Muslim ruler turned the Hausa city into a center of learning." },
      // p-07: sermons stressed obedience to the king
      { t: "Sermons urged loyalty to kings", b: 0, why: "In Mali, rulers backed Islam and sermons told people to obey the king." },
      // p-14: Swahili written in Arabic script
      { t: "Written in Arabic script", b: 0, why: "Swahili, a Bantu language, was written in Arabic script." },
      // p-06: 11 churches sculpted from rock
      { t: "Eleven churches carved in rock", b: 1, why: "King Lalibela of Ethiopia had 11 churches sculpted from the rock." },
      // p-06: Ge'ez as a religious language
      { t: "Ge'ez used for worship", b: 1, why: "Christian Ethiopia used the Ge'ez language of Axum for religion." },
      // p-05: Copts kept their faith under Muslim rulers
      { t: "Copts kept faith under Muslims", b: 1, why: "Egypt's Copts were tolerated as followers of a revealed religion." },
      // p-06: dynasty traced to Solomon and Sheba
      { t: "Kings traced to Solomon", b: 1, why: "Ethiopia's dynasty traced its roots to Solomon and Sheba." },
      // p-05: Nubia resisted Muslim attempts to take it
      { t: "Nubia held off Muslim armies", b: 1, why: "Christian Nubia resisted so hard it stayed independent for centuries." },
      // p-18: Great Zimbabwe walls without mortar, Bantu kingship
      { t: "Stone walls with no mortar", b: 2, why: "Great Zimbabwe was a Bantu kingdom that grew independently of Islam." },
      // p-18: the bird of God at Great Zimbabwe
      { t: "The eagle called bird of God", b: 2, why: "Great Zimbabwe's eagle linked the world to the spirits, not to Islam." },
      // p-18: in Kongo, mani means blacksmith
      { t: "Mani meant blacksmith", b: 2, why: "In Kongo, mani meant blacksmith, tying iron to royal power." },
      // p-15: Oyo's Ogboni society reviewed the king's decisions
      { t: "Ogboni society checked kings", b: 2, why: "In Yoruba Oyo, a secret society reviewed what the king decided." },
      // p-17: Benin bronzes showed Portuguese soldiers
      { t: "Bronzes of Portuguese soldiers", b: 2, why: "Benin's artists put the Portuguese into their bronzes and ivories." },
    ],
    learn: [
      "Islam shaped the Sudanic states and Swahili coast, mostly at the top",
      "Ethiopia and Nubia kept Christianity alive among Muslim neighbors",
      "Great Zimbabwe, Kongo, Benin and Yoruba built states their own way",
    ],
  },
};
