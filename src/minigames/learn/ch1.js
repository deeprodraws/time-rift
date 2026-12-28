// Chapter 1 learning minigames. Facts from D's textbook (Stearns ch 1), OCR at
// /mnt/project-files/time-rift/ch1/chapter1-text.txt (page markers like p-08).

export const LEARN = {
  // The Firekeeper in the Neolithic shelter. Section 1.2 asks how farming
  // societies differed from hunting and gathering ones, so sort by that.
  firedrill: {
    mode: 'sort', party: 'camps',
    goal: 'Hunter-gatherer life or farming life? Sort each one.',
    bins: ['Hunter-gatherers', 'Farming societies'],
    count: 10,
    items: [
      // p-04: men hunted, women gathered and often brought in more calories
      { t: 'Men hunt, women gather nuts and seeds', b: 0, why: 'Hunter-gatherer women gathering often brought in more calories than the men hunting.' },
      // p-05: groups of just 30-40 people
      { t: 'Bands of just 30 to 40 people', b: 0, why: 'Hunter-gatherer groups were small, often just 30 to 40 people.' },
      // p-05: widely scattered because hunting and gathering needs space
      { t: 'Spread thin to find enough food', b: 0, why: 'Hunting and gathering needed lots of space, so people were widely scattered.' },
      // p-05: when a region reached capacity, some moved to nearby areas
      { t: 'Move on when the area fills up', b: 0, why: 'When a region hit its limit, some hunter-gatherers moved into nearby land.' },
      // p-08: hunting and gathering groups rarely warred, they moved away
      { t: 'Move away at signs of trouble', b: 0, why: 'Hunter-gatherers rarely fought wars. They just moved away when trouble came.' },
      // p-08: women had a voice in informal councils
      { t: 'Women have a say in group councils', b: 0, why: 'Women did key food work in hunting and gathering, so they had a voice in councils.' },
      // p-08: farming left less time for sitting around and socializing
      { t: 'More free time to sit and socialize', b: 0, why: 'Farming demanded harder work, so hunter-gatherers had more free time.' },
      // p-07: much larger food supply and some surplus
      { t: 'A bigger food supply with a surplus', b: 1, why: 'Farming made much more food, enough for more people and a little extra.' },
      // p-08: settled, crowded villages spread contagious disease
      { t: 'Disease spreads in crowded villages', b: 1, why: 'Farmers lived settled and packed together, so contagious disease spread more.' },
      // p-08: stored surplus could attract raiders, more war
      { t: 'Stored surplus draws in raiders', b: 1, why: 'Farm surplus could attract raiders, so farming encouraged more war.' },
      // p-08: powerful people seek large landholdings and labor service
      { t: 'Rich families grab more land', b: 1, why: 'In farming societies the powerful took big landholdings and made others work for them.' },
      // p-08: women confined to household work as men oversaw grain
      { t: 'Women kept to household work', b: 1, why: 'With farming, men oversaw the grain and women were kept to household tasks.' },
      // p-10: birth rates rose to seven or eight children per family
      { t: 'Seven or eight children per family', b: 1, why: 'Farm families needed kids to help with work, so birth rates rose.' },
      // p-10: all agricultural societies introduced the idea of the week
      { t: 'The week for rest, worship, markets', b: 1, why: 'Every farming society made weeks to give rest, time for religion and market days.' },
      // p-10: gods of planting and harvest rituals
      { t: 'Gods of planting and harvest', b: 1, why: 'Farming societies stressed gods of planting and held rituals for the harvest.' },
    ],
    learn: [
      'Farming fed far more people, so it slowly became the main way of life',
      'But farming brought harder work, more disease, more war and more inequality',
      'Hunter-gatherers lived in small bands that moved on instead of fighting',
    ],
  },

  // The Scribe Teacher in the Sumerian city. Match each feature of early
  // civilization (section 1.3) to what it did.
  cuneiform: {
    mode: 'match', party: 'carts',
    goal: 'Match each piece of civilization to what it did',
    left: 'Invention',
    right: 'What it brought',
    count: 5,
    rounds: 1,
    pairs: [
      // p-11: cuneiform, wedge-shaped stylus on clay tablets
      { a: 'Cuneiform', b: 'Wedge marks in wet clay', why: 'Sumerians wrote cuneiform by pressing a wedge-shaped stylus into clay tablets.' },
      // p-10: bronze is a tin and copper alloy for tools and weapons
      { a: 'Bronze', b: 'Tin and copper mixed', why: 'Bronze mixes tin and copper. It made better tools and weapons.' },
      // p-10: the wheel was introduced for carts
      { a: 'The wheel', b: 'Carts to haul loads', why: 'Around 4000 BCE the wheel was put to use on carts.' },
      // p-10: irrigation required coordination among villages
      { a: 'Big irrigation systems', b: 'Villages must cooperate', why: 'Large irrigation systems needed villages to coordinate and define who owned what.' },
      // p-11: writing let knowledge pile up instead of relying on memory
      { a: 'Writing', b: 'Knowledge piles up', why: 'Writing saved knowledge instead of trusting memory, so math and astronomy improved.' },
      // p-11: formal law codes defined crimes and punishments
      { a: 'Law codes', b: 'Crimes and punishments', why: 'Early governments wrote law codes to define crimes and their punishments.' },
      // p-11: bigger cities could not feed themselves, so more trade
      { a: 'Bigger cities', b: 'Food comes by trade', why: 'Cities could not feed themselves, so they depended on trade and merchants.' },
      // p-11: scribe schools were strict, students whipped or caged
      { a: 'Scribe schools', b: 'Whipping and cages', why: 'Writing took years to learn, and poor students were whipped or caged for ridicule.' },
      // p-11: small bureaucracies staffed courts and collected taxes
      { a: 'Bureaucracy', b: 'Courts and taxes', why: 'Early governments had small bureaucracies to run courts and collect modest taxes.' },
      // p-13: Hammurabi's code on a man too lazy to keep his dam
      { a: "Hammurabi's code", b: 'Bad dam keepers pay up', why: "Hammurabi's code made a man whose neglected dam broke repay the ruined crops." },
    ],
    learn: [
      'Civilizations added states, bigger cities and writing to farming life',
      'Writing kept records for officials and merchants and saved knowledge',
      'Mesopotamia, between the Tigris and Euphrates, was the first civilization',
    ],
  },

  // The Canal Overseer. Rebuild the chains that run from farming to
  // civilization, as section 1.2 and 1.3 tell them.
  canals: {
    mode: 'order', party: 'canals',
    goal: 'Put each chain in order, cause first',
    rounds: 2,
    chains: [
      {
        title: 'From farms to cities',
        steps: [
          // p-06: farming replaces hunting and gathering in the Middle East
          { t: 'People start farming grain', why: 'Groups near the Black Sea began planting grain and taming animals instead of foraging.' },
          // p-07: a much larger food supply
          { t: 'The food supply grows', why: 'Farming made far more food than hunting and gathering could.' },
          // p-07: supports more people and a surplus
          { t: 'More people and a surplus', why: 'The extra food fed a bigger population and left a little surplus.' },
          // p-08: at most 20 percent can live by other work or in cities
          { t: 'Some people stop farming', why: 'A surplus let a small share of people live by other work or in cities.' },
          // p-11: cities cannot feed themselves so trade grows
          { t: 'Cities rely on trade', why: 'Cities could not feed themselves, so merchants and trade became more important.' },
        ],
      },
      {
        title: 'Why irrigation needed rulers',
        steps: [
          // p-10: Tigris-Euphrates farmers build better irrigation
          { t: 'Farmers build better irrigation', why: 'In the Tigris-Euphrates valley, farmers built more advanced irrigation systems.' },
          // p-10: the systems need coordination among villages
          { t: 'Villages must coordinate', why: 'Shared irrigation only worked if the villages cooperated.' },
          // p-10: clearer definitions of property rights
          { t: 'Property lines get defined', why: 'Irrigation also needed clearer rules about whose land was whose.' },
          // p-11: civilizations with rulers, courts and law codes appear
          { t: 'Rulers set up courts and laws', why: 'In this setting Mesopotamia built governments with rulers, courts and law codes.' },
          // p-13: Hammurabi's law on the lazy dam keeper
          { t: 'Lazy dam keepers must pay', why: "Hammurabi's code made a man whose neglected dam broke repay the ruined crops." },
        ],
      },
      {
        title: 'How writing changed knowledge',
        steps: [
          // p-11: bureaucracies and merchants need records
          { t: 'Officials need records', why: 'Bureaucracies needed records, and merchants needed to talk across long distances.' },
          // p-11: cuneiform appears in the Tigris-Euphrates region
          { t: 'Sumerians invent cuneiform', why: 'The first writing was cuneiform, wedge marks pressed into clay.' },
          // p-11: boys go to strict schools to learn it
          { t: 'Boys train in strict schools', why: 'Writing took a long time to master, so some boys went to harsh scribe schools.' },
          // p-11: knowledge accumulates instead of depending on memory
          { t: 'Knowledge is written down', why: 'Writing let knowledge pile up instead of depending on memory and word of mouth.' },
          // p-11: mathematics and astronomy improve
          { t: 'Math and astronomy improve', why: 'With knowledge saved in writing, math, astronomy and other subjects advanced.' },
        ],
      },
      {
        title: 'How farming built inequality',
        steps: [
          // p-07: farming makes a surplus
          { t: 'Farms produce a surplus', why: 'Farming made more food than people needed right away.' },
          // p-08: powerful people seek larger landholdings
          { t: 'The powerful grab more land', why: 'In most farming societies, powerful people built up large landholdings.' },
          // p-08: others pushed onto small plots and labor service
          { t: 'Others owe them labor', why: 'Other people were left with small plots and had to do labor service for the rich.' },
          // p-08: once a wealthy group emerges it is hard to dislodge
          { t: 'The rich stay on top', why: 'Once a wealthy group formed it was very hard to remove, so inequality lasted.' },
          // p-08: landowning classes push farming outward by force
          { t: 'Farming spreads by force', why: 'Wealthy landowning classes could push farming into new areas by force.' },
        ],
      },
    ],
    learn: [
      'Farming surplus made cities possible, and cities depended on trade',
      'Shared irrigation needed coordination, rules and governments',
      'Writing let knowledge build up over time instead of being forgotten',
    ],
  },
};
