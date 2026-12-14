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

  // Robert Clive before Plassey. Make the choices he made. (18.1.2 The Rise of British Rule in India)
  plan: {
    mode: "decide",
    goal: "Plan the battle the way Clive did. Keep every meter above zero",
    keepOrder: true,
    count: 5,
    meters: [{ name: "Soldiers", start: 5 }, { name: "Allies", start: 4 }, { name: "Pay chest", start: 5 }],
    rounds: [
      {
        q: "The nawab has nearly 50,000 men. You have fewer than 3,000. What first?",
        opts: [
          { t: "Pay spies to learn who in his camp is unhappy", fx: [0, 2, -1], best: true, why: "Clive's well-paid Indian spies told him about the splits in the nawab's ranks." },
          { t: "Charge at once, before he is ready", fx: [-3, 0, 0], why: "The numbers were against Clive. He won by planning, not by a rush." },
          { t: "Write to London and wait for orders", fx: [-1, -1, -1], why: "A letter to London took months. The men on the spot decided for themselves." },
        ],
      },
      {
        q: "Your army needs money. Where do you get it?",
        opts: [
          { t: "From Hindu bankers the nawab has wronged", fx: [0, 1, 3], best: true, why: "Hindu bankers, angry over unpaid debts and seized treasure, paid for Clive's campaign." },
          { t: "Ask the Company directors for more", fx: [0, 0, -2], why: "The directors disliked costly wars. Clive's money came from Indian bankers." },
          { t: "Take it from the villages nearby", fx: [0, -2, 1], why: "Clive's funds came from Hindu bankers who wanted to get back at the nawab." },
        ],
      },
      {
        q: "The nawab's chief general leads much of his army.",
        opts: [
          { t: "Buy him off, and some key allies too", fx: [0, 3, -2], best: true, why: "Clive bought off the nawab's chief general and several of his main allies." },
          { t: "Challenge him on the field", fx: [-3, 0, 0], why: "Clive did not fight the general. He bought him." },
          { t: "Ignore him", fx: [0, -2, 0], why: "Clive bought off the chief general, so much of the nawab's army never fought." },
        ],
      },
      {
        q: "Pay day. Your sepoys and soldiers are waiting.",
        opts: [
          { t: "Pay everyone well, and on time", fx: [2, 0, -2], best: true, why: "Thanks to the bankers, Clive's troops were well paid. The nawab's were not." },
          { t: "Pay only the British troops", fx: [-3, -1, -1], why: "Sepoys served for good, regular pay. All of Clive's troops were well paid." },
          { t: "Promise to pay after the battle", fx: [-2, 0, 0], why: "Clive's troops were well paid. It was the nawab's men who went without." },
        ],
      },
      {
        q: "June 23, 1757. The nawab's troops under French officers fight well.",
        opts: [
          { t: "Hold firm and let your artillery work", fx: [1, 1, 0], best: true, why: "The nawab's allies switched sides or stood still, and Clive's better artillery did the rest." },
          { t: "Fall back to the coast", fx: [-2, -2, 0], why: "Clive stayed. The defections wiped out the nawab's advantage in numbers." },
          { t: "Send everyone forward at once", fx: [-3, 0, 0], why: "Clive let the defections and his artillery decide the day." },
        ],
      },
    ],
    learn: [
      "Spies, bribes and bankers' money decided Plassey before it began",
      "Sepoys were Indian troops armed, drilled and paid by the British",
      "After the victory of 1757 the British took over Bengal",
    ],
  },

  // The schoolmaster in Calcutta. Match each name to what it was. (18.1.3 and 18.1.5)
  reform: {
    mode: "match",
    goal: "Match each name to what it was",
    left: "Name",
    right: "What it was",
    count: 5,
    rounds: 2,
    pairs: [
      { a: "Robert Clive", b: "Victor at Plassey", why: "Robert Clive was the architect of the British victory at Plassey in 1757." },
      { a: "Sepoys", b: "Indian troops of the British", why: "Sepoys were Indian soldiers who served the British East India Company." },
      { a: "British Raj", b: "British rule in India", why: "The British Raj is the name for the British political establishment in India." },
      { a: "Presidencies", b: "Directly ruled districts", why: "The three Presidencies had their capitals at Madras, Calcutta and Bombay." },
      { a: "Princely States", b: "Lands of allied princes", why: "In the Princely States, Indian rulers kept their thrones and British agents watched them." },
      { a: "Nabobs", b: "Got rich quick in India", why: "Nabobs went to India briefly and made fortunes through graft and exploitation." },
      { a: "Lord Cornwallis", b: "Reformer of the 1790s", why: "In the 1790s Lord Cornwallis cleaned up the courts and checked corruption." },
      { a: "Sati", b: "Burning of a widow", why: "Sati was the burning of a Hindu widow on her husband's funeral pyre." },
      { a: "Ram Mohan Roy", b: "Indian foe of sati", why: "Ram Mohan Roy, a Western-educated Indian leader, worked with the British to outlaw sati." },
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

  // The Zulu elder in Natal. Run across the veld and catch only what fits the call.
  // (chapter opener, 18.2.1 and 18.3.5 South Africa)
  veld: {
    mode: "lanes",
    scene: "savanna",
    sprite: "hero",
    goal: "Cross the veld and catch only what fits the call",
    rider: "You",
    waves: 3,
    perWave: 6,
    speed: 58,
    cats: [
      {
        name: "Zulu kingdom",
        items: [
          { t: "Impis", why: "Impis were Zulu fighting units, like the divisions of a Western army." },
          { t: "Assegais", why: "Assegais were the short stabbing spears of the Zulu." },
          { t: "Shaka's kingdom", why: "In the early 1800s Shaka forged the Zulu kingdom, centered on Natal." },
          { t: "Cetshwayo", why: "Cetshwayo was the Zulu ruler in 1879. He ended in exile at Cape Town." },
          { t: "Capital at Ulundi", why: "Ulundi was the Zulu capital." },
          { t: "Cattle-hide shields", why: "Zulu warriors carried cattle-hide shields." },
          { t: "Won at Isandlwana", why: "At Isandlwana in 1879 more than 20,000 Zulus destroyed a British camp." },
        ],
      },
      {
        name: "Boers",
        items: [
          { t: "The Great Trek", why: "From the 1830s tens of thousands of Boers moved inland in ox wagons." },
          { t: "Orange Free State", why: "The Orange Free State was one of two Boer republics set up in the 1850s." },
          { t: "Transvaal", why: "The Transvaal was one of two Boer republics set up in the 1850s." },
          { t: "Dutch-descended", why: "The Boers descended from Dutch settlers at the Cape. The name means farmers." },
          { t: "Ox wagons", why: "The Boers trekked in covered wagons pulled by oxen." },
          { t: "Called Afrikaners", why: "The Boers were later called Afrikaners." },
          { t: "Enslaved the Khoikhoi", why: "Boer farmers and ranchers enslaved the Khoikhoi and the San." },
        ],
      },
      {
        name: "British",
        items: [
          { t: "Annexed Cape Town", why: "Britain annexed the Cape in 1815 as a sea link to India." },
          { t: "Cecil Rhodes", why: "Cecil Rhodes was a British entrepreneur drawn in by the diamond finds." },
          { t: "Held Rorke's Drift", why: "Just over a hundred British soldiers held Rorke's Drift against some 3,000 Zulus." },
          { t: "Outpost at Durban", why: "The British built a second major outpost at Durban in Natal." },
          { t: "Antislavery missions", why: "Missionaries under British protection were set on ending slavery." },
          { t: "Split their army", why: "The British commander divided his forces before Isandlwana." },
        ],
      },
    ],
    learn: [
      "Zulu impis won at Isandlwana in 1879, but the kingdom soon fell",
      "Boers trekked inland and founded two republics in the 1850s",
      "Diamonds and gold drew the British into the Boer republics",
    ],
  },

  // The mission teacher at Honolulu. Two kinds of colony. (18.3 Patterns of Dominance)
  kinds: {
    mode: "sort",
    goal: "Which kind of colony is it?",
    bins: ["Tropical dependency", "Settlement colony"],
    count: 10,
    items: [
      { t: "India", b: 0, why: "In India a few Europeans ruled a huge local population." },
      { t: "Belgian Congo", b: 0, why: "The Congo had few settlers. Its villagers were forced to meet production quotas." },
      { t: "Java", b: 0, why: "The Dutch worked out this pattern of rule early on in Java." },
      { t: "A few Europeans rule millions", b: 0, why: "In tropical dependencies small numbers of Europeans ruled large local populations." },
      { t: "Run with local clerks and soldiers", b: 0, why: "Tropical dependencies were run with the help of colonized clerks, soldiers and officials." },
      { t: "Senegal", b: 0, why: "French enclaves in Senegal were an early model for the tropical dependencies." },
      { t: "The larger share of the empires", b: 0, why: "Most of the European empires were tropical dependencies in Africa, Asia and the South Pacific." },
      { t: "Canada", b: 1, why: "Canada was a White Dominion, where settlers became most of the population." },
      { t: "Australia", b: 1, why: "Australia was a White Dominion, where settlers became most of the population." },
      { t: "New Zealand", b: 1, why: "British farmers and herders settled New Zealand from the 1850s." },
      { t: "Hawaii", b: 1, why: "Hawaii became a contested settler colony." },
      { t: "South Africa", b: 1, why: "Boers and then British came to South Africa to stay." },
      { t: "Algeria", b: 1, why: "Algeria drew large numbers of European settlers in the 1800s." },
      { t: "Many Europeans come to stay", b: 1, why: "Settlement colonies drew large numbers of migrants who made permanent homes." },
      { t: "White Dominions", b: 1, why: "The White Dominions were colonies where settlers were the great majority." },
    ],
    learn: [
      "Tropical dependencies: a few Europeans ruling many local people",
      "Settlement colonies: many Europeans came to stay",
      "Where settlers met large local populations, they clashed over land",
    ],
  },
};
