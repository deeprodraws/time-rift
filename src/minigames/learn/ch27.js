// Chapter 27 learning minigames. Every fact is from the owner's textbook (Stearns, World
// Civilizations, chapter 27: Latin America: Revolution and Reaction into the Twenty-First
// Century). Each comment names the section it comes from.
// The other four games of this chapter are in src/chapters/ch27/games.js.
export const LEARN = {
  // President Arbenz by the coast road. Guatemala from 1944 to 1954. (27.2.1)
  reform: {
    mode: 'decide',
    goal: 'Lead Guatemala\'s reform. Do not let any meter run out',
    keepOrder: true,
    count: 5,
    meters: [
      { name: 'Farmers', start: 4 },
      { name: 'Nation', start: 5 },
      { name: 'U.S. patience', start: 9 },
    ],
    rounds: [
      {
        q: 'In 1944 workers and the middle class elect a reformer. What does he start?',
        opts: [
          { t: 'Land reform and better rights for workers', fx: [2, 1, -1], best: true,
            why: 'Arevalo\'s "spiritual socialism" brought land reform and better conditions for workers.' },
          { t: 'Give the big coffee estates even more land', fx: [-2, -1, 0],
            why: 'Land and wealth were already very unequal. Arevalo pushed the other way.' },
          { t: 'Leave foreign companies alone', fx: [0, -2, 1],
            why: 'His strong nationalism set him against foreign firms like United Fruit.' },
        ],
      },
      {
        q: 'In 1951 Colonel Arbenz wins a free election. How far does he go?',
        opts: [
          { t: 'Improve or take over transport and power', fx: [1, 2, -1], best: true,
            why: 'Arbenz planned to improve or nationalize transport and the hydroelectric system.' },
          { t: 'Slow the reforms to calm the big landowners', fx: [-2, -1, 0],
            why: 'Arbenz was more radical than Arevalo, not less.' },
          { t: 'Let United Fruit run the railways', fx: [0, -2, 0],
            why: 'His program was nationalist. He meant to control the economy at home.' },
        ],
      },
      {
        q: 'Big estates hold huge lands that nobody farms. What do you do?',
        opts: [
          { t: 'Take the unused land for the landless', fx: [3, 1, -2], best: true,
            why: 'In 1953 Arbenz moved to take unused land on large estates, almost half a million acres of it from United Fruit.' },
          { t: 'Leave the estates as they are', fx: [-3, -1, 0],
            why: 'Land was shared very unequally. Unused estate land was the heart of the reform.' },
          { t: 'Pay the owners in full for every field first', fx: [-1, 0, 0],
            why: 'Arbenz took unused land, and the large landowners opposed him.' },
        ],
      },
      {
        q: 'Washington fears communism and squeezes Guatemala. Who backs you?',
        opts: [
          { t: 'The Latin American left and socialist bloc', fx: [0, 1, -2], best: true,
            why: 'As the U.S. imposed restrictions, the left in Latin America and the socialist bloc rallied to Arbenz.' },
          { t: 'The big landowners and the rich coffee planters', fx: [0, -2, 0],
            why: 'The large landowners opposed the land seizures from the start.' },
          { t: 'The United Fruit Company', fx: [0, -2, 0],
            why: 'United Fruit pressed the U.S. government to act against the reform.' },
        ],
      },
      {
        q: 'In 1954 a force organized with CIA help invades. What follows?',
        opts: [
          { t: 'Arbenz falls and the reform is undone', fx: [-3, -2, 0], best: true,
            why: 'The new pro-American regime turned back the land reform and settled with United Fruit.' },
          { t: 'Arbenz beats the invaders and the reform spreads', fx: [-3, -2, 0],
            why: 'The Arbenz government fell. Foreign intervention ended the experiment.' },
          { t: 'Free elections follow at once', fx: [-3, -2, 0],
            why: 'Military governments followed, with violence and harsh repression.' },
        ],
      },
    ],
    learn: [
      'Guatemala\'s reformers took unused estate land for landless farmers',
      'United Fruit and the U.S. called it communist and fought the reform',
      'A CIA-backed invasion toppled Arbenz in 1954 and the reform was undone',
    ],
  },

  // Che Guevara in the hills of Cuba. (27.2.2)
  barbudos: {
    mode: 'order',
    goal: 'Put each chain in order, cause first',
    rounds: 2,
    chains: [
      {
        title: 'From the hills to Havana',
        steps: [
          { t: 'Batista returns as a dictator', why: 'When Batista came back in 1952, little of the reformer was left.' },
          { t: 'Castro attacks an army barracks', why: 'On July 26 Castro and a few followers attacked barracks and failed.' },
          { t: 'Exile in Mexico with Che Guevara', why: 'Released from prison, Castro gathered a small force in Mexico with Che.' },
          { t: 'The rebels land and hide in the mountains', why: 'They landed in Cuba and slowly gathered strength in the mountains.' },
          { t: 'The barbudos take Havana', why: 'Batista fled, and the bearded rebels took Havana to wild joy.' },
        ],
      },
      {
        title: 'Cuba turns to the Soviet Union',
        steps: [
          { t: 'Foreign property is taken over', why: 'Castro expropriated foreign property and collectivized farms.' },
          { t: 'The U.S. breaks off relations', why: 'Relations with the United States were broken off.' },
          { t: 'Exiles invade with U.S. support', why: 'A U.S.-sponsored invasion by Cuban exiles ended in disaster.' },
          { t: 'Cuba leans on Soviet money and arms', why: 'Cuba came to depend on Soviet support to survive U.S. hostility.' },
          { t: 'Soviet missiles spark a crisis', why: 'Soviet nuclear missiles in Cuba led to a superpower showdown.' },
        ],
      },
    ],
    learn: [
      'Castro\'s 26th of July Movement fought from the mountains with Che Guevara',
      'The barbudos took Havana when the dictator Batista fled',
      'Cuba became socialist, broke with the U.S. and leaned on the Soviet Union',
    ],
  },

  // The reporter in Santiago. Who ruled how across Latin America. (27.1, 27.3)
  regimes: {
    mode: 'match',
    goal: 'Match each leader or group to how they ruled',
    left: 'Leader or group',
    right: 'How they ruled',
    count: 5,
    rounds: 2,
    pairs: [
      { a: 'Juan Peron', b: 'Populism and repression', why: 'Peron won Argentina\'s workers with populism, and crushed opponents.' },
      { a: 'Getulio Vargas', b: 'State took over the oil', why: 'Back in power in Brazil, his populist nationalism took over petroleum.' },
      { a: 'The PRI', b: 'One party ruled Mexico', why: 'The Party of the Institutionalized Revolution held Mexico for decades.' },
      { a: 'Augusto Pinochet', b: 'Military rule in Chile', why: 'He led almost two decades of repression after the coup.' },
      { a: 'Fidel Castro', b: 'Centralized socialism', why: 'He built a socialist economy and stifled the press.' },
      { a: 'Salvador Allende', b: 'Socialism by the constitution', why: 'He pushed reforms but insisted on keeping to the constitution.' },
      { a: 'Argentina\'s generals', b: 'Lost the Falklands war', why: 'They fought Britain to win support, lost and were discredited.' },
      { a: 'The Sandinistas', b: 'Socialist revolution, Nicaragua', why: 'They carried out a socialist revolution in Nicaragua in the 1980s.' },
      { a: 'Hugo Chavez', b: 'Rejected Washington\'s plans', why: 'Venezuela\'s populist leader turned away from U.S. economic plans.' },
      { a: 'Lula', b: 'Workers Party president', why: 'Brazil\'s Lula led the PT and cut social inequality.' },
    ],
    learn: [
      'Populists like Peron and Vargas brought workers into politics',
      'Generals ruled much of South America, then handed power back from the 1980s',
      'By the 2000s elected leaders, some on the left, governed most countries',
    ],
  },

  // The drummer in the favela. Popular culture, writing and faith. (27.4.3, 27.3.1)
  culture: {
    mode: 'lanes',
    goal: 'Change lanes and catch only what fits the call',
    rider: 'Drummer',
    riderColor: 0xc4572e,
    waves: 3,
    perWave: 6,
    speed: 60,
    cats: [
      { name: 'Music', items: [
        { t: 'Tango', why: 'The tango began in the working districts of Buenos Aires.' },
        { t: 'Samba', why: 'The samba is Brazilian music with African roots.' },
        { t: 'Salsa', why: 'Caribbean salsa has spread around the world.' },
        { t: 'Hip-hop blends', why: 'Musicians join traditional sounds to hip-hop.' },
        { t: 'Music hall dances', why: 'The tango started in the music halls of Buenos Aires.' },
      ] },
      { name: 'Writing', items: [
        { t: 'Magical realism', why: 'Novels of the 1960s mixed the political with the fantastic.' },
        { t: 'Garcia Marquez', why: 'The Colombian wrote One Hundred Years of Solitude.' },
        { t: 'Jorge Luis Borges', why: 'The Argentine writer won acclaim worldwide.' },
        { t: 'Pablo Neruda', why: 'The Chilean poet attacked United Fruit in a poem.' },
        { t: 'Testimonial books', why: 'They mix life story and fiction to show real life.' },
      ] },
      { name: 'Faith', items: [
        { t: 'Liberation theology', why: 'It joined Catholic faith with work for the poor.' },
        { t: 'Oscar Romero', why: 'The Salvadoran archbishop was killed for speaking out.' },
        { t: 'Protestant churches', why: 'Protestant churches have made major gains.' },
        { t: 'Catholic majority', why: 'Most Latin Americans are still Catholic.' },
        { t: 'Helder da Camara', why: 'The Brazilian archbishop called for Christian justice.' },
      ] },
    ],
    learn: [
      'Tango, samba and salsa spread from Latin America around the world',
      'Writers like Garcia Marquez used magical realism to tell Latin America\'s story',
      'Most people stayed Catholic, while Protestant churches grew fast',
    ],
  },
};
