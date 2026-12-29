// Chapter 13: The Gun and Slave Cycle. Stearns 8th ed., pages 332 to 343.
// The players break the trade itself. The people it hurt are never shown as enemies,
// and this chapter's easy wrong answers are plain, not jokes.
// Question fields are explained in ch3.js.

export default {
  id: 'ch13-atlantic-africa',
  name: 'The Gun and Slave Cycle',
  art: 'cycle',
  line: 'Guns bought captives, and captives bought more guns. Stop the wheel.',
  rule: 'The guns and the slave ship feed each other: when one hits you, the other heals.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The great wheel stops turning.',
  lost: 'The wheel keeps turning. Try again!',
  parts: [
    { id: 'guns', name: 'The Gun Trade', gone: 'The gun crates burst!', topic: 'Kingdoms and firearms', attack: 'The crates of guns are being opened', mends: 'ship', qs: [
      { q: 'What was the "gun and slave cycle"?', a: 'Guns won captives, sold for more guns', w: ['A way to grow yams', 'A yearly festival', 'A kind of boat'], h: ['Guns were traded for gold and ivory', 'Captives were trained as gun makers', 'Guns were banned to end the trade'], why: 'More firepower meant more captives to sell.', page: 343 },
      { q: 'Who united the Akan clans into the Asante Empire?', a: 'Osei Tutu', w: ['Julius Caesar', 'Napoleon', 'Columbus'], h: ['Nzinga Mvemba', 'Usman Dan Fodio', 'Ahmad Baba'], why: 'His golden stool stood for their union.', page: 343 },
      { q: 'What was the symbol of the Asante union?', a: 'A golden stool', w: ['A paper map', 'A snowflake', 'A clay cup'], h: ['An ivory mask', 'A bronze lion', 'A silver sword'], why: 'It stood for the ruler\'s authority.', page: 343 },
      { q: 'What did asantehene mean?', a: 'The top civil and religious leader', w: ['A kind of cloth', 'A type of fish', 'A small village'], h: ['A captain of the musketeers', 'A merchant who sold gold', 'A council of the oldest clans'], why: 'Osei Tutu was given this new title.', page: 343 },
      { q: 'What did the land around Kumasi produce?', a: 'Gold and kola nuts', w: ['Ice and snow', 'Tea and silk', 'Wheat and wine'], h: ['Salt and copper', 'Sugar and tobacco', 'Pepper and cloves'], why: 'It lay between the coast and the northern trade.', page: 343 },
      { q: 'Which African kingdom made the trade a royal monopoly?', a: 'Dahomey', w: ['France', 'Mexico', 'Japan'], h: ['Ethiopia', 'Songhay', 'Benin'], why: 'Its rulers controlled the flow of captives.', page: 338 },
      { q: 'What did the endless wars do in West and Central Africa?', a: 'They made soldiers more important', w: ['They ended all trade', 'They built schools', 'Nothing changed'], h: ['They made farmers more powerful', 'They joined it into one empire', 'They drove the Europeans away'], why: 'Rulers sold the captives they took.', page: 341 }
    ] },
    { id: 'ship', name: 'The Slave Ship', gone: 'The ship can sail no more!', topic: 'The Atlantic crossing', attack: 'The slave ship is turning its guns', mends: 'guns', qs: [
      { q: 'About how many Africans were shipped over the Atlantic?', a: '12 million', w: ['Twelve', '500', '90 billion'], h: ['1 million', '3 million', '50 million'], why: 'This was between 1450 and 1850.', page: 336 },
      { q: 'How many people died on the ships?', a: '10 to 20 percent', w: ['None', 'Only the captains', 'One person'], h: ['1 to 2 percent', '5 to 8 percent', '50 to 60 percent'], why: 'Many more died before reaching the coast.', page: 336 },
      { q: 'When was the Atlantic slave trade at its largest?', a: 'The 1700s', w: ['The year 100', 'The 1950s', 'The Ice Age'], h: ['The 1400s', 'The 1500s', 'The 1600s'], why: 'More than 7 million people were taken that century.', page: 336 },
      { q: 'Which place received the most enslaved Africans?', a: 'Brazil', w: ['Iceland', 'Japan', 'Russia'], h: ['Virginia', 'Mexico', 'Cuba'], why: 'It took about 42 percent of all who arrived.', page: 337 },
      { q: 'What was the triangular trade?', a: 'Trade linking Africa, America and Europe', w: ['A math lesson', 'A tax on salt', 'A sailing race'], h: ['Trade among Arabia, India and China', 'Trade across the Sahara by camel', 'Trade among three African kingdoms'], why: 'People, sugar and factory goods each made one leg.', page: 339 },
      { q: 'Who was Mahommah Baquaqua?', a: 'A freed man who wrote his life story', w: ['A king of France', 'A ship builder', 'A map maker'], h: ['A trader at the fort of El Mina', 'A ruler who united the Asante', 'A captain of a slave ship'], why: 'He described the horror of the ship.', page: 332 },
      { q: 'Whom did the Atlantic trade mostly take?', a: 'Men, for heavy labor', w: ['Only old kings', 'Nobody at all', 'Only sailors'], h: ['Women, for housework', 'Children, for training', 'Whole villages together'], why: 'The trans-Saharan trade took mostly women.', page: 338 }
    ] },
    { id: 'fort', name: 'The Trading Fort', gone: 'The fort crumbles!', topic: 'Europeans arrive', attack: 'The fort is loading its cannon', qs: [
      { q: 'What were the Portuguese "factories" in Africa?', a: 'Forts and trading posts', w: ['Car plants', 'Libraries', 'Cotton mills'], h: ['Sugar plantations', 'Mission schools', 'Gold mines'], why: 'A few merchants lived there and traded.', page: 334 },
      { q: 'What was the most important early Portuguese fort?', a: 'El Mina', w: ['The Alamo', 'Troy', 'Pompeii'], h: ['Luanda', 'Mozambique', 'Mombasa'], why: 'It was built in the gold region.', page: 334 },
      { q: 'Why could the forts be built?', a: 'Local rulers agreed to them', w: ['Nobody noticed', 'The land was empty', 'They were made of ice'], h: ['Portugal had conquered the coast', 'The Pope had bought the land', 'The kingdoms there had no armies'], why: 'Those rulers wanted European goods.', page: 334 },
      { q: 'Which king made Kongo a Christian kingdom?', a: 'Nzinga Mvemba', w: ['King Arthur', 'Louis XVI', 'Kubilai Khan'], h: ['Osei Tutu', 'Shaka', 'Usman Dan Fodio'], why: 'He took the name Alfonso I.', page: 335 },
      { q: 'What did Nzinga Mvemba later try to end?', a: 'The slave trade', w: ['The use of fire', 'All farming', 'Music'], h: ['The Christian church', 'The trade in ivory', 'The war with Benin'], why: 'His own people were being enslaved.', page: 335 },
      { q: 'What did sugar plantations need most?', a: 'Many workers', w: ['Snow', 'Horses for racing', 'Tall towers'], h: ['Skilled sailors', 'Cold weather', 'Large armies'], why: 'The work was constant and very hard.', page: 336 },
      { q: 'Who took El Mina from the Portuguese in 1637?', a: 'The Dutch', w: ['The Romans', 'The Aztecs', 'The Mongols'], h: ['The English', 'The French', 'The Danes'], why: 'They wanted a share of the slave trade.', page: 338 }
    ] }
  ],
  core: { name: 'The Gun and Slave Cycle', topic: 'Put it together', qs: [
    { q: 'What was England\'s slave trading company called?', a: 'The Royal African Company', w: ['The Red Cross', 'The Post Office', 'The Round Table'], h: ['The East India Company', 'The Board of Trade', 'The Hudson\'s Bay Company'], why: 'It was given a monopoly in the 1660s.', page: 338 },
    { q: 'Which order is right?', a: 'El Mina, Dutch take El Mina, Osei Tutu', w: ['Osei Tutu, El Mina, the Romans', 'Osei Tutu, Dutch take El Mina, El Mina', 'Dutch take El Mina, Osei Tutu, El Mina'], h: ['El Mina, Osei Tutu, Dutch take El Mina', 'Osei Tutu, El Mina, Dutch take El Mina', 'Dutch take El Mina, El Mina, Osei Tutu'], why: '1482, then 1637, then 1675 to 1717.', page: 343 },
    { q: 'What was an "Indies piece"?', a: 'The value of one healthy adult man', w: ['A jigsaw puzzle', 'A slice of pie', 'A gold crown'], h: ['A coin made of Mexican silver', 'A share in a trading company', 'A tax paid to the local ruler'], why: 'Spain used it to price human beings.', page: 338 },
    { q: 'Whom did African rulers usually enslave?', a: 'Their neighbors, taken in war', w: ['Their own children', 'Only the French', 'Nobody, ever'], h: ['Their own people, to raise money', 'Europeans who came to their coast', 'Merchants who would not pay taxes'], why: 'Growing states sold their war captives.', page: 340 },
    { q: 'Where did the enslaved population grow on its own?', a: 'The Southern United States', w: ['The North Pole', 'The Moon', 'Paris'], h: ['Brazil', 'Jamaica', 'Cuba'], why: 'In most other places, more people died than were born.', page: 337 },
    { q: 'What did trade with Europe do to many African economies?', a: 'It held back other kinds of work', w: ['It had no effect', 'It froze them', 'It made them islands'], h: ['It made every kingdom equally rich', 'It moved them all to factories', 'It ended the need for farming'], why: 'They came to depend on European goods.', page: 339 },
    { q: 'What was life like for Europeans at the forts?', a: 'Most died of disease', w: ['They never aged', 'They lived on clouds', 'They were all kings'], h: ['Most became rich', 'Most fought in local wars', 'Most became farmers inland'], why: 'Fewer than one in ten returned to England.', page: 338 }
  ] }
};
