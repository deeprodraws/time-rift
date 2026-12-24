// Chapter 14 learning minigames. Facts from D's textbook (Stearns ch 14, The Rise of Russia),
// OCR at /mnt/project-files/time-rift/ch14/chapter14-text.txt
export const LEARN = {
  // The Italian architect in Ivan III's Moscow. Build the history up dome by dome:
  // rebuild each chain of Russia's rise in the right order.
  domes: {
    mode: "order",
    goal: "Rebuild each chain of Russia's rise in order",
    time: 7,
    chains: [
      {
        title: "Moscow breaks free and grows",
        after: "From Mongol tax collectors to a new dynasty that ruled until 1917.",
        steps: [
          // p-03: Moscow princes first gained experience as tax collectors for the Mongols
          { t: "Moscow collects Mongol taxes", why: "Moscow's princes first learned to govern as tax collectors for the Mongols." },
          // p-03: Ivan III organized a strong army, a lasting military emphasis
          { t: "Ivan III builds a strong army", why: "Ivan the Great built a strong army, giving Russia a long military focus." },
          // p-03: Moscow freed from any payment to the Mongols
          { t: "Moscow stops paying Mongols", why: "Under Ivan III, Moscow was freed from any payment to the Mongols." },
          // p-04: Ivan IV killed or exiled many boyars he suspected of conspiracy
          { t: "Ivan IV crushes the boyars", why: "Ivan the Terrible killed or exiled many boyars he suspected of plotting." },
          // p-07: Ivan IV died without an heir, nobles competed, Sweden and Poland attacked
          { t: "Time of Troubles", why: "Ivan IV died with no heir, so nobles fought for power and Sweden and Poland attacked." },
          // p-07: an assembly of boyars chose a Romanov as tsar
          { t: "Boyars choose a Romanov", why: "An assembly of boyars picked a Romanov as tsar, ending the Troubles." },
        ],
      },
      {
        title: "How serfdom tightened",
        after: "Russian serfdom came very close to outright slavery.",
        steps: [
          // p-14: fear of the Mongols made peasants rely on landlord protection
          { t: "Peasants lean on landlords", why: "Fear of the Mongols made once-free peasants rely on landlords for protection." },
          // p-14: after the Tatars left, peasants in debt accepted servile status
          { t: "Debt makes peasants serfs", why: "After the Tatars were expelled, peasants who could not repay debts became serfs." },
          // p-14: an act fixed the hereditary status of the serfs
          { t: "Serfdom made hereditary", why: "A law made serf status hereditary, so children born serfs could not escape it." },
          // p-07: Stepan Razin's great serf revolt was put down by tsarist troops
          { t: "Razin's serf revolt crushed", why: "Stepan Razin's revolt declared freedom from landlords, but troops put it down." },
          // p-14: whole villages sold as manufacturing labor, encouraged by Peter the Great
          { t: "Villages sold to factories", why: "Peter the Great encouraged selling whole serf villages as factory labor." },
          // p-14: a law let landlords harshly punish serfs convicted of crimes or rebellion
          { t: "Law lets lords punish serfs", why: "Under Catherine, a law let landlords harshly punish serfs for crimes or revolt." },
        ],
      },
      {
        title: "Peter turns Russia toward the West",
        after: "St. Petersburg became Russia's window on the West.",
        steps: [
          // p-07: early setbacks in wars with Sweden convinced Peter new departures were needed
          { t: "Early losses to Sweden", why: "Early defeats by Sweden convinced Peter that Russia needed new methods." },
          // p-08: traveled the West incognito, worked as a ship's carpenter in Holland
          { t: "Peter goes West in disguise", why: "Peter toured the West in disguise and worked as a ship's carpenter in Holland." },
          // p-08: brought scores of Western artisans back with him
          { t: "Western artisans come home", why: "Peter brought scores of Western artisans back with him to Russia." },
          // p-09: warred with Sweden and gained the eastern coast of the Baltic
          { t: "Russia wins the Baltic coast", why: "War with Sweden won Russia land on the Baltic and a mostly ice-free port." },
          // p-09: moved his capital from Moscow to a new Baltic city, St. Petersburg
          { t: "New capital, St. Petersburg", why: "Peter moved the capital from Moscow to his new Baltic city, St. Petersburg." },
        ],
      },
      {
        title: "Catherine the Great takes charge",
        after: "Catherine liked Western art and ideas, but not Western politics.",
        steps: [
          // p-11: Peter's death was followed by decades of weak rule guided by army officers
          { t: "Weak rulers after Peter", why: "After Peter died, army officers propped up several weak rulers for decades." },
          // p-12: officers of the palace guard installed Catherine as empress
          { t: "Guards make Catherine empress", why: "Palace guard officers put the German-born Catherine on the throne." },
          // p-09 and p-12: her Instruction borrowed Western ideas but said the ruler is absolute
          { t: "Catherine's Instruction", why: "Her Instruction borrowed Western ideas but still said the ruler must be absolute." },
          // p-12: she crushed Pugachev's revolt and used it to extend central power
          { t: "Pugachev's revolt crushed", why: "Catherine crushed Pugachev's peasant revolt and used it to grow central power." },
          // p-12: when the French Revolution broke out she closed Russia to liberal writing
          { t: "French Revolution begins", why: "When the French Revolution broke out, Catherine shut out liberal Western writing." },
        ],
      },
    ],
    learn: [
      "Moscow led Russia's escape from the Mongols, then tsars kept expanding",
      "Serfdom got harsher for centuries while it eased in Western Europe",
      "Peter and Catherine copied the West selectively, to make the tsar stronger",
    ],
  },

  // Peter the Great's barber. Peter trims the nobles and leaves the peasants alone.
  // Sort each thing: did Peter Westernize it, or did it stay the old Russian way?
  beards: {
    party: 'snow',
    mode: "sort",
    goal: "Did Peter Westernize it, or did it stay the same?",
    bins: ["Peter Westernized it", "Kept the old way"],
    count: 10,
    items: [
      // p-11: Peter required male nobles to shave off their beards
      { t: "Noblemen's long beards", b: 0, why: "Peter made male nobles shave off their beards." },
      // p-11: in ceremonies he cut off the long Mongol-type sleeves of the boyars
      { t: "Boyars' long Mongol-style sleeves", b: 0, why: "Peter cut off the boyars' long Mongol-type sleeves in public ceremonies." },
      // p-11: nobles had to wear Western clothes
      { t: "What nobles wore", b: 0, why: "Male nobles had to wear Western clothes." },
      // p-10: Peter abolished the custom of the bride's father passing a whip to the groom
      { t: "Upper-class wedding whip custom", b: 0, why: "Peter banned the custom of the bride's father handing the groom a whip." },
      // p-09: he completely eliminated the old noble councils
      { t: "The old noble councils", b: 0, why: "Peter wiped out the old noble councils and used advisors he controlled." },
      // p-09 document: noble children must learn math and geometry or they cannot marry
      { t: "Math for noble children", b: 0, why: "Noble children had to learn math and geometry, or they could not marry." },
      // p-09: with Western advisors he created the first Russian navy
      { t: "A navy for Russia", b: 0, why: "With Western advisors, Peter created Russia's first navy." },
      // p-11: ballet was imported and became a Russian specialty
      { t: "Court entertainment like ballet", b: 0, why: "Ballet was imported from the West and became a Russian specialty." },
      // p-11: Peter did not try to touch the ordinary people of Russia
      { t: "Peasants' beards and customs", b: 1, why: "Only the upper class changed. Peter did not try to touch ordinary Russians." },
      // p-10: he made no move to change gender relations among the peasants
      { t: "Peasant family and gender roles", b: 1, why: "Peter made no move to change gender relations among the peasant masses." },
      // p-11: he did not seriously restrict the power of the aristocrats
      { t: "The aristocrats' power", b: 1, why: "Peter did not seriously restrict the power of the aristocrats." },
      // p-11: new manufacturing used heavily coerced serf labor, not wage labor
      { t: "Who worked in the factories", b: 1, why: "Factories used coerced serf labor, not the wage labor spreading in the West." },
      // p-08 and p-11: no interest in parliaments, Westernization was meant to strengthen autocracy
      { t: "The tsar's absolute rule", b: 1, why: "Peter ignored Western parliaments. His changes were meant to boost autocracy." },
      // p-11: a big business class would have angered the aristocracy
      { t: "Size of the merchant class", b: 1, why: "Peter avoided a big business class, which would have angered the aristocrats." },
      // p-09: Peter's reforms changed the economy without urbanizing extensively
      { t: "How many Russians lived in cities", b: 1, why: "Peter changed the economy without building many cities. Russia stayed rural." },
      // p-11: no interest in building a worldwide export economy like the West's
      { t: "Russia's role in world trade", b: 1, why: "Peter wanted industry for the army, not a worldwide export economy." },
    ],
    learn: [
      "Peter copied the West to make Russia's army and state stronger",
      "His changes were selective and reached only the upper class",
      "Serfdom, autocracy and peasant life stayed the old Russian way",
    ],
  },
};
