// Chapter 8: The Stone Calendar. Stearns 8th ed., pages 188 to 195.
// Question fields are explained in ch3.js.

export default {
  id: 'ch8-americas',
  name: 'The Stone Calendar',
  art: 'calendar',
  line: 'Twenty-four tons of carved stone, and it has started to turn.',
  rule: 'Its attacks always come in the same order. Learn it and plan ahead.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  order: 1,
  won: 'The stone stops. The day goes on.',
  lost: 'The wheel turns on. Try again!',
  parts: [
    { id: 'ring', name: 'The Stone Ring', gone: 'The ring cracks apart!', topic: 'The calendar', attack: 'The stone ring is turning', qs: [
      { q: 'What was the Aztec calendar system tied to?', a: 'Religion', w: ['Football', 'Bus schedules', 'Birthdays only'], h: ['Paying taxes', 'Sailing', 'School'], why: 'Many ceremonies followed points in the calendar.', page: 194 },
      { q: 'How wide is the Aztec stone calendar?', a: 'About 12 feet', w: ['About 2 inches', 'About 5 miles', 'About 1 inch'], h: ['About 4 feet', 'About 40 feet', 'About 100 feet'], why: 'It is 12 feet across and weighs about 24 tons.', page: 194 },
      { q: 'How was the stone calendar found in 1790?', a: 'Builders hit it by accident', w: ['A dog dug it up for fun', 'It fell out of the sky', 'It was sold in a shop'], h: ['Divers pulled it out of the lake', 'A priest showed where it was hidden', 'Soldiers found it in a pyramid'], why: 'Construction crews in Mexico City uncovered it.', page: 194 },
      { q: 'How did the Aztecs see history?', a: 'As a cycle', w: ['As a joke', 'As a recipe', 'As a board game'], h: ['As a straight line', 'As steady progress', 'As pure chance'], why: 'What had happened would come around again.', page: 194 },
      { q: 'How many times had the world already been destroyed?', a: 'Four', w: ['A million', 'Never', 'Two hundred'], h: ['One', 'Two', 'Seven'], why: 'The Aztecs believed it had ended four times before.', page: 194 },
      { q: 'What did the Aztecs think would happen to the world?', a: 'It would be destroyed again', w: ['It would turn into cheese', 'It would become a square', 'It would move to a new street'], h: ['It would last forever', 'It would go back to the Toltecs', 'It would slowly grow bigger'], why: 'They expected the gods to bring disaster again.', page: 194 },
      { q: 'How often were many local markets held?', a: 'Every 5 or 13 days', w: ['Every hundred years', 'Every ten seconds', 'Only on leap days'], h: ['Once a year', 'Every full moon', 'Every 52 days'], why: 'Market days followed cycles in the calendar.', page: 194 }
    ] },
    { id: 'sun', name: 'The Sun Face', gone: 'The sun face crumbles!', topic: 'Gods of the Aztecs', attack: 'The sun face is heating up', qs: [
      { q: 'Who was Huitzilopochtli?', a: 'The patron god of the Aztecs', w: ['A kind of sandwich', 'A king of England', 'A type of canoe'], h: ['The rain god of the Maya', 'The founder of the Toltecs', 'The king of Texcoco'], why: 'He was their own tribal god, above the rest.', page: 192 },
      { q: 'What did Huitzilopochtli fight against?', a: 'The forces of the night', w: ['Homework', 'The North Wind and snow', 'A giant squid'], h: ['The god of rain', 'The kings of the Toltecs', 'The spirits of the lake'], why: 'He was a sun warrior fighting to warm the world.', page: 192 },
      { q: 'Who was Tlaloc?', a: 'The god of rain', w: ['The god of pizza', 'A Spanish captain', 'A famous llama'], h: ['The god of war', 'The god of trade', 'The god of night'], why: 'Tlaloc was linked to rain, crops and fertility.', page: 192 },
      { q: 'Which two gods shared the great temple?', a: 'Huitzilopochtli and Tlaloc', w: ['Zeus and Thor', 'Mars and Venus', 'Neptune and Apollo'], h: ['Tlaloc and Quetzalcoatl', 'Quetzalcoatl and the Moon', 'Huitzilopochtli and Chac'], why: 'A war god and a farming god were joined.', page: 193 },
      { q: 'How many major gods did the Aztecs have?', a: 'At least 128', w: ['Zero', 'Half of one', 'Ten million'], h: ['Exactly 1', 'About 12', 'About 30'], why: 'There were at least 128 major gods.', page: 192 },
      { q: 'What was Quetzalcoatl the god of?', a: 'Civilization', w: ['Traffic', 'Socks', 'Television'], h: ['War', 'Rain', 'Trade'], why: 'He was an ancient god, holy to the Toltecs too.', page: 192 },
      { q: 'What did the Aztecs believe the gods needed most?', a: 'Human life', w: ['A good nap', 'New shoes', 'A map'], h: ['Gold and jade', 'Corn and beans', 'Songs and dances'], why: 'They believed sacrifice kept the sun strong.', page: 193 }
    ] },
    { id: 'war', name: 'The Warriors', gone: 'The warriors scatter!', topic: 'War and tribute', attack: 'The warriors are raising clubs', qs: [
      { q: 'What sign told the Aztecs where to settle?', a: 'An eagle on a cactus', w: ['A neon arrow', 'A singing frog', 'A signpost in English'], h: ['A jaguar in a cave', 'A tree struck by lightning', 'A white deer by a river'], why: 'The legend says the eagle held a snake in its beak.', page: 191 },
      { q: 'When was Tenochtitlan founded?', a: 'About 1325', w: ['About 1925', 'About 25', 'About 1776'], h: ['About 1150', 'About 1434', 'About 1520'], why: 'It was built on islands in Lake Texcoco.', page: 191 },
      { q: 'How did the Aztecs earn a living before they had power?', a: 'Fighting for others', w: ['Selling cars', 'Teaching piano', 'Building igloos'], h: ['Mining silver', 'Herding llamas', 'Weaving silk'], why: 'Stronger neighbors hired them as warriors.', page: 191 },
      { q: 'What was tribute?', a: 'Goods taken from conquered people', w: ['A birthday party', 'A very long song', 'A tax on clouds'], h: ['Gifts traded between friendly kings', 'Coins made for the great market', 'Food grown in the ruler\'s own garden'], why: 'Conquered people had to pay it.', page: 191 },
      { q: 'What happened in 1434?', a: 'Three cities made an alliance', w: ['The Moon landing', 'The first Olympics', 'A big snowstorm in Peru'], h: ['The Toltec empire fell apart', 'The Spanish came ashore', 'The great temple burned down'], why: 'Tenochtitlan joined with Texcoco and Tlacopan.', page: 191 },
      { q: 'What were the flower wars fought for?', a: 'Taking captives', w: ['Picking roses', 'Winning a trophy', 'Selling perfume'], h: ['Gaining farmland', 'Ending a drought', 'Choosing a king'], why: 'Both sides took captives for sacrifice.', page: 192 },
      { q: 'Which subject people paid less tribute?', a: 'Those who surrendered', w: ['Those with big feet', 'Those who could juggle', 'Those who had cats'], h: ['Those who fought back', 'Those who lived far off', 'Those who grew corn'], why: 'Those who had fought Aztec rule paid more.', page: 195 }
    ] }
  ],
  core: { name: 'The Stone Calendar', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Toltecs fall, city founded, alliance', w: ['Alliance, city founded, Toltecs fall', 'City founded, alliance, Toltecs fall', 'Alliance, Toltecs fall, city founded'], h: ['Toltecs fall, alliance, city founded', 'City founded, Toltecs fall, alliance', 'Toltecs fall, alliance, then the city'], why: 'About 1150, about 1325, and 1434.', page: 189 },
    { q: 'How did Aztec rulers use sacrifice?', a: 'To rule through fear', w: ['To win cooking contests', 'To sell more hats', 'To pass the time'], h: ['To make peace with rivals', 'To share out farmland', 'To reward the merchants'], why: 'It worked as a tool of political terror.', page: 192 },
    { q: 'What were chinampas?', a: 'Farm beds built in the lake', w: ['Hot chocolate cups', 'Tiny hats for dogs', 'Stone skyscrapers'], h: ['Stone roads across the lake', 'Canoes used in battle', 'Houses for the nobles'], why: 'Mud and weeds in cane frames made rich soil.', page: 194 },
    { q: 'How many corn crops could chinampas give in a year?', a: 'Four', w: ['None', 'Five hundred', 'One every hour'], h: ['One', 'Two', 'Ten'], why: 'Four crops a year were possible.', page: 194 },
    { q: 'Which older people did the Aztecs look up to?', a: 'The Toltecs', w: ['The Vikings', 'The Romans', 'The Pirates'], h: ['The Incas', 'The Spanish', 'The Mississippians'], why: 'They saw the Toltecs as givers of civilization.', page: 190 },
    { q: 'What did the Aztec state do with much of the tribute?', a: 'Shared it out again', w: ['Threw it in the sea', 'Mailed it to Europe', 'Lost it every year'], h: ['Sold it to the Incas', 'Burned it for the gods', 'Buried it with kings'], why: 'The state collected goods and handed them out.', page: 195 },
    { q: 'How many people lived in Tenochtitlan by 1520?', a: 'Over 150,000', w: ['Exactly 12', 'About 100', 'Over a billion'], h: ['About 5,000', 'About 30,000', 'Over 2 million'], why: 'It was as big as Paris or Seville at the time.', page: 188 }
  ] }
};
