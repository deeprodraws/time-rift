// Chapter 19 learning minigames. Every fact comes from the owner's textbook
// (Stearns, World Civilizations, 8th ed., chapter 19, "The Consolidation of
// Latin America, 1810-1920"). Each comment names the section it comes from.
export const LEARN = {
  // The Creole plotter in Mexico, 1810. Match each spark of independence to what it was.
  sparks: {
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      // 19.1.1: the American Revolution provided a model of how colonies could break away
      { a: "American Revolution", b: "Model for breaking away", why: "From 1775 to 1783 it showed how colonies could break with a mother country." },
      // 19.1.1: the French Revolution's slogan appealed to some
      { a: "French Revolution", b: "Liberty, equality, fraternity", why: "The French Revolution of 1789 had the slogan liberty, equality, fraternity." },
      // 19.1.1: independent republic of Haiti proclaimed in 1804
      { a: "Haiti", b: "Republic born of slave revolt", why: "The slave rebellion on St. Domingue led to the republic of Haiti in 1804." },
      // 19.1.1: Toussaint L'Ouverture led the rebellion of 1791
      { a: "Toussaint L'Ouverture", b: "Led the slaves of St. Domingue", why: "Toussaint L'Ouverture led the slave rebellion that began in 1791." },
      // 19.1.1: after his capture and death, Jean Jacques Dessalines
      { a: "Dessalines", b: "Led on after Toussaint", why: "After Toussaint's capture and death, Jean Jacques Dessalines led the rebellion." },
      // 19.1.1: a junta central ruled in the Spanish king's name
      { a: "Junta central", b: "Ruled in the king's name", why: "A central committee, the junta central, ruled Spain in the king's name." },
      // 19.1.1: the deposed king Ferdinand
      { a: "Ferdinand", b: "Deposed king of Spain", why: "Local elites claimed to rule for the deposed King Ferdinand." },
      // 19.1: American-born whites or Creoles
      { a: "Creoles", b: "Whites born in America", why: "Creoles were whites born in the American colonies." },
      // 19.1.2: Father Miguel de Hidalgo called for help in 1810
      { a: "Father Hidalgo", b: "Priest who began a revolt", why: "In 1810 Father Hidalgo called on Indians and mestizos to rise." },
      // 19.1.2: Iturbide, a Creole officer, was proclaimed emperor
      { a: "Iturbide", b: "Officer made emperor of Mexico", why: "Agustin de Iturbide joined the rebels and was proclaimed emperor of Mexico." },
      // 19.1.1: Napoleon appointed his brother king
      { a: "Napoleon's brother", b: "Put on Spain's throne", why: "Napoleon made his own brother king of Spain." },
      // 19.1.1: Cuba and Puerto Rico were among the last to gain independence
      { a: "Cuba and Puerto Rico", b: "Stayed loyal the longest", why: "Their elites feared a slave revolt like Haiti's, so they stayed with Spain." },
    ],
    learn: [
      "Revolutions in North America, France and Haiti stirred Latin America",
      "France's invasion of Spain in 1808 set off a crisis over who ruled",
      "Creoles wanted change but feared a rising of the poor",
    ],
  },

  // The army scout in the Andes. Ride and catch only what belongs to the leader called out.
  riders: {
    mode: "lanes",
    scene: "andes",
    sprite: "ff_rider",
    goal: "Ride and catch only what fits the call",
    rider: "Army scout",
    riderColor: 0x7a3a2a,
    waves: 3,
    perWave: 6,
    speed: 62,
    cats: [
      {
        name: "Simon Bolivar",
        items: [
          // 19.1.2: Gran Colombia united Venezuela, Colombia and Ecuador until 1830
          { t: "Gran Colombia", why: "Bolivar's victories created Gran Colombia, which lasted until 1830." },
          // 19.1.2: victories between 1817 and 1822
          { t: "Wins in Venezuela", why: "From 1817 to 1822 Bolivar won victories in Venezuela, Colombia and Ecuador." },
          // Document: the Letter of Jamaica, 1815
          { t: "The Jamaica Letter", why: "Bolivar wrote his Jamaica Letter in exile in 1815." },
          // 19.1.2: rejected all attempts to crown him
          { t: "Refused a crown", why: "Bolivar rejected every attempt to make him king." },
          // 19.1.2: those who served the revolution have plowed the sea
          { t: "Plowed the sea", why: "Bolivar said those who served the revolution had plowed the sea." },
          // 19.1.2: movement centered in Caracas began in 1810
          { t: "Revolt from Caracas", why: "The northern movement that Bolivar came to lead began in Caracas in 1810." },
          // 19.2: Bolivar received aid from Haiti and promised to abolish slavery
          { t: "Aid from Haiti", why: "Bolivar got help from Haiti and promised to abolish slavery in return." },
        ],
      },
      {
        name: "Jose de San Martin",
        items: [
          // 19.1.2: his armies crossed the Andes to Chile
          { t: "Crossed the Andes", why: "San Martin's armies crossed the Andes from Argentina into Chile." },
          // margin: helped to liberate Chile in 1817-1818
          { t: "Helped free Chile", why: "San Martin helped liberate Chile in 1817 and 1818." },
          // margin: born in Argentina
          { t: "Born in Argentina", why: "San Martin was born in Argentina." },
          // margin: served in the Spanish army
          { t: "Once in Spain's army", why: "San Martin served in the Spanish army before he joined the fight for independence." },
          // 19.1.2: the movement in the Rio de la Plata
          { t: "Rio de la Plata", why: "San Martin led the movement that formed in the Rio de la Plata." },
          // Figure 19.3: the battle of Maipu, April 1818
          { t: "Battle of Maipu", why: "San Martin's victory at Maipu in 1818 sealed the independence of Chile." },
          // margin: went into exile in Europe in 1823
          { t: "Exile in Europe", why: "For political reasons San Martin went into exile in Europe in 1823." },
        ],
      },
      {
        name: "Pedro of Brazil",
        items: [
          // 19.1.3: in September 1822 he declared Brazilian independence
          { t: "Brazil free in 1822", why: "Pedro declared Brazil's independence in September 1822." },
          // 19.1.3: constitutional emperor of Brazil
          { t: "Became an emperor", why: "Pedro became Dom Pedro I, constitutional emperor of Brazil." },
          // 19.1.3: Joao VI left his young son Pedro as regent
          { t: "Son of King Joao VI", why: "King Joao VI left his son Pedro in Brazil as regent." },
          // 19.1.3: Pedro refused demands to return to Europe
          { t: "Refused to go home", why: "Pedro refused demands that he return to Portugal." },
          // 19.1.3: Brazil became a monarchy
          { t: "A monarchy, not a republic", why: "Unlike its Spanish-speaking neighbors, Brazil became a monarchy." },
          // 19.1.3: Brazil avoided the long wars of Spanish America
          { t: "No long war", why: "Fighting lasted only about a year in a few places. Brazil avoided long wars." },
        ],
      },
    ],
    learn: [
      "Bolivar freed the north and created Gran Colombia",
      "San Martin crossed the Andes and helped free Chile, then Peru",
      "Pedro I made Brazil independent as a monarchy in 1822",
    ],
  },

  // The liberal lawyer in Mexico, 1867. Send each idea to the side that held it.
  sides: {
    mode: "sort",
    goal: "Send each idea to the side that held it",
    bins: ["Liberals", "Conservatives"],
    count: 10,
    items: [
      // 19.2.2: liberals stressed the rights of the individual
      { t: "Rights of the individual", b: 0, why: "Liberals stressed the rights of the individual." },
      // 19.2.2: they dreamed of a secular society
      { t: "A secular society", b: 0, why: "Liberals dreamed of a secular society." },
      // 19.2.2: looked to the United States and France as models
      { t: "The United States and France as models", b: 0, why: "Liberals looked to the United States and France as models." },
      // 19.2.2: often they wanted a decentralized, or federalist, government
      { t: "Often wanted federalism", b: 0, why: "Liberals often wanted a decentralized, federalist government." },
      // 19.2.2: liberals tried to limit the church's role in civil life
      { t: "Limit the church in civil life", b: 0, why: "Liberals tried to limit the role of the church in civil life." },
      // 19.3.3: La Reforma and the constitution of 1857
      { t: "La Reforma", b: 0, why: "La Reforma was the liberal revolt in Mexico that began in 1854." },
      // 19.3.3: Juarez shared the liberal vision
      { t: "Benito Juarez", b: 0, why: "Benito Juarez was Mexico's leading liberal politician." },
      // 19.2.2: attacked the corporate structure of colonial society
      { t: "Attack on colonial group privileges", b: 0, why: "Liberals attacked the corporate, group-based structure of colonial society." },
      // 19.2.2: conservatives believed in a strong centralized state
      { t: "A strong centralized state", b: 1, why: "Conservatives believed in a strong centralized state." },
      // 19.2.2: wanted to maintain aspects of colonial society
      { t: "Keep parts of colonial society", b: 1, why: "Conservatives often wanted to keep aspects of colonial society." },
      // 19.2.2: society was organic, like parts of a body
      { t: "Society as one body", b: 1, why: "To conservatives, each group in society was like a part of one body." },
      // 19.2: defense of the church became a rallying cry for conservative forces
      { t: "Defend the church", b: 1, why: "Defense of the church was a rallying cry for the conservatives." },
      // 19.2.2: strove to keep the Catholic Iberian heritage alive
      { t: "Keep the Catholic Iberian heritage", b: 1, why: "Conservatives worked to keep the Catholic Iberian heritage alive." },
      // 19.2.2: Lucas Alaman, Mexican intellectual and politician
      { t: "Lucas Alaman", b: 1, why: "Lucas Alaman was an enlightened Mexican conservative leader." },
      // 19.3.3: conservatives convinced Napoleon III to intervene
      { t: "Asked Napoleon III for help", b: 1, why: "Losing the civil war, Mexico's conservatives turned to Napoleon III." },
      // 19.2.2: skeptical of secularism and individualism
      { t: "Wary of individualism", b: 1, why: "As a group, conservatives were skeptical of secularism and individualism." },
    ],
    learn: [
      "Liberals wanted individual rights and a secular society",
      "Conservatives wanted a strong central state and defended the church",
      "In Mexico their fight led to civil war and French intervention",
    ],
  },

  // The British merchant in Buenos Aires. Four cards, one does not belong.
  exports: {
    mode: "spot",
    goal: "Find the one that does not belong",
    count: 6,
    time: 11,
    rounds: [
      // 19.4.3: wool, wheat and beef from Argentina. 19.3.1: guano from Peru
      { q: "Three were exports of Argentina", opts: ["Beef", "Wool", "Wheat", "Guano"], odd: 3, why: "Guano came from islands off Peru. Argentina sold beef, wool and wheat." },
      // 19.4.3: henequen, copper and silver from Mexico. Bananas from Central America
      { q: "Three were specialties of Mexico", opts: ["Henequen", "Copper", "Silver", "Bananas"], odd: 3, why: "Bananas came from Central America. Mexico sold henequen, copper and silver." },
      // 19.4.3: rubber and coffee from Brazil. 19.1.3: cotton. Nitrates were fought over by Chile, Peru and Bolivia
      { q: "Three were exports of Brazil", opts: ["Coffee", "Rubber", "Cotton", "Nitrates"], odd: 3, why: "Nitrates lay between Chile, Peru and Bolivia. Brazil sold coffee, rubber and cotton." },
      // 19.4.3: tobacco and sugar from Cuba, bananas from Central America, wool from Argentina
      { q: "Three came from Cuba or Central America", opts: ["Sugar", "Tobacco", "Bananas", "Wool"], odd: 3, why: "Wool came from Argentina. Cuba sold sugar and tobacco, and Central America sold bananas." },
      // 19.3.4: Rosas. Sarmiento wrote Facundo
      { q: "Three describe Rosas", opts: ["Backed by the gauchos", "Federalist strongman", "Driven out in 1852", "Wrote Facundo"], odd: 3, why: "Sarmiento wrote Facundo, a book against caudillos like Rosas." },
      // 19.3.4: Sarmiento
      { q: "Three describe Sarmiento", opts: ["President, 1868 to 1874", "Believed in education", "Was driven into exile", "Led the gauchos"], odd: 3, why: "Rosas, not Sarmiento, had the loyalty of the gauchos." },
      // 19.3.4: Argentina, Brazil and Uruguay against Paraguay, 1865 to 1870
      { q: "Three fought Paraguay from 1865 to 1870", opts: ["Argentina", "Brazil", "Uruguay", "Chile"], odd: 3, why: "Argentina, Brazil and Uruguay fought Paraguay in the War of the Triple Alliance." },
      // 19.4.3: the War of the Pacific
      { q: "Three fought the War of the Pacific", opts: ["Chile", "Peru", "Bolivia", "Mexico"], odd: 3, why: "Chile fought Peru and Bolivia over nitrates from 1879 to 1883." },
      // 19.3: Britain's role
      { q: "Three were true of Britain here", opts: ["Dominant power at sea", "Sold manufactured goods", "Main trader before 1860", "Helped Spain recolonize"], odd: 3, why: "Britain opposed plans to help Spain recolonize, and traded freely instead." },
      // 19.4.4: technological and social changes in Argentina
      { q: "Three helped Argentina boom", opts: ["Refrigerated ships", "European immigrants", "Foreign investment", "Rubber trees"], odd: 3, why: "Rubber was a specialty of Brazil. Argentina grew on beef, wool and wheat." },
      // 19.4.4: immigrants to Argentina
      { q: "Three fit the golondrinas", opts: ["Harvest in Italy", "Second harvest in Argentina", "Named for swallows", "Rode with Rosas"], odd: 3, why: "Golondrinas were seasonal workers from Italy. The gauchos rode with Rosas." },
      // 19.3.2: positivism
      { q: "Three fit positivism", opts: ["Auguste Comte", "Observation", "A scientific approach", "Defense of the church"], odd: 3, why: "Positivism stressed observation and science. Defending the church was the conservatives' cry." },
    ],
    learn: [
      "Each nation had an export specialty, such as beef, coffee or copper",
      "Exports brought profits but left economies tied to world prices",
      "Britain was the main trading partner before 1860",
    ],
  },

  // The army officer in Rio. Put each story in order.
  story: {
    mode: "order",
    goal: "Put each story in order",
    time: 9,
    rounds: 2,
    chains: [
      {
        title: "Brazil becomes a nation",
        after: "Brazil became independent as a monarchy, without long wars.",
        steps: [
          // 19.1.3: in 1807 French troops invaded Portugal
          { t: "The French invade Portugal", why: "French troops invaded Portugal in 1807." },
          // 19.1.3: the court sailed to Rio de Janeiro
          { t: "The court sails to Rio", why: "The royal family and court fled to Rio de Janeiro under British protection." },
          // 19.1.3: in 1820 the king was recalled
          { t: "King Joao is called home", why: "In 1820 the king was recalled to Portugal and left Pedro as regent." },
          // 19.1.3: September 1822
          { t: "Pedro declares independence", why: "In September 1822 Pedro declared Brazil independent." },
          // 19.3.5: in 1831 he was forced to abdicate
          { t: "Pedro I gives up the throne", why: "In 1831 Pedro I was forced to abdicate in favor of his young son." },
        ],
      },
      {
        title: "The end of slavery and the empire",
        after: "Brazil was the last nation in the Western Hemisphere to end slavery.",
        steps: [
          // 19.3.5: Dom Pedro II began to rule in his own name by 1840
          { t: "Pedro II begins to rule", why: "By 1840 the young Dom Pedro II began to rule in his own name." },
          // 19.3.5: the slave trade continued up to 1850
          { t: "Slave trade from Africa ends", why: "The slave trade to Brazil continued on a huge scale until 1850." },
          // 19.3.5: a Republican Party formed in 1871
          { t: "A Republican Party forms", why: "A Republican Party formed in 1871 and won support in the cities." },
          // 19.3.5: slavery ended in 1888
          { t: "Slavery is abolished", why: "Slavery in Brazil ended in 1888." },
          // 19.3.5: in 1889 a coup deposed the emperor
          { t: "A coup ends the empire", why: "In 1889 a nearly bloodless military coup set up a republic." },
        ],
      },
      {
        title: "Mexico's long road",
        after: "Juarez returned to office and became a symbol of the nation.",
        steps: [
          // 19.1.2: 1810
          { t: "Hidalgo's revolt", why: "Father Hidalgo called for revolt in 1810." },
          // 19.1.2: September 1821
          { t: "Iturbide takes Mexico City", why: "Iturbide and the insurgents occupied Mexico City in 1821." },
          // 19.3.3: hostilities in 1846
          { t: "War with the United States", why: "War with the United States began in 1846 and ended in 1848." },
          // 19.3.3: La Reforma began in 1854
          { t: "La Reforma begins", why: "The liberal revolt called La Reforma began in 1854." },
          // 19.3.3: Maximilian was executed in 1867
          { t: "Maximilian is executed", why: "Maximilian was captured and executed in 1867." },
        ],
      },
      {
        title: "Argentina comes together",
        after: "The Argentine Republic entered a time of prosperity under liberal presidents.",
        steps: [
          // 19.1.2: opted for autonomy in 1810
          { t: "Buenos Aires rules itself", why: "The portenos of Buenos Aires opted for autonomy in 1810." },
          // 19.1.2: independence proclaimed by 1816
          { t: "United Provinces declared", why: "The United Provinces of the Rio de la Plata declared independence in 1816." },
          // 19.3.4: federalists took power under Rosas by 1831
          { t: "Rosas takes power", why: "By 1831 the federalists had taken power under Rosas." },
          // 19.3.4: in 1852 a coalition defeated Rosas
          { t: "Rosas is driven out", why: "In 1852 liberal exiles and rival caudillos defeated Rosas." },
          // 19.3.4: by 1862 the Argentine Republic
          { t: "The Argentine Republic", why: "By 1862 a compromise created the unified Argentine Republic." },
        ],
      },
    ],
    learn: [
      "The Portuguese court's move to Rio led to Brazil's independence in 1822",
      "Brazil ended slavery in 1888, and the empire fell in 1889",
      "Mexico and Argentina took decades to settle who should rule",
    ],
  },

  // The reporter in Panama. Match each name to what it was.
  uncle: {
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      // 19.3: the Monroe Doctrine of 1823
      { a: "Monroe Doctrine", b: "Europe, keep out (1823)", why: "In 1823 it called any new European colonizing in the Americas unfriendly." },
      // 19.3.3: manifest destiny
      { a: "Manifest destiny", b: "Rule from coast to coast", why: "Manifest destiny was the U.S. belief that it should rule from coast to coast." },
      // 19.4.5: war between Spain and the United States in 1898
      { a: "Spanish-American War", b: "Fought over Cuba in 1898", why: "The war of 1898 centered on Cuba and Puerto Rico." },
      // 19.4.5: the canal was opened to traffic in 1914
      { a: "Panama Canal", b: "Opened in 1914", why: "The Panama Canal opened to traffic in 1914." },
      // 19.4.5: journalist and poet Jose Marti
      { a: "Jose Marti", b: "Cuban poet in exile", why: "Jose Marti, a journalist and poet, kept up Cuba's struggle from exile." },
      // 19.4.5: Rodo's essay Ariel (1900)
      { a: "Jose Enrique Rodo", b: "Wrote Ariel", why: "Rodo's essay Ariel set Hispanic spirit against U.S. materialism." },
      // 19.4.5: Theodore Roosevelt was a major force behind the canal
      { a: "Theodore Roosevelt", b: "Force behind the canal", why: "President Theodore Roosevelt was a major force behind the canal." },
      // 19.4.4: Diaz dominated politics for 35 years
      { a: "Porfirio Diaz", b: "Ran Mexico for 35 years", why: "Porfirio Diaz dominated Mexican politics for 35 years." },
      // 19.4.4: cientificos
      { a: "Cientificos", b: "Advisors who loved science", why: "The cientificos were Diaz's advisors, shaped by positivist ideas." },
      // 19.4.4: the Rurales, a national police force
      { a: "Rurales", b: "Police of the countryside", why: "The Rurales were the police force that kept order in rural Mexico." },
      // 19.4.5: Puerto Rico
      { a: "Puerto Rico", b: "Annexed after 1898", why: "The United States annexed Puerto Rico after the war with Spain." },
      // 19.4.5: Colombia proved reluctant
      { a: "Colombia", b: "Lost Panama", why: "Panama split from Colombia with U.S. backing." },
    ],
    learn: [
      "The war of 1898 opened the Caribbean to direct U.S. involvement",
      "The United States backed Panama's independence to build the canal",
      "Writers like Rodo warned against U.S. power and materialism",
    ],
  },
};
