// Chapter 15 learning minigames. Facts from D's textbook (Stearns ch 15, The Muslim Empires),
// OCR at /mnt/project-files/time-rift/ch15/chapter15-text.txt
export const LEARN = {
  // Babur's guns at Panipat. Ride with Babur across the three gunpowder empires and catch
  // only what belongs to the empire called out at the top.
  panipat: {
    mode: "lanes",
    scene: "gunpowder_plain",
    sprite: "ff_rider",
    goal: "Ride and catch only what fits the call",
    rider: "Babur",
    riderColor: 0x8a5a3a,
    waves: 3,
    perWave: 6,
    speed: 64,
    cats: [
      {
        name: "Ottoman Empire",
        items: [
          // p-07: Janissaries, boys recruited from conquered areas, dominated Ottoman armies
          { t: "Janissaries", why: "Janissaries were Ottoman infantry, taken as boys from places like the Balkans." },
          // p-06: Mehmed II, the Conqueror, took Constantinople
          { t: "Mehmed the Conqueror", why: "The Ottoman sultan Mehmed II broke Constantinople's walls with cannon." },
          // p-09: the Suleymaniye, designed by Sinan in Suleyman's reign
          { t: "Suleymaniye mosque", why: "Sinan designed the Suleymaniye in Istanbul for Sultan Suleyman." },
          // p-07: a grand vizier headed the Ottoman bureaucracy
          { t: "Grand vizier", why: "The grand vizier ran the Ottoman bureaucracy and often had more real power than the sultan." },
          // p-11: a Spanish and Venetian fleet beat the Ottomans at Lepanto
          { t: "Defeat at Lepanto", why: "At Lepanto a Spanish and Venetian fleet beat the Ottoman navy." },
          // p-06: Ottoman armies besieged Vienna, the Habsburg capital
          { t: "Siege of Vienna", why: "Ottoman armies twice besieged Vienna, the Austrian Habsburg capital." },
          // p-04: the Ottomans were named after an early leader, Osman
          { t: "Named for Osman", why: "The Ottomans took their name from an early leader named Osman." },
          // p-14: Sultan Selim's forces beat the Safavids at Chaldiran
          { t: "Sultan Selim", why: "Selim was the Ottoman sultan whose guns won at Chaldiran." },
        ],
      },
      {
        name: "Safavid Empire",
        items: [
          // p-13 and p-14: Isma'il took Tabriz and was the first Safavid proclaimed shah
          { t: "Shah Isma'il", why: "Isma'il took Tabriz and became the first Safavid shah." },
          // p-13: Safavid followers were called Red Heads for their red headgear
          { t: "The Red Heads", why: "Safavid followers were called Red Heads for their red headgear." },
          // p-15: Abbas the Great, the empire at its height
          { t: "Abbas the Great", why: "Under Shah Abbas the Safavid Empire reached its height." },
          // p-18: Isfahan, the Safavid capital under Abbas
          { t: "Isfahan", why: "Isfahan, laid out around a great square, was the Safavid capital." },
          // p-18: the blue-tiled Shah Mosque at Isfahan
          { t: "The Shah Mosque", why: "The blue-tiled Shah Mosque stands on Isfahan's great square." },
          // p-15: the Sherley brothers taught cannon casting to Abbas's army
          { t: "Sherley brothers", why: "Two English brothers taught Abbas's men to cast cannons." },
          // p-15: Tahmasp I restored the dynasty's power after Isma'il
          { t: "Tahmasp I", why: "Shah Tahmasp I restored Safavid power after years of turmoil." },
          // p-17: Shi'ism became a pillar of the Safavid state and of Iranian identity
          { t: "Shi'a state religion", why: "The Safavids converted most of Persia to Shi'a Islam." },
        ],
      },
      {
        name: "Mughal Empire",
        items: [
          // p-21: Akbar, one of the greatest leaders in world history
          { t: "Akbar", why: "Akbar won over the Hindu majority of his empire with tolerance." },
          // p-21: Humayan, Babur's son, fled to Persia and came back
          { t: "Humayan", why: "Babur's son Humayan lost India, then won the north back." },
          // p-22: Din-i-Ilahi, Akbar's new faith for Hindus and Muslims
          { t: "Din-i-Ilahi", why: "Akbar made up the Din-i-Ilahi faith to unite Hindus and Muslims." },
          // p-26: the Taj Mahal, built for Shah Jahan's wife
          { t: "Taj Mahal", why: "Shah Jahan built the Taj Mahal as the tomb of his wife." },
          // p-27: Nur Jahan dominated Jahangir's court
          { t: "Nur Jahan", why: "Nur Jahan, Jahangir's wife, ran the Mughal court in his later years." },
          // p-26: Shah Jahan, great patron of the arts
          { t: "Shah Jahan", why: "Shah Jahan was a Mughal emperor and a huge patron of the arts." },
          // p-27: Aurangzeb, Shah Jahan's son and successor
          { t: "Aurangzeb", why: "Aurangzeb was the Mughal emperor who fought to conquer all of India." },
          // p-24: Jahangir, Akbar's successor, loved gardens and pachisi
          { t: "Jahangir", why: "Jahangir followed Akbar and loved art, gardens and pachisi." },
        ],
      },
    ],
    learn: [
      "Three Muslim gunpowder empires: Ottoman, Safavid and Mughal",
      "All three were founded by Turkic warriors whose armies relied on guns",
      "The Sunni Ottomans and the Shi'a Safavids were bitter rivals",
    ],
  },

  // The Ottoman market inspector in Istanbul checks every weight. Check the rulers and
  // builders the same way: match each one to what they really did.
  scales: {
    mode: "match",
    goal: "Weigh each name against what they did",
    left: "Ruler or builder",
    right: "What they did",
    count: 5,
    rounds: 1,
    pairs: [
      // p-04: the Ottomans were named after an early leader named Osman
      { a: "Osman", b: "Ottomans named for him", why: "The Ottomans took their name from Osman, one of their early leaders." },
      // p-06: Mehmed II took Constantinople with siege cannon
      { a: "Mehmed II", b: "Took Constantinople", why: "Mehmed II's cannon broke Constantinople's walls, and he rebuilt the city." },
      // p-08: the Suleymaniye was built at the request of Suleyman the Magnificent
      { a: "Suleyman", b: "Had Suleymaniye built", why: "The Suleymaniye was built for Suleyman, the most celebrated sultan." },
      // p-09: designed by the famous architect Sinan
      { a: "Sinan", b: "Designed Suleymaniye", why: "The architect Sinan designed the Suleymaniye, one of the largest domed buildings in the world." },
      // p-13 and p-14: Isma'il took Tabriz and was proclaimed the first Safavid shah
      { a: "Isma'il", b: "First Safavid shah", why: "Isma'il took Tabriz and was the first Safavid proclaimed shah." },
      // p-18: Abbas I lavished attention on his capital, Isfahan
      { a: "Abbas the Great", b: "Made Isfahan splendid", why: "Abbas filled Isfahan with mosques, colleges, baths and a great square." },
      // p-22: Akbar abolished the jizya on Hindus
      { a: "Akbar", b: "Abolished the jizya", why: "Akbar ended the hated head tax on Hindus to win over the majority." },
      // p-26: Shah Jahan built the Taj Mahal for his wife
      { a: "Shah Jahan", b: "Built the Taj Mahal", why: "Shah Jahan built the Taj Mahal as the tomb of his wife, Mumtaz Mahal." },
      // p-28: Aurangzeb reinstated the head tax on unbelievers
      { a: "Aurangzeb", b: "Brought back the jizya", why: "Aurangzeb brought back the jizya, and it fell hard on the Hindu poor." },
      // p-27: Nur Jahan packed the court with relatives and dominated Jahangir's later reign
      { a: "Nur Jahan", b: "Ran Jahangir's court", why: "Nur Jahan's faction ran the empire in Jahangir's later years." },
    ],
    learn: [
      "Mehmed II took Constantinople and made it a great Ottoman capital again",
      "Sinan's Suleymaniye, Abbas's Isfahan and the Taj Mahal show each empire's art",
      "Akbar ended the jizya, and Aurangzeb brought it back",
    ],
  },

  // The carpet master in Isfahan ties the knots row by row. Tie each empire's story
  // the same way: rebuild the chain in order.
  loom: {
    mode: "order",
    goal: "Tie each empire's story together in order",
    time: 7,
    chains: [
      {
        title: "The Safavids rise and fall",
        after: "Persia then became a battleground for its powerful neighbors.",
        steps: [
          // p-13: the dynasty began with a family of Sufi mystics whose shrine was at Ardabil
          { t: "Sufi preachers at Ardabil", why: "The Safavids began as a family of Sufi mystics with a shrine at Ardabil." },
          // p-14: Isma'il took Tabriz and was proclaimed shah
          { t: "Isma'il takes Tabriz", why: "The Sufi commander Isma'il took Tabriz and was proclaimed shah." },
          // p-14: Ottoman guns beat Isma'il's cavalry at Chaldiran
          { t: "Defeat at Chaldiran", why: "Ottoman cannon and muskets crushed Isma'il's cavalry and stopped his push west." },
          // p-15: Abbas built slave regiments of captured Russian youths who held the firearms
          { t: "Abbas builds a slave army", why: "Abbas made captured Russian youths the gun-armed backbone of his army." },
          // p-20: fear of plots led to the death or blinding of all his rightful heirs
          { t: "Heirs killed or blinded", why: "Afraid of plots, Abbas had his heirs killed or blinded, so weak rulers followed." },
          // p-20: Afghan tribes besieged Isfahan, it fell, and Safavid power ended
          { t: "Afghans take Isfahan", why: "Afghan tribes besieged Isfahan, the city fell, and Safavid power ended." },
        ],
      },
      {
        title: "The Ottomans rise",
        after: "The Ottoman dynasty lasted more than 600 years.",
        steps: [
          // p-04: the Mongol invasion broke the Seljuk kingdom of Rum
          { t: "Mongols break Seljuk Rum", why: "The Mongols broke the Seljuk kingdom of Rum and left Anatolia in chaos." },
          // p-04: a people named for its leader Osman came to dominate the rest
          { t: "Osman's Turks lead Anatolia", why: "One Turkic people, named for its leader Osman, came to dominate the rest." },
          // p-05: they crossed the Bosporus, took Thrace and much of the Balkans
          { t: "Ottomans cross into Europe", why: "The Ottomans crossed into Europe, taking Thrace and much of the Balkans." },
          // p-06: Mehmed II's siege cannon battered the walls of Constantinople
          { t: "Constantinople falls", why: "Mehmed II's huge siege cannon broke through Constantinople's walls." },
          // p-09: in Suleyman's reign Sinan designed the Suleymaniye
          { t: "Sinan builds the Suleymaniye", why: "In Suleyman's reign, the architect Sinan built the great Suleymaniye mosque." },
          // p-11: a Spanish and Venetian fleet beat the Ottomans at Lepanto
          { t: "Fleet beaten at Lepanto", why: "A Spanish and Venetian fleet won at Lepanto. Ottoman rule of the eastern seas was lost." },
        ],
      },
      {
        title: "The Mughal line",
        after: "By the end of Aurangzeb's reign the empire was huge but unstable.",
        steps: [
          // p-02: Babur's cannon panicked the Lodi elephants and he took Delhi
          { t: "Babur wins at Panipat", why: "Babur's cannon panicked the Lodi war elephants, and he went on to take Delhi." },
          // p-21: after Babur's death enemies struck and Humayan fled to Persia
          { t: "Humayan flees to Persia", why: "After Babur died, enemies struck, and Humayan fled to the Safavid court." },
          // p-21: Humayan restored Mughal rule in the north, then died in a fall
          { t: "Humayan retakes the north", why: "Humayan won back the northern plains, then died falling down his library steps." },
          // p-21: Akbar came to the throne at only 13
          { t: "Akbar crowned at 13", why: "Akbar was only 13, but he became one of the greatest leaders in history." },
          // p-26: Shah Jahan built the Taj Mahal for Mumtaz Mahal
          { t: "Shah Jahan builds Taj Mahal", why: "Shah Jahan built the Taj Mahal as the tomb of his wife, Mumtaz Mahal." },
          // p-28: Aurangzeb's almost endless wars drained the treasury
          { t: "Aurangzeb's endless wars", why: "Aurangzeb's long wars drained the treasury while revolts grew at home." },
        ],
      },
      {
        title: "Why the Ottoman sultans weakened",
        after: "A system built for strong sultans suffered badly under weak ones.",
        steps: [
          // p-10: heirs were kept like hostages in special sections of the palace
          { t: "Princes locked in the palace", why: "Instead of training them, the Ottomans kept heirs like hostages in the palace." },
          // p-10: this produced monarchs far less prepared to rule
          { t: "Sultans unready to rule", why: "Princes raised shut away in the palace made sultans far less ready to rule." },
          // p-10: later sultans were often pawns of viziers backed by Janissary leaders
          { t: "Viziers and Janissaries rule", why: "Later sultans were often pawns of the viziers, backed by Janissary leaders." },
          // p-10: civil strife increased and army discipline deteriorated
          { t: "Civil strife and weak armies", why: "Civil strife grew, and the armies' discipline and leadership fell apart." },
        ],
      },
    ],
    learn: [
      "Chaldiran stopped the Safavids and kept Shi'ism mostly in Persia",
      "Locking up princes gave the Ottomans weak, unprepared sultans",
      "All three empires rose on guns, then weakened under weak rulers and costly wars",
    ],
  },

  // The court lady at the Mughal court. Pachisi is played on a life-sized board, and so is
  // politics. Advise Akbar, then Aurangzeb, in order. Best choices are what the text shows working.
  pachisi: {
    mode: "decide",
    goal: "Advise the Mughal emperors. Keep every meter up",
    keepOrder: true,
    count: 6,
    meters: [
      { name: "Unity", start: 5 },
      { name: "Treasury", start: 5 },
      { name: "Power", start: 5 },
    ],
    rounds: [
      // p-22: Akbar pursued reconciliation and cooperation with the Hindu princes, encouraged
      // intermarriage with Rajput families, and promoted Hindus to the highest ranks.
      // p-28: Aurangzeb gave non-Muslims far fewer high posts.
      {
        q: "Akbar rules a land with a Hindu majority, and the Hindu Rajput princes are wary. What does Akbar do?",
        opts: [
          { t: "Marry into Rajput families and make them allies", fx: [2, 0, 1], best: true,
            why: "Akbar encouraged marriages with Rajput ruling families and made Hindu princes partners." },
          { t: "Keep Hindus out of the top government posts", fx: [-2, 0, 0],
            why: "Akbar promoted Hindus to the highest ranks. Aurangzeb later cut their top posts." },
          { t: "Treat the Rajputs only as enemies to conquer", fx: [-2, -1, 1],
            why: "Akbar chose reconciliation and cooperation with the Hindu princes instead." },
        ],
      },
      // p-22: Akbar abolished the much-hated jizya. p-28: Aurangzeb reinstated it, hoping it might
      // prod Hindus to convert. It fell on the Hindu poor and drove some to sectarian movements.
      {
        q: "Earlier Muslim rulers made Hindus pay the jizya, a much-hated head tax. What does Akbar do?",
        opts: [
          { t: "Abolish the jizya", fx: [3, -1, 0], best: true,
            why: "Ending the hated head tax helped reconcile the Hindu majority to Mughal rule." },
          { t: "Keep the jizya to fill the treasury", fx: [-2, 1, 0],
            why: "When Aurangzeb brought it back, it fell hard on the Hindu poor and fed revolts." },
          { t: "Raise the jizya to push Hindus to convert", fx: [-3, 1, 0],
            why: "That was Aurangzeb's hope later, and it drove some Hindus to join movements against him." },
        ],
      },
      // p-22: Akbar ended a long-standing ban on building new Hindu temples.
      // p-28: Aurangzeb forbade the building of new temples.
      {
        q: "A long-standing ban stops Hindus from building new temples. What does Akbar do?",
        opts: [
          { t: "End the ban on new Hindu temples", fx: [2, 0, 0], best: true,
            why: "Akbar ended the ban, part of the tolerance that won over the Hindu majority." },
          { t: "Keep the ban in place", fx: [-2, 0, 0],
            why: "Aurangzeb later forbade new temples, and his religious policies broke Akbar's alliances." },
        ],
      },
      // p-22: with too few administrators, local notables, many Hindu, stayed in place if they swore
      // allegiance and paid taxes on time. p-21: Babur did little to reform the ineffective Lodi bureaucracy.
      {
        q: "The empire has too few trained administrators to run all its villages. What does Akbar do?",
        opts: [
          { t: "Keep local notables who swear loyalty and pay tax", fx: [1, 2, 1], best: true,
            why: "Local notables, many of them Hindu, kept their posts if they swore loyalty and paid on time." },
          { t: "Leave the old Lodi system just as it was", fx: [0, -2, -1],
            why: "That was Babur's mistake. He did little to fix the very ineffective Lodi bureaucracy." },
          { t: "Send Muslim officials into every village", fx: [-1, -2, 0],
            why: "There were not enough administrators for that, so local notables stayed in place." },
        ],
      },
      // p-27: reforms had been ignored for decades, the bureaucracy and army were bloated, and the
      // Taj Mahal was paid for by the people at a very high price. p-28: Aurangzeb's endless wars
      // drained the treasury and kept him from reforms while revolts broke out in the north.
      {
        q: "Aurangzeb takes over a bloated army and bureaucracy. He dreams of conquering all of India. Your advice?",
        opts: [
          { t: "Fix the bureaucracy and army before more wars", fx: [1, 1, 1], best: true,
            why: "Reforms had been ignored for decades, and the empire badly needed them before more war." },
          { t: "Conquer the whole subcontinent first", fx: [-1, -3, 1],
            why: "Aurangzeb did this. Endless war drained the treasury while revolts broke out in the north." },
          { t: "Build palaces and gardens like Shah Jahan", fx: [-1, -2, 0],
            why: "Wonders like the Taj Mahal were paid for by the common people at a very high price." },
        ],
      },
      // p-26: Jahangir and Shah Jahan continued Akbar's tolerance and kept his alliances, and Mughal
      // India reached its peak. p-28: Aurangzeb ended Hindu festivals at court, and his religious
      // policies weakened the alliances. Mughal persecution turned the Sikhs into an anti-Muslim force.
      {
        q: "Aurangzeb wants to rid court life of Hindu influences. What would keep the empire together?",
        opts: [
          { t: "Keep Akbar's tolerance and the Hindu alliances", fx: [2, 0, 1], best: true,
            why: "Jahangir and Shah Jahan kept Akbar's tolerance and alliances, and Mughal India hit its peak." },
          { t: "End Hindu religious festivals at court", fx: [-2, 0, -1],
            why: "Aurangzeb did this, and his religious policies weakened the alliances Akbar had built." },
          { t: "Persecute new sects like the Sikhs", fx: [-2, 0, -1],
            why: "Mughal persecution turned the Sikhs into a strong anti-Muslim force." },
        ],
      },
    ],
    learn: [
      "Akbar won over Hindus by ending the jizya and allying with Rajput princes",
      "Aurangzeb's endless wars and religious policies overstretched the empire",
      "Tolerance held the Mughal alliances together, and losing it weakened them",
    ],
  },
};
