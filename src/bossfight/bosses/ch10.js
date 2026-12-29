// Chapter 10: The Silver Vein. Stearns 8th ed., pages 252 to 262.
// Question fields are explained in ch3.js.

export default {
  id: 'ch10-world-economy',
  name: 'The Silver Vein',
  art: 'silver',
  line: 'The silver mountain of Potosí. Its silver paid for armies and changed China\'s taxes.',
  rule: 'Silver pays the army: when the ore cart hits you, Spain\'s army heals.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The mountain goes quiet at last.',
  lost: 'The silver keeps flowing. Try again!',
  parts: [
    { id: 'cart', name: 'The Ore Cart', gone: 'The ore cart is wrecked!', topic: 'The mine of Potosí', attack: 'The ore cart is starting to roll', mends: 'army', qs: [
      { q: 'Where was the great silver mine of Potosí?', a: 'Bolivia', w: ['Iceland', 'The Moon', 'France'], h: ['Mexico', 'Brazil', 'The Philippines'], why: 'Spain found the huge vein in the mid-1500s.', page: 252 },
      { q: 'What was the mita?', a: 'A draft of workers for short stints', w: ['A kind of hat', 'A silver dance', 'A spicy soup'], h: ['A tax paid in gold and silver', 'A grant of land to a soldier', 'A fleet that carried silver to Spain'], why: 'It was an Inca system that Spain brought back.', page: 252 },
      { q: 'Why did Spain bring back the mita?', a: 'It was desperate for workers', w: ['It was bored', 'It lost a bet', 'It wanted a parade'], h: ['The Incas asked for it', 'It wanted to end slavery there', 'The Pope had ordered it'], why: 'The mines needed far more labor.', page: 252 },
      { q: 'About how many miners worked at Potosí by 1600?', a: '150,000', w: ['Three', 'Nobody', '900 million'], h: ['1,500', '15,000', '50,000'], why: 'It was one of the largest mines anywhere.', page: 252 },
      { q: 'How many of Potosí\'s miners were drafted?', a: 'More than a third', w: ['None of them', 'Only the tall ones', 'Just one'], h: ['About a twentieth', 'About a tenth', 'Every one of them'], why: 'They were forced to come through the mita.', page: 252 },
      { q: 'How much of the silver did the Spanish crown keep?', a: 'A fifth', w: ['None of it', 'One coin', 'It gave it all back'], h: ['A tenth', 'Half', 'Three-quarters'], why: 'This was its main gain from the colonies.', page: 252 },
      { q: 'Which Asian country also dug up more silver?', a: 'Japan', w: ['Atlantis', 'Canada', 'Egypt'], h: ['China', 'India', 'Indonesia'], why: 'Japan traded its silver with Europe and China.', page: 252 }
    ] },
    { id: 'army', name: 'Spain\'s Army', gone: 'The army scatters!', topic: 'Spain and its rivals', attack: 'Spain\'s pikemen are about to charge', qs: [
      { q: 'What did silver let Spain build?', a: 'Huge armies and grand buildings', w: ['A giant sandcastle', 'A silver rocket', 'The first shopping mall'], h: ['A strong system of banks', 'Many new factories for making cloth', 'Schools for ordinary people'], why: 'Silver paid for both.', page: 252 },
      { q: 'Where did most of Spain\'s silver end up?', a: 'With merchants elsewhere', w: ['At the bottom of a well', 'In a dragon\'s cave', 'In people\'s teeth'], h: ['With the farmers of Spain', 'With the Inca nobles', 'In the churches of Rome'], why: 'It passed through Spain to other merchants.', page: 252 },
      { q: 'What did Spain lack that hurt its trade?', a: 'A good banking system', w: ['Enough hats', 'Water', 'A flag'], h: ['A coast on the sea', 'Colonies to trade with', 'Ships that could cross oceans'], why: 'So its time at the top was short.', page: 262 },
      { q: 'Which countries soon took the most trade profits?', a: 'England, France and Holland', w: ['Cuba, Fiji and Nepal', 'Mars, Venus and Jupiter', 'Norway, Mali and Tibet'], h: ['Portugal, Italy and Russia', 'Spain, Austria and Greece', 'Poland, Sweden, Venice and Rome'], why: 'Their merchants had a firmer footing.', page: 262 },
      { q: 'Who won the sea battle of Lepanto in 1571?', a: 'A Spanish-led fleet', w: ['A team of dolphins', 'The Vikings', 'The Aztecs'], h: ['The Ottoman navy', 'A Dutch trading fleet', 'The Portuguese navy'], why: 'They beat the navy of the Ottoman Empire.', page: 261 },
      { q: 'What could the Dutch East India Company do?', a: 'Raise armies and make coins', w: ['Control the weather', 'Fly to India', 'Read minds'], h: ['Choose the next king of Spain', 'Collect taxes in France', 'Set laws for the Pope'], why: 'It acted almost like a government.', page: 258 },
      { q: 'What did mercantilism tell countries to do?', a: 'Sell a lot, but buy little abroad', w: ['Give everything away', 'Close all the shops', 'Pay with seashells'], h: ['Trade freely with every other country', 'Buy most goods from their rivals', 'Let the colonies build factories'], why: 'Goods should come from inside its own empire.', page: 262 }
    ] },
    { id: 'chests', name: 'The Silver Chests', gone: 'The chests burst open!', topic: 'Silver goes to Asia', attack: 'The silver chests are rattling', qs: [
      { q: 'Which two countries received the most New World silver?', a: 'China and India', w: ['Cuba and Iceland', 'Egypt and Canada', 'Mali and Peru'], h: ['France and England', 'Japan and Indonesia', 'Russia and Holland'], why: 'Asia was strong in the new world economy.', page: 252 },
      { q: 'How did the Ming dynasty want its taxes paid?', a: 'In silver', w: ['In jokes', 'In pizza', 'In high fives'], h: ['In rice', 'In paper money', 'In silk'], why: 'People had to pay in silver at set times.', page: 252 },
      { q: 'What did China\'s "one whip of the lash" change?', a: 'Taxes were collected less often', w: ['Horses had to wear shoes', 'Whips became toys', 'School got shorter'], h: ['Taxes were ended for all farmers', 'Taxes were paid in rice again', 'Taxes were taken every week'], why: 'Each payment in silver was worth more.', page: 252 },
      { q: 'What did silver begin to replace in Asia?', a: 'Paper money', w: ['Shoes', 'Chopsticks', 'Tea'], h: ['Gold coins', 'Copper pots', 'Trade by sea'], why: 'Merchants wanted silver even for food.', page: 252 },
      { q: 'What did many in China worry silver was causing?', a: 'A wider gap between rich and poor', w: ['Too much moonlight', 'Noisy pockets', 'A shortage of spoons'], h: ['A war with the Spanish colonies', 'The end of trade with Europe', 'A return of the Mongol armies'], why: 'The poor struggled to find silver for taxes.', page: 252 },
      { q: 'Where did Spain trade silver for Chinese goods?', a: 'The Philippines', w: ['The North Pole', 'London', 'The Sahara'], h: ['India', 'Japan', 'Brazil'], why: 'The goods then went to the Americas and Europe.', page: 252 },
      { q: 'What did Europeans mostly buy with silver?', a: 'Asian spices, porcelain and silk', w: ['Snow from the Arctic', 'Pet dinosaurs', 'Movie tickets'], h: ['African gold, salt and ivory', 'Russian furs, wood and iron', 'American corn, potatoes and beans'], why: 'Without silver they could not have paid.', page: 252 }
    ] }
  ],
  core: { name: 'The Silver Vein', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Columbus sails, Potosí found, Lepanto', w: ['Lepanto, Potosí found, Columbus sails', 'Potosí found, Lepanto, Columbus sails', 'Lepanto, Columbus sails, Potosí found'], h: ['Potosí found, Columbus sails, Lepanto', 'Columbus sails, Lepanto, Potosí found', 'Lepanto, Potosí found, Columbus sails'], why: '1492, then the mid-1500s, then 1571.', page: 255 },
    { q: 'What became the world\'s shared money in this period?', a: 'Silver', w: ['Seashells', 'Cookies', 'Stickers'], h: ['Gold', 'Paper', 'Copper'], why: 'It was used in trade all around the world.', page: 252 },
    { q: 'What was the Columbian Exchange?', a: 'Foods, diseases and people moving', w: ['A gift shop in Spain', 'A bank for pirates', 'A game Columbus made up'], h: ['A treaty dividing up the Americas', 'A market for silver in Seville', 'A trade of prisoners after a war'], why: 'They crossed the Atlantic in both directions.', page: 258 },
    { q: 'Which American crops spread widely in China?', a: 'Corn and sweet potatoes', w: ['Candy canes', 'Cotton candy', 'Popsicles'], h: ['Wheat and barley', 'Rice and tea', 'Sugar and coffee'], why: 'Merchants brought them from the Philippines.', page: 258 },
    { q: 'Why did disease kill so many Native Americans?', a: 'They had no natural immunity', w: ['They forgot their coats', 'They ate too many sweets', 'They slept too late'], h: ['They lived too close to rivers', 'They refused help from doctors', 'They had caught it in Europe'], why: 'Smallpox and measles were new to them.', page: 258 },
    { q: 'What did Western Europe sell to the world?', a: 'Guns and cloth', w: ['Snow and ice', 'Lions and tigers', 'Used socks'], h: ['Silver and sugar', 'Spices and tea', 'Tobacco and cotton'], why: 'Finished goods like these brought big profits.', page: 262 },
    { q: 'What did poorer, dependent regions sell?', a: 'Cheap raw goods like sugar', w: ['Expensive watches', 'Airplanes', 'Computers'], h: ['Finished goods like guns', 'Bank loans and insurance', 'Fine cloth and clocks'], why: 'They sold metals, sugar, spice and tobacco.', page: 262 }
  ] }
};
