// Chapter 15: The Great Bombard. Stearns 8th ed., pages 378 to 392.
// Question fields are explained in ch3.js.

export default {
  id: 'ch15-gunpowder-empires', name: 'The Great Bombard', art: 'bombard',
  line: 'The gun that broke walls and built empires.',
  rule: 'It gets ready for 3 rounds, then attacks. Hit the glowing part in time.',
  every: 3, dmg: 2, mendAfter: 0,
  won: 'The great gun falls silent.',
  lost: 'The great gun roars on. Try again!',
  parts: [
    { id: 'wall', name: 'The Barrel', gone: 'The barrel splits!', topic: 'Constantinople, 1453', attack: 'The barrel is loaded', qs: [
      { q: 'Who captured Constantinople in 1453?', a: 'Mehmed II', w: ['Napoleon', 'Chinggis Khan', 'Christopher Columbus'], h: ['Suleyman', 'Selim', 'Isma\'il'], why: 'Mehmed II, called the Conqueror, took it.', page: 382 },
      { q: 'What broke through the city\'s walls?', a: 'Massive siege cannon', w: ['A herd of war elephants', 'An earthquake', 'Wooden horses'], h: ['Light field artillery', 'Janissary muskets', 'Tunnels under the walls'], why: 'Siege cannon battered gaps in the walls.', page: 382 },
      { q: 'What protected Constantinople?', a: 'Three rings of land walls', w: ['A magic shield', 'One very tall wooden fence', 'A ring of volcanoes'], h: ['Two rings of ditches', 'A single stone wall', 'Three rings of forts at sea'], why: 'A triple ring of land walls had guarded it for centuries.', page: 382 },
      { q: 'About how long did the siege last?', a: 'Seven weeks', w: ['One hour', 'Fifty years', 'One afternoon'], h: ['Seven days', 'Seven months', 'Two years'], why: 'It lasted seven weeks in the spring of 1453.', page: 382 },
      { q: 'Which empire ended when the city fell?', a: 'The Byzantine Empire', w: ['The Aztec Empire', 'The Mughal Empire', 'The British Empire'], h: ['The Safavid Empire', 'The Abbasid caliphate', 'The Lodi sultanate'], why: 'What was left of the Byzantine Empire was destroyed.', page: 382 },
      { q: 'What did Mehmed do with the city afterward?', a: 'He rebuilt it as his capital', w: ['He sank it in the sea', 'He gave it back at once', 'He left it empty for a century'], h: ['He moved its people to Tabriz', 'He sold it to Venice', 'He used it only as a fort'], why: 'He set out to restore its glory as the Ottoman capital.', page: 384 },
      { q: 'What did Saint Sophia become?', a: 'A grand mosque', w: ['A cannon factory', 'A horse stable', 'A theater'], h: ['A royal palace', 'A Janissary school', 'A covered market'], why: 'The cathedral became one of Islam\'s grandest mosques.', page: 384 }
    ] },
    { id: 'jan', name: 'The Janissaries', gone: 'The gunners flee!', topic: 'The Ottoman gunners', attack: 'The Janissaries are taking aim', qs: [
      { q: 'What were the Janissaries?', a: 'Ottoman infantry troops', w: ['Italian painters', 'Royal cooks', 'Merchants who sold spices'], h: ['Ottoman cavalry nobles', 'Ottoman religious judges', 'Ottoman tax collectors'], why: 'They were infantry divisions of the Ottoman army.', page: 383 },
      { q: 'How were most Janissaries recruited?', a: 'Taken as boys from conquered lands', w: ['Picked by a lottery in Spain', 'Hired as adults from southern China', 'Chosen at a cooking contest'], h: ['Hired as adults from Venice', 'Born into noble families of the Turks', 'Drafted from Safavid cavalry'], why: 'Most were taken by force as boys from places like the Balkans.', page: 383 },
      { q: 'What made the Janissaries so powerful?', a: 'They controlled the guns', w: ['They owned all the ships', 'They could read minds', 'They had the fastest camels'], h: ['They owned the most land', 'They led the mosques', 'They ran the spice trade'], why: 'They controlled the artillery and firearms.', page: 383 },
      { q: 'By the mid-1500s, what could the Janissaries do?', a: 'Remove sultans from power', w: ['Fly over city walls', 'Vote in elections', 'Rule over all of China'], h: ['Appoint the Safavid shah', 'Name themselves the new sultans', 'End the slave system'], why: 'They could depose sultans and pick which son ruled next.', page: 383 },
      { q: 'Which older group lost importance as Janissaries rose?', a: 'The aristocratic cavalry', w: ['The dentists of the royal court', 'The pirates', 'The poets'], h: ['The Muslim merchants', 'The grand viziers', 'The Islamic religious scholars'], why: 'Guns and infantry pushed the noble cavalry aside.', page: 383 },
      { q: 'What religion did the recruited boys convert to?', a: 'Islam', w: ['Buddhism', 'Hinduism', 'Shinto'], h: ['Eastern Christianity', 'Judaism', 'Catholicism'], why: 'They were schooled and converted to Islam.', page: 383 },
      { q: 'Why did the Janissaries block military changes?', a: 'To protect their own power', w: ['They were too sleepy', 'They wanted to become farmers', 'They hated loud noises'], h: ['To save money for the sultan', 'To obey the grand vizier', 'To keep peace with Europe'], why: 'New ways of fighting might have cost them their power.', page: 387 }
    ] },
    { id: 'ele', name: 'The Elephant', gone: 'The elephant bolts!', topic: 'Babur in India, 1526', attack: 'The elephant is about to rear up', qs: [
      { q: 'Who won the Battle of Panipat in 1526?', a: 'Babur', w: ['Mehmed II', 'Marco Polo', 'Ivan the Terrible'], h: ['Ibrahim Lodi', 'Akbar', 'Humayan'], why: 'Babur beat the Lodi army and took Delhi.', page: 378 },
      { q: 'What led the Lodi army\'s charge?', a: 'More than 1,000 war elephants', w: ['More than 1,000 camels', 'A fleet of more than 1,000 ships', 'A pack of tigers'], h: ['More than 1,000 cannons', 'A corps of musketeers', 'Row after row of armored horses'], why: 'Over a thousand war elephants led the charge.', page: 378 },
      { q: 'What did the cannon do to the elephants?', a: 'Made them panic and run', w: ['Put every one of them to sleep', 'Made them join Babur', 'Nothing at all'], h: ['Made them charge faster', 'Trapped them at the river', 'Turned them against Babur'], why: 'They fled and trampled the Lodi soldiers behind them.', page: 378 },
      { q: 'How big was Babur\'s army next to the Lodi army?', a: 'Outnumbered 10 to 1', w: ['Ten times bigger', 'Exactly the same size', 'He fought all alone'], h: ['Outnumbered 2 to 1', 'Slightly bigger', 'Twice as big'], why: 'His men were outnumbered 10 to 1.', page: 378 },
      { q: 'Which empire did Babur start?', a: 'The Mughal Empire', w: ['The Roman Empire', 'The Inca Empire', 'The Russian Empire'], h: ['The Safavid Empire', 'The Delhi sultanate', 'The Ottoman Empire'], why: 'He founded the Mughal dynasty in India.', page: 379 },
      { q: 'How did Babur\'s men hold their cannon together?', a: 'Leather strips', w: ['Glue', 'Thick spider silk', 'Gold wire'], h: ['Iron chains', 'Wooden beams', 'Thick hemp ropes'], why: 'They lashed the cannon together with leather strips.', page: 378 },
      { q: 'What did the Lodi army seem to be short of?', a: 'Cannons and muskets', w: ['Elephants', 'Soldiers', 'Food for all their tigers'], h: ['Elephants and riders', 'Foot soldiers', 'Commanders'], why: 'They seem to have had few guns.', page: 378 }
    ] }
  ],
  core: { name: 'The Great Bombard', topic: 'Put it together', qs: [
    { q: 'What do Constantinople and Panipat have in common?', a: 'Cannon decided both', w: ['Elephants decided both', 'Both were fought at sea', 'Both were fought in China'], h: ['Janissaries fought in both', 'Mehmed II led both', 'The bigger army lost both'], why: 'Cannon broke the walls, and later the elephant charge.', page: 378 },
    { q: 'Which order is right?', a: 'Constantinople, Chaldiran, Panipat', w: ['Panipat, Chaldiran, Constantinople', 'Chaldiran, Panipat, Constantinople', 'Panipat, Constantinople, Chaldiran'], h: ['Constantinople, Panipat, Chaldiran', 'Chaldiran, Constantinople, Panipat', 'Panipat, Constantinople, Chaldiran'], why: 'They came in 1453, 1514 and 1526.', page: 390 },
    { q: 'Why did the Safavids lose at Chaldiran in 1514?', a: 'Cavalry charged against cannon', w: ['Their ships all sank', 'They forgot the date', 'All of their elephants fell asleep'], h: ['Their own Janissaries changed sides', 'Their siege guns burst', 'They were cut off by Babur'], why: 'Isma\'il\'s cavalry was no match for guns.', page: 390 },
    { q: 'What did all three Muslim empires rely on?', a: 'Cannons and muskets', w: ['Submarines', 'War elephants only', 'Castles in the clouds'], h: ['Strong navies', 'Janissary troops', 'Help from the Portuguese'], why: 'All three depended on cannon and, more and more, muskets.', page: 379 },
    { q: 'How did huge siege guns later hurt the Ottomans?', a: 'Rivals had moved on to light guns', w: ['The guns melted in the sun', 'The guns were stolen by the Aztecs', 'They ran out of stone'], h: ['Rivals built taller walls', 'Rivals went back to using cavalry', 'The Safavids copied them'], why: 'Europe\'s light field artillery left them behind.', page: 387 },
    { q: 'Why were the Janissaries both good and bad for the empire?', a: 'They won wars, then blocked change', w: ['They cooked well but ate a lot', 'They sang well but too loudly', 'They built many ships, then sank them'], h: ['They paid taxes, then stopped', 'They lost wars but built mosques', 'They helped trade, then ended it'], why: 'Their guns built the empire, but they fought new ideas.', page: 387 },
    { q: 'The founders of all three empires came from which people?', a: 'Turkic speakers of Central Asia', w: ['Vikings of Norway', 'Sailors of Portugal', 'Farmers of Peru'], h: ['Arab traders of Mecca', 'Persian scholars of Isfahan', 'Mongol princes of China'], why: 'All three began with Turkic-speaking warriors from Central Asia.', page: 379 }
  ] }
};
