// Chapter 19 learning minigames. Every fact comes from the owner's textbook
// (Stearns, World Civilizations, 8th ed., chapter 19, "The Consolidation of
// Latin America, 1810-1920"). Each comment names the section it comes from.
export const LEARN = {
  // Over the Andes. What each stranger says, and why, is in party/andes.js (textbook PDF pages 559 to 562).
  andes: {
    party: 'andes',
    mode: 'andes',
    goal: 'Lead the army over the Andes to Chile',
    teach: [
      { h: 'Who rules us now?', t: "In 1808 France's ruler Napoleon put his own brother on Spain's throne. Many people in Spanish America began to ask: why should we obey Spain at all? They were tired of its taxes and its trade rules.",
        facts: [['Junta', 'A group that takes over the government. Many said they ruled for the Spanish king, but really ruled for themselves.'], ['Creoles', 'People of Spanish descent who were born in America. Many leaders of independence were Creoles.']] },
      { h: 'Over the mountains', t: 'By 1817 Argentina has broken away, but Spanish forces still hold Chile. General San Martín leads his army across the Andes, very high mountains, to help set Chile free.',
        facts: [['Royalists', "People on the Spanish king's side. Some were officials, some were rich people who feared a revolt of the poor."], ['San Martín', 'The general from Argentina who helped free Chile, and later Peru.']] },
    ],
    learn: [
      'San Martín led an army over the Andes and helped free Chile in 1817 and 1818',
      'Some people wanted freedom from Spain. Others stayed loyal to the king, often because they feared losing what they had',
      'By 1825 all of Spanish South America was independent',
    ],
  },

  // Last Gaucho Ride. The year by year facts are in party/gaucho.js (textbook PDF pages 571 to 576 and 582).
  gaucho: {
    party: 'gaucho',
    mode: 'gaucho',
    goal: 'Rope the cattle, then beat the train',
    teach: [
      { h: 'Riders of the plains', t: "After breaking away from Spain, Argentina is mostly wide, open grassland. Gauchos ride there and work for the ranchers, who sell hides and salted meat overseas. In the 1830s a strongman named Rosas rules, and the gauchos are loyal to him.",
        facts: [['Pampas', 'The flat, grassy plains around the city of Buenos Aires.'], ['Gaucho', 'A horseman of the pampas who looked after cattle.']] },
      { h: 'Here comes the railroad', t: "Later presidents want Argentina to be more like Europe. President Sarmiento thinks the gaucho way of life holds the country back. By 1890, railroads and a flood of newcomers from Europe have filled the plains. The gauchos lose their place, and the native peoples are pushed far south.",
        facts: [['Sarmiento', 'President from 1868 to 1874. He pushed for schools, railroads and newcomers.'], ['Telegraph', 'Sends messages along a wire in minutes.']] },
    ],
    learn: [
      'Gauchos were the horsemen of the pampas. They worked for ranchers and backed strongmen like Rosas',
      'President Sarmiento wanted railroads, schools and European newcomers, and saw gaucho life as "barbarism"',
      'By 1890 railroads, farms and a flood of newcomers had ended the gauchos\' way of life',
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
    party: 'bigdig',
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    // before the Big Dig (19.3, 19.3.3, 19.4.4 and 19.4.5)
    teach: [
      { h: "Hands off, Europe!",
        t: "By the 1820s most of Latin America had broken free from Spain and Portugal. The United States warned Europe not to come back. Later it wanted land itself. After a war in the 1840s it took about half of Mexico.",
        facts: [["Monroe Doctrine", "The U.S. warning to Europe in 1823"], ["Manifest destiny", "The U.S. belief that it should reach from coast to coast"]] },
      { h: "The war of 1898",
        t: "Cuba and Puerto Rico were Spain's last colonies in the Americas. Many Cubans had long fought to be free. In 1898 the United States went to war with Spain and occupied both islands. Cuba became independent in 1902, but under hard U.S. conditions.",
        facts: [["Jose Marti", "A Cuban writer who had to live outside his country"], ["Puerto Rico", "The United States kept this island"]] },
      { h: "One man runs Mexico",
        t: "Porfirio Diaz ruled Mexico for 35 years. Foreign money built mines and railroads, and some people grew rich. Poor farmers paid the price, and people who spoke against him were arrested or driven out.",
        facts: [["Rurales", "His police force in the countryside"], ["Cientificos", "His advisors, who wanted to run Mexico by science"]] },
      { h: "A short cut for ships",
        t: "The United States wanted a canal between two oceans, through Panama, which belonged to Colombia. Colombia held back. So the United States helped Panama break away, and got wide rights over the canal.",
        facts: [["Theodore Roosevelt", "The U.S. president who pushed for the canal"], ["Jose Enrique Rodo", "A writer from Uruguay who criticized U.S. culture"]] },
    ],
    pairs: [
      // 19.3: the Monroe Doctrine of 1823
      { a: "Monroe Doctrine", b: "Europe, keep out (1823)", why: "In 1823 the U.S. told Europe: no new colonies in the Americas." },
      // 19.3.3: manifest destiny
      { a: "Manifest destiny", b: "Rule from coast to coast", why: "Manifest destiny was the U.S. belief that it should rule from coast to coast." },
      // 19.4.5: war between Spain and the United States in 1898
      { a: "Spanish-American War", b: "Fought over Cuba in 1898", why: "In 1898 the U.S. fought Spain over Cuba and Puerto Rico, and won." },
      // 19.4.5: the canal was opened to traffic in 1914
      { a: "Panama Canal", b: "Opened in 1914", why: "Opened in 1914, it joined the Atlantic and Pacific oceans for ships." },
      // 19.4.5: journalist and poet Jose Marti
      { a: "Jose Marti", b: "Cuban poet in exile", why: "Marti, a journalist and poet, worked from abroad to free Cuba from Spain." },
      // 19.4.5: Rodo's essay Ariel (1900)
      { a: "Jose Enrique Rodo", b: "Wrote Ariel", why: "Rodo's essay Ariel said Latin America valued the spirit, and the U.S. money." },
      // 19.4.5: Theodore Roosevelt was a major force behind the canal
      { a: "Theodore Roosevelt", b: "Force behind the canal", why: "Roosevelt was the U.S. president who pushed hard to get the canal built." },
      // 19.4.4: Diaz dominated politics for 35 years
      { a: "Porfirio Diaz", b: "Ran Mexico for 35 years", why: "Diaz was the strongman of Mexican politics for 35 years." },
      // 19.4.4: cientificos
      { a: "Cientificos", b: "Advisors who loved science", why: "These advisors of Diaz wanted to run Mexico's economy in a scientific way." },
      // 19.4.4: the Rurales, a national police force
      { a: "Rurales", b: "Police of the countryside", why: "The Rurales were the police force that kept order in rural Mexico." },
      // 19.4.5: Puerto Rico
      { a: "Puerto Rico", b: "Annexed after 1898", why: "Annexed means taken over: the U.S. took Puerto Rico after the war with Spain." },
      // 19.4.5: Colombia proved reluctant
      { a: "Colombia", b: "Lost Panama", why: "Panama was part of Colombia until it broke away with U.S. help." },
    ],
    learn: [
      "The war of 1898 opened the Caribbean to direct U.S. involvement",
      "The United States backed Panama's independence to build the canal",
      "Writers like Rodo warned against U.S. power and materialism",
    ],
  },
};
