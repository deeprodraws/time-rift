// Chapter 18 learning minigames. Every fact comes from the owner's textbook (Stearns, World
// Civilizations, 8th ed., chapter 18, "Industrialization and Imperialism: The Making of the
// European Global Order"). The wording is our own. Each comment names the textbook section.
export const LEARN = {
  // The company mapmaker at Batavia. Put each story in order.
  java: {
    mode: "order",
    goal: "Tap the steps in the order they happened",
    time: 9,
    chains: [
      {
        // 18.1.1 Prototype: The Dutch Advance
        title: "How the Dutch took Java",
        after: "Java became the core of a Dutch empire that lasted 200 years.",
        steps: [
          { t: "Headquarters at Batavia", why: "In 1619 the Dutch set up their Asian headquarters at Batavia." },
          { t: "Tribute paid to Mataram", why: "At first the Dutch were vassals of the sultans of Mataram and paid them tribute." },
          { t: "Dutch join a throne war", why: "In the 1670s the Dutch backed one side in a fight for Mataram's throne, and it won." },
          { t: "Land near Batavia handed over", why: "As the price of their help, the Dutch demanded the lands around Batavia." },
          { t: "Mataram is divided", why: "In the 1750s Sultan Mangkubumi failed to check the Dutch, and they divided the kingdom." },
        ],
      },
      {
        // 18.1.4 Early Colonial Society in India and Java
        title: "A new home in the tropics",
        after: "Smaller houses like these in India gave us the word bungalow.",
        steps: [
          { t: "A little Holland is built", why: "The Dutch first built tall, close-packed houses along canals, as in Amsterdam." },
          { t: "The canals spread sickness", why: "The canals bred insects and microbes that carried malaria, dysentery and typhoid." },
          { t: "The rich leave the city centre", why: "By the late 1600s merchants and officials were moving to villas in the suburbs." },
          { t: "Low houses with long porches", why: "The new homes were low and open to the breeze, with long porches and overhanging roofs." },
        ],
      },
      {
        // 18.1 The Shift to Land Empires in Asia
        title: "From trade to empire",
        after: "Before the telegraph, the men on the spot had a free hand.",
        steps: [
          { t: "Directors want profit, not land", why: "The company directors opposed wars and conquest because both cut into profits." },
          { t: "Agents join local quarrels", why: "The men on the spot were drawn into the power struggles of local princes." },
          { t: "A kingdom is conquered", why: "Commanders in the field could conquer whole provinces or kingdoms on their own." },
          { t: "The news reaches Europe", why: "Letters took months, so home officials learned of a conquest long after it began." },
        ],
      },
    ],
    learn: [
      "The trading companies wanted profits, but their agents were drawn into local wars",
      "Each Dutch intervention in Mataram was paid for in land",
      "Europeans in Java adapted their houses and habits to the tropics",
    ],
  },

  // The schoolmaster in Calcutta. Match each name to what it was. (18.1.3 and 18.1.5)
  reform: {
    party: 'elephants',
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    // before the Elephant Cup (18.1.2, 18.1.3 and 18.1.5)
    teach: [
      { h: "A company moves in",
        t: "In the 1700s many different princes ruled India. The British East India Company came to trade, from three port towns. When the old Mughal Empire fell apart, the princes fought each other. The company joined in, and kept taking more land.",
        facts: [["Presidencies", "The three areas Britain ruled directly"]] },
      { h: "A battle won with gold",
        t: "In 1757 the company fought the teenage ruler of rich Bengal, at a place called Plassey. It had under 3,000 men against almost 50,000. But it had secretly paid his top general not to help him.",
        facts: [["Robert Clive", "He led the British side, and made the secret deals"], ["Sepoys", "Indian soldiers in the company's army"]] },
      { h: "Who is in charge now?",
        t: "The company now ruled Bengal. Its men, called nabobs, got rich by cheating. In 1770 a famine there killed up to a third of the people. Britain then made stricter rules for the company.",
        facts: [["British Raj", "The name for British rule in India"], ["Princely States", "Princes kept the throne, watched by British agents"], ["Lord Cornwallis", "Fought cheating, but kept Indians out of power"]] },
      { h: "Changing India",
        t: "In the 1800s some British people wanted to remake India. Many looked down on its old learning. Later, Indians used ideas from British schools to demand freedom.",
        facts: [["Thomas Macaulay", "Wanted schools that taught in English"], ["Utilitarians", "Followers of the thinkers Bentham and Mill"], ["Evangelicals", "Keen Christians who fought the slave trade"]] },
      { h: "Ending a cruel custom",
        t: "In some Hindu families of high rank, a widow was burned on her husband's funeral fire. Educated Indians and the British worked together to stop it, and it was outlawed in the 1830s.",
        facts: [["Sati", "The burning of a widow at her husband's funeral"], ["Ram Mohan Roy", "An Indian leader who fought to end sati"]] },
    ],
    pairs: [
      { a: "Robert Clive", b: "Victor at Plassey", why: "Robert Clive was the architect of the British victory at Plassey in 1757." },
      { a: "Sepoys", b: "Indian troops of the British", why: "Sepoys were Indian soldiers who served the British East India Company." },
      { a: "British Raj", b: "British rule in India", why: "The British Raj is the name for the British political establishment in India." },
      { a: "Presidencies", b: "Directly ruled districts", why: "The three Presidencies had their capitals at Madras, Calcutta and Bombay." },
      { a: "Princely States", b: "Lands of allied princes", why: "In the Princely States, Indian rulers kept their thrones and British agents watched them." },
      { a: "Nabobs", b: "Got rich quick in India", why: "Nabobs went to India briefly and made fortunes through graft and exploitation." },
      { a: "Lord Cornwallis", b: "Reformer of the 1790s", why: "In the 1790s Lord Cornwallis cleaned up the courts and checked corruption." },
      { a: "Sati", b: "Burning of a widow", why: "Sati was the burning of a Hindu widow on her husband's funeral pyre.", solemn: true },
      { a: "Ram Mohan Roy", b: "Indian foe of sati", why: "Ram Mohan Roy, a Western-educated Indian leader, worked with the British to outlaw sati.", solemn: true },
      { a: "Thomas Macaulay", b: "Pushed English schools", why: "Macaulay wanted English-language schools for the children of the Indian elite." },
      { a: "Utilitarians", b: "Followers of Bentham and Mill", why: "Utilitarians such as Jeremy Bentham and James Mill pushed British ways on India." },
      { a: "Evangelicals", b: "Led fight on slave trade", why: "Evangelicals led the struggle to end the slave trade and called for reform in India." },
    ],
    learn: [
      "Britain ruled three Presidencies directly and watched the Princely States",
      "After the Bengal famine of 1770, Parliament reformed the Company",
      "Reformers pushed English schooling and outlawed sati in the 1830s",
    ],
  },

  // The court scribe at Delhi. Three cards fit, one does not. (18.1.3, 18.1.5, 18.1.6, 18.2.1)
  rising: {
    mode: "spot",
    goal: "Three cards fit. Tap the one that does NOT belong",
    count: 6,
    time: 13,
    rounds: [
      { q: "Why sepoys rose in 1857",
        opts: ["Cartridges greased with cow fat", "Cartridges greased with pig fat", "Men jailed for refusing the rifles", "An order from the Mughal emperor"], odd: 3,
        why: "The rising began over greased cartridges and the jailing of sepoys who refused them." },
      { q: "Who joined the risings of 1857",
        opts: ["Hindu and Muslim sepoys", "Princes who had lost power", "Peasants and workers", "Sikh regiments of the Panjab"], odd: 3,
        why: "The crack Sikh regiments of the Panjab refused to join, which helped the British win." },
      { q: "What the British did after 1857",
        opts: ["Cut back on reshaping Indian society", "Focused on political stability", "Built more railways", "Gave India its independence"], odd: 3,
        why: "After 1857 the British turned to stability, railways and profit. They did not leave." },
      { q: "British changes in India before 1857",
        opts: ["English-language schools", "Outlawing sati", "Railways and telegraph lines", "Ending the caste system"], odd: 3,
        why: "The British enforced caste divisions. Their changes were schools, the ban on sati, railways and telegraphs." },
      { q: "The three Presidency capitals",
        opts: ["Madras", "Calcutta", "Bombay", "Delhi"], odd: 3,
        why: "The Presidencies were run from Madras, Calcutta and Bombay. Delhi was the Mughal capital." },
      { q: "Soldiers the British liked to recruit in India",
        opts: ["Sikhs", "Marattas", "Gurkhas from Nepal", "Zulus"], odd: 3,
        why: "In India the British favored Sikhs, Marattas and Gurkhas. The Zulus fought the British in South Africa." },
      { q: "True of the rebellion of 1857",
        opts: ["It began among sepoys", "It spread across north India", "Rebels captured Delhi", "One leader planned all of it"], odd: 3,
        why: "There was little coordination between the many separate risings." },
      { q: "Why Indian princes did not unite against Britain",
        opts: ["Old grudges between rulers", "No sense yet of an Indian nation", "Many Indians served in British regiments", "They had no armies at all"], odd: 3,
        why: "The princes had armies, but they feared and fought each other more than the British." },
    ],
    learn: [
      "The 1857 rising began with sepoys and greased rifle cartridges",
      "It was many separate risings, not one planned war",
      "Afterward the British stopped trying to reshape Indian society",
    ],
  },
  // Find the Spy: the night camp before Plassey. The rules are in party/spy-rules.js.
  spy: {
    party: 'spy',
    mode: 'spy',
    goal: 'Find out who in the camp is paid by Clive',
    learn: [
      'Robert Clive had well-paid spies in the camp of Siraj ud-daula, the teenage ruler of Bengal',
      'Bankers who were angry at the ruler gave Clive the money to buy his chief general',
      'At Plassey in 1757 fewer than 3,000 British troops and Indian sepoys beat an army of nearly 50,000',
    ],
  },
  // The Rubber King's Secret: 18.3.3 (PDF pages 547 and 548) and figure 18.5
  congo: {
    party: "congo",
    mode: "congo",
    goal: "Carry the truth past the king's guards",
    teach: [
      { h: "A king with his own colony", t: "The Congo is a huge land in the middle of Africa. After 1885, King Leopold of Belgium runs it as if he owns it. Factories in Europe want rubber, so his men force villagers to bring it in. Those who bring too little are whipped or killed. Women and children are locked up until the men deliver.",
        facts: [["Quota", "The amount each village must bring in."], ["Hostage", "A person locked up to make somebody else obey."]] },
      { h: "Who gets the money?", t: "The workers get little pay, or none. Most of the profit goes to Europeans. Even the new railroads are built mainly to move goods to ports, where ships take them to Europe. But when the truth got out, people around the world were furious. In 1906 Belgium took the Congo away from the king.",
        facts: [["Raw materials", "Things like rubber that factories turn into goods."], ["Forced labor", "Making people work when they have not agreed to it."]] },
    ],
    learn: [
      "King Leopold of Belgium ran the Congo as his own private land after 1885",
      "Villagers who missed their quota were whipped or killed, and women and children were held hostage",
      "People around the world protested, and in 1906 the Belgian government took the Congo away from the king",
    ],
  },
};
