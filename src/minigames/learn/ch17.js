// Chapter 17 learning minigames. Every fact comes from the owner's textbook (Stearns, World
// Civilizations, 8th ed., Chapter 17: The Emergence of Industrial Society in the West,
// 1750-1900). Each comment names the section of that chapter the facts come from.
// The wording is our own.
export const LEARN = {
  // The Bicycle Craze. What each thing is, and why it is new or old, is in party/bikes.js (textbook PDF pages 514 and 515, section 17.5.1).
  // Storm the Bastille: 17.2.2, PDF pages 500 and 501
  bastille: {
    party: "bastille",
    mode: "bastille",
    goal: "Bring down the gate before dark",
    teach: [
      { h: "Why is Paris angry?", t: "France, 1789. Two bad harvests have left people hungry, and the king has run out of money. Nobles, the top families, hold on to their power. Peasants want to be free of their landlords. Shopkeepers and lawyers want a say, and writers argue that kings and the church need limits.",
        facts: [["Peasants", "Poor farmers who worked for a landlord."], ["Middle class", "Business people and lawyers. Not noble, not poor."]] },
      { h: "A parliament at last", t: "The king needs new taxes, so he calls a parliament that has not met for about 150 years. In the old way, each group gets one vote, so the nobles and the church can always win. People want one vote for each member. On July 14 a crowd attacks the Bastille, a prison. Soon it is the symbol of the revolution.",
        facts: [["Parliament", "People who meet to decide on laws and taxes."], ["Napoleon", "A general who took power only years later."]] },
    ],
    learn: [
      "Bad harvests, a king without money and nobles who would not share power led to the French Revolution in 1789",
      "The middle class wanted one vote for each member of parliament, and peasants wanted freedom from landlords",
      "On July 14, 1789, a crowd stormed the Bastille. Almost no prisoners were there, but it became the symbol of the revolution",
    ],
  },

  bikes: {
    party: "bikes",
    mode: "bikes",
    goal: "Ride to the seaside before your aunt catches you",
    teach: [
      { h: "Suddenly, everyone wants one", t: "By the 1880s, factories make more things than people need. So ads teach people to want them! The first big craze is the bicycle. It changes daily life too: women need lighter clothes to ride, and young couples can ride faster than the grown-ups sent to watch them.",
        facts: [["Fad", "Something everybody suddenly wants. Bicycles were the first of many."], ["Chaperone", "A grown-up sent along to keep an eye on a young couple."]] },
      { h: "Time for fun", t: "Pay is better and work hours are shorter, so ordinary people have some free time. They buy cheap papers full of crimes and sports, watch football, laugh at music hall shows and take trips to the sea. After 1900 they go to the movies too.",
        facts: [["Mass leisure", "Fun made for huge crowds of ordinary people."], ["Music hall", "A theater with songs and comedy."]] },
    ],
    learn: [
      "Factories made so many goods that ads had to teach people to want them. The bicycle craze of the 1880s was the first big fad",
      "Shorter work hours and better pay gave ordinary people time for newspapers, sports, music halls and seaside trips",
      "Movies became popular mass entertainment only after 1900",
    ],
  },

  // The schoolteacher in London. Four cards, one does not belong.
  spot: {
    mode: "spot",
    goal: "Find the one that does NOT belong",
    count: 6,
    time: 12,
    rounds: [
      // 17.2.4: liberals, radicals, conservatives
      { q: "Which is NOT a liberal goal?", opts: ["Constitutional rule", "Parliaments", "Freedom of the press", "Defending rule by church and king"], odd: 3, why: "Defending monarchy and church was the conservative view. Liberals wanted constitutions, parliaments and freedoms." },
      { q: "Which was NOT a radical demand?", opts: ["Wider voting rights", "Reforms for the lower classes", "Outright democracy, for some", "Privileges for aristocrats"], odd: 3, why: "Radicals wanted wider voting rights and social reforms for the lower classes." },
      // 17.4.4: Marx and revisionism
      { q: "Which did Karl Marx NOT teach?", opts: ["History is class struggle", "The proletariat will win", "The state will wither away", "Slow reform by voting is enough"], odd: 3, why: "Reform by peaceful, democratic means was revisionism. Marx preached social revolution." },
      // 17.4.1: the second Industrial Revolution
      { q: "Which is NOT from the second Industrial Revolution?", opts: ["Bessemer steel", "Electric engines", "A chemicals industry", "The flying shuttle"], odd: 3, why: "The flying shuttle dates from 1733. Bessemer steel, electricity and chemicals came after 1850." },
      // 17.4.4: feminist movements
      { q: "Which was NOT a feminist goal?", opts: ["The right to vote", "Higher education", "Access to professions", "Fewer rights to property"], odd: 3, why: "Feminist movements sought legal and economic gains, such as the vote and equal access to professions and education." },
      // 17.4.2: the demographic transition
      { q: "Which is NOT part of the demographic transition?", opts: ["Low birth rates", "Low infant death rates", "Slower population growth", "A rising death rate"], odd: 3, why: "The demographic transition meant low birth rates and low death rates together." },
      // 17.5.2: Darwin and Einstein
      { q: "Which is NOT linked to Charles Darwin?", opts: ["Evolution of species", "A struggle for survival", "On the Origin of Species", "The theory of relativity"], odd: 3, why: "Relativity was Albert Einstein's theory. Darwin explained how species evolve." },
      // 17.5.3: Romanticism
      { q: "Which does NOT fit Romanticism?", opts: ["Emotion over reason", "Intense passions", "The beauties of nature", "Calm general rules"], odd: 3, why: "Romantics held that emotion and impression, not reason and generalization, were the keys to human experience." },
      // 17.5.1: mass leisure culture
      { q: "Which is NOT part of mass leisure culture?", opts: ["Music halls", "Team sports", "Popular newspapers", "Manorial records"], odd: 3, why: "Mass leisure culture meant newspapers, music halls, popular theater, vacation trips and team sports." },
      // 17.4.4: new government functions
      { q: "Which was NOT a new job of government after 1870?", opts: ["Civil service exams", "Compulsory schooling", "Factory inspection", "Defending craft guilds"], odd: 3, why: "After 1870 governments added exams, schools, inspections and welfare. Revolutions had already attacked the guilds." },
    ],
    learn: [
      "Liberals, radicals, conservatives and socialists wanted different things",
      "After 1850 came steel, electricity, mass leisure and smaller families",
      "Darwin and Einstein changed science, and the Romantics changed art",
    ],
  },

  // The customs clerk at Sydney. Sail the mail steamer and catch only what fits the land called out.
  lanes: {
    party: 'airmail',
    // checked against the textbook: Canada p. 481, United States p. 471 and 479 to 480,
    // Australia p. 481, New Zealand p. 481 and 512, votes for women p. 458
    teach: [
      { h: "Canada", t: "In the 1800s many Europeans sailed away to start again in new lands. Britain had won Canada from France in wars. After losing the United States, Britain did not want to lose Canada too, so from 1839 it let Canada run more of its own affairs.",
        facts: [["Ontario", "the part of Canada where self-rule began"], ["Quebec", "a province (like a state) for French speakers"]] },
      { h: "The United States", t: "This country had already broken away from Britain. It kept growing west, over land where Native Americans lived. North and South fought a civil war, partly over slavery. The North won, and then factories and railways boomed.",
        facts: [["Louisiana Purchase", "land it bought, reaching past the Mississippi River"], ["Monroe Doctrine", "an 1823 warning to Europe: stay out of the Americas"]] },
      { h: "Australia", t: "In 1788 a British ship left prisoners at a place called Sydney. Aboriginal people already lived in Australia, and settlers took over their land. Free settlers came to raise sheep, and British factories bought the wool. Then gold was found, and crowds rushed in.",
        facts: [["Convicts", "prisoners sent far away as a punishment"], ["Federal nation", "states joined under one shared government"]] },
      { h: "New Zealand", t: "The Maori, a well organized people, lived here long before any Europeans. Dutch sailors visited, then the English explored. Britain took control in 1840, partly because it feared the French might. Settlers and Maori fought wars over land. Later, Maori won seats in parliament.",
        facts: [["Maori", "say MOW-ree, MOW like cow: the first people here"], ["Votes for women", "women here could vote by 1893"]] },
    ],
    mode: "lanes",
    scene: "sea",
    sprite: "ff_ship",
    goal: "Sail and catch only what fits the call",
    rider: "Mail ship",
    riderColor: 0x2f4a7a,
    waves: 3,
    perWave: 6,
    speed: 62,
    cats: [
      {
        // 17.6.2: Canada
        name: "Canada",
        items: [
          { t: "Self-rule from 1839", why: "From 1839 Britain granted Canada increasing self-rule." },
          { t: "Province of Quebec", why: "Quebec was created as a separate province for most French speakers." },
          { t: "Began with Ontario", why: "Canadian self-rule applied first mainly to the province of Ontario." },
          { t: "French Catholic settlers", why: "Canada had French Catholic settlers under British rulers." },
          { t: "Railways from the 1850s", why: "Railroad building from the 1850s opened Canada's western territories." },
          { t: "Won from France", why: "Britain won Canada in wars with France in the eighteenth century." },
        ],
      },
      {
        // 17.6.2: Australia
        name: "Australia",
        items: [
          { t: "Convicts at Sydney, 1788", why: "In 1788 a ship left convicts at Sydney to found a penal settlement." },
          { t: "Gold found in 1851", why: "The discovery of gold in Australia in 1851 spurred more pioneering." },
          { t: "Wool for British mills", why: "Australian sheep raising supplied wool for British industries." },
          { t: "Convict ships end, 1853", why: "The export of convicts to Australia ceased in 1853." },
          { t: "Federal nation, 1901", why: "A unified federal Australia was proclaimed on the first day of the twentieth century." },
          { t: "A million people by 1861", why: "By 1861 Australia's population had passed a million." },
        ],
      },
      {
        // 17.6.2: New Zealand
        name: "New Zealand",
        items: [
          { t: "The Maoris", why: "The Maoris of New Zealand were well organized politically." },
          { t: "British control, 1840", why: "The British government took official control of New Zealand in 1840." },
          { t: "Wars of the 1860s", why: "Wars with the Maoris troubled New Zealand's settlers in the 1860s." },
          { t: "Visited by the Dutch", why: "The Dutch visited New Zealand in the seventeenth century." },
          { t: "Explored in 1770", why: "The English explored New Zealand in 1770." },
          { t: "Women vote in 1893", why: "New Zealand had women's suffrage in 1893." },
        ],
      },
      {
        // 17.6.1: the United States
        name: "United States",
        items: [
          { t: "Louisiana Purchase", why: "The Louisiana Purchase carried the United States past the Mississippi." },
          { t: "Monroe Doctrine", why: "The Monroe Doctrine of 1823 warned Europe off the Americas." },
          { t: "Civil War, 1861 to 1865", why: "The American Civil War was fought from 1861 to 1865." },
          { t: "Singer sewing machines", why: "The American Singer company set up branches in other countries." },
          { t: "Rail link to the Pacific", why: "A rail link to the Pacific opened the American West." },
          { t: "Rush to California", why: "The rush to California helped carry the United States west." },
        ],
      },
    ],
    learn: [
      "Canada, Australia and New Zealand stayed in the British Empire with growing self-rule",
      "Australia began as a convict colony in 1788 and found gold in 1851",
      "The United States became a major industrial power after its Civil War",
    ],
  },

  // The diplomat at the station. Each paper falls toward one of the two alliances or the Balkans.
  sort: {
    mode: "sort",
    goal: "Send each paper to the side it belongs to",
    bins: ["Triple Alliance", "Triple Entente", "The Balkans"],
    count: 10,
    items: [
      // 17.7.1: Germany, Austria-Hungary and Italy formed the Triple Alliance
      { t: "Germany", b: 0, why: "Germany, Austria-Hungary and Italy formed the Triple Alliance." },
      { t: "Austria-Hungary", b: 0, why: "Austria-Hungary stood with Germany and Italy in the Triple Alliance." },
      { t: "Italy", b: 0, why: "Italy was the third member of the Triple Alliance." },
      { t: "Building a large new navy", b: 0, why: "Germany's large navy worried Britain. Germany led the Triple Alliance." },
      { t: "Fears enemies east and west", b: 0, why: "Germany feared Russia to the east and France to the west." },
      { t: "Troubled by its Slavic minorities", b: 0, why: "Austria-Hungary, in the Triple Alliance, was plagued by nationality disputes." },
      // 17.7: Tripoli (Libya) taken by Italy
      { t: "Took Tripoli", b: 0, why: "Italy, a Triple Alliance member, took Tripoli after 1900." },
      // 17.7.1: Britain, Russia and France formed the Triple Entente
      { t: "Britain", b: 1, why: "Britain, Russia and France formed the Triple Entente." },
      { t: "France", b: 1, why: "France joined Britain and Russia in the Triple Entente." },
      { t: "Russia", b: 1, why: "Russia was the eastern member of the Triple Entente." },
      { t: "A revolution in 1905", b: 1, why: "Russia, in the Triple Entente, had a revolution in 1905." },
      { t: "No peacetime draft", b: 1, why: "All the powers except Britain had peacetime conscription. Britain was in the Entente." },
      { t: "Took Morocco", b: 1, why: "France, a member of the Triple Entente, took Morocco after 1900." },
      { t: "Kept alone by Bismarck", b: 1, why: "Bismarck's alliances had isolated France, which later joined the Entente." },
      // 17.7.1: the Balkans
      { t: "Serbia", b: 2, why: "Serbia was a Balkan nation on Austria's southern border." },
      { t: "Wars of 1912 and 1913", b: 2, why: "The Balkan nations fought two wars in 1912 and 1913." },
      { t: "Freed from Ottoman rule", b: 2, why: "Small Balkan nations won independence from the Ottoman Empire." },
      { t: "Small nations, hostile neighbors", b: 2, why: "The new Balkan nations were intensely hostile to one another." },
    ],
    learn: [
      "Triple Alliance: Germany, Austria-Hungary and Italy",
      "Triple Entente: Britain, Russia and France",
      "A crisis in the Balkans in 1914 set the alliances against each other",
    ],
  },
};
