// Chapter 6 learning minigames. Facts from D's textbook (Stearns ch 6, Europe in the Mongol Era),
// OCR at /mnt/project-files/time-rift/ch6/chapter6-text.txt
export const LEARN = {
  // The Clockmaker in London. Clocks were one thing Europe led the world in.
  // Sort what Western Europe picked up from Asia and the Arabs from what it built itself.
  clock: {
    mode: "sort",
    goal: "Did Europe borrow it or build it at home?",
    bins: ["Borrowed from abroad", "Made in Europe"],
    count: 10,
    items: [
      // p-11 and p-15: compass and ship design learned from Islamic merchants
      { t: "The compass", b: 0, why: "Europeans learned the compass through contact with Islamic merchants." },
      // p-15: improved sailing ships came with the compass
      { t: "Improved sailing ships", b: 0, why: "Contacts with the Middle East taught Europe better ship design." },
      // p-15: paper making learned from the Arabs, first factory in Sicily
      { t: "How to make paper", b: 0, why: "Europe learned paper making from the Arabs and set up its first factory in Sicily." },
      // p-15: Arabic numerals came from India by way of the Arabs
      { t: "Arabic numerals", b: 0, why: "The Arabs borrowed these numbers from India, and Europe picked them up from the Arabs." },
      // p-15 and p-16: Chinese printing led to European experiments
      { t: "Printing", b: 0, why: "Chinese printing inspired European experiments that led to better typesetting by 1450." },
      // p-16: explosive powder learned from the Mongols or the Arabs
      { t: "Explosive powder", b: 0, why: "Europe learned of explosive powder from the Mongols or possibly from the Arabs." },
      // p-11 and p-15: the idea of a special commercial law came from Muslim practice
      { t: "Special commercial law", b: 0, why: "Europeans imitated Muslim commercial law on how to treat outside traders." },
      // p-13: in clockmaking European artisans led the world
      { t: "Mechanical clocks", b: 1, why: "In clockmaking European artisans led the world, first to time church services." },
      // p-08: eyeglasses came out of Roger Bacon's optics work at Oxford
      { t: "Eyeglasses", b: 1, why: "Eyeglasses were invented in Europe from optics work like Roger Bacon's at Oxford." },
      // p-08: Gothic style was a hallmark of this period in European history
      { t: "Gothic cathedrals", b: 1, why: "Gothic churches with flying buttresses were a hallmark of medieval Europe." },
      // p-07: first British parliament, Lords and Commons
      { t: "Parliaments of Lords and Commons", b: 1, why: "Parliaments grew from the Magna Carta's idea that kings should be checked." },
      // p-09: Giotto's new perspective in Italian painting
      { t: "Giotto's new perspective in art", b: 1, why: "The Italian painter Giotto introduced a new understanding of perspective." },
      // p-15: late marriage made the European-style family
      { t: "Late marriage, nuclear family", b: 1, why: "Western Europeans began marrying in their late twenties, making a distinct family style." },
      // p-12: London merchants bought shares in trade ventures
      { t: "Buying shares in trade ventures", b: 1, why: "Groups of merchants in cities like London bought shares in trading voyages." },
    ],
    learn: [
      "Mongol-era contacts gave Europe the compass, paper, numerals and printing",
      "Europe still built its own firsts, like mechanical clocks and eyeglasses",
      "Western Europe copied a lot but stayed proud of being Christian",
    ],
  },

  // The Master Mason at Amiens, beside Aquinas's school.
  // Match the thinkers, writers and artists of later medieval Europe to their work.
  buttress: {
    mode: "match",
    goal: "Match each person to their work",
    left: "Who",
    right: "Known for",
    count: 5,
    rounds: 1,
    pairs: [
      // p-08: Aquinas wrote Summas, compendia of all important knowledge
      { a: "Thomas Aquinas", b: "Summas of all knowledge", why: "Aquinas tried to sum up all knowledge in his Summas, with faith first and reason second." },
      // p-08: Roger Bacon worked on optics at Oxford, eyeglasses came from this work
      { a: "Roger Bacon", b: "Optics work, eyeglasses", why: "Roger Bacon built on Muslim optics at Oxford, and eyeglasses came from that work." },
      // p-09: Chaucer, father of English literature, Canterbury Tales
      { a: "Geoffrey Chaucer", b: "The Canterbury Tales", why: "Chaucer wrote in English and poked fun at hypocritical Christians." },
      // p-09: Villon wrote about his run-ins with the police and about death
      { a: "Francois Villon", b: "Poems on crime, death", why: "The French poet Villon wrote about his criminal encounters and the terror of death." },
      // p-09: Christine de Pisan wrote ballads for royal and noble women
      { a: "Christine de Pisan", b: "Ballads to royal women", why: "Christine de Pisan, an Italian woman in France, wrote ballads for royal women." },
      // p-09: Giotto introduced a new understanding of perspective
      { a: "Giotto", b: "New perspective in art", why: "Giotto moved painting away from stiff, stylized religious figures." },
      // p-09: Dante wrote the Divine Comedy in Italian
      { a: "Dante", b: "The Divine Comedy", why: "Dante wrote in Italian about religion and also about courtly love." },
      // p-09: Petrarch rediscovered the letters of Cicero
      { a: "Francesco Petrarch", b: "Found Cicero's letters", why: "Petrarch dug into classical works like the Roman Cicero's lost letters." },
      // p-10: Wycliffe translated parts of the Bible into English
      { a: "John Wycliffe", b: "Bible parts in English", why: "Wycliffe attacked clergy privileges and put parts of the Bible into English." },
      // p-10: Jan Hus was burned at the stake for heresy
      { a: "Jan Hus", b: "Burned for heresy", why: "The Czech priest Jan Hus denounced the clergy, and the pope had him burned." },
    ],
    learn: [
      "Writers began using their own languages instead of Church Latin",
      "Italian artists and writers started the first phase of the Renaissance",
      "Critics like Wycliffe and Hus attacked the Church's wealth and power",
    ],
  },

  // The Icon Painter in Moscow. Icons came from Byzantium and became a Russian specialty.
  // Sort facts into the three parts of Europe the chapter compares.
  icon: {
    mode: "sort",
    goal: "Which part of Europe does each fact fit?",
    bins: ["Byzantium", "Mongol-ruled Russia", "Western Europe"],
    count: 10,
    items: [
      // p-03: the Fourth Crusade looted Constantinople
      { t: "Looted by Western crusaders", b: 0, why: "The Fourth Crusade turned on Constantinople, a Christian city, and looted it." },
      // p-03: Byzantium had been the center of Orthodox Christianity
      { t: "Center of Orthodox Christianity", b: 0, why: "For centuries Byzantium was the center of Orthodox Christianity and a trade hub." },
      // p-04: the Turks conquered Constantinople and ended the empire
      { t: "Conquered by the Ottoman Turks", b: 0, why: "The Ottoman Turks took Constantinople and ended the Byzantine Empire." },
      // p-04: dazzling mosaics, Figure 6.2
      { t: "Dazzling mosaics of Christ", b: 0, why: "Byzantine religious art is famous for its mosaics, like the militant Christ." },
      // p-03: Byzantine economy and government deteriorated
      { t: "The old Orthodox empire decays", b: 0, why: "The Byzantine economy and political system clearly deteriorated in this period." },
      // p-04: local rulers kept their thrones but paid tribute
      { t: "Princes paid tribute to Tatars", b: 1, why: "Russian rulers kept their thrones but had to visit the Mongol court and pay tribute." },
      // p-04: peasants sought protection from landowners and became serfs
      { t: "Peasants became serfs for safety", b: 1, why: "Fleeing Mongol attacks, Russian peasants turned to landlords and became serfs." },
      // p-04: Moscow benefited from collecting tribute for the Mongols
      { t: "Moscow grew rich on tribute", b: 1, why: "Moscow collected tribute for the Mongols, got rebuilt and took over the region." },
      // p-04: some nobles adopted Mongol-style dress
      { t: "Nobles wore Mongol-style dress", b: 1, why: "Russia was only lightly touched by Mongol culture, but some nobles copied the dress." },
      // p-04: saints' icons became a Russian specialty
      { t: "Saints' icons became a specialty", b: 1, why: "The Mongols were religiously tolerant, so icon painting went on and thrived in Russia." },
      // p-06 and p-07: nobles forced the king to sign the Magna Carta
      { t: "Nobles forced the Magna Carta", b: 2, why: "English nobles made an unpopular king accept limits on raising taxes." },
      // p-08: 80 new cathedrals built in France
      { t: "80 new cathedrals in France", b: 2, why: "France built 80 new cathedrals, many in the Gothic style, in under a century." },
      // p-05: Mongol conquests did not reach Western Europe
      { t: "Never invaded by the Mongols", b: 2, why: "The Mongols never reached Western Europe, which gained from new contacts with Asia." },
      // p-07: the first British parliament met with Lords and Commons
      { t: "Parliament with Lords and Commons", b: 2, why: "England's parliament had to approve any new taxes the king wanted." },
      // p-13: clockmaking for church services
      { t: "Clocks timed to church services", b: 2, why: "Western artisans led the world in clockmaking, first for church schedules." },
    ],
    learn: [
      "The Mongols hit Russia hard but let its Christianity and icons survive",
      "Byzantium faded after the crusaders' attack, and the Ottomans finished it",
      "Western Europe escaped invasion and gained from new contacts with Asia",
    ],
  },

  // The Scholastic Debater in France, the angels-on-a-pin man.
  // Four true facts, one does not belong. Find it before the bell.
  debate: {
    mode: "spot",
    goal: "Win the debate: find the one that does not belong",
    count: 6,
    rounds: [
      // p-09: Dante, Giotto and Petrarch were Italian, Christine de Pisan was an Italian woman in France, Chaucer was English
      { q: "Three are Italian. Which is not?", opts: ["Geoffrey Chaucer", "Dante", "Christine de Pisan", "Giotto"], odd: 0, why: "Chaucer was English. Christine de Pisan was Italian, though she worked in France." },
      // p-04 and p-05: Mongols invaded Russia, Poland and Hungary, not Western Europe
      { q: "Which land did the Mongols NOT invade?", opts: ["Russia", "Poland", "England", "Hungary"], odd: 2, why: "The Mongols never reached Western Europe. Poland and Hungary were invaded but not ruled." },
      // p-06: Philip II Augustus built royal power, parliament was in Britain
      { q: "Which was NOT a move by Philip II?", opts: ["Paid middle-class officials", "Called the first Parliament", "Sent officials to far areas", "Hired mercenaries with taxes"], odd: 1, why: "The first parliament met in Britain. Philip II of France built power with officials and mercenaries." },
      // p-14 and p-04: results of the Black Death vs the Ottoman advance
      { grim: true, q: "Which did NOT follow the Black Death?", opts: ["Some serfs paid money rent", "Ottomans entered the Balkans", "Hostility to Jews grew", "Peasant revolts broke out"], odd: 1, why: "The Ottoman move into the Balkans was about Turkish expansion, not the plague." },
      // p-13 and p-12: guild goals vs capitalist investors
      { q: "Which was NOT a guild practice?", opts: ["Limit how many members", "Share a cargo among members", "Invest for 100 percent profit", "Guarantee good quality"], odd: 2, why: "Big bankers and merchants chased huge profits. Guilds wanted security and rough equality." },
      // p-10 and p-09: popular piety vs university philosophy
      { q: "Which was NOT popular piety?", opts: ["Veneration of Mary", "Pilgrimages to holy sites", "Debating angels on a pin", "Worship of the saints"], odd: 2, why: "Angel debates were scholasticism in the universities, far from ordinary believers." },
      // p-04: Russia under the Mongols, p-05: Poland hosted most of Europe's Jews
      { grim: true, q: "Which did NOT happen in Russia?", opts: ["Hosted most of Europe's Jews", "Princes paid tribute to Tatars", "Peasants turned to landlords", "Moscow rebuilt from tribute"], odd: 0, why: "Poland was the tolerant state that hosted up to three quarters of Europe's Jews." },
      // p-09: early Renaissance features vs scholasticism
      { q: "Which was NOT part of the early Renaissance?", opts: ["Reviving classical styles", "Focus on this-world subjects", "Pride in artistic skill", "Endless debates in schools"], odd: 3, why: "Sterile school debates were the dead end the Renaissance moved away from." },
      // p-07: Magna Carta and parliament limited kings, Philip II's mercenaries strengthened him
      { q: "Which did NOT limit a king's power?", opts: ["Hired mercenary troops", "The nobles' Magna Carta", "The House of Commons", "The House of Lords"], odd: 0, why: "Mercenaries paid by taxes made a king stronger. The rest checked royal power." },
      // p-15 and p-16: things learned from Asia vs Europe's own clockmaking
      { q: "Which did Europe NOT learn from Asia?", opts: ["The compass", "Mechanical clocks", "Explosive powder", "Paper making"], odd: 1, why: "In clockmaking Europe led the world. The other three came from Arab or Chinese contacts." },
    ],
    learn: [
      "Scholasticism turned into narrow debates as universities lost energy",
      "Real energy moved to writers in their own languages and Italian artists",
      "Parliaments and the Magna Carta began to check the power of kings",
    ],
  },
};
