// The nine AP World units, as the arena lists them.
export const UNITS = [
  { n: 1, name: 'The Global\nTapestry', color: '#c98a4a' },
  { n: 2, name: 'Networks of\nExchange', color: '#2fa6a0' },
  { n: 3, name: 'Land-Based\nEmpires', color: '#d8a020' },
  { n: 4, name: 'Transoceanic\nInterconnections', color: '#5a80e0' },
  { n: 5, name: 'Revolutions', color: '#c8465a' },
  { n: 6, name: 'Consequences of\nIndustrialization', color: '#d9722e' },
  { n: 7, name: 'Global\nConflict', color: '#7a9a3a' },
  { n: 8, name: 'Cold War and\nDecolonization', color: '#8a6ad0' },
  { n: 9, name: 'Globalization', color: '#2faa90' }
];

// The textbook chapters of a unit. Unit 9 takes everything after 24.
export const chaptersOf = n => (n === 9 ? [25, 26, 27, 28, 29, 30] : [n * 3 - 2, n * 3 - 1, n * 3]);
