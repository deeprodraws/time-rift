// Chapter 3 learning minigames. Facts from D's textbook (Stearns ch 3), OCR at
// /mnt/project-files/time-rift/ch3/chapter3-ocr.txt (page markers like p-08).

export const LEARN = {
  // The catapult at the Khwarazm gate tower. The textbook (p-16) says some
  // Mongol strengths were the nomads' own and others, like siege engines and
  // gunpowder, were borrowed from settled peoples. Each right sort is a stone
  // that hits the tower.
  catapult: {
    mode: 'sort', party: 'siege',
    goal: 'Steppe skill or borrowed? Right ones hit the tower',
    bins: ['Mongol steppe skills', 'Taken from conquered'],
    count: 10,
    items: [
      // p-06: powerful short bows, the most devastating Mongol weapon
      { t: 'Powerful short bows', b: 0, why: 'Short bows were the deadliest Mongol weapon and could hit targets 350 yards away.' },
      // p-06: firing a quiver without breaking the horse's stride
      { t: 'Shooting without breaking stride', b: 0, why: 'A Mongol rider could empty a quiver at a gallop, even ducking under his pony.' },
      // p-06: trained from youth to ride, hunt and fight
      { t: 'Boys trained to ride, hunt and fight', b: 0, why: 'Steppe life trained Mongol boys from youth to ride, hunt and fight.' },
      // p-06: armies were entirely cavalry and moved fast
      { t: 'All-cavalry armies that move fast', b: 0, why: 'Mongol armies were all cavalry, so they moved fast enough to scare enemies.' },
      // p-07: scouts with flags and signal fires
      { t: 'Scouts with flags and signal fires', b: 0, why: 'Light Mongol scouts rode ahead and used flags and signal fires to report.' },
      // p-07: bandaged messengers who stayed in the saddle for days
      { t: 'Bandaged messengers riding for days', b: 0, why: 'Mongol messengers were bandaged tight so they could ride for days, swapping horses.' },
      // p-16: the stirrup and harnesses were devised by the nomads themselves
      { t: 'The stirrup and horse harnesses', b: 0, why: 'The textbook says nomads devised the stirrup and harnesses themselves.' },
      // p-11: Mongols preferred winter, frozen ground and frozen rivers
      { t: 'Attacking in winter on frozen ground', b: 0, why: 'Frozen ground gave Mongol horses good footing, so they liked to attack in winter.' },
      // p-08: catapults built with captured Chinese artisans
      { t: 'Catapults hurling explosive balls', b: 1, why: 'Captured Chinese artisans helped the Mongols build catapults for walled cities.' },
      // p-08: battering rams from the same siege arsenal
      { t: 'Battering rams against walls', b: 1, why: 'Chinese walls stopped the Mongols at first, so captured artisans helped build rams.' },
      // p-08: bamboo rockets that spread fire and fear
      { t: 'Bamboo rockets spreading fire', b: 1, why: 'Bamboo rockets came from the siege arsenal built with captured Chinese experts.' },
      // p-09: Muslim engineers advised on siege weapons at Karakorum
      { t: 'Muslim engineers with siege plans', b: 1, why: 'At Karakorum, Chinggis Khan asked Muslim engineers how to build siege weapons.' },
      // p-16: gunpowder borrowed from settled peoples
      { t: 'Gunpowder projectiles', b: 1, why: 'Gunpowder was borrowed from settled peoples and fitted to the nomad way of fighting.' },
      // p-09: Turkic horsemen added after the Khwarazm conquest
      { t: 'Tens of thousands of Turkic riders', b: 1, why: 'Beating Khwarazm let Chinggis Khan bring tens of thousands of Turkic horsemen in.' },
      // p-09: Confucian scholars advised on how to rule China
      { t: 'Confucian advice on ruling China', b: 1, why: 'Chinggis Khan asked Confucian scholars at Karakorum how to rule China.' },
      // p-08: famous scholars spared and used as advisors
      { t: 'Scholars spared to serve as advisors', b: 1, why: 'Even when sacking a town, the Mongols often spared famous scholars to advise them.' },
    ],
    learn: [
      'Steppe life gave the Mongols fast riders, deadly bows and tight discipline',
      'Walled cities stopped them until Chinese and Muslim experts built siege weapons',
      'The Mongols won by adapting, taking useful skills from the peoples they beat',
    ],
  },
};
