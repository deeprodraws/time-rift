// Dig Buddies: the little creature that rides the disc in The Descent. You start
// with the mole, and every day you finish Today's Dive counts toward the next one.
// Missing a day loses nothing. They are only for looks.
//
// Engine-free. `saved` is what DescentScene keeps in localStorage.
// The pictures: assets/people/buddies.png, built by tools/build_buddies.py.

// In the order of the picture's columns.
export const BUDDIES = [
  { id: 'mole', name: 'Mole', days: 0 },
  { id: 'scarab', name: 'Scarab', days: 3 },
  { id: 'cat', name: 'Temple Cat', days: 7 },
  { id: 'camel', name: 'Little Camel', days: 12 },
  { id: 'soldier', name: 'Clay Soldier', days: 20 },
  { id: 'parrot', name: "Ship's Parrot", days: 30 },
  { id: 'owl', name: 'Clockwork Owl', days: 45 },
  { id: 'dragon', name: 'Rift Dragon', days: 60 }
];

export const SHEET = { key: 'buddies', file: 'assets/people/buddies.png', size: 64, feet: 62 / 64 };
export const frameOf = (b, cheer = false, gold = false) => BUDDIES.indexOf(b) + BUDDIES.length * ((cheer ? 1 : 0) + (gold ? 2 : 0));

// Days Today's Dive was finished. Saves from before the buddies only know the last one.
export const daysOf = saved => saved.days ?? (saved.day ? 1 : 0);
export const has = (saved, b) => daysOf(saved) >= b.days;
export const buddyOf = saved => BUDDIES.find(b => b.id === saved.buddy && has(saved, b)) || BUDDIES[0];

// The save after today's first finished dive, and the buddy that day brought, if any.
export function addDay(saved) {
  const days = daysOf(saved) + 1;
  return { days, won: BUDDIES.find(b => b.days === days) || null };
}
