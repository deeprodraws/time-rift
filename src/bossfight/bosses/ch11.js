// Chapter 11: The Thirty Years' War. Stearns 8th ed., pages 278 to 283.
// Question fields are explained in ch3.js.

export default {
  id: 'ch11-transformation-of-the-west',
  name: 'The Thirty Years\' War',
  art: 'eagle',
  line: 'One emperor, two faiths, and Germany torn apart between them.',
  rule: 'The foreign armies switch sides: each round they guard a different part.',
  every: 1,
  dmg: 1,
  mendAfter: 0,
  swap: 'allies',
  won: 'The treaty is signed. The guns stop.',
  lost: 'The war drags on. Try again!',
  parts: [
    { id: 'princes', name: 'The German Princes', gone: 'The princes ride off!', topic: 'The Reformation', attack: 'The princes are about to charge', qs: [
      { q: 'What did Martin Luther issue in 1517?', a: '95 theses', w: ['95 pizzas', 'A comic book', 'A weather report'], h: ['A new translation of Homer', 'A peace treaty', 'The Edict of Nantes'], why: 'These were points he wanted to argue.', page: 280 },
      { q: 'Luther protested the selling of what?', a: 'Indulgences', w: ['Ice cream', 'Used horses', 'Umbrellas'], h: ['Printed books', 'Church lands', 'Holy statues'], why: 'These were grants of salvation, sold for money.', page: 280 },
      { q: 'What did Luther say could save a person?', a: 'Faith alone', w: ['A good night\'s sleep', 'Running fast', 'A lucky coin'], h: ['Good works', 'The sacraments', 'The Pope\'s blessing'], why: 'He got this from reading the Bible.', page: 280 },
      { q: 'What could German princes gain by turning Protestant?', a: 'Power and church land', w: ['A free pony', 'Superpowers', 'A longer weekend'], h: ['The Pope\'s protection', 'Colonies in America', 'The emperor\'s friendship'], why: 'They could also be more independent.', page: 280 },
      { q: 'Who was the princes\' leader, and stayed Catholic?', a: 'The Holy Roman emperor', w: ['The Easter Bunny', 'King Tut', 'Genghis Khan'], h: ['The king of Sweden', 'The king of England', 'Martin Luther'], why: 'He was their leader mostly in name.', page: 280 },
      { q: 'In which Swiss city did Jean Calvin set up his base?', a: 'Geneva', w: ['Chicago', 'Atlantis', 'Cairo'], h: ['Wittenberg', 'Paris', 'Mainz'], why: 'Calvinism spread from there.', page: 281 },
      { q: 'Who introduced movable type to Western Europe?', a: 'Johannes Gutenberg', w: ['Spider-Man', 'Thomas Edison', 'Napoleon'], h: ['Martin Luther', 'Francesco Petrarch', 'Leonardo da Vinci'], why: 'Books could then reach many more people.', page: 280 }
    ] },
    { id: 'allies', name: 'The Foreign Armies', gone: 'The foreign armies go home!', topic: 'Who fought', attack: 'The foreign soldiers are taking aim', qs: [
      { q: 'When did the Thirty Years\' War break out?', a: '1618', w: ['1918', '2008', '18'], h: ['1517', '1588', '1648'], why: 'It ended thirty years later, in 1648.', page: 282 },
      { q: 'Which Lutheran country helped the German Protestants?', a: 'Sweden', w: ['Japan', 'Brazil', 'Egypt'], h: ['Spain', 'Austria', 'Poland'], why: 'Sweden joined them against the emperor.', page: 282 },
      { q: 'Which country backed the Holy Roman emperor?', a: 'Spain', w: ['Australia', 'China', 'Mexico'], h: ['Sweden', 'Denmark', 'France'], why: 'Spain was his Catholic ally.', page: 282 },
      { q: 'Where did the Thirty Years\' War break out?', a: 'Germany', w: ['Hawaii', 'The Sahara', 'Peru'], h: ['France', 'England', 'Italy'], why: 'It was a war inside the Holy Roman Empire.', page: 282 },
      { q: 'Who won full independence from Spain in 1648?', a: 'The Netherlands', w: ['Alaska', 'Korea', 'Kenya'], h: ['Portugal', 'Sweden', 'Switzerland'], why: 'The peace treaty settled their rebellion too.', page: 282 },
      { q: 'Which country grew stronger after the religious wars?', a: 'France', w: ['Atlantis', 'Mongolia', 'Peru'], h: ['Spain', 'Germany', 'Italy'], why: 'France had been weak while it fought itself.', page: 283 },
      { q: 'Which country lost its lead after the wars?', a: 'Spain', w: ['Canada', 'India', 'Narnia'], h: ['France', 'Britain', 'The Netherlands'], why: 'Spain had been on top for a short time.', page: 283 }
    ] },
    { id: 'ruin', name: 'The Ruined Land', gone: 'The fires go out!', topic: 'What the war cost', attack: 'The burning village is flaring up', qs: [
      { q: 'How far did population fall in the worst areas?', a: 'As much as 60 percent', w: ['It doubled', 'By two people', 'Not at all'], h: ['As much as 5 percent', 'As much as 15 percent', 'As much as 25 percent'], why: 'Some regions lost more than half their people.', page: 282 },
      { q: 'How long did the war hold back Germany?', a: 'A full century', w: ['An afternoon', 'One week', 'A million years'], h: ['Five years', 'About ten years', 'Thirty years'], why: 'Its power and wealth were cut for 100 years.', page: 282 },
      { q: 'Which treaty ended the Thirty Years\' War?', a: 'The Treaty of Westphalia', w: ['The Treaty of Disneyland', 'The Pizza Agreement', 'The Pinky Promise'], h: ['The Edict of Nantes', 'The Treaty of Tordesillas', 'The Glorious Revolution'], why: 'It was signed in 1648.', page: 282 },
      { q: 'What could each ruler choose under the peace treaty?', a: 'A religion for his state', w: ['A favorite color', 'A new nose', 'A pet elephant'], h: ['The next emperor', 'A colony in America', 'The next Pope'], why: 'It could be Protestant or Catholic.', page: 283 },
      { q: 'What did the wars make some people begin to doubt?', a: 'Religion itself', w: ['That grass is green', 'Their own names', 'That water is wet'], h: ['The value of trade', 'The printing press', 'The idea of kings'], why: 'They asked what all the cruelty was for.', page: 283 },
      { q: 'What gave French Protestants tolerance in 1598?', a: 'The Edict of Nantes', w: ['The Magic Lamp', 'A birthday card', 'The Constitution'], h: ['The Treaty of Westphalia', 'The 95 theses', 'The Catholic Reformation'], why: 'It ended a long civil war in France.', page: 282 },
      { q: 'How many people died in Europe\'s religious wars?', a: 'Millions', w: ['None', 'Seven', 'One'], h: ['Hundreds', 'A few thousand', 'About fifty thousand'], why: 'They were some of Europe\'s bloodiest wars.', page: 282 }
    ] }
  ],
  core: { name: 'The Iron Eagle', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Printing press, Luther, Westphalia', w: ['Westphalia, Luther, printing press', 'Luther, Westphalia, printing press', 'Westphalia, printing press, Luther'], h: ['Luther, printing press, Westphalia', 'Printing press, Westphalia, Luther', 'Westphalia, Luther, printing press'], why: 'About 1455, then 1517, then 1648.', page: 278 },
    { q: 'Which king set up the Anglican church in England?', a: 'Henry VIII', w: ['King Kong', 'King Tut', 'The Lion King'], h: ['Charles I', 'Francis I', 'Louis XIV'], why: 'He wanted to end his first marriage.', page: 280 },
    { q: 'Who were the Jesuits?', a: 'A new Catholic religious order', w: ['A rock band', 'A football team', 'A kind of cheese'], h: ['Protestant preachers in Geneva', 'Soldiers hired by Sweden', 'Bankers from Renaissance Italy'], why: 'They taught and did missionary work.', page: 282 },
    { q: 'What did humanism focus on?', a: 'People', w: ['Robots', 'Fish', 'Socks'], h: ['Angels', 'The afterlife', 'Money'], why: 'It put humankind at the center of art and ideas.', page: 278 },
    { q: 'Who wrote about how to gain and keep power?', a: 'Niccolò Machiavelli', w: ['Dr. Seuss', 'Mickey Mouse', 'Santa Claus'], h: ['Francesco Petrarch', 'William Shakespeare', 'Jean Calvin'], why: 'His book was called The Prince.', page: 278 },
    { q: 'What could not be put back together after the wars?', a: 'Christian unity', w: ['A broken plate', 'A jigsaw puzzle', 'A wooden shoe'], h: ['The kingdom of France', 'The printing trade', 'The Dutch Republic'], why: 'Many different churches were here to stay.', page: 283 },
    { q: 'What was growing across Europe along with new ideas?', a: 'The number of people who could read', w: ['The size of people\'s feet', 'The number of dragons', 'The price of video games'], h: ['The power of the Pope over kings', 'The number of convents', 'Belief in miracles'], why: 'The printing press helped literacy spread.', page: 283 }
  ] }
};
