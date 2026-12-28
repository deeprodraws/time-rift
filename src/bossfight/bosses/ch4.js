// Chapter 4: Kubilai, the Endless Khan. Stearns 8th ed., pages 103 to 120.
// How a question is laid out: see ch3.js.

export default {
  id: 'ch4-east-asia-warlords', name: 'Kubilai Khan', art: 'kubilai',
  line: 'He conquered China. He did not know when to stop.',
  rule: 'His fleet sails only twice, and a typhoon cracks it each time.',
  every: 1, dmg: 1, mendAfter: 0,
  won: 'The Khan\'s empire comes to an end.',
  lost: 'The Khan rules on. Try again!',
  parts: [
    { id: 'fleet', name: 'The Fleet', gone: 'The fleet sinks!', topic: 'The attacks on Japan', attack: 'The fleet is about to sail', sails: 2,
      storm: 'A typhoon smashes the fleet!', spent: 'A second typhoon! The fleet will not sail again.', qs: [
      { q: 'What wrecked the Mongol fleets off Japan?', a: 'Typhoons', w: ['Sea monsters', 'Icebergs', 'Submarines'], h: ['Japanese cannon', 'Pirates from Korea', 'Hidden rocks'], why: 'One struck in 1274, and another in 1281.', page: 104 },
      { q: 'What did Japan\'s leader do to Kubilai\'s messengers?', a: 'He had them beheaded', w: ['He gave them a boat', 'He married them', 'He taught them to paint'], h: ['He sent them home with gold', 'He signed a treaty', 'He kept them as advisors'], why: 'Hojo Tokimune refused to bow to Kubilai.', page: 104 },
      { q: 'Who gave Kubilai ships and sailors?', a: 'Korea', w: ['England', 'Egypt', 'Spain'], h: ['Vietnam', 'Japan', 'Persia'], why: 'Korea had given in and become his vassal.', page: 104 },
      { q: 'How did samurai like to fight?', a: 'One on one', w: ['From airplanes', 'Only at sea', 'With catapults'], h: ['In huge packed units', 'With gunpowder bombs', 'By night raids only'], why: 'Massed Mongol units overwhelmed them at first.', page: 104 },
      { q: 'What new weapon did the Mongols fire at Japan?', a: 'Clay shells filled with gunpowder', w: ['Laser beams', 'Paper airplanes', 'Snowballs'], h: ['Bronze cannon carried on wheels', 'Rifles', 'Steel swords'], why: 'The Chinese had invented the gunpowder inside.', page: 104 },
      { q: 'How did Japan get ready for the second attack?', a: 'It built forts and a coast wall', w: ['It moved the island', 'It hid in caves', 'It asked Rome for help'], h: ['It built a bigger fleet', 'It attacked Korea and China first', 'It hired Mongol archers'], why: 'The samurai held those walls in 1281.', page: 104 },
      { q: 'What did fighting the Mongols do for Japan\'s lords?', a: 'It united them for a time', w: ['It made them all farmers', 'It made them move to China', 'It ended the samurai'], h: ['It split them for good', 'It put them under Korea', 'It gave them land in China'], why: 'They banded together instead of fighting each other.', page: 105 }
    ] },
    { id: 'army', name: 'The Army', gone: 'The army marches home!', topic: 'The attacks on Vietnam', attack: 'The army is about to march', qs: [
      { q: 'How did Vietnam fight the huge Mongol army?', a: 'Ambushes and quick raids', w: ['A giant wooden horse', 'A chess match', 'Tanks'], h: ['One great sea battle', 'A long wall in the north', 'Hired Mongol riders'], why: 'This is called guerrilla warfare.', page: 117 },
      { q: 'What did the Vietnamese burn as they fell back?', a: 'Their own crops', w: ['Their shoes', 'Their maps of Rome', 'Their musical instruments'], h: ['Mongol ships', 'The Chinese capital', 'Their own temples'], why: 'The invaders could not feed their troops.', page: 117 },
      { q: 'What wore the Mongols down in Vietnam?', a: 'Hunger, heat and rain', w: ['Snow and ice', 'Wild penguins', 'Too much sleep'], h: ['Typhoons at sea', 'Plague and earthquakes', 'Cold mountain winds'], why: 'Then the regular Vietnamese army struck.', page: 117 },
      { q: 'Why did the Mongols attack Vietnam?', a: 'It helped the last Song fighters', w: ['It stole their horses', 'It had invaded Rome', 'It won a contest'], h: ['It had attacked Beijing', 'It was allied with Japan', 'It had closed the Silk Road to China'], why: 'Mongol leaders wanted to end the Song resistance.', page: 117 },
      { q: 'Which dynasty ruled Vietnam at the time?', a: 'The Tran', w: ['The Tudors', 'The Pharaohs', 'The Romans'], h: ['The Ashikaga', 'The Tang', 'The Ming'], why: 'The Tran came to power in 1225 and ruled until 1400.', page: 117 },
      { q: 'How many big campaigns did the Mongols send to Vietnam?', a: 'Three', w: ['One hundred', 'None', 'Fifty'], h: ['One', 'Two', 'Seven'], why: 'They came between 1258 and 1287.', page: 117 },
      { q: 'How did Vietnam stop more attacks after winning?', a: 'It agreed to be a vassal', w: ['It moved to an island', 'It sent a singing telegram', 'It built a rocket'], h: ['It captured Kubilai', 'It joined forces with Japan', 'It took over Southern China'], why: 'It paid tribute for a few years, then quit.', page: 117 }
    ] },
    { id: 'throne', name: 'The Throne', gone: 'The throne cracks apart!', topic: 'Mongol rule in China', attack: 'The Khan is about to give an order', qs: [
      { q: 'What did Kubilai name his dynasty in China?', a: 'The Yuan', w: ['The Aztec', 'The Tudor', 'The Roman'], h: ['The Ming', 'The Song', 'The Tang'], why: 'The Yuan replaced the Song in 1279.', page: 105 },
      { q: 'Which law kept Mongols and Chinese apart?', a: 'They could not marry each other', w: ['They could not eat rice', 'They had to wear masks', 'They could not ride horses'], h: ['They could not trade together', 'They could not trade in silk', 'They could not live in the same city'], why: 'Kubilai wanted the two peoples to stay separate.', page: 105 },
      { q: 'What did Kubilai refuse to bring back?', a: 'The civil service exams', w: ['The wheel', 'Rice farming', 'Writing'], h: ['The censors', 'Paper money', 'The merchant shipping fleets'], why: 'That kept Confucian scholars from running the government.', page: 105 },
      { q: 'Who ranked just below the Mongols?', a: 'Their nomad and Muslim allies', w: ['Vikings', 'Aztec priests', 'English knights'], h: ['Chinese scholars', 'Southern peasants', 'Buddhist monks'], why: 'They held most of the top offices with the Mongols.', page: 106 },
      { q: 'What did Chabi, Kubilai\'s wife, talk him into?', a: 'Sparing the Song royal family', w: ['Sailing to America', 'Moving to Italy', 'Banning horses'], h: ['Attacking Japan again', 'Bringing back the exams', 'Turning farmland into pasture'], why: 'She warned that harsh treatment would anger the people.', page: 107 },
      { q: 'Which traveler wrote about Kubilai\'s court?', a: 'Marco Polo', w: ['Napoleon', 'Julius Caesar', 'Shakespeare'], h: ['Ibn Battuta', 'Christopher Columbus', 'Zheng He'], why: 'His book later inspired sailors such as Columbus.', page: 108 },
      { q: 'What was the White Lotus Society?', a: 'A secret group against the Yuan', w: ['A flower shop', 'A sports team', 'A cooking school'], h: ['Kubilai\'s bodyguards', 'A guild of rich silk merchants', 'A school for officials'], why: 'It was a religious sect sworn to overthrow the dynasty.', page: 110 }
    ] }
  ],
  core: { name: 'Kubilai Khan', topic: 'Put it together', qs: [
    { q: 'Which order is right?', a: 'Song, Yuan, Ming', w: ['Ming, Song, Yuan', 'Ming, Yuan, Song', 'Yuan, Ming, Song'], h: ['Song, Ming, Yuan', 'Yuan, Song, Ming', 'Ming, Song, Yuan'], why: 'The Yuan replaced the Song, and the Ming came in 1368.', page: 105 },
    { q: 'How did losing in Japan and Vietnam hurt the Mongols?', a: 'They no longer looked unbeatable', w: ['They lost all their horses', 'They forgot how to ride', 'They became sailors'], h: ['They lost Korea at once', 'They had to pay tribute', 'They gave up ruling Northern China'], why: 'Those defeats badly damaged their reputation.', page: 109 },
    { q: 'Who founded the Ming dynasty?', a: 'A man from a poor peasant family', w: ['A visitor from Italy', 'A Japanese samurai', 'Kubilai\'s horse trainer'], h: ['A rich landowner from the south', 'A Mongol general', 'A Song prince'], why: 'Zhu Yuanzhang had begged for food to survive.', page: 110 },
    { q: 'What made peasants turn against the later Yuan?', a: 'High taxes and forced labor', w: ['Too much free food', 'Too many holidays', 'Loud music'], h: ['The return of the civil exams', 'Peace with Japan', 'Low prices for silk'], why: 'Corrupt officials got rich while peasants paid.', page: 109 },
    { q: 'What helped break the Yuan by the 1350s?', a: 'Famine, bandits and uprisings', w: ['A meteor', 'A giant flood of gold', 'A chess match'], h: ['An invasion from Japan', 'An attack by Vietnam', 'A war with Korea'], why: 'The government was too weak to stop them.', page: 110 },
    { q: 'How did Kubilai feel about Chinese culture?', a: 'He admired it but kept apart', w: ['He had never heard of it', 'He outlawed all of it', 'He thought it was a joke'], h: ['He gave up Mongol ways for it', 'He hated all of it', 'He let scholars rule for him'], why: 'He used Chinese rituals but kept Mongols separate.', page: 106 },
    { q: 'What did Japan and Vietnam have in common?', a: 'Both beat back Mongol invasions', w: ['Both ruled Rome', 'Both were deserts', 'Both joined the Mongols'], h: ['Both were saved by typhoons', 'Both became Korean vassals', 'Both conquered China'], why: 'Mongol invasions of both lands failed.', page: 105 }
  ] }
};
