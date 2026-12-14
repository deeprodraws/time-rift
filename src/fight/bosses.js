// Every boss: where it fights, its title card and three phases, each with its
// own way to play. Every line comes from the textbook. The comment after each
// phase names the page text it rests on (OCR file and line).
//
// mech: ward | charge | adds | drain | windows (see src/net/Mechanics.js)
// foe: what the charging or helping enemies look like (src/fight/sprites.js)

export const BOSSES = {
  'ch1-foundations': {
    theme: 'cave', intro: "The animals of the Lascaux cave walls come to life",
    riftKeys: ["lascaux", "hunting", "agriculture", "surplus", "raiders", "contagious", "paleolithic", "neolithic revolution"],
    phases: [
      { name: "The Great Hunt", mech: "windows", line: "Over-hunting may have shrunk the animal supply, so the beast weakens in bursts. Hit it then." },   // ch1/chapter1-text.txt:260 "simple over-hunting might have reduced the animal supply"
      { name: "Raiders at the Gate", mech: "charge", line: "Farm villages stored extra food, and that surplus drew raiders. Answer fast before they hit.", foe: "raiders", sprite: "raider" },   // ch1/chapter1-text.txt:362 "production could attract raiders"
      { name: "Village Sickness", mech: "drain", line: "Crowded farm villages let contagious diseases spread. Healers have to push the sickness back.", hazard: "disease", color: 8048746 },   // ch1/chapter1-text.txt:357 "for contagious diseases, because populations were more"
    ]
  },
  'ch2-global-1200': {
    theme: 'steppe', intro: "The nomads of the steppe gather into one great storm",
    riftKeys: ["jurchens", "song", "mongols", "baghdad", "abbasid", "seljuks", "delhi sultanate"],
    phases: [
      { name: "Northern Raiders", mech: "adds", line: "Song China's weak army could not hold off nomad raids, and the Jurchens took North China.", foe: "nomad raiders", sprite: "rider" },   // chapter-2/chapter2-ocr.txt:394 "off the incursions of nomadic peoples who threatened China from the no"
      { name: "Walls of Baghdad", mech: "charge", line: "By 1258 the Mongols reached the walls of Baghdad, took the city and ended the Abbasids.", foe: "Mongol riders", sprite: "rider" },   // chapter-2/chapter2-ocr.txt:659 "by 1258 had reached the once-formidable"
      { name: "The Second Wave", mech: "windows", line: "The Mongol threat faded, then Timur's nomads hit in a second wave. Strike during the lulls." },   // chapter-2/chapter2-ocr.txt:816 "after the Mongol threat receded in early decades of the following cent"
    ]
  },
  'ch3-mongol-empire': {
    theme: 'plague_town', intro: "The Black Death rides west in Mongol saddle bags",
    riftKeys: ["black death", "plague", "fleas", "rats", "saddle bags", "black sea", "europe"],
    phases: [
      { name: "Flea-Carrying Rats", mech: "adds", line: "Climate change likely pushed flea-carrying rats out of the grasslands toward crowded towns.", foe: "plague rats", sprite: "rat" },   // ch3/chapter3-ocr.txt:1350 "regional climate change pushed flea-carrying rats out of the grassland"
      { name: "Black Sea Siege", mech: "charge", line: "Mongol armies attacking forts on the Black Sea brought the plague straight to Europe.", foe: "Mongol armies", sprite: "rider" },   // ch3/chapter3-ocr.txt:1356 "Mongol armies, attacking forts on the Black Sea,"
      { name: "The Great Dying", mech: "drain", line: "The plague killed a quarter to a third of people in Europe and the Middle East. Hold it back.", hazard: "plague", color: 8048746 },   // ch3/chapter3-ocr.txt:1362 "Death rates reached a quarter to a third of the popu-"
    ]
  },
  'ch4-east-asia-warlords': {
    theme: 'paddy', intro: "Kubilai Khan sends his armies south and across the sea",
    riftKeys: ["kubilai khan", "tran dynasty", "burned ripe crops", "kamikaze", "white lotus society", "zhu yuanzhang", "yuan dynasty", "ming dynasty"],
    phases: [
      { name: "Hit and Run", mech: "windows", line: "The Tran burned their crops and fought with ambushes and hit-and-run raids. Hit in bursts." },   // chapter-4/chapter4-ocr.txt:1093 "ambushes and hit-and-run attacks against enemy forces"
      { name: "Kubilai's Fleet", mech: "charge", line: "Kubilai sent fleets to invade Japan in 1274 and 1281, but typhoons wrecked them both times.", foe: "invasion ships", sprite: "ship" },   // chapter-4/chapter4-ocr.txt:86 "When the invaders again retreated to their ships, a typhoon struck for"
      { name: "Famine and Revolt", mech: "drain", line: "By the 1350s famine sparked uprisings, and the White Lotus Society worked to topple the Yuan.", hazard: "famine", color: 13148240 },   // chapter-4/chapter4-ocr.txt:470 "Secret religious sects, such as the White Lotus Society, were dedicate"
    ]
  },
  'ch5-islamic-expressionism': {
    theme: 'city_burning', intro: "Hulegu, grandson of Chinggis Khan, rides on Baghdad",
    riftKeys: ["hulegu", "baghdad", "mamluks", "abbasids", "mongols", "caliph", "buyids"],
    phases: [
      { name: "Raids from the East", mech: "adds", line: "Mongol forces raided in the 1220s and smashed the kingdoms east of Baghdad first.", foe: "Mongol raiders", sprite: "rider" },   // chapter-5/chapter5-ocr.txt:596 "Mongol forces raided in the 1220s and then smashed"
      { name: "Fall of Baghdad", mech: "charge", line: "In 1258 Hulegu's Mongols took Baghdad, sacked much of it and killed the last caliph.", foe: "Mongol riders", sprite: "rider" },   // chapter-5/chapter5-ocr.txt:600 "In 1258, the Mongols captured the Abbasid capital at Baghdad, and"
      { name: "The Mamluk Stand", mech: "windows", line: "The Mamluks beat the Mongols at Ain Jalut in 1260 and halted them. Strike when he falters." },   // chapter-5/chapter5-ocr.txt:643 "defeated the Mongols at Ain"
    ]
  },
  'ch6-europe-mongol-era': {
    theme: 'battlefield_europe', intro: "England vs. France, 1337 to 1453. A war that will not end.",
    riftKeys: ["hundred years' war", "cannons", "explosive powder", "france", "england", "black death"],
    phases: [
      { name: "On and Off War", mech: "windows", line: "The war was long but on and off, so it only opens up in short breaks between fights." },   // ch6/chapter6-text.txt:483 "In the fourteenth century a long though intermittent war resulted"
      { name: "Costs Pile Up", mech: "drain", line: "In France, the war's costs and disruptions made the plague years even worse.", hazard: "war costs", color: 9071194 },   // ch6/chapter6-text.txt:1037 "France, problems were compounded by the costs and disruptions of the e"
      { name: "Cannon Siege", mech: "charge", line: "By the late 1300s Europeans used cannons on castles and in the Hundred Years' War too.", foe: "cannons", sprite: "cannonball" },   // ch6/chapter6-text.txt:1208 "By the late 1300s Europeans were employing cannons to besiege aristocr"
    ]
  },
  'ch7-african-civilizations': {
    theme: 'savanna', intro: "Sumaworo, king of the Sosos, has taken Mali.",
    riftKeys: ["sundiata", "lion prince", "griots", "mansa", "mali", "garrisons"],
    phases: [
      { name: "Hot Ashes", mech: "ward", line: "Sumaworo bragged he was hot ashes around Manden and Soso that would burn any challenger." },   // ch7/chapter7-text.txt:645 "become like hot ashes surrounding Manden and Soso"
      { name: "Two Armies Wait", mech: "adds", line: "The Soso army lined up against Manden, so Sumaworo's warriors come at you first.", foe: "Soso warriors", sprite: "spear" },   // ch7/chapter7-text.txt:659 "The two armies were waiting. Soso on one side; Manden"
      { name: "The Ravine Jump", mech: "windows", line: "Sumaworo's horse tumbled into the ravine, so he finally has moments of weakness." },   // ch7/chapter7-text.txt:672 "When Sumaworo’s horse tried to jump the ravine, it tumbled to the bott"
    ]
  },
  'ch8-americas': {
    theme: 'mesoamerica', intro: "The Aztecs believed the world had ended four times before.",
    riftKeys: ["huitzilopochtli", "tlaloc", "quetzalcoatl", "tenochtitlan", "flower wars", "great speaker"],
    phases: [
      { name: "Calendar Cycle", mech: "windows", line: "Aztec ceremonies fell on set points in the calendar cycle, so the stone opens on a rhythm." },   // ch8/chapter8-text.txt:745 "particular points in the calendar cycle (Figure 8.4)."
      { name: "Forces of Night", mech: "charge", line: "The Aztec sun god fought the forces of the night to give the world life and warmth.", foe: "forces of the night", sprite: "shade" },   // ch8/chapter8-text.txt:652 "as a warrior in the daytime sky fighting to give life and warmth to th"
      { name: "Sacrifices Fall Short", mech: "drain", line: "Aztecs feared sacrifices would someday fall short and the gods would bring catastrophe again.", hazard: "catastrophe", color: 11553488 },   // ch8/chapter8-text.txt:767 "tually the sacrifices would be insufficient, and the gods would again "
    ]
  },
  'ch9-world-in-1450': {
    theme: 'plague_town', intro: "1348 to 1375: the plague kills one third of Europe.",
    riftKeys: ["black death", "plague", "famine", "trade routes", "peasant uprisings", "strikes"],
    phases: [
      { name: "Famine First", mech: "ward", line: "Famine came first and weakened Europeans, leaving them less able to resist the plague." },   // ch9/chapter9-text.txt:501 "Famine reduced diseas¢ resistance, making Europe more vulnerable to th"
      { name: "Along Trade Routes", mech: "drain", line: "The plague followed trade routes into India and the Middle East, killing thousands a day.", hazard: "plague", color: 8048746 },   // ch9/chapter9-text.txt:504 "Following trade routes, it then spread into India and the Middle East,"
      { name: "Along the Coast", mech: "charge", line: "A writer at the time said the plague sped up and attacked the whole coastal plain.", foe: "plague", sprite: "shade" },   // ch9/chapter9-text.txt:753 "hastened its pace and attacked the entire maritime plain"
    ]
  },
  'ch10-world-economy': {
    theme: 'mine', intro: "Potosi, Bolivia: an enormous vein of silver ore.",
    riftKeys: ["potosi", "mita", "royal fifth", "one whip of the lash", "silver", "world economy"],
    phases: [
      { name: "Silver Buys Armies", mech: "adds", line: "Silver from the colonies let Spain build massive armies and grand new buildings.", foe: "Spanish armies", sprite: "spear" },   // ch10/chapter10-text.txt:83 "Silver allowed Spain to build massive armies and grand new public buil"
      { name: "One Whip", mech: "windows", line: "Ming China took taxes in silver at set times, fewer times a year, so it opens on a rhythm." },   // ch10/chapter10-text.txt:94 "The Ming dynasty required periodic tax payments in sil- ver. This redu"
      { name: "Rich and Poor", mech: "drain", line: "Chinese observers worried that silver was widening the gap between rich and poor.", hazard: "wealth gap", color: 13158616 },   // ch10/chapter10-text.txt:100 "Many Chinese observers thought that silver was creating a wider gap be"
    ]
  },
  'ch11-transformation-of-the-west': {
    theme: 'battlefield_europe', intro: "Germany, 1618. Protestants and Catholics go to war.",
    riftKeys: ["thirty years' war", "germany", "protestants", "catholics", "princes", "martin luther"],
    phases: [
      { name: "The Princes' Gamble", mech: "ward", line: "German princes turned Protestant to gain independence and church lands. That shields the war." },   // ch11/chapter11-text.txt:514 "Protestant could increase their independence and seize church lands. T"
      { name: "Armies Pour In", mech: "adds", line: "Lutheran Sweden joined the Protestants and Spain backed the emperor. Beat the allies first.", foe: "allied armies", sprite: "spear" },   // ch11/chapter11-text.txt:674 "Sweden against the Holy Roman emperor, backed by Spain. The war was so"
      { name: "Germany Laid Waste", mech: "drain", line: "The war was so devastating it cut Germany's population by up to 60 percent in some regions.", hazard: "devastation", color: 6969946 },   // ch11/chapter11-text.txt:676 "much as 60 percent in some regions. It was ended only by the 1648 Trea"
    ]
  },
  'ch12-early-latin-america': {
    theme: 'andes', intro: "Cuzco, 1533. A golden sun disk, lost in one night of gambling.",
    riftKeys: ["conquistadors", "francisco pizarro", "cuzco", "smallpox", "galleons", "havana", "potosi"],
    phases: [
      { name: "Pizarro's Men", mech: "adds", line: "Fewer than 200 Spaniards and their Indian allies brought down the Incas. Beat his men first.", foe: "conquistadors", sprite: "spear" },   // ch12/chapter12-text.txt:951 "again, using guile and audacity, fewer than 200 Spaniards and their na"
      { name: "The Silent Ally", mech: "drain", line: "Disease was a silent ally of the Spanish. Smallpox hit people who had no immunity to it.", hazard: "smallpox", color: 10145904 },   // ch12/chapter12-text.txt:1275 "remarkable results. Epidemic disease also proved to be a silent ally o"
      { name: "The Treasure Fleet", mech: "ward", line: "Heavily armed galleons and fortified ports like Havana guarded the silver. Find the weak spot." },   // ch12/chapter12-text.txt:1727 "galleons, that were used to carry the silver belonging to the crown. T"
    ]
  },
  'ch13-atlantic-africa': {
    theme: 'coast_fort', intro: "Guns for captives, captives for guns. Break the cycle.",
    riftKeys: ["gun and slave cycle", "firearms", "el mina", "factories", "nzinga mvemba", "atlantic system", "dahomey"],
    phases: [
      { name: "Forts on the Coast", mech: "ward", line: "Forts like El Mina let the Portuguese control trade with only a few people. They shield it." },   // ch13/chapter13-text.txt:420 "the Portuguese to exercise some control with few personnel. a"
      { name: "Kongo Fights Back", mech: "windows", line: "Nzinga Mvemba tried to end the slave trade but only partly succeeded. Strike when it opens." },   // ch13/chapter13-text.txt:524 "limit Portuguese activities. He was only partially successful be-"
      { name: "The Cycle Spreads", mech: "drain", line: "Guns won captives who were traded for more guns, so the raids pushed ever farther inland.", hazard: "slave raids", color: 9058874 },   // ch13/chapter13-text.txt:1289 "enslavedias , gocieties as the search for slaves pushed ever farther i"
    ]
  },
  'ch14-rise-of-russia': {
    theme: 'snow_russia', intro: "Ivan III calls himself tsar, autocrat of all the Russias.",
    riftKeys: ["tsar", "cossacks", "ivan iv", "time of troubles", "boyars", "peter the great", "secret police"],
    phases: [
      { name: "Cossacks Ride Out", mech: "charge", line: "Cossacks on horseback conquered the Caspian Sea area and rode into Siberia. Stop the charge.", foe: "Cossacks", sprite: "rider" },   // ch14/chapter14-text.txt:410 "During the sixteenth century, the Cossacks not only conquered the Casp"
      { name: "Time of Troubles", mech: "windows", line: "After Ivan IV died with no heir, nobles fought for power. Hit hard while the throne is weak." },   // ch14/chapter14-text.txt:666 "the Time of Troubles (1604-1613), when nobles competed with each other"
      { name: "The Secret Police", mech: "ward", line: "Peter the Great set up a secret police force to stop dissent. It guards the throne." },   // ch14/chapter14-text.txt:830 "force that put down local militias. Furthermore, he set up a secret po"
    ]
  },
  'ch15-gunpowder-empires': {
    theme: 'gunpowder_plain', intro: "Panipat, 1526. Babur's cannon are lashed together with leather.",
    riftKeys: ["gunpowder empires", "babur", "panipat", "lodi", "mehmed ii", "constantinople", "janissaries"],
    phases: [
      { name: "Walls of Constantinople", mech: "windows", line: "In 1453 Mehmed II's siege cannon cut gaps in the walls. Strike hard when the gaps open." },   // ch15/chapter15-text.txt:423 "after attack until the sultan ordered his gunners to batter a portion "
      { name: "The Janissaries", mech: "adds", line: "The Janissaries controlled the Ottoman artillery and firearms. Beat them to reach the gun.", foe: "Janissaries", sprite: "gunner" },   // ch15/chapter15-text.txt:483 "r “ ie 7 Because the Janissaries controlled the artillery and firearms"
      { name: "Battle of Panipat", mech: "charge", line: "Over a thousand Lodi war elephants charged Babur's cannon. Fire fast before they reach you.", foe: "war elephants", sprite: "elephant" },   // ch15/chapter15-text.txt:108 "of the Lodi sultan, Ibrahim, were more than a thousand war elephants t"
    ]
  },
  'ch16-asian-transitions': {
    theme: 'coast_fort', intro: "Calicut, 1498. Da Gama's ships have reached India, and the rift opens over the harbor.",
    riftKeys: ["vasco da gama", "calicut", "malacca", "batavia", "zheng he", "deshima", "tokugawa"],
    phases: [
      { name: "Sea Warfare Arrives", mech: "charge", line: "The Portuguese brought sea warfare to a peaceful trading system. Sink their ships before they close in.", foe: "Portuguese warships", sprite: "ship" },   // ch16/chapter16-text.txt:449 "Asian waters and their interjection of sea warfare into a peaceful trading system"
      { name: "The Fortress of Malacca", mech: "adds", line: "The Portuguese took towns and built forts. Beat the fort's gunners to reach the ship.", foe: "fort gunners", sprite: "gunner" },   // ch16/chapter16-text.txt:494 "they strove to capture towns and build fortresses at a number"
      { name: "The Spice Monopoly", mech: "drain", line: "To control cloves, nutmeg and mace, the Dutch uprooted the plants. Healers, push the monopoly back.", hazard: "monopoly", color: 9067058 },   // ch16/chapter16-text.txt:592 "regulate the supply of cloves, nutmeg, and mace, for example, they uprooted the plants"
    ]
  },
  'feudal-japan': {
    theme: 'typhoon_sea', intro: "Japan hailed the typhoon as a divine wind, or kamikaze",
    riftKeys: ["kamikaze", "typhoons", "kublai khan", "hojo tokimune", "kyushu", "samurai", "invasion fleet", "mongol"],
    phases: [
      { name: "The Mongols Land", mech: "charge", line: "In 1274 the first clashes went badly for the samurai. Stop the Mongol charge.", foe: "Mongol invaders", sprite: "spear" },   // chapter-4/chapter4-ocr.txt:63 "The initial clashes were certainly disheartening for the proud samurai"
      { name: "Hold the Wall", mech: "adds", line: "In 1281 samurai held a low wall on Kyushu and hit the Mongol-led armies hard.", foe: "Mongol-led armies", sprite: "spear" },   // chapter-4/chapter4-ocr.txt:84 "the samurai-centered forces were able to defend their walled barriers "
      { name: "Divine Wind", mech: "windows", line: "A second typhoon hit the fleet in 1281. Japan called it kamikaze. Strike when it breaks." },   // chapter-4/chapter4-ocr.txt:86 "a typhoon struck for a second time"
    ]
  },
  'unit3-land-based-empires': {
    theme: 'rift', intro: "Four empires, one rift. The Anachronist pulls them out of time.",
    riftKeys: ["gunpowder", "janissaries", "ottomans", "safavids", "akbar", "peter the great", "ivan iv"],
    phases: [
      { name: "Clash at Chaldiran", mech: "charge", line: "At Chaldiran in 1514, Isma'il threw his cavalry against Ottoman cannon. Stop the charge.", foe: "Safavid cavalry", sprite: "rider" },   // ch15/chapter15-text.txt:996 "battle could not be avoided, Ismail threw his cavalry against the cann"
      { name: "Mughal War Machine", mech: "adds", line: "Mughal armies with elephant and artillery corps dwarfed even Europe's biggest. Beat them first.", foe: "artillery corps", sprite: "cannon" },   // ch15/chapter15-text.txt:1905 "‘‘lephant and artillery corps, dwarfed those of even the most powerful"
      { name: "Serfdom Tightens", mech: "drain", line: "Russia kept tightening serfdom, with new laws binding peasants to the land. Push it back.", hazard: "serfdom", color: 6978208 },   // ch14/chapter14-text.txt:693 "continued, with new laws binding peasants to the land and restricting "
    ]
  }
};

export function bossDef(chapter) { return BOSSES[chapter && chapter.id] || null; }
