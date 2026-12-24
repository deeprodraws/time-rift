// Chapter 11 learning minigames. Facts from D's textbook (Stearns ch 11, "The Transformation of the West, 1450-1750"),
// OCR at /mnt/project-files/time-rift/ch11/chapter11-text.txt.
export const LEARN = {
  // Leonardo in Florence. Sort Renaissance people and traits into Italian or Northern.
  sketch: {
    mode: "sort",
    goal: "Sort each card: Italian or Northern Renaissance",
    bins: ["Italian Renaissance", "Northern Renaissance"],
    count: 10,
    items: [
      // p-03: Petrarch climbed Mont Ventoux, proud of his own skill
      { t: "Petrarch climbs Mont Ventoux", b: 0, why: "The Italian writer Petrarch climbed a mountain and wrote proudly about what he could achieve." },
      // p-04: Leonardo advanced the realistic portrayal of the human body
      { t: "Leonardo draws the real human body", b: 0, why: "Leonardo da Vinci, an Italian, pushed realistic drawing of the human body." },
      // p-04: Michelangelo applied classical styles to painting and sculpture
      { t: "Michelangelo's classical sculpture", b: 0, why: "Michelangelo brought Greek and Roman styles into Italian painting and sculpture." },
      // p-04: Machiavelli on how to seize and maintain power
      { t: "Machiavelli on how to seize power", b: 0, why: "Machiavelli wrote realistic advice on power, backed by Greek and Roman examples." },
      // p-04: Petrarch and Boccaccio wrote on secular subjects like love and pride
      { t: "Boccaccio writes on love and pride", b: 0, why: "Boccaccio wrote in Italian about secular subjects such as love and pride." },
      // p-05: Italian city-states began the regular exchange of ambassadors
      { t: "City-states swap ambassadors", b: 0, why: "Italian city-states were the first in the West to exchange ambassadors regularly." },
      // p-05: wars among city-states led to more professional armies
      { t: "Pro armies for wars between cities", b: 0, why: "Italian city-states fought each other often, so they built professional armies." },
      // p-05: Shakespeare in England
      { t: "Shakespeare writes in England", b: 1, why: "Shakespeare mixed classical themes with earthy humor in England." },
      // p-05: Rabelais in France
      { t: "Rabelais writes in France", b: 1, why: "Rabelais in France mixed classical themes with a joy in bodily functions." },
      // p-05: Cervantes in Spain set a new classic
      { t: "Cervantes writes in Spain", b: 1, why: "Cervantes wrote a new classic for the Spanish language." },
      // p-05: northern humanists were more religious
      { t: "Humanists who stay very religious", b: 1, why: "Northern humanists blended their secular interests with strong Christian devotion." },
      // p-05: many northern humanists wrote in their own languages
      { t: "Humanists write in English, French", b: 1, why: "Many northern humanists wrote in their own languages instead of Latin." },
      // p-05: Francis I imported Italian sculptors and architects
      { t: "Francis I imports Italian sculptors", b: 1, why: "The French king Francis I brought Italian artists north to build classical palaces." },
      // p-05: Northern Renaissance began after 1450 in France, the Low Countries, Germany, England
      { t: "Began after 1450 in the Low Countries", b: 1, why: "The Renaissance moved north after 1450, as Italy began to decline." },
    ],
    learn: [
      "The Renaissance started in Italy, then moved north after 1450",
      "Northern humanists stayed more religious and wrote in their own languages",
    ],
  },

  // Astronomer in London. Rebuild chains of the Scientific Revolution.
  telescope: {
    mode: "order",
    goal: "Tap the steps in the order they happened",
    rounds: 2,
    chains: [
      {
        title: "Who moved the earth?",
        steps: [
          // p-12: the Greeks had thought the planets moved around the earth
          { t: "Greeks put earth at center", why: "The Greeks thought the planets moved around the earth." },
          // p-12: the Greek view raised problems in calculating planetary motion
          { t: "Planet math does not add up", why: "With the earth at the center, planetary motion was hard to calculate." },
          // p-12: Copernicus found planets move around the sun
          { t: "Copernicus puts sun central", why: "Using math, the Polish monk Copernicus showed the planets move around the sun." },
          // p-12: Kepler used Copernicus and his own observations
          { t: "Kepler solves planet motion", why: "Kepler built on Copernicus and his own observations to solve how planets move." },
          // p-13: Newton's gravity explained Kepler's orbits
          { t: "Newton explains the orbits", why: "Newton's laws of gravity explained the planetary orbits that Kepler described." },
        ],
      },
      {
        title: "How the witch hunts ended",
        steps: [
          // p-11: 60,000 to 100,000 suspected witches accused and killed
          { t: "Witch hunts sweep Europe", why: "Tens of thousands of suspected witches, mostly women, were accused and killed." },
          // p-13: the Scientific Revolution was quickly popularized
          { t: "Science spreads to readers", why: "Lectures and easy-to-read manuals spread the new science around Europe." },
          // p-13: after about 1670 magistrates rejected witchcraft accusations as irrational
          { t: "Judges reject witch claims", why: "Magistrates began turning down witchcraft charges because they were irrational." },
          // p-13: belief in witchcraft began to decline
          { t: "Witch beliefs fade", why: "Belief in witchcraft declined as people felt they could control their world." },
        ],
      },
      {
        title: "Building the scientific method",
        steps: [
          // p-12: Copernicus showed new thinking could improve on tradition
          { t: "Copernicus beats old ideas", why: "Copernicus showed that new thinking could improve on tradition." },
          // p-13: Bacon urged careful empirical research
          { t: "Bacon urges careful research", why: "Francis Bacon said careful study of facts would bring steady progress." },
          // p-13: Descartes urged a skeptical review of all received wisdom
          { t: "Descartes: doubt everything", why: "Descartes said to doubt received wisdom and let reason find nature's laws." },
          // p-13: Newton mixed rational hypothesis with observation and experiment
          { t: "Newton joins reason and tests", why: "Newton's method mixed a rational guess with careful observation and experiment." },
        ],
      },
      {
        title: "From science to the Enlightenment",
        steps: [
          // p-13: a natural universe captured in simple laws
          { t: "Science finds nature's laws", why: "The Scientific Revolution showed a universe that runs on simple natural laws." },
          // p-13: by the 1680s writers attacked miracles
          { t: "Writers attack miracles", why: "Writers said nature's laws left no room for miracles." },
          // p-13: Deism, God only set natural laws in motion
          { t: "Deists: God just set the laws", why: "Deism said God set the laws of nature in motion and then let them run." },
          // p-14: scientific advance raised hopes of human progress
          { t: "Belief in progress grows", why: "If knowledge could advance, thinkers asked why society could not progress too." },
          // p-19: the Enlightenment applied scientific methods to human society
          { t: "Enlightenment studies society", why: "The Enlightenment used scientific methods to study and improve human society." },
        ],
      },
    ],
    learn: [
      "Copernicus, Kepler and Newton replaced the earth-centered universe",
      "The new science helped end the witch hunts and led into the Enlightenment",
    ],
  },

  // John Kay in Yorkshire. Spot the odd card in the Commercial Revolution and the 1700s economy.
  shuttle: {
    mode: "spot",
    goal: "Find the one card that does not fit",
    count: 6,
    time: 9,
    rounds: [
      // p-09, p-10: inflation made borrowing cheap and led to trading companies. p-22: shuttle in 1733
      { q: "Not a result of 1500s price inflation?", opts: ["Merchants took more risks", "Borrowing got cheap", "The flying shuttle", "Big trading companies"], odd: 2, why: "The flying shuttle came in 1733. Inflation in the 1500s made loans cheap and grew trading firms." },
      // p-22: new farm methods versus the old three-field system
      { q: "Not a new farm method?", opts: ["Nitrogen-fixing crops", "The three-field system", "Seed drills", "Scythes, not sickles"], odd: 1, why: "The three-field system was medieval and left a third of the land unplanted each year." },
      // p-23: food, the potato and new jobs grew population. p-06: late marriage limited births
      { q: "Not a cause of the 1700s population boom?", opts: ["Better food supply", "The potato", "Late marriage age", "Jobs for landless people"], odd: 2, why: "Late marriage was meant to limit births. New jobs actually let people marry earlier." },
      // p-22: domestic system, rural workers, merchant orders, hand tools. p-03: Swiss factory by 1750
      { q: "Not part of the domestic system?", opts: ["Rural workers at home", "Merchants hand out orders", "A Swiss factory of 1,300", "Tools run by hand"], odd: 2, why: "The Swiss factory gathered over 1,300 workers in one place. The domestic system ran in homes." },
      // p-10: ordinary prosperity, pewter, feather beds, wine. Beggars were victims of change
      { q: "Not a 1500s gain for ordinary people?", opts: ["Pewter in the cupboard", "Feather beds", "Beggars in the cities", "Wine on French tables"], odd: 2, why: "Beggars and wandering poor were victims of commercial change, not winners." },
      // p-10: proletariat, wandering poor, sold plots. Great merchants prospered
      { q: "Not a loser from commercial change?", opts: ["Landless proletarians", "Wandering poor", "Great merchants", "Peasants selling land"], odd: 2, why: "Great merchants grew rich. The poor lost land and many drifted into the cities." },
      // p-22: the new manufacturers of the 1720s. Old wool makers did part of the work
      { q: "Not a new manufacturer habit?", opts: ["Ran production and sales", "Did part of the weaving", "Moved work out of home", "Stopped drinking with men"], odd: 1, why: "Doing the weaving yourself was the old artisan way. New manufacturers only organized." },
      // p-22: shuttle, better spinning, machine printing of cotton. p-06: movable type in the 1400s
      { q: "Not a 1700s cloth-making advance?", opts: ["The flying shuttle", "Better spinning", "Movable type", "Machine cotton printing"], odd: 2, why: "Movable type printed books in the 1400s. The rest sped up making cloth in the 1700s." },
      // p-22: sugar, coffee, tea, cotton for daily use. Seed drills were farm tools
      { q: "Not a new everyday buy in the 1700s?", opts: ["Refined sugar", "Coffee or tea", "Seed drills", "Cheap cotton clothes"], odd: 2, why: "Seed drills were a farm tool. Sugar, coffee, tea and cotton became daily buys for ordinary people." },
      // p-10: Levelers, French tax revolts, peasant songs. p-06: Luther in 1517 was a religious protest
      { q: "Not a 1600s protest over poverty?", opts: ["The Levelers' petition", "Luther's 95 theses", "French peasant tax revolts", "Songs of peasants as lords"], odd: 1, why: "Luther's theses of 1517 protested church practices. The others were protests over poverty and taxes." },
    ],
    learn: [
      "American silver caused inflation that pushed Europe to trade and borrow more",
      "Better farming and the potato fed a population boom after 1730",
      "The domestic system and the flying shuttle led toward the Industrial Revolution",
    ],
  },

  // A reader of Descartes in London. Sort each idea into its movement.
  descartes: {
    mode: "sort",
    goal: "Sort each idea into the movement it came from",
    bins: ["Scientific Revolution", "Enlightenment", "Reformation"],
    count: 10,
    items: [
      // p-12: Copernicus
      { t: "Planets move around the sun", b: 0, why: "Copernicus started the Scientific Revolution by putting the sun at the center." },
      // p-13: Harvey
      { t: "Blood circles, pumped by the heart", b: 0, why: "William Harvey showed blood moves in a circle with the heart as the pump." },
      // p-13: Newton's gravity
      { t: "Gravity acts on the whole universe", b: 0, why: "Newton showed that the whole universe responds to the force of gravity." },
      // p-13: Descartes
      { t: "Descartes: doubt old wisdom", b: 0, why: "Descartes argued for doubting old wisdom so reason could find nature's laws." },
      // p-13: Bacon
      { t: "Bacon: careful study brings progress", b: 0, why: "Francis Bacon said careful study of facts would steadily improve knowledge and technology." },
      // p-13: Newton's laws of motion
      { t: "A body in motion keeps moving", b: 0, why: "Newton's laws said motion continues unless a force like friction acts on it." },
      // p-19: Adam Smith, Wealth of Nations
      { t: "Self-interest drives the economy", b: 1, why: "Adam Smith said people acting for themselves, through competition, help the whole economy." },
      // p-19: criminologists, brutal punishment fails to deter crime
      { t: "Harsh punishment fails to stop crime", b: 1, why: "Enlightenment criminologists said decent societies should reform criminals through education." },
      // p-19: Wollstonecraft
      { t: "Women deserve new political rights", b: 1, why: "Mary Wollstonecraft argued that new rights and freedoms should extend to women." },
      // p-19: Diderot's Encyclopedie
      { t: "Collect all knowledge in one work", b: 1, why: "Diderot's Encyclopedie gathered scientific and social knowledge together." },
      // p-19: humans are good or improvable
      { t: "Humans are good, or can improve", b: 1, why: "Enlightenment thinkers believed education could make people better." },
      // p-06: Luther, salvation through faith
      { t: "Salvation comes by faith alone", b: 2, why: "Martin Luther read the Bible and decided only faith could bring salvation." },
      // p-06: Luther, translate the Bible
      { t: "Translate the Bible from Latin", b: 2, why: "Luther wanted ordinary people to read the Bible in their own language." },
      // p-06: Luther, priests should marry
      { t: "Priests should be free to marry", b: 2, why: "Luther argued priests should marry, and he married himself." },
      // p-07: Calvin, predestination
      { t: "God predestines who is saved", b: 2, why: "Jean Calvin taught that God decides ahead of time who will be saved." },
      // p-06: Lutherans abolished monasteries
      { t: "Close the monasteries", b: 2, why: "Lutherans abolished monasteries and stopped seeing special vocations as holier." },
    ],
    learn: [
      "The Reformation argued about faith and the church",
      "The Scientific Revolution explained nature, the Enlightenment turned reason on society",
    ],
  },

  // Coffeehouse debater in Paris. Match each thinker to the big idea.
  coffee: {
    party: 'coffee',
    mode: "match",
    goal: "Match each thinker to their big idea",
    left: "Thinker",
    right: "Big idea",
    count: 5,
    rounds: 1,
    pairs: [
      // p-17: Locke, power comes from the people
      { a: "John Locke", b: "Power comes from people", why: "Locke argued power came from the people, not from a divine right of kings." },
      // p-19: Smith, avoid regulation in favor of market forces
      { a: "Adam Smith", b: "Let markets work freely", why: "In Wealth of Nations, Smith said government should leave the economy to market forces." },
      // p-19: Diderot edited the Encyclopedie
      { a: "Denis Diderot", b: "Edited the Encyclopedie", why: "Diderot edited the Encyclopedie, a collection of scientific and social knowledge." },
      // p-19: Wollstonecraft, rights for women
      { a: "Mary Wollstonecraft", b: "Rights for women too", why: "Wollstonecraft argued new political rights should extend to women." },
      // p-13: Newton, motion and gravity
      { a: "Isaac Newton", b: "Laws of motion, gravity", why: "Newton's Principia set out the laws of motion and defined gravity." },
      // p-13: Descartes, skeptical review of received wisdom
      { a: "Rene Descartes", b: "Doubt received wisdom", why: "Descartes said to doubt what you were taught and test it with reason." },
      // p-13: Bacon, careful empirical research
      { a: "Francis Bacon", b: "Study facts with care", why: "Bacon said careful research would bring steady progress and better technology." },
      // p-12: Copernicus, planets around the sun
      { a: "Copernicus", b: "Planets circle the sun", why: "Copernicus showed the planets move around the sun, not the earth." },
      // p-13: Harvey, circulation of the blood
      { a: "William Harvey", b: "Blood circulates", why: "Harvey showed blood moves in a circle, with the heart as the central pump." },
      // p-13: Galileo condemned by the Catholic church
      { a: "Galileo Galilei", b: "Condemned by the Church", why: "Galileo backed Copernicus, and the Catholic church condemned him for his new ideas." },
    ],
    learn: [
      "Enlightenment thinkers used reason to rethink government, economy and rights",
      "They built on the scientists of the 1600s, like Newton and Descartes",
    ],
  },
};
