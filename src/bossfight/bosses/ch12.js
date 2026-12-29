// Chapter 12: The Stolen Sun Disk. Stearns 8th ed., pages 307 to 313.
// Question fields are explained in ch3.js.

export default {
  id: 'ch12-early-latin-america',
  name: 'The Stolen Sun Disk',
  art: 'sundisk',
  line: 'The gold of the Incas, tied to a sledge and dragged to the sea.',
  rule: 'Nobody is immune: you cannot block the smallpox. Break it early.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  won: 'The Sun comes home to the mountains.',
  lost: 'The gold sails away. Try again!',
  parts: [
    { id: 'riders', name: 'Pizarro\'s Men', gone: 'Pizarro\'s men run!', topic: 'The conquest', attack: 'Pizarro\'s horsemen are about to charge', qs: [
      { q: 'Who led the Spanish conquest of the Inca Empire?', a: 'Francisco Pizarro', w: ['Captain Cook', 'Peter Pan', 'Marco Polo'], h: ['Hernán Cortés', 'Pedro de Valdivia', 'Francisco de Coronado'], why: 'He led his men there in 1532.', page: 307 },
      { q: 'What had already weakened the Inca Empire?', a: 'A long civil war', w: ['Too much homework', 'A snowball fight', 'A ghost'], h: ['A great flood', 'A war with the Aztecs', 'A failed harvest of corn'], why: 'The Incas had been fighting each other.', page: 307 },
      { q: 'How many Spaniards did Pizarro have with him?', a: 'Fewer than 200', w: ['Three million', 'Just himself', 'A billion'], h: ['About 2,000', 'About 10,000', 'More than 50,000'], why: 'Native allies fought beside them.', page: 307 },
      { q: 'What gave the Spanish an edge in battle?', a: 'Horses, guns and steel', w: ['Lasers', 'Loud music', 'Flying carpets'], h: ['Better maps and roads', 'Far larger armies', 'Knowledge of the mountains'], why: 'The native peoples had stone weapons.', page: 309 },
      { q: 'Who helped the Spanish defeat the empires?', a: 'Native allies', w: ['Friendly aliens', 'The Vikings', 'The Mongols'], h: ['Dutch pirates', 'English soldiers', 'Portuguese sailors'], why: 'Rival peoples took the Spanish side.', page: 309 },
      { q: 'What main city did Spain build in Peru?', a: 'Lima', w: ['Las Vegas', 'Paris', 'Tokyo'], h: ['Cuzco', 'Havana', 'Santiago'], why: 'It was nearer the coast than Cuzco.', page: 307 },
      { q: 'What did a conqueror get with an encomienda?', a: 'Native people to work or pay taxes', w: ['A bag of candy', 'A new hairstyle', 'A free boat ride'], h: ['A share in a trading company', 'A ship in the treasure fleet', 'A seat on the Board of Trade'], why: 'These grants were destructive to native people.', page: 311 }
    ] },
    { id: 'pox', name: 'The Smallpox', gone: 'The fever breaks!', topic: 'A terrible loss', attack: 'The smallpox is drifting closer', fever: 1, qs: [
      { q: 'Which diseases did the most harm in the Americas?', a: 'Smallpox, flu and measles', w: ['Hiccups', 'Sunburn and yawning', 'Homesickness'], h: ['Malaria, cholera and typhoid', 'Scurvy and food poisoning', 'Plague and leprosy'], why: 'They tore through the native population.', page: 310 },
      { q: 'Why were these diseases so deadly there?', a: 'Nobody had immunity to them', w: ['Nobody liked soup', 'The moon was full', 'Doctors were on vacation'], h: ['Cities had no clean water', 'The mountains were too cold', 'The armies spread them on purpose'], why: 'People there had never met these diseases.', page: 310 },
      { q: 'Central Mexico had 25 million people. How many by 1580?', a: 'Fewer than 2 million', w: ['100 million', 'Four', 'A billion'], h: ['About 20 million', 'About 15 million', 'About 10 million'], why: 'War, destruction and above all disease did this.', page: 310 },
      { q: 'Peru had 10 million people in 1530. How many by 1590?', a: '1.5 million', w: ['50 million', '12', '900 million'], h: ['9 million', '6 million', '4 million'], why: 'Peru lost most of its people in 60 years.', page: 310 },
      { q: 'What increased as the native population fell?', a: 'European livestock', w: ['Penguins', 'Ice cream shops', 'Dinosaurs'], h: ['Inca temples', 'Fields of corn', 'Herds of llamas'], why: 'Cattle, sheep and horses filled the land.', page: 310 },
      { q: 'Which priest spoke up for native peoples?', a: 'Bartolomé de Las Casas', w: ['Santa Claus', 'Friar Tuck', 'Rasputin'], h: ['Juan Ginés de Sepúlveda', 'Pedro de Valdivia', 'Hernán Cortés'], why: 'He had once been a conqueror himself.', page: 310 },
      { q: 'Who wrote a book saying the conquest was right?', a: 'Juan Ginés de Sepúlveda', w: ['Dr. Seuss', 'Homer Simpson', 'Mark Twain'], h: ['Bartolomé de Las Casas', 'Guaman Poma de Ayala', 'Philip III of Spain'], why: 'Las Casas argued against him in 1550.', page: 309 }
    ] },
    { id: 'fleet', name: 'The Treasure Fleet', gone: 'The galleon sinks!', topic: 'Silver by sea', attack: 'The galleon is loading its cannon', qs: [
      { q: 'What ships carried the silver to Spain?', a: 'Galleons', w: ['Submarines', 'Canoes', 'Rubber ducks'], h: ['Longships', 'Junks', 'Dhows'], why: 'They were large and heavily armed.', page: 313 },
      { q: 'Why did Spain\'s treasure ships sail in groups?', a: 'To keep off pirates and rivals', w: ['To play cards', 'To race each other', 'They were scared of fish'], h: ['To save money on sailors', 'To follow the same maps', 'To share food and water'], why: 'Only one whole fleet was ever lost.', page: 313 },
      { q: 'Where did the two fleets meet before going home?', a: 'Havana, Cuba', w: ['Miami, Florida', 'The Moon', 'Cairo, Egypt'], h: ['Lima, Peru', 'Manila, Philippines', 'Cádiz, Spain'], why: 'Havana was a strongly guarded port.', page: 313 },
      { q: 'Which city first controlled all trade with America?', a: 'Seville', w: ['Sydney', 'Boston', 'Moscow'], h: ['Madrid', 'Lisbon', 'Barcelona'], why: 'Its Board of Trade ran everything.', page: 313 },
      { q: 'Who captured a whole treasure fleet in 1627?', a: 'The Dutch', w: ['The Vikings', 'The Incas', 'Some seagulls'], h: ['The English', 'The French', 'The Portuguese'], why: 'It was the only fleet Spain ever lost.', page: 313 },
      { q: 'What did the Manila galleons bring to Mexico?', a: 'Chinese silk and porcelain', w: ['Polar bears', 'Snow', 'Television sets'], h: ['African gold and ivory', 'Peruvian silver and wool', 'Spanish wine and wheat'], why: 'Two sailed from the Philippines each year.', page: 313 },
      { q: 'What did Spain spend much of its silver on?', a: 'Wars in Europe', w: ['Fancy hats for cats', 'A trip to Mars', 'Bubble gum'], h: ['Schools in Mexico', 'Roads in Peru', 'Factories in Seville'], why: 'It also went to pay old debts.', page: 313 }
    ] }
  ],
  core: { name: 'The Sun Disk', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Cortés, Pizarro, silver at Potosí', w: ['Silver at Potosí, Pizarro, Cortés', 'Pizarro, silver at Potosí, Cortés', 'Silver at Potosí, Cortés, Pizarro'], h: ['Pizarro, Cortés, silver at Potosí', 'Cortés, silver at Potosí, Pizarro', 'Silver at Potosí, Pizarro, Cortés'], why: '1519, then 1532, then 1545 or later.', page: 312 },
    { q: 'Which Inca capital fell to Spain in 1533?', a: 'Cuzco', w: ['Hogwarts', 'Rome', 'Boston'], h: ['Lima', 'Potosí', 'Tenochtitlan'], why: 'Cuzco stood high in the Andes.', page: 307 },
    { q: 'How much of all the treasure went to the crown?', a: 'One-fifth', w: ['None', 'One spoon', 'A sandwich'], h: ['One-tenth', 'One-half', 'Three-quarters'], why: 'The captains and their men shared the rest.', page: 307 },
    { q: 'What did miners need from Huancavelica?', a: 'Mercury', w: ['Chocolate', 'Seashells', 'Popcorn'], h: ['Iron', 'Salt', 'Coal'], why: 'It was used to pull silver out of the ore.', page: 312 },
    { q: 'What were haciendas?', a: 'Large farms and ranches', w: ['Spicy snacks', 'Flying machines', 'Swimming pools'], h: ['Silver mining towns', 'Forts guarding harbors', 'Schools run by priests'], why: 'They made local landowners rich and powerful.', page: 313 },
    { q: 'What did American treasure do to prices in Europe?', a: 'Prices rose sharply', w: ['Prices turned blue', 'Everything was free', 'Prices were banned'], h: ['Prices fell sharply', 'Prices stayed the same', 'Only bread got cheaper'], why: 'It started in Spain, then spread west.', page: 313 },
    { q: 'What were native communities in Peru forced to send?', a: 'Groups of workers', w: ['Birthday cards', 'Their pet cats', 'Funny letters'], h: ['Ships and sailors', 'Books and teachers', 'Horses and cattle'], why: 'This forced labor was called the mita.', page: 311 }
  ] }
};
