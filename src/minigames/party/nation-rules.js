// The rules of Run the Country, without any pictures, so that a test can play a thousand governments in a second
// (tools/shots/nationsim.mjs).
//
// You lead Ghana from 1957. Money comes once a year, nearly all of it from cocoa, and the price of cocoa falls.
// People trust you for what you build, and expect a little more each year. Rivals speak against you when trust is
// low. The police can make them vanish for one coin: from then on nobody tells you what the people think, there
// is no vote, and the soldiers begin to talk among themselves.
export const FIRST = 1957, LAST = 1965, VOTES = [1960, 1965], NEED = 5, COUP = 5;
export const PRICE = { 1957: 2, 1958: 2, 1959: 1.75, 1960: 1.25, 1961: 1, 1962: 1, 1963: 0.75, 1964: 0.75, 1965: 0.75 };
const LEND = 6, OWE = 2, OWEFOR = 4, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Nation {
  constructor() {
    Object.assign(this, { year: FIRST, coins: 0, trust: 6, army: 0, farms: 4, school: 0, clinic: 0, factory: 0, still: false, statue: 0, banned: false, everBanned: false, owe: 0, lent: false, heard: false, strike: false, end: null, put: {}, votes: 0 });
    this.coins = this.cocoa();
  }
  cocoa() { return Math.floor(this.farms * PRICE[this.year] * (this.strike ? 0.5 : 1)); }
  wages() { return this.school + this.clinic; }                                // teachers and doctors, one coin a year for each building
  works() { return this.factory * 2 - (this.still ? 2 : 0); }

  // What a coin can do at each place: { cost, say, get } or { no: why nothing can be bought here }.
  offer(site) {
    const n = this;
    if (site === 'school') return n.school < 3 ? { cost: [3, 4, 5][n.school], say: ['Build a school', 'Make the school bigger', 'Add a high school'][n.school], get: 'trust +2, then 1 coin a year for wages' } : { no: 'Full of children. Nothing left to build' };
    if (site === 'clinic') return n.clinic < 2 ? { cost: [3, 4][n.clinic], say: ['Build a clinic', 'Turn it into a hospital'][n.clinic], get: 'trust +2, then 1 coin a year for wages' } : { no: 'Doctors are at work. Nothing left to build' };
    if (site === 'factory') {
      if (n.still) return { cost: 1, say: 'Buy missing supplies', get: 'the factory runs again' };
      return n.factory < 2 ? { cost: [5, 6][n.factory], say: ['Build a factory', 'Build a second factory'][n.factory], get: '2 coins every year, trust +1' } : { no: 'Both factories are busy' };
    }
    if (site === 'farm') return n.farms < 6 ? { cost: 4, say: 'Plant more cocoa', get: `${this.gain()} more every year, at today's price` } : { no: 'No land left for cocoa' };
    if (site === 'market') {
      if (n.owe) return { no: `You pay the lender ${OWE} coins a year until ${n.year + n.owe}` };
      if (n.lent) return { no: 'You have paid the lender back' };
      return n.year >= 1959 ? { cost: 0, say: `Borrow ${LEND} coins`, get: `pay back ${OWE} a year for ${OWEFOR} years` } : { no: 'The cocoa of Ghana is sold here' };
    }
    if (site === 'statue') return n.statue < 3 ? { cost: 2, say: ['Put up a statue of yourself', 'Make the statue bigger', 'Make it gigantic'][n.statue], get: ['trust +3, but it fades', 'trust +2, but it fades', 'trust +1, but it fades'][n.statue] } : { no: 'It cannot get any bigger' };
    if (site === 'rivals') return n.banned ? { no: 'Closed. The leaders are in prison' } : n.heard ? { no: 'You have listened to them this year' } : { cost: 2, say: 'Hold a public debate', get: 'trust +1' };
    if (site === 'police') return n.banned ? { cost: 1, say: 'Free your rivals', get: 'they may speak and vote again' } : { cost: 1, say: 'Ban your rivals and jail them', get: 'no more protests, no more votes' };
    if (site === 'barracks') return n.army > 0 ? { cost: 2, say: 'Give the soldiers more pay', get: 'the army calms down a little' } : { no: 'The soldiers are calm' };
    return { no: '' };
  }
  gain() { const g = 2 * PRICE[this.year]; return g < 2 ? 'about 1 coin' : `${Math.floor(g)} coins`; }

  // One coin goes in. Returns what happened: null (cannot), 'coin' (one more in the box) or 'done'.
  pay(site) {
    const o = this.offer(site);
    if (o.no != null || this.end) return null;
    if (o.cost) { if (this.coins < 1) return null; this.coins--; this.put[site] = (this.put[site] || 0) + 1; if (this.put[site] < o.cost) return 'coin'; }
    this.put[site] = 0;
    const up = k => { this.trust = clamp(this.trust + k, 0, 10); };
    if (site === 'school') { this.school++; up(2); } else if (site === 'clinic') { this.clinic++; up(2); }
    else if (site === 'factory') { if (this.still) this.still = false; else { this.factory++; up(1); } }
    else if (site === 'farm') this.farms += 2;
    else if (site === 'market') { this.lent = true; this.owe = OWEFOR; this.coins += LEND; }
    else if (site === 'statue') { up(3 - this.statue); this.statue++; }
    else if (site === 'rivals') { this.heard = true; up(1); }
    else if (site === 'police') { this.banned = !this.banned; if (this.banned) { this.everBanned = true; this.army++; up(-1); } else up(-2); this.strike = !this.banned && this.trust <= 3; }
    else if (site === 'barracks') this.army = Math.max(0, this.army - 1);
    return 'done';
  }

  // The year ends. Fills `news` with what changed, or sets `end`: 'voted' | 'coup' | 'led' | 'force'.
  next() {
    const n = this, news = { vote: null, broke: false, shut: 0, wages: 0, cocoa: 0, works: 0, paid: 0, fell: false };
    if (VOTES.includes(n.year) && !n.banned) { news.vote = n.trust >= NEED; if (!news.vote) { n.end = 'voted'; return news; } n.votes++; }
    if (n.year === LAST) { n.end = n.army >= 3 ? 'coup' : n.banned ? 'force' : 'led'; n.year++; return news; }
    const was = PRICE[n.year]; n.year++; n.heard = false; news.fell = PRICE[n.year] < was;
    n.trust = clamp(n.trust - 1 - (news.fell ? (n.year === 1960 || n.year === 1961 ? 2 : 1) : 0) - (n.statue ? 1 : 0), 0, 10);
    if (n.banned) n.army++; else if (n.trust >= 6) n.army = Math.max(0, n.army - 1);
    if (n.trust <= 2) n.army++;
    if (n.army >= COUP) { n.end = 'coup'; return news; }
    n.strike = !n.banned && n.trust <= 3;
    if (n.factory && !n.still && (n.year === 1960 || n.year === 1962 || n.year === 1964)) { n.still = true; news.broke = true; }
    news.cocoa = n.cocoa(); news.works = n.works(); news.wages = n.wages(); n.coins += news.cocoa + news.works;
    if (n.owe) { n.owe--; news.paid = Math.min(OWE, n.coins); n.coins -= news.paid; if (news.paid < OWE) n.trust = clamp(n.trust - 1, 0, 10); }
    // wages: whoever is not paid goes home, and the building closes
    news.shut = 0; while (n.wages() > n.coins) { if (n.school >= n.clinic) n.school--; else n.clinic--; n.trust = clamp(n.trust - (news.shut ? 1 : 2), 0, 10); news.shut++; }
    n.coins -= n.wages(); n.strike = !n.banned && n.trust <= 3;
    return news;
  }
}
