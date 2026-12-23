// Which ground counts as a road in each area, and which ride you can find there.

// Map letters that are roads. Most chapters: dirt path and paving. Chapters 22 to 30
// give their letters their own meaning in each area (see GROUND in their world.js).
const USUAL = ',_';
const ROADS = {
  22: { sarajevo: ',:', front: ',v', home: ',_', paris: ',_', bombay: ',:', cairo: ',_' },
  23: { jazz: ':', mexico: ',', russia: ',r', china: ',=', crash: ':', posters: '.' },
  24: { london: ':', stalingrad: ',', pacific: ',_v', yalta: ',_', delhi: ',_', accra: ',_' },
  25: { kerala: ',d', halls: ':', port: '.', seattle: ',_', rising: '_', sky: ',' },
  26: { ruins: ',', berlin: ',:', boom: '_:', protest: '_,', wall: ',:', moscow: ',_' },
  27: { plaza: ',=', coast: ',', cuba: ',', santiago: ',', favela: ',_' },
  28: { delhi: ':,', megacity: ':', accra: '.', cairo: '.', tehran: ':', southafrica: '.' },
  29: { tokyo: ':,', quemoy: ',', shipyard: '_', commune: ',', beijing: ',', vietnam: ',' },
  30: { summit: ',=', berlin: ',_', moscow: ',', guatemala: ',', newyork: ',_' }
};

// The ride waiting in each area.
const all = (kind, ...ids) => Object.fromEntries(ids.map(id => [id, kind]));
const RIDES = {
  2: { mali: 'camel' },
  7: { timbuktu: 'camel' },
  16: all('horse', 'calicut', 'beijing', 'nagasaki'),
  17: { ...all('horse', 'paris', 'mill'), ...all('bicycle', 'berlin', 'london', 'sydney', 'station') },
  18: all('horse', 'batavia', 'plassey', 'calcutta', 'delhi', 'natal', 'honolulu'),
  19: all('horse', 'hidalgo', 'andes', 'mexico', 'buenosaires', 'rio', 'panama'),
  20: { ...all('horse', 'istanbul', 'canton', 'beijing'), istanbul08: 'bicycle', ...all('camel', 'cairo', 'sudan') },
  21: { ...all('horse', 'crimea', 'village', 'edo'), petersburg: 'bicycle', tokyo: 'rickshaw' },
  22: { ...all('bicycle', 'sarajevo', 'front', 'home', 'paris', 'bombay'), cairo: 'camel' },
  23: { ...all('horse', 'mexico', 'russia'), china: 'rickshaw', ...all('bicycle', 'jazz', 'crash', 'posters') },
  24: { ...all('bicycle', 'london', 'pacific', 'yalta', 'delhi', 'accra'), stalingrad: 'horse' },
  25: { ...all('scooter', 'kerala', 'rising'), ...all('bicycle', 'port', 'seattle', 'sky') },
  26: { ...all('bicycle', 'ruins', 'berlin', 'wall', 'moscow'), ...all('scooter', 'boom', 'protest') },
  27: { ...all('scooter', 'plaza', 'santiago', 'favela'), ...all('horse', 'coast', 'cuba') },
  28: { ...all('scooter', 'delhi', 'megacity', 'tehran'), cairo: 'camel', ...all('bicycle', 'accra', 'southafrica') },
  29: all('bicycle', 'tokyo', 'quemoy', 'shipyard', 'commune', 'beijing', 'vietnam'),
  30: { ...all('bicycle', 'summit', 'berlin', 'moscow', 'newyork'), guatemala: 'scooter' }
};

export const RIDE_INFO = {
  horse: { name: 'Horse', speed: 1.6, text: 'A saddled horse! Before railways and motor cars, a good horse was the fastest way to travel over land.' },
  camel: { name: 'Camel', speed: 1.6, text: 'A saddled camel! Camels can go for days without water, so caravans used them to cross the Sahara for many centuries.' },
  rickshaw: { name: 'Rickshaw', speed: 1.5, text: 'A rickshaw! They appeared in Japan around 1869 and spread to cities across Asia. Pulling one was hard work for low pay.' },
  bicycle: { name: 'Bicycle', speed: 1.65, text: 'A bicycle! The safety bicycle of the 1880s had two equal wheels and a chain. It gave ordinary people a cheap way to travel.' },
  scooter: { name: 'Motor scooter', speed: 1.75, text: 'A motor scooter! After World War II, cheap scooters put millions of people on the road.' }
};

const chapterNo = S => Number((/^ch(\d+)-/.exec(S.cfg.chapter.id) || [])[1]) || 0;

export function roadsIn(S) {
  const set = ROADS[chapterNo(S)];
  return S.indoor ? '' : (set && set[S.state.area]) || USUAL;
}
export function rideIn(S) {
  if (S.indoor || S.cfg.chapter.id === 'ch15-muslim-empires') return null;
  const set = RIDES[chapterNo(S)];
  return (set && set[S.state.area]) || null;
}

// Jobs against a clock, or past a guard, are balanced for walking speed. While one is
// running there is no dash, no ride and no warping. Each chapter keeps its own state.
export function onTheClock(S) {
  const f = S.state.flags;
  if (S.timer) return true;                                                              // chapter 3
  if (S.raiders && S.ok('raid_on') && S.raiders.length) return true;                     // chapter 1: raiders
  if (f.carrying && f.carryItem === 'ice' && S.c15) return true;                         // melting ices
  if (S.c7 && (S.c7.load || S.c7.race)) return true;                                     // Kilwa's wind, the horse race
  if (S.c8 && S.c8.canoe) return true;                                                   // in a canoe
  if (f.msg_carry && S.c13 && S.state.area === 'kongo') return true;                     // past the guards
  for (const st of [S.c6, S.c11]) {
    const ch = st && st.c && st.c.chaser;
    if (ch && f.carrying && f.carryItem === ch.item) return true;                        // the greedy clothier
  }
  for (const st of [S.c23, S.c28]) if (st && (st.coops || []).some(c => c.wedge > 0)) return true;
  if (S.c25 && Object.values(S.c25.missions || {}).some(j => Object.keys(j.latch).length)) return true;
  if (S.c26 && S.c26.mv && (S.c26.mv.land > 0 || (S.c26.mv.hold > 0 && S.c26.mv.hold !== Infinity))) return true;
  return false;
}
