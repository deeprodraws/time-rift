// Chapter 3: The Black Death. Stearns 8th ed., pages 92 and 98 to 101.
// Every question: q (what is asked), a (right), w (wrong, clearly),
// h (wrong but close: two of them on Normal, all three on Hard), why (one line shown after), page (printed page).

export default {
  id: 'ch3-mongol-empire', name: 'The Black Death', art: 'plague',
  line: 'It rode in on the roads the Mongols opened.',
  // What this boss does differently, in one line.
  rule: 'Sickness spreads: a cracked part you ignore for 2 rounds grows back.',
  every: 1, dmg: 1, mendAfter: 2,
  won: 'The sickness fades from the roads.',
  lost: 'The sickness spreads on. Try again!',
  parts: [
    { id: 'rat', name: 'The Rats', gone: 'The rats scatter!', topic: 'Where it began', attack: 'The rats are about to swarm', qs: [
      { q: 'Where did the plague begin in the 1330s?', a: 'Western China or Central Asia', w: ['The southern half of Italy', 'Scandinavia', 'The gold fields of West Africa'], h: ['The coast around the Black Sea', 'Egypt and Arabia', 'Northern India'], why: 'It began in Western China or Central Asia.', page: 100 },
      { q: 'What probably pushed the rats out of the grasslands?', a: 'A change in the climate', w: ['A huge army of hungry cats', 'Mongol laws', 'A great earthquake'], h: ['Mongol horse herds', 'Farmers taking the land', 'War between khanates'], why: 'Regional climate change likely drove them out.', page: 100 },
      { q: 'Where did the rats go when they left the grasslands?', a: 'Toward places with more people', w: ['Into the empty desert', 'Onto frozen mountains', 'Out onto ships in the deep ocean'], h: ['Toward pastures with few people', 'Toward the Siberian forests', 'Back to older grasslands'], why: 'They moved toward more populous areas.', page: 100 },
      { q: 'What carried the disease on the rats?', a: 'Fleas', w: ['Spiders', 'Birds', 'Snakes'], h: ['Mosquitoes', 'Flies', 'Lice'], why: 'Fleas living on the rats carried it.', page: 100 },
      { q: 'About how many people died in China and the rest of Asia?', a: 'As many as 25 million', w: ['About 2,000', 'Almost nobody', 'About 50,000'], h: ['As many as 2 million', 'As many as 5 million', 'As many as 10 million'], why: 'As many as 25 million Chinese and other Asians died.', page: 100 },
      { q: 'The Black Death was a wave of which disease?', a: 'Bubonic plague', w: ['The common cold', 'Food poisoning', 'Scurvy'], h: ['Smallpox', 'Yellow fever', 'Typhoid fever'], why: 'The Black Death was bubonic plague.', page: 100 },
      { q: 'Had the world seen plague before this?', a: 'Yes, it helped end classical empires', w: ['No, it was the very first time', 'Yes, but only across the Americas', 'Yes, but only among animals'], h: ['Yes, but it did little harm', 'Yes, but it never spread past China', 'Yes, but it ended in a month'], why: 'An earlier outbreak helped bring down the classical empires.', page: 100 }
    ] },
    { id: 'horse', name: 'The Horse', gone: 'The horse falls apart!', topic: 'How it spread', attack: 'The horse is about to charge', qs: [
      { q: 'What two things spread the plague far and wide?', a: 'Trade voyages and Mongol armies', w: ['Books and letters', 'Rain and snow', 'Songs sung at yearly festivals'], h: ['Pilgrims and Mongol tax men', 'Farmers and Russian princes', 'Chinese fleets and Buddhist monks'], why: 'Traders and Mongol armies both carried it.', page: 100 },
      { q: 'How did fleas travel with the Mongols?', a: 'On their horses and livestock', w: ['In their cannons', 'On eagles trained for hunting', 'Inside their books'], h: ['On prisoners taken in battle', 'In their drinking water', 'On silk they sold'], why: 'Fleas clung to the herds and the cavalry horses.', page: 100 },
      { q: 'Where did some historians say the rats nested?', a: 'In Mongol saddle bags', w: ['In tall church towers', 'In royal crowns', 'In fishing nets'], h: ['In Mongol felt tents', 'In Chinese grain carts', 'In Persian carpets'], why: 'Some think rats rode in the cavalry\'s saddle bags.', page: 92 },
      { q: 'What did Mongol armies attack that brought plague to Europe?', a: 'Forts on the Black Sea', w: ['Castles in England', 'Temples in Japan', 'Trading ports in West Africa'], h: ['Forts on the Red Sea', 'Forts on the Baltic Sea', 'Forts on the Persian Gulf'], why: 'Attacks on Black Sea forts brought it straight to Europe.', page: 100 },
      { q: 'Who fled the Black Sea and carried plague home?', a: 'Traders from Italy', w: ['Monks from Japan', 'Kings from Mali', 'Farmers from Peru'], h: ['Traders from Egypt', 'Knights from France', 'Princes from Moscow'], why: 'Italian traders fled and took it to southern Italy.', page: 100 },
      { q: 'Which great city was hit by 1347?', a: 'Constantinople', w: ['New York', 'Edo', 'Tenochtitlan'], h: ['Moscow', 'London', 'Karakorum'], why: 'Constantinople was hit by 1347.', page: 100 },
      { q: 'How did plague reach Alexandria, Jerusalem and Mecca?', a: 'It followed the trade routes', w: ['It was carried by the wind', 'It was mailed in letters', 'It came up out of volcanoes'], h: ['Mongols captured all three', 'Crusaders brought it there', 'It spread northward from Mali'], why: 'Plague followed trade routes through the Middle East.', page: 100 }
    ] },
    { id: 'town', name: 'The Bell', gone: 'The bell is broken!', topic: 'What it did', attack: 'The bell is about to toll', qs: [
      { q: 'What share of people died in Europe and the Middle East?', a: 'A quarter to a third', w: ['Almost none', 'One in a thousand', 'Every single person'], h: ['About one in twenty', 'About one in ten', 'Two thirds to three quarters'], why: 'Death rates reached a quarter to a third.', page: 100 },
      { q: 'What happened to work after so many people died?', a: 'The labor force was disrupted', w: ['Everyone had too many workers', 'All work was done by machines', 'Nothing changed at all'], h: ['Most workers moved to China', 'Work was limited to monks', 'The labor force grew quickly'], why: 'Losing so many people disrupted the labor force.', page: 100 },
      { q: 'What did people turn to for an explanation?', a: 'Their major religions', w: ['Newspapers', 'Modern medicine', 'A team of Mongol scientists'], h: ['Mongol law codes', 'Chinese printed books', 'Ancient Roman laws'], why: 'People used the major religions to explain the disaster.', page: 100 },
      { q: 'How many people died across Eurasia?', a: '75 to 200 million', w: ['75 to 200', 'About 7,000', 'Fewer than 20,000'], h: ['1 to 2 million', '5 to 10 million', '20 to 50 million'], why: 'It killed 75 to 200 million people in Eurasia.', page: 100 },
      { q: 'How far north had plague spread by 1350?', a: 'Scandinavia', w: ['It never left Italy', 'Only to Egypt', 'Antarctica'], h: ['Only to Rome', 'Only to northern Italy', 'Only to Greece'], why: 'It moved north fast and reached Scandinavia by 1350.', page: 100 },
      { q: 'What did plague do to Mongol rule in China?', a: 'It weakened Mongol control', w: ['It made the Mongols richer', 'It had no effect on them', 'It gave them new armies'], h: ['It ended all rebellions', 'It moved their capital to Kiev', 'It joined China with Persia'], why: 'Plague weakened Mongol control as rebellions grew.', page: 100 },
      { q: 'Which part of Europe did plague reach first from the Black Sea?', a: 'Southern Italy', w: ['Iceland', 'Ireland', 'Norway'], h: ['Northern France', 'England', 'Scandinavia'], why: 'Traders brought it directly to southern Italy.', page: 100 }
    ] }
  ],
  core: { name: 'The Black Death', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Asia, Black Sea, Italy, Scandinavia', w: ['Scandinavia, Italy, Black Sea, Asia', 'Italy, Asia, Scandinavia, Black Sea', 'Scandinavia, Asia, Italy, Black Sea'], h: ['Asia, Italy, Black Sea, Scandinavia', 'Black Sea, Asia, Italy, Scandinavia', 'Asia, Black Sea, Scandinavia, Italy'], why: 'Asia in the 1330s, the Black Sea, Italy, then the north by 1350.', page: 100 },
    { q: 'What is the link between Mongol trade and the plague?', a: 'Open roads moved goods and germs', w: ['Mongol traders found a cure', 'Trade stopped the disease', 'There was no link between them'], h: ['Mongol traders spread it on purpose', 'Trade ended before it began', 'Only sea trade carried it'], why: 'The same traffic that carried goods carried disease.', page: 92 },
    { q: 'Did the Mongols mean to spread the plague?', a: 'No, it was an accident', w: ['Yes, to win a contest', 'Yes, to stop all trade', 'Yes, to scare the rats'], h: ['Yes, to weaken China', 'Yes, to capture Italy', 'Yes, to punish the traders'], why: 'The book calls their part in it unintended.', page: 101 },
    { q: 'How did the plague help end Mongol rule in China?', a: 'It weakened them as rebellions grew', w: ['It killed every one of their horses', 'It froze the Yellow River', 'It flooded their capital'], h: ['It forced them to invade Japan', 'It let the Russians conquer Mongolia', 'It united the four khanates'], why: 'Weakened by plague and revolts, they were out by 1368.', page: 100 },
    { q: 'When Mongol power faded, what did traders turn to?', a: 'Sea routes', w: ['Hot air balloons', 'Trains', 'They gave up trading'], h: ['Routes across the Sahara', 'Mongol postal roads', 'Roads through Siberia'], why: 'Land travel got dangerous, so attention moved to the sea.', page: 101 },
    { q: 'Which change came FIRST?', a: 'Climate change moved the rats', w: ['Plague reached Scandinavia', 'Mongols lost China', 'Italian traders fled home'], h: ['Plague hit Constantinople', 'Armies attacked the Black Sea forts', 'Plague reached southern Italy'], why: 'It started when the climate pushed the rats toward people.', page: 100 },
    { q: 'What did the plague show about a connected world?', a: 'Contact can spread harm as well as goods', w: ['Contact never changes anyone or anything', 'Contact only helps kings', 'Contact is always harmless'], h: ['Contact only spreads religion', 'Contact mattered only to Mongols', 'Contact between peoples ends in invasion'], why: 'Trade built wealth, but the same routes spread disease.', page: 92 }
  ] }
};
