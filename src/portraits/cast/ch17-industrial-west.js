// Chapter 17's faces. Framing and emotions come from rig.js, shared clothes and
// hair from cast16.js. moods: how a line starts -> which face (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, plain, tunic, cap, hairCap, short, shaggy, bun } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

// a high collar with a tied cravat
const cravat = (t, knot = '#fff8ea') => B => {
  tunic(B, t);
  B.B('#c8b0b4', [[32, 66], [44, 62], [58, 66], [52, 80], [44, 86], [37, 79]]);
  B.B(knot, [[35, 66], [44, 63], [55, 66], [49, 76], [44, 82], [40, 75]]);
  B.L('#c8b0b4', [[44, 70], [44, 80]]);
};

const WHITE = ['#8a7c88', '#c8c0c4', '#ece6e2', '#ffffff'];
const SANDY = ['#5c3820', '#9c6c38', '#c89c58', '#e8c880'];

// ---------------------------------------------------------------- clothes
// ramps are [shadow, main, light]
const COAL = ['#14101c', '#2a2436', '#453c54'], NAVY = ['#141c38', '#26365c', '#3c5484'], BOTTLE = ['#14302a', '#24503e', '#3c7458'];
const SLATE = ['#282c40', '#48526c', '#6c7894'], OLIVE = ['#343c20', '#586030', '#808848'], PLUM = ['#2c1c38', '#4c3458', '#6c507c'];
const EARTH = ['#382418', '#5c3c28', '#845c3c'], RUST = ['#4c1c18', '#7c3428', '#a85038'];

// an open coat over a shirt, with lapels and sometimes a tie
const coat = (t, shirt = '#efe2d4', tie) => B => {
  tunic(B, t);
  B.P(shirt, [[34, 65], [57, 65], [47, 88]]);
  if (tie) B.P(tie, [[42, 72], [49, 72], [47, 77], [50, 88], [46, 92], [43, 86], [45, 77]]);
  B.P(t[0], [[34, 65], [27, 70], [32, 76], [29, 78], [47, 92], [46, 85]]);
  B.P(t[2], [[57, 65], [65, 69], [60, 75], [64, 77], [47, 92], [47, 85]]);
  B.L('#c8b0b4', [[35, 65], [41, 73]], 2); B.L('#c8b0b4', [[56, 65], [50, 73]], 2);
};
// buttoned to the neck
const uniform = (t, trim, rows = 1) => B => {
  tunic(B, t);
  B.L(t[0], [[45, 72], [45, 92]], 2);
  for (const y of [78, 85]) for (const x of rows === 2 ? [36, 55] : [49]) B.O(trim, x, y, 1.8);
  B.L(trim, [[33, 67], [45, 75], [58, 66]], 3);
};
// a working shirt under a waistcoat
const waistcoat = (shirt, vest, button = '#d8a050') => B => {
  tunic(B, shirt);
  B.P(vest[1], [[17, 92], [20, 74], [33, 67], [46, 84], [58, 66], [70, 72], [76, 92]]);
  B.P(vest[0], [[17, 92], [20, 74], [28, 70], [30, 92]]);
  B.L(vest[2], [[58, 67], [46, 84]], 2); B.L(vest[0], [[33, 67], [46, 84]], 2);
  for (const y of [86, 90]) B.O(button, 46, y, 1.4);
};
const dress = (t, lace = '#fff8ea') => B => {
  tunic(B, t);
  B.B('#c8b0b4', [[31, 65], [44, 70], [59, 64], [56, 75], [45, 80], [35, 76]]);
  B.B(lace, [[34, 66], [44, 70], [56, 65], [53, 73], [45, 76], [37, 73]]);
};
// a sash from the far shoulder
const band = (B, col, dark) => { B.L(dark, [[64, 67], [28, 92]], 9); B.L(col, [[63, 67], [27, 92]], 5); };
// a shawl or neckerchief knotted in front
const kerchief = (t, k) => B => { plain(t)(B); B.P(k[0], [[30, 64], [62, 64], [47, 82]]); B.P(k[1], [[34, 66], [58, 65], [47, 78]]); B.O(k[0], 46, 76, 3); };

// ---------------------------------------------------------------- headwear
// tall silk hats of different heights and shapes
const topHat = (t, ribbon, { h = 20, w = 20, flare = 0, brim = 28, y = 26 } = {}) => H => {
  H = H.fit();
  H.cut(23);
  H.P(t[1], [[45 - w, y], [45 - w - flare, y - h], [45 - w + 6, y - h - 2], [45 + w - 6, y - h - 2], [45 + w + flare, y - h], [45 + w, y]]);
  H.P(t[2], [[45 + w - 8, y - h], [45 + w + flare - 2, y - h + 1], [45 + w - 2, y - 6], [45 + w - 7, y - 6]]);
  H.P(t[0], [[45 - w, y - 2], [45 - w - flare, y - h], [45 - w - flare + 5, y - h - 1], [45 - w + 5, y - 2]]);
  H.P(ribbon, [[45 - w, y - 6], [45 + w, y - 6], [45 + w, y - 1], [45 - w, y - 1]]);
  H.B(t[0], [[45 - brim, y - 1], [45 - w, y - 3], [45, y - 2], [45 + w, y - 3], [45 + brim, y - 2], [45 + w + 4, y + 2], [45, y + 2], [45 - w - 4, y + 2]]);
  H.L(t[2], [[45 - brim + 3, y - 1], [45, y], [45 + brim - 3, y - 2]]);
};
const bowler = (t, ribbon) => H => {
  H = H.fit();
  H.cut(23);
  H.B(t[1], [[26, 26], [27, 15], [36, 7], [52, 6], [62, 13], [65, 26], [46, 23]]);
  H.B(t[2], [[46, 9], [55, 10], [60, 16], [52, 14]]);
  H.L(ribbon, [[27, 23], [45, 20], [64, 23]], 3);
  H.B(t[0], [[17, 25], [27, 25], [45, 23], [64, 25], [73, 23], [68, 29], [46, 28], [24, 29]]);
};
const cockade = (H, x, y) => { H.O('#2c58a8', x, y, 4.5); H.O('#fff8ea', x, y, 3); H.O('#c8262c', x, y, 1.5); };
// worn side to side, points out past the ears
const bicorn = (trim, tall = 0) => H => {
  H = H.fit();
  H.cut(23);
  H.B('#1c1424', [[9, 27], [18, 20], [29, 9 - tall], [45, 5 - tall], [61, 9 - tall], [72, 19], [82, 26], [64, 25], [45, 23], [27, 26]]);
  H.B('#342844', [[46, 7 - tall], [59, 11 - tall], [69, 20], [55, 17]]);
  H.L(trim, [[11, 26], [28, 24], [45, 22], [63, 23], [80, 25]], 2);
};
const tricorn = (t, trim) => H => {
  H = H.fit();
  H.cut(24);
  H.B(t[1], [[27, 25], [28, 13], [45, 8], [61, 13], [64, 25]]);
  H.P(t[0], [[11, 19], [30, 25], [46, 22], [62, 24], [79, 18], [70, 30], [46, 28], [22, 30]]);
  H.P(t[2], [[48, 23], [77, 19], [66, 25]]);
  H.L(trim, [[12, 19], [30, 25], [46, 22], [62, 24], [78, 18]], 2);
};
// soft cloth cap, peak toward where they look
const flatCap = (t, peak = 19) => H => {
  H = H.fit();
  H.cut(23);
  H.B(t[1], [[23, 27], [25, 17], [39, 12], [57, 13], [68, 20], [69, 30], [55, 24], [38, 23]]);
  H.B(t[2], [[40, 14], [55, 15], [64, 20], [48, 18]]);
  H.B(t[0], [[peak, 29], [28, 22], [46, 22], [42, 26], [28, 27]]);
  H.L(t[0], [[34, 18], [50, 19], [66, 25]]);
};
// railway, post and customs caps: a high flat top and a shiny visor
const peakCap = (t, ribbon, badge = GOLD, high = 0) => H => {
  H = H.fit();
  H.cut(23);
  H.B(t[1], [[24, 27], [21, 14 - high], [33, 8 - high], [56, 7 - high], [70, 13 - high], [66, 27], [45, 23]]);
  H.B(t[2], [[38, 10 - high], [56, 9 - high], [66, 14 - high], [52, 13 - high]]);
  H.P(ribbon, [[24, 21], [66, 20], [66, 27], [45, 23], [24, 27]]);
  H.B('#140c18', [[20, 29], [28, 24], [46, 23], [50, 26], [34, 28], [24, 31]]);
  H.L('#8c8ca8', [[26, 27], [42, 25]]);
  H.O(badge, 37, 17, 3);
};
const slouch = (t, ribbon, dip = 0) => H => {
  H = H.fit();
  H.cut(23);
  H.B(t[1], [[27, 25], [30, 9], [42, 6], [46, 10], [54, 5], [62, 12], [64, 25]]);
  H.B(t[2], [[50, 8], [59, 11], [62, 20], [54, 17]]);
  H.L(ribbon, [[28, 21], [45, 19], [63, 21]], 3);
  H.B(t[0], [[10, 27 + dip], [24, 22], [45, 21], [66, 22], [82, 22 - dip], [70, 29], [46, 27], [22, 31 + dip]]);
  H.L(t[2], [[14, 27 + dip], [28, 24], [45, 23]]);
};
const bonnet = (H, t, ribbon, hair) => {
  H.B(hair[1], [[27, 34], [29, 22], [44, 18], [60, 23], [62, 34], [52, 26], [40, 25], [30, 29]]);
  H.B(t[1], [[22, 38], [22, 21], [33, 10], [52, 9], [66, 17], [72, 32], [68, 50], [62, 52], [62, 30], [52, 21], [38, 20], [28, 27], [26, 40]]);
  H.B(t[2], [[40, 11], [54, 12], [64, 20], [50, 17]]);
  H.L(t[0], [[26, 38], [29, 26], [40, 19], [53, 20], [62, 29], [62, 50]], 2);
  [[25, 34], [27, 26], [31, 22], [37, 19], [45, 18], [52, 20], [58, 24], [62, 31], [63, 40]].forEach(([x, y]) => H.O(t[2], x, y, 2));
  H.L(ribbon, [[62, 50], [55, 63], [47, 70]], 3, 2); H.O(ribbon, 46, 70, 3.5); H.L(ribbon, [[46, 70], [41, 80]], 3, 1); H.L(ribbon, [[46, 70], [53, 79]], 3, 1);
};

// ---------------------------------------------------------------- faces and things
const dots = (H, col, pts) => { for (const [x, y] of pts) H.D(col, x, y, 1, 1); };
const FRECKLES = [[49, 47], [52, 49], [55, 46], [47, 50], [57, 49], [31, 47], [34, 49], [30, 50]];
// mutton chop whiskers
const chops = (H, h) => {   // onFace: they run right to the edge of the face
  H.onFace(h[1], [[90, 34], [60, 34], [60, 44], [55, 53], [49, 57], [53, 70], [90, 70]]);
  H.onFace(h[1], [[-2, 38], [27, 38], [28, 46], [33, 54], [39, 58], [36, 70], [-2, 70]]);
  H.L(h[2], [[61, 42], [55, 56]]);
};

// long hair tied at the nape with a black ribbon
const queue = (H, h) => {
  H.B(h[1], [[56, 36], [68, 40], [70, 52], [76, 66], [70, 70], [62, 58], [56, 50]]);
  H.L(h[2], [[66, 46], [72, 64]], 2); H.L('#14101a', [[63, 55], [70, 51]], 4, 4);
};

const paper = (B, pts, lines = [], ink = '#8c6c8c') => { B.P('#fff4e0', pts); for (const [a, b] of lines) B.L(ink, [a, b]); };
const pole = (B, a, b, w = 3) => { B.L('#4c2c18', [a, b], w + 2); B.L('#a87040', [a, b], Math.max(1, w - 1)); };
const ring = (B, col, x, y, rx, ry, w = 2) => { for (let i = 0; i < 18; i++) B.L(col, [[x + Math.cos(i / 18 * 6.283) * rx, y + Math.sin(i / 18 * 6.283) * ry], [x + Math.cos((i + 1) / 18 * 6.283) * rx, y + Math.sin((i + 1) / 18 * 6.283) * ry]], w); };

// how a line starts -> the face that says it (else neutral)
const MOODS = {
  'Deputy of the Assembly': { 'Welcome to Paris, 1789. ': 'happy', 'But why now? Three force': 'worried', 'So: new ideas, growing t': 'happy', 'The crowd took the Basti': 'happy', 'The road east leads to B': 'happy' },
  'Pamphlet Seller': { 'Force one: ideas! Rousse': 'happy', 'Read all about it. Kings': 'happy' },
  'Potato Seller': { 'Force two: people. Since': 'happy', 'But more children means ': 'worried', 'France grew by half in f': 'happy' },
  'Home Weaver': { 'Rich businessmen now ask': 'angry', 'Home work for wages. Som': 'happy' },
  'Maximilien Robespierre': { 'I am a lawyer, and I kno': 'angry', 'Well led. Go and tell th': 'angry', 'We gave France the metri': 'worried', 'My own turn at the guill': 'sad' },
  'Guard at the Bastille': { 'July 14, 1789. The crowd': 'surprised', 'Still, it became the gre': 'happy', 'Stone walls are no match': 'happy' },
  'French Peasant': { 'We seized the manor reco': 'happy', 'Bad harvests in 1787 and': 'angry', 'Bad harvests deepened th': 'worried', 'No more landlord dues. I': 'happy' },
  'Paris Artisan': { 'Have you heard the new s': 'happy', 'We feel this country is ': 'happy', 'I hum it at work. My nei': 'happy' },
  'Visitor from America': { 'We went first. In 1776 w': 'happy', 'Our constitution of 1789': 'worried', 'France sent us real help': 'happy' },
  'Young Soldier': { 'He will march into Russi': 'worried' },
  'Mill Owner': { 'Britain, the 1830s! Watt': 'happy', 'Steam is up and the loom': 'happy', 'Now see my engineer. He ': 'happy', 'Three loads of coal to t': 'angry', 'We sell three quarters o': 'happy' },
  'Coalman': { 'Coal for the engine, min': 'worried', 'Coal in, smoke out. That': 'happy' },
  'Engineer': { 'You can run a floor. Bri': 'happy', 'Take this. The road east': 'happy', 'By the 1820s steam locom': 'happy', 'Three loads. She has ste': 'happy' },
  'Mill Child': { 'I work here. Machines co': 'sad', 'People are starting to s': 'happy', 'By the 1830s there is re': 'worried' },
  'Old Craftsman': { 'My hand loom cannot keep': 'worried', 'Some break machines. The': 'angry', 'The flying shuttle of 17': 'worried' },
  'Chartist': { 'The Reform Bill of 1832 ': 'angry', 'So we write a charter of': 'happy', 'Sign here. And here. It ': 'happy' },
  'Town Doctor': { 'The smoke blots out the ': 'worried', 'And the river takes the ': 'angry', 'By 1850 half of Britain ': 'worried' },
  'Railwayman': { 'Food can ride the rails ': 'happy', 'Bad harvests in 1846 and': 'worried', 'After 1848, many decided': 'happy' },
  'Otto von Bismarck': { 'I am prime minister of P': 'happy', 'Three sides, three heada': 'worried', 'Not bad. Wars made Germa': 'happy', 'My liberal, my landowner': 'angry' },
  'Liberal Deputy': { 'After 1848 failed, we de': 'worried', 'A British conservative, ': 'surprised' },
  'Landowning Noble': { 'I want the king strong a': 'angry', 'And wave the flag! Natio': 'happy', 'Conservatives used to fe': 'happy' },
  'Socialist Speaker': { 'Karl Marx says history i': 'angry', 'Then classes end and the': 'happy', 'By 1900 our party will b': 'happy' },
  'Old Soldier': { 'Denmark first, then Aust': 'happy', 'Bismarck planned it like': 'worried', 'My medals clink when I w': 'happy' },
  'Italian Traveler': { 'Italy united too. Count ': 'happy', 'Now our deputies forget ': 'sad', 'The pope lost much power': 'surprised' },
  'Government Clerk': { 'I passed a civil service': 'happy', 'Now we inspect factories': 'happy', 'China had exams over a t': 'worried' },
  'Steelworker': { 'A second Industrial Revo': 'surprised', 'Germany leads in chemica': 'happy', 'Fewer of us per ton now.': 'worried' },
  'Emmeline Pankhurst': { 'Trafalgar Square, 1908. ': 'angry', 'My organizer has petitio': 'happy', 'Every petition delivered': 'happy', 'Now the schoolteacher ha': 'happy', 'Three petitions, and eve': 'happy' },
  'Suffrage Organizer': { 'Fresh petitions. Middle-': 'happy', 'You have the petitions. ': 'happy', 'My arm is tired from col': 'sad' },
  'Schoolteacher': { 'Four cards, one does not': 'happy', 'Full marks. Nine in ten ': 'happy', 'Schools teach girls abou': 'angry' },
  'Newspaper Seller': { 'Extra! Big headlines! Cr': 'surprised', 'Or try a music hall. Or ': 'happy', 'Advertisers teach folks ': 'surprised' },
  'Cyclist': { 'The bicycle craze of the': 'happy', 'Women wear lighter cloth': 'happy', 'I simply had to have one': 'happy' },
  'Footballer': { 'The Olympic Games came b': 'happy', 'Mass-made rubber balls. ': 'happy' },
  'Naturalist': { 'Some twist it into Socia': 'angry', 'After 1900 Einstein adds': 'happy' },
  'Romantic Painter': { 'Reason is for engineers.': 'happy', 'Artists since keep break': 'happy', "Art for art's sake. Also": 'happy' },
  "Children's Doctor": { 'Pasteur found that germs': 'happy', 'Parents now see children': 'happy' },
  'Office Clerk': { 'I wear a white collar an': 'happy', 'Miners and metalworkers ': 'angry', 'My company sells shares.': 'happy' },
  'Political Student': { 'That is revisionism. Str': 'angry', 'Liberals, radicals, soci': 'happy' },
  'Federation Speaker': { '1901! On the first day o': 'happy', 'Wool aboard and the flag': 'happy', 'Now the customs officer ': 'happy', 'Britain did not want to ': 'happy' },
  'Wool Grower': { 'Here are the bales. Brit': 'happy', 'Count the sheep if you l': 'happy', 'Three bales aboard, boun': 'happy' },
  'Customs Officer': { 'Mail for four lands! Tak': 'happy', 'All sorted and not a let': 'happy', 'The next rift road leads': 'worried' },
  'Gold Digger': { 'Gold, 1851! Everybody ca': 'surprised', 'California had its own r': 'happy', 'Still digging. Mostly ho': 'sad' },
  'Sailor from New Zealand': { 'Later they won seats in ': 'happy', 'More sheep than you can ': 'happy' },
  'Visitor from Canada': { 'From 1839 Britain gave u': 'happy', 'New settlers keep arrivi': 'happy' },
  'Shearer': { 'This place started in 17': 'surprised' },
  'Migrant Farmer': { 'Canada, Australia, the U': 'happy', 'Disease had already cut ': 'sad' },
  'American Salesman': { 'Buy a Singer sewing mach': 'happy', 'Cold ships carry our mea': 'happy' },
  'Chinese Traveler': { 'Not all were welcome. Th': 'sad' },
  'Stationmaster': { 'August 1914. The troops ': 'worried', 'Help the flower seller. ': 'happy', 'The train looks lovely. ': 'sad', 'Four years after the che': 'sad', 'Life was so disciplined ': 'worried' },
  'Flower Seller': { 'Flowers for the train. T': 'worried', 'No more flowers to spare': 'happy', 'The whole train is in bl': 'happy' },
  'Diplomat': { 'My papers are in a terri': 'worried', 'Exactly right. Two teams': 'happy', 'Speak to the stationmast': 'angry', 'Bismarck held the balanc': 'worried' },
  'Newsboy': { 'An Austrian archduke sho': 'surprised', 'Russia backs Serbia. Ger': 'surprised', 'In 1914 a Serbian nation': 'happy' },
  'Young Recruit': { 'They say we will be home': 'worried', 'The whole town came to w': 'worried' },
  'Stoker': { 'Germany builds a great n': 'worried', 'Talks about fewer weapon': 'sad' },
  'Balkan Traveler': { 'Serbia wants more. Austr': 'worried', 'Russia calls us Slavic c': 'angry' },
  'Arms Maker': { 'Factories make so much, ': 'happy', "Germany's industry is ra": 'worried', 'I would rather not discu': 'worried' },
  'Old Gentleman': { 'Leaders fear socialists,': 'worried', 'Imperial rivalry and wor': 'worried', 'I remember when a hundre': 'sad' }
};

const FACES = {
  'Line Foreman': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { coat(['#43201c', '#6e342c', '#96503e'], '#fff8ea')(B); },
    hat: (H, h) => { short(H, h); flatCap(['#22282c', '#3a4446', '#5a666a'])(H); },
    item: B => { B.P('#f4ead0', [[58, 70], [84, 66], [86, 90], [60, 92]]); for (const y of [74, 79, 84]) B.L('#6e342c', [[64, y], [80, y - 2]]); },
    moods: { 'One weaver at home makes': 'happy', 'See the difference? More': 'worried', 'Another shift? The recor': 'happy', 'Talk to the owner first.': 'worried' }
  },
  'Maximilien Robespierre': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: GREY, glasses: '#4c6c5c', iris: '#2c5080',
    body: cravat(['#1c3c34', '#2c5c4c', '#44806c']),
    back: (H, h) => queue(H, h),
    hat: (H, h) => { short(H, h); for (const y of [38, 45]) { H.O(h[1], 64, y, 4.5, 3); H.O(h[3], 63, y - 1, 2, 1); } H.L(h[2], [[36, 17], [50, 15], [60, 20]], 2); }
  },
  'Otto von Bismarck': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GREY, moustache: 'big', old: true, thick: true, lidded: true, bald: true,
    body: B => {
      tunic(B, ['#141c34', '#26345c', '#3c5080']);
      B.L('#c8262c', [[34, 66], [45, 73], [56, 66]], 4);
      for (const y of [76, 84]) { B.O(GOLD, 36, y, 2); B.O(GOLD, 54, y, 2); }
      for (const x of [16, 74]) { B.O(GOLD, x, 72, 7, 3); B.L('#8c6c24', [[x - 6, 73], [x + 6, 73]]); }
    },
    hat: H => {   // bald on top, a thick fringe of grey at the sides
      H.onFace(GREY[1], [[-2, 29], [29, 28], [27, 35], [24, 40], [-2, 43]]);
      H.B(GREY[1], [[25, 27], [30, 30], [28, 36], [30, 42], [27, 41], [24, 34]]);
      H.B(GREY[1], [[65, 27], [62, 32], [63, 40], [60, 44], [65, 45], [67, 36]]);
      H.L(GREY[2], [[26, 30], [27, 36]]); H.L(GREY[2], [[65, 31], [65, 39]]);
      for (const [x, y] of [[29, 24], [62, 23]]) H.L(GREY[2], [[x, y], [x + (x < 44 ? 4 : -4), y - 3]]);
      H.L('#ffdcb0', [[44, 15], [53, 17], [57, 22]], 3, 1);
    }
  },
  'Emmeline Pankhurst': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, female: true,
    body: B => {
      plain(['#38204c', '#5c3478', '#8454a4'])(B);
      B.L('#fff8ea', [[22, 72], [38, 92]], 5); B.L('#3c8c4c', [[17, 74], [33, 92]], 4);
      B.O(GOLD, 46, 72, 3);
    },
    hat: (H, h) => {
      bun(H, h);
      H.B('#38204c', [[14, 27], [30, 19], [62, 18], [80, 24], [62, 28], [44, 24], [28, 27]]);
      H.B('#5c3478', [[30, 20], [34, 8], [56, 7], [62, 19]]);
      H.L('#fff8ea', [[32, 18], [46, 15], [61, 18]], 3); H.O('#3c8c4c', 58, 14, 4, 3);
    }
  },
  'Mill Child': {
    skin: 'light', jaw: 'round', nose: 'small', hair: FAIR, child: true, eyeW: 11,
    body: plain(['#4c4440', '#6c6058', '#8c8074'], '#a89c8c'),
    hat: (H, h) => { shaggy(H, h); cap(['#3c3440', '#5c505c', '#7c6c78'])(H); H.L('#8a6e60', [[30, 50], [35, 52]], 2); }
  },
  'Steelworker': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, thick: true,
    body: B => { plain(['#3c2420', '#64382c', '#8c5440'], '#8c6c60')(B); B.P('#4c3020', [[28, 76], [62, 76], [68, 92], [22, 92]]); B.L('#2c1c14', [[30, 76], [34, 66]], 3); B.L('#2c1c14', [[60, 76], [56, 66]], 3); },
    hat: (H, h) => { short(H, h); cap(['#20202c', '#38384c', '#54546c'], '#14141c')(H); H.L('#5c4048', [[50, 46], [57, 50]], 3); }
  },
  'Newspaper Seller': {
    skin: 'rosy', jaw: 'soft', nose: 'straight', hair: BROWN, child: true,
    body: plain(['#2c3848', '#44546c', '#607490']),
    hat: (H, h) => { short(H, h); H.B('#4c3c2c', [[18, 27], [30, 12], [52, 9], [68, 17], [70, 28], [46, 23]]); H.B('#6c5840', [[34, 13], [52, 11], [66, 18], [48, 17]]); H.L('#342818', [[18, 27], [36, 23]], 3); },
    item: B => { B.P('#d8d0c0', [[60, 72], [86, 68], [88, 90], [62, 92]]); B.L('#2a1224', [[64, 76], [83, 73]], 3); for (const y of [81, 85]) B.L('#8c8488', [[65, y], [84, y - 3]]); }
  },

  // ---------------------------------------------------------------- Paris, 1789 to 1794
  'Deputy of the Assembly': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BROWN,
    back: (H, h) => queue(H, h),
    body: coat(COAL, '#fff8ea'),
    hat: (H, h) => { short(H, h); bicorn('#e4dcd8')(H); cockade(H, 57, 15); H.L(h[1], [[42, 52], [48, 51], [53, 53]], 2); },
    item: B => { B.L('#c8b0b4', [[63, 92], [80, 66]], 12); B.L('#fff4e0', [[63, 92], [80, 66]], 8); B.O('#fff8ea', 80, 66, 5); B.O('#c8b0b4', 80, 66, 2); B.L('#c8262c', [[66, 77], [77, 85]], 4); B.O('#8c1c28', 72, 81, 3.5); }
  },
  'Pamphlet Seller': {
    skin: 'rosy', jaw: 'gaunt', nose: 'hooked', hair: GINGER, stubble: true, eyeW: 11,
    body: kerchief(OLIVE, ['#8c2838', '#c8463a']),
    hat: (H, h) => { shaggy(H, h); flatCap(['#3c2418', '#6c4428', '#94643c'], 16)(H); H.L('#fff4e0', [[60, 24], [72, 15]], 5, 3); H.L('#c8262c', [[63, 22], [70, 17]]); },
    item: B => { paper(B, [[1, 70], [25, 64], [30, 86], [6, 92]]); paper(B, [[5, 74], [30, 68], [34, 90], [10, 92]]); B.L('#8c6c8c', [[4, 71], [25, 66]]); B.L('#2a1224', [[10, 78], [28, 74]], 3); for (const y of [83, 87]) B.L('#8c6c8c', [[12, y], [30, y - 5]]); }
  },
  'Potato Seller': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, female: true, old: true,
    body: kerchief(EARTH, ['#c8b0b4', '#efe2d4']),
    hat: (H, h) => bonnet(H, WHITE.slice(1), '#b8312a', h),
    item: B => { for (const [x, y] of [[66, 74], [74, 70], [82, 73], [71, 77], [80, 79]]) { B.O('#8c6430', x, y, 5.5, 4.5); B.O('#c89c58', x + 1, y - 1, 3.5, 2.5); B.D('#6c4420', x - 1, y, 1, 1); } B.P('#8a5434', [[59, 79], [88, 79], [84, 92], [63, 92]]); B.L('#c8a064', [[59, 79], [88, 79]], 3); for (let x = 65; x < 86; x += 6) B.L('#5c3428', [[x, 82], [x, 91]], 2); }
  },
  'Home Weaver': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: GINGER, female: true,
    body: dress(['#1c3c50', '#3c6478', '#5c8c9c'], '#e8e0d0'),
    hat: (H, h) => { bonnet(H, ['#a89c8c', '#d8ccc0', '#efe6da'], '#5a6a4a', h); dots(H, '#bc7058', FRECKLES); },
    item: B => { B.L('#c8463a', [[6, 68], [18, 84], [30, 74], [40, 92]]); B.B('#8a5434', [[4, 82], [14, 76], [32, 78], [38, 84], [28, 88], [10, 88]]); B.B('#c89050', [[9, 81], [16, 78], [30, 80], [33, 83], [26, 85], [12, 85]]); B.O('#efe2d4', 21, 82, 8, 3); B.L('#c8463a', [[14, 81], [28, 83]], 2); }
  },
  'Guard at the Bastille': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, moustache: 'big', thick: true,
    back: (H, h) => queue(H, h),
    body: B => { uniform(['#141c44', '#2c3c74', '#48609c'], '#fff8ea')(B); B.P('#c8262c', [[33, 66], [45, 75], [58, 65], [52, 64], [45, 69], [39, 64]]); B.L('#fff8ea', [[22, 74], [56, 92]], 4); },
    hat: (H, h) => { short(H, h); bicorn('#fff8ea', 3)(H); cockade(H, 33, 14); H.L('#bc7058', [[55, 45], [59, 55]]); },
    item: B => { pole(B, [82, 92], [76, 30], 4); B.P('#d0ccdc', [[76, 4], [81, 18], [76, 30], [72, 18]]); B.P('#ffffff', [[76, 7], [78, 18], [76, 28]]); B.L(GOLD, [[71, 31], [82, 30]], 4); B.L('#c8262c', [[77, 34], [85, 44]], 3, 1); }
  },
  'French Peasant': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: BROWN, beard: 'jaw', stubble: true,
    body: B => { tunic(B, ['#4c4420', '#7c7040', '#a4965c']); B.L('#c8b0b4', [[36, 67], [45, 75], [54, 67]], 3); B.L(EARTH[1], [[20, 76], [40, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); slouch(['#4c3420', '#7a5a34', '#a07c48'], '#342414', 3)(H); },
    item: B => { pole(B, [14, 92], [10, 58], 4); B.L('#4a4660', [[3, 58], [18, 56]], 4); for (const x of [3, 10, 17]) B.L('#a8a4bc', [[x, 58], [x - 1, 40]], 3, 1); B.L('#e8c474', [[2, 44], [8, 50]], 3); B.L('#e8c474', [[9, 40], [11, 52]], 2); }
  },
  'Paris Artisan': {
    skin: 'light', jaw: 'wide', nose: 'small', hair: BLACK, moustache: 'big', thick: true,
    body: B => { waistcoat(['#8c6c5c', '#c8b0a0', '#efe2d4'], RUST)(B); B.P('#6c4428', [[34, 82], [60, 82], [64, 92], [30, 92]]); },
    hat: (H, h) => { short(H, h); H.B('#a8202c', [[24, 29], [25, 16], [36, 8], [52, 6], [66, 10], [76, 22], [78, 34], [70, 30], [66, 22], [66, 29], [46, 23]]); H.B('#d8424c', [[38, 10], [52, 8], [63, 12], [52, 14]]); H.L('#6c1428', [[24, 28], [44, 21], [66, 28]], 3); cockade(H, 56, 19); },
    item: B => { pole(B, [64, 92], [78, 68], 5); B.P('#4a4660', [[66, 58], [78, 54], [88, 72], [76, 78]]); B.P('#a8a4bc', [[69, 58], [77, 56], [85, 71], [79, 73]]); B.L('#e4e0f0', [[71, 59], [80, 71]], 2); }
  },
  'Visitor from America': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: GREY, old: true, iris: '#2c5080', lidded: true,
    back: (H, h) => queue(H, h),
    body: coat(EARTH, '#fff8ea'),
    hat: (H, h) => { short(H, h); tricorn(['#241810', '#4c3424', '#6c5038'], '#c9b48a')(H); },
    item: B => { paper(B, [[60, 68], [86, 66], [87, 92], [61, 92]]); B.L('#c8a064', [[59, 68], [87, 66]], 4); B.L('#2a1224', [[65, 74], [81, 73]], 3); for (const y of [80, 84, 88]) B.L('#8c6c8c', [[65, y], [83, y - 1]]); }
  },
  'Young Soldier': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { uniform(NAVY, GOLD)(B); B.L('#fff8ea', [[20, 72], [52, 92]], 5); B.L('#fff8ea', [[70, 72], [38, 92]], 5); B.O(GOLD, 45, 84, 3.5); for (const x of [14, 76]) B.O('#c8262c', x, 73, 7, 4); },
    hat: (H, h) => { short(H, h); bicorn('#e0b040', 1)(H); H.L('#c8262c', [[56, 12], [58, 3], [68, 3]], 6, 2); cockade(H, 45, 15); },
    item: B => { pole(B, [86, 90], [70, 44], 5); B.L('#4a4660', [[73, 56], [67, 36]], 3); B.L('#e4e0f0', [[68, 39], [64, 27]], 2, 1); }
  },

  // ---------------------------------------------------------------- the mill town, 1830s
  'Mill Owner': {
    skin: 'rosy', jaw: 'wide', nose: 'hooked', hair: BROWN, thick: true, lidded: true,
    body: B => { coat(COAL, '#fff8ea', '#14101c')(B); B.P('#8c2838', [[33, 79], [45, 89], [55, 77], [58, 92], [32, 92]]); B.L(GOLD, [[36, 85], [46, 90], [56, 83]], 2); B.O(GOLD, 56, 84, 2.5); },
    hat: (H, h) => { short(H, h); chops(H, h); topHat(['#14101c', '#2a2436', '#50465e'], '#5a5a66', { h: 22, w: 16 })(H); },
    item: B => { B.L('#140c18', [[78, 92], [76, 68]], 4); B.O('#c89030', 75, 64, 6); B.O(GOLD, 76, 63, 4); B.D('#fff8ea', 77, 61, 2, 2); }
  },
  'Coalman': {
    skin: 'brown', jaw: 'square', nose: 'small', hair: BLACK, beard: 'full', thick: true, eyeW: 9,
    body: plain(['#1c1820', '#34303c', '#4c4656'], '#6c6058'),
    hat: (H, h) => { short(H, h); flatCap(['#14101c', '#28243a', '#403a54'], 17)(H); dots(H, '#2a1c2a', [[50, 46], [51, 46], [53, 47], [52, 48], [56, 45], [57, 46], [49, 28], [36, 28], [37, 29], [31, 48], [46, 49]]); },
    item: B => { B.B('#8c7058', [[60, 92], [62, 72], [70, 62], [84, 64], [88, 92]]); B.L('#584438', [[68, 68], [72, 92]], 2); for (const [x, y] of [[68, 62], [76, 60], [83, 63], [73, 65]]) { B.O('#14101a', x, y, 5, 4); B.D('#8c8ca8', x + 1, y - 2, 2, 1); } B.L('#c8a064', [[63, 69], [86, 69]], 2); }
  },
  'Engineer': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: SANDY, moustache: true, iris: '#2c5080',
    body: B => { waistcoat(['#3c4858', '#5a6a7a', '#7c8c9c'], EARTH)(B); B.L('#c8463a', [[36, 66], [45, 75], [54, 66]], 4); },
    hat: (H, h) => { short(H, h); flatCap(['#2c2c38', '#4a4a56', '#6c6c7c'], 20)(H); H.L('#2a1224', [[28, 21], [46, 20], [66, 25]], 2); for (const x of [38, 52]) { H.O('#d8a050', x, 18, 5, 4); H.O('#9cd8f0', x, 18, 3, 2); } },
    item: B => { B.L('#4a4660', [[62, 92], [78, 66]], 8); B.L('#a8a4bc', [[62, 92], [78, 66]], 4); ring(B, '#a8a4bc', 80, 62, 6, 6, 4); B.P('#3d3462', [[78, 52], [86, 58], [80, 62]]); B.L('#e4e0f0', [[65, 87], [75, 72]]); }
  },
  'Old Craftsman': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'jaw', moustache: true, old: true, lidded: true, glasses: '#8c6030',
    body: waistcoat(['#8c8074', '#c8bca8', '#e8e0d0'], EARTH),
    hat: (H, h) => { shaggy(H, h); H.L(h[3], [[38, 16], [50, 15], [59, 19]], 2); H.L('#bc7058', [[38, 29], [52, 28]]); },
    item: B => { for (const x of [10, 30]) pole(B, [x, 92], [x - 2, 60], 4); pole(B, [5, 62], [32, 62], 4); for (const x of [13, 17, 21, 25]) B.L('#e8d8b0', [[x - 1, 65], [x, 92]]); B.B('#8a5434', [[6, 77], [18, 73], [34, 79], [20, 84]]); B.L('#8c2838', [[12, 78], [28, 79]], 3); }
  },
  'Chartist': {
    skin: 'rosy', jaw: 'long', nose: 'broad', hair: BROWN, beard: 'full', thick: true,
    body: kerchief(['#3c2418', '#5c3c2c', '#7c5840'], ['#2c5080', '#4474a8']),
    hat: (H, h) => { shaggy(H, h); H.B('#4c4c40', [[25, 27], [28, 11], [44, 8], [61, 12], [65, 27], [46, 23]]); H.B('#6c6c58', [[42, 10], [57, 12], [61, 19], [50, 15]]); H.B('#34342c', [[17, 29], [28, 22], [50, 22], [46, 26], [28, 29]]); },
    item: B => { paper(B, [[58, 66], [80, 62], [86, 92], [64, 92]]); B.L('#c8b0b4', [[57, 66], [81, 61]], 6); B.L('#fff8ea', [[57, 65], [81, 60]], 2); for (const y of [72, 76, 80, 84, 88]) { B.L('#5a3a7a', [[63, y], [70, y - 2]]); B.L('#2a1224', [[73, y - 2], [81, y - 3]]); } }
  },
  'Town Doctor': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: GREY, moustache: true, glasses: '#4a4660', old: true,
    body: coat(['#1c1424', '#302438', '#48384c'], '#fff8ea', '#2a1224'),
    hat: (H, h) => { short(H, h); topHat(['#14101a', '#24202c', '#3a3a46'], '#14101a', { h: 16, w: 17, flare: -2, brim: 24 })(H); },
    item: B => { B.L('#2a1810', [[10, 76], [14, 68], [26, 68], [30, 76]], 3); B.B('#3c2418', [[3, 80], [8, 74], [32, 74], [37, 80], [36, 92], [4, 92]]); B.L('#6c4428', [[6, 79], [34, 79]], 3); B.O(GOLD, 20, 79, 2.5); B.L('#8c6038', [[8, 85], [8, 91]], 2); }
  },
  'Railwayman': {
    skin: 'tan', jaw: 'round', nose: 'long', hair: BLACK, moustache: 'big', stubble: true,
    body: uniform(BOTTLE, GOLD),
    hat: (H, h) => { short(H, h); peakCap(['#14241c', '#2a3a2a', '#48604c'], '#c89030')(H); },
    item: B => { ring(B, '#4a4660', 74, 62, 7, 8, 2); B.P('#2a2436', [[64, 68], [84, 68], [80, 63], [68, 63]]); B.P('#ffe08a', [[66, 69], [82, 69], [82, 86], [66, 86]]); B.O('#fff8ea', 74, 78, 4, 6); B.L('#2a2436', [[74, 69], [74, 86]]); B.L('#4a4660', [[66, 69], [66, 86]], 3); B.L('#4a4660', [[82, 69], [82, 86]], 3); B.P('#2a2436', [[63, 86], [85, 86], [82, 92], [66, 92]]); }
  },

  // ---------------------------------------------------------------- Berlin, the 1880s
  'Liberal Deputy': {
    skin: 'light', jaw: 'round', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, glasses: '#c89030',
    body: coat(PLUM, '#fff8ea', '#2c5080'),
    hat: (H, h) => { short(H, h); topHat(['#24202c', '#4c485c', '#6c687c'], '#14101c', { h: 18, w: 15, brim: 23 })(H); },
    item: B => { paper(B, [[58, 72], [72, 68], [74, 90], [60, 92]], [[[61, 76], [70, 74]], [[62, 80], [71, 78]], [[62, 84], [71, 82]]]); paper(B, [[72, 68], [87, 70], [88, 92], [74, 90]], [[[75, 74], [84, 75]], [[75, 79], [85, 80]], [[75, 84], [85, 85]]]); B.L('#8c2838', [[72, 68], [74, 90]], 2); }
  },
  'Landowning Noble': {
    skin: 'rosy', jaw: 'square', nose: 'hooked', hair: GREY, moustache: 'big', old: true, lidded: true, thick: true, eyeW: 8,
    body: B => { uniform(['#3c141c', '#5a2a2e', '#7c4044'], GOLD, 2)(B); B.L(GOLD, [[10, 76], [22, 69]], 4); B.P('#14101a', [[43, 76], [48, 76], [47, 80], [51, 79], [51, 85], [47, 84], [48, 89], [43, 89], [44, 84], [40, 85], [40, 79], [44, 80]]); B.L('#e4e0f0', [[43, 82], [48, 82]]); },
    hat: (H, h) => { short(H, h); H.B('#1c1a28', [[24, 28], [26, 16], [36, 9], [54, 9], [64, 16], [67, 28], [46, 23]]); H.B('#3a3a52', [[42, 11], [54, 11], [61, 18], [50, 15]]); H.P(GOLD, [[42, 10], [46, 0], [50, 10]]); H.L('#c89030', [[38, 10], [54, 10]], 3); H.L(GOLD, [[25, 27], [44, 22], [65, 27]], 2); H.B(GOLD, [[34, 13], [40, 11], [46, 14], [43, 20], [37, 20]]); H.L('#8c6c24', [[64, 26], [63, 48], [55, 64]]); ring(H, '#ffd25a', 33, 41, 6, 6, 1); H.L('#c89030', [[30, 46], [28, 62]]); },
    item: B => { pole(B, [82, 92], [74, 68], 5); B.L(GOLD, [[66, 68], [80, 62]], 5); B.O(GOLD, 66, 68, 4); B.D('#2a1224', 65, 66, 2, 2); B.L('#c89030', [[63, 70], [59, 73]], 3, 1); }
  },
  'Socialist Speaker': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'long', moustache: 'big', thick: true,
    back: (H, h) => H.B(h[1], [[58, 24], [72, 30], [76, 48], [66, 56], [62, 38]]),
    body: coat(EARTH, '#c8b0a0', '#c8262c'),
    hat: (H, h) => { shaggy(H, h); flatCap(['#20202c', '#3a3a46', '#56566c'], 18)(H); H.O('#c8262c', 48, 19, 3.5); },
    item: B => { pole(B, [78, 92], [72, 38], 4); B.B('#8c1420', [[72, 40], [88, 36], [87, 62], [80, 58], [70, 64]]); B.B('#d8303c', [[73, 42], [86, 39], [85, 55], [72, 58]]); B.L('#f06c60', [[75, 44], [84, 42]], 2); B.O(GOLD, 72, 37, 3); }
  },
  'Old Soldier': {
    skin: 'rosy', jaw: 'gaunt', nose: 'broad', hair: WHITE, beard: 'long', moustache: 'big', old: true,
    body: uniform(['#3c3c30', '#6a6a5a', '#8c8c78'], '#d8a050'),
    hat: (H, h) => { short(H, h); H.B('#2c3454', [[24, 26], [22, 14], [38, 9], [58, 10], [68, 17], [66, 26], [45, 22]]); H.L('#c8262c', [[24, 24], [44, 20], [66, 24]], 3); H.O('#fff8ea', 40, 14, 3); H.O('#2a1224', 40, 14, 1.2); H.L('#bc7058', [[33, 35], [29, 47]]); },
    item: B => { for (const [x, c] of [[14, '#c8262c'], [24, '#2c58a8'], [70, '#3c8c4c']]) { B.P(c, [[x - 4, 70], [x + 4, 70], [x + 4, 80], [x - 4, 80]]); B.O('#c89030', x, 84, 5.5); B.O(GOLD, x + 1, 83, 3); B.D('#8c6c24', x - 1, 83, 2, 2); } pole(B, [87, 92], [80, 64], 4); B.L('#a87040', [[73, 62], [86, 62]], 4); }
  },
  'Italian Traveler': {
    rimOk: true, skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, thick: true,
    body: B => { coat(COAL, '#fff8ea')(B); band(B, '#3f9a4a', '#246434'); B.L('#c8262c', [[65, 69], [32, 92]], 2); B.L('#fff8ea', [[60, 68], [27, 90]], 2); },
    hat: (H, h) => { shaggy(H, h); topHat(['#14101a', '#24202e', '#403a50'], '#3f8a4a', { h: 19, w: 13, flare: 2, brim: 22 })(H); H.L(h[1], [[41, 52], [34, 52], [29, 48]], 4, 1); H.L(h[1], [[42, 52], [50, 52], [56, 47]], 4, 1); H.B(h[1], [[39, 61], [46, 61], [43, 68]]); },
    item: B => { paper(B, [[60, 66], [86, 64], [88, 90], [62, 92]]); B.B('#5c8c3c', [[65, 70], [72, 69], [74, 73], [78, 77], [83, 80], [81, 83], [78, 82], [78, 86], [75, 87], [75, 81], [71, 77], [67, 74]]); B.O('#5c8c3c', 73, 88, 3, 2); B.O('#c8262c', 73, 76, 2); B.L('#c8a064', [[60, 66], [62, 92]], 3); B.L('#c8a064', [[86, 64], [88, 90]], 3); }
  },
  'Government Clerk': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BROWN, moustache: true, eyeW: 9, lidded: true,
    body: uniform(SLATE, GOLD),
    hat: (H, h) => { short(H, h); peakCap(['#28344a', '#3a4a5a', '#5c6c84'], '#c89030', '#fff8ea', -1)(H); },
    item: B => { B.P('#3c1c14', [[58, 66], [86, 68], [85, 92], [57, 92]]); B.P('#7c3424', [[61, 68], [83, 70], [82, 89], [60, 89]]); B.P('#fff4e0', [[66, 72], [78, 73], [78, 78], [66, 77]]); B.L('#2a1224', [[68, 75], [76, 76]]); B.L('#d8b050', [[62, 69], [61, 88]], 2); B.O('#8c1c28', 72, 84, 3.5); }
  },

  // ---------------------------------------------------------------- London, 1908
  'Suffrage Organizer': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, female: true, eyeW: 11,
    body: B => { dress(['#8c8488', '#d8d4cc', '#f4f1e8'])(B); band(B, '#7c4c9c', '#4c2c68'); B.L('#3c8c4c', [[59, 69], [23, 91]], 2); B.O('#3c8c4c', 46, 79, 2.5); },
    hat: (H, h) => { H.B(h[1], [[23, 40], [24, 22], [36, 13], [54, 13], [68, 22], [72, 40], [64, 48], [60, 30], [46, 23], [34, 25], [28, 38]]); H.L(h[2], [[30, 24], [42, 18], [56, 19]], 2); H.B('#2f6a5a', [[20, 22], [32, 14], [58, 12], [74, 20], [58, 22], [40, 20]]); H.B('#44907c', [[34, 15], [38, 5], [54, 4], [60, 15]]); H.L('#7c4c9c', [[35, 13], [47, 11], [59, 13]], 3); H.O('#9c6cbc', 33, 12, 4.5); H.O('#fff8ea', 33, 12, 1.8); },
    item: B => { B.P('#8a5434', [[60, 66], [86, 68], [84, 92], [58, 90]]); paper(B, [[63, 70], [83, 72], [81, 89], [61, 88]], [[[65, 75], [80, 77]], [[65, 79], [77, 80]], [[64, 83], [80, 85]]], '#5a3a7a'); B.L('#a8a4bc', [[68, 68], [78, 69]], 4); }
  },
  'Schoolteacher': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BROWN, female: true, glasses: '#4a4660', iris: '#2c5080',
    body: B => { dress(SLATE)(B); B.O(GOLD, 45, 78, 3); B.O('#c8463a', 45, 78, 1.4); },
    hat: (H, h) => { H.B(h[1], [[26, 36], [26, 22], [38, 14], [52, 13], [65, 21], [67, 40], [62, 36], [58, 25], [46, 20], [44, 24], [30, 28]]); H.O(h[1], 49, 10, 10, 7); H.L(h[2], [[42, 8], [50, 5], [57, 9]], 2); H.L(h[0], [[40, 15], [58, 15]], 2); H.L('#d8a050', [[52, 3], [62, 14]], 2); },
    item: B => { B.P('#a87040', [[5, 66], [36, 68], [33, 92], [2, 90]]); B.P('#2c3440', [[8, 70], [32, 72], [30, 88], [6, 86]]); B.L('#e8f0fc', [[11, 76], [16, 76]]); B.L('#e8f0fc', [[13, 74], [13, 79]]); B.L('#e8f0fc', [[19, 78], [24, 74], [28, 80]]); B.L('#e8f0fc', [[11, 83], [26, 84]]); B.L('#fff8ea', [[30, 90], [38, 82]], 3, 1); }
  },
  'Cyclist': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: SANDY, moustache: 'big',
    body: B => { plain(['#8c6c34', '#c9a860', '#e8d088'])(B); B.L('#c8262c', [[45, 73], [46, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); H.B('#8a7a52', [[24, 26], [26, 15], [40, 11], [56, 11], [68, 19], [66, 28], [46, 22]]); H.L('#c8b47c', [[34, 14], [52, 13], [63, 18]], 2); H.B('#5c4c30', [[14, 24], [28, 20], [44, 22], [28, 27]]); H.O('#d8a050', 45, 14, 2.5); },
    item: B => { ring(B, '#2a1c2a', 70, 80, 17, 17, 4); ring(B, '#c8b0b4', 70, 80, 14, 14, 1); for (let i = 0; i < 8; i++) B.L('#e4e0f0', [[70, 80], [70 + Math.cos(i * 0.785) * 14, 80 + Math.sin(i * 0.785) * 14]]); B.O('#6c6880', 70, 80, 3); }
  },
  'Footballer': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, thick: true, eyeW: 9,
    body: B => { tunic(B, ['#7c1420', '#b8283c', '#e04c50']); for (const x of [24, 62]) B.L('#fff8ea', [[x, 70], [x + (x < 40 ? -3 : 4), 92]], 7); B.L('#fff8ea', [[34, 67], [45, 75], [56, 66]], 4); B.L('#2a1224', [[45, 76], [45, 86]]); },
    hat: (H, h) => { hairCap(H, h, 27); H.L(h[0], [[45, 13], [43, 24]], 2); H.L(h[2], [[34, 18], [42, 15]], 2); H.L(h[2], [[48, 15], [60, 20]], 2); chops(H, h); },
    item: B => { B.O('#4c2c18', 72, 77, 14); B.O('#8a5a32', 73, 76, 11); B.O('#a87444', 76, 72, 5); B.L('#4c2c18', [[62, 72], [72, 77], [84, 72]], 2); B.L('#4c2c18', [[72, 77], [72, 90]], 2); B.L('#e8d8b0', [[70, 68], [77, 68]]); for (const x of [71, 74, 77]) B.L('#e8d8b0', [[x, 66], [x - 1, 71]]); }
  },
  'Naturalist': {
    skin: 'light', jaw: 'soft', nose: 'broad', hair: WHITE, beard: 'long', moustache: 'big', old: true, thick: true,
    body: coat(OLIVE, '#efe2d4'),
    hat: (H, h) => { H.B(h[1], [[60, 28], [70, 36], [68, 50], [62, 46]]); H.B(h[1], [[28, 28], [24, 38], [27, 46], [31, 32]]); bowler(['#24160e', '#3c2a1e', '#5c4430'], '#24160e')(H); },
    item: B => { B.P('#d8ece8', [[5, 70], [29, 70], [32, 75], [32, 92], [3, 92], [3, 75]]); B.L('#a87040', [[5, 69], [29, 69]], 5); B.L('#5c8c30', [[7, 90], [26, 78]], 2); B.O('#5c8c30', 12, 83, 4, 2); B.O('#d8742c', 14, 78, 5, 3.5); B.O('#d8742c', 24, 76, 5, 3.5); B.O('#f4c864', 14, 78, 2); B.O('#f4c864', 24, 76, 2); B.L('#2a1224', [[19, 74], [19, 84]], 2); B.L('#ffffff', [[6, 76], [6, 88]]); }
  },
  'Romantic Painter': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: SANDY, beard: 'goatee', moustache: true, iris: '#3c6c4c',
    back: (H, h) => H.B(h[1], [[56, 22], [72, 30], [76, 52], [70, 66], [60, 60], [62, 40]]),
    body: B => { tunic(B, ['#2c4c60', '#4f6f80', '#7494a0']); B.B('#8c2838', [[34, 66], [44, 72], [56, 65], [52, 76], [56, 90], [46, 80], [38, 90], [41, 76]]); B.O('#c8463a', 45, 75, 4); },
    hat: (H, h) => { shaggy(H, h); H.L(h[1], [[64, 40], [70, 62]], 6, 3); H.B('#14101a', [[17, 24], [22, 12], [40, 5], [62, 8], [72, 18], [66, 24], [46, 20], [28, 27]]); H.B('#342844', [[30, 9], [48, 7], [60, 11], [44, 12]]); H.L('#14101a', [[44, 6], [46, 1]], 3); },
    item: B => { B.B('#8a5a32', [[56, 74], [68, 66], [86, 70], [88, 86], [74, 92], [62, 88]]); B.B('#c89050', [[59, 75], [69, 69], [84, 72], [85, 84], [74, 89], [64, 85]]); for (const [x, y, c] of [[66, 74, '#c8262c'], [74, 72, '#f4c838'], [81, 76, '#2c58a8'], [79, 84, '#fff8ea'], [68, 83, '#3c8c4c']]) B.O(c, x, y, 3); pole(B, [86, 92], [70, 58], 3); B.L('#2a1224', [[70, 58], [67, 51]], 5, 1); }
  },
  "Children's Doctor": {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true,
    body: coat(['#a89ca8', '#e4dcd8', '#ffffff'], '#8cb4e0', '#2f5fa8'),
    hat: (H, h) => { short(H, h); bowler(['#14101a', '#2a2230', '#48404c'], '#5a5a66')(H); },
    item: B => { B.L('#2a2436', [[33, 68], [20, 76], [18, 86], [26, 90], [33, 84]], 3); B.L('#2a2436', [[58, 67], [66, 76], [60, 86], [48, 88], [33, 84]], 3); B.O('#6c6880', 33, 84, 7); B.O('#d0ccdc', 33, 83, 5); B.D('#ffffff', 34, 80, 2, 2); }
  },
  'Office Clerk': {
    skin: 'rosy', jaw: 'narrow', nose: 'broad', hair: GINGER, moustache: true,
    body: coat(PLUM, '#ffffff', '#1c1424'),
    hat: (H, h) => { short(H, h); bowler(['#1c1824', '#343040', '#54505c'], '#14101a')(H); dots(H, '#bc7058', FRECKLES); },
    item: B => { paper(B, [[62, 56], [82, 56], [82, 72], [62, 72]], [[[65, 61], [78, 61]], [[65, 65], [76, 65]]]); B.B('#14101a', [[54, 74], [60, 68], [82, 68], [88, 74], [88, 92], [52, 92]]); B.L('#6c6880', [[58, 71], [84, 71]], 3); for (let r = 0; r < 3; r++) for (let x = 58 + r * 2; x < 84; x += 6) B.O(r === 2 ? '#a8a4bc' : '#e4e0f0', x, 77 + r * 5, 1.8); B.O(GOLD, 70, 70, 1.5); }
  },
  'Political Student': {
    skin: 'light', jaw: 'round', nose: 'long', hair: FAIR, glasses: '#8c6030',
    body: B => { coat(BOTTLE, '#fff8ea', '#c8262c')(B); B.O('#8c1420', 68, 77, 6); B.O('#e04c50', 68, 77, 3.5); B.L('#c8262c', [[66, 81], [63, 90]], 3); B.L('#c8262c', [[71, 81], [73, 90]], 3); },
    hat: (H, h) => { shaggy(H, h); H.L(h[1], [[34, 24], [28, 36]], 5, 1); H.L(h[2], [[40, 24], [34, 31]], 3, 1); H.B('#3a5a4a', [[25, 25], [28, 12], [44, 8], [60, 12], [66, 24], [46, 20]]); H.B('#54806c', [[42, 10], [56, 12], [62, 18], [48, 14]]); H.L('#1c3428', [[26, 23], [45, 19], [65, 23]], 4); H.B('#14241c', [[20, 27], [29, 22], [48, 21], [30, 28]]); },
    item: B => { for (const [y, c, d] of [[84, '#7c3424', 0], [76, '#2c5080', 3], [68, '#8c6c24', -1]]) { B.P(c, [[3 + d, y], [33 + d, y - 2], [33 + d, y + 7], [3 + d, y + 9]]); B.L('#fff4e0', [[8 + d, y + 4], [31 + d, y + 2]], 3); B.L(c, [[3 + d, y], [33 + d, y - 2]], 2); } }
  },

  // ---------------------------------------------------------------- Sydney, 1901
  'Federation Speaker': {
    skin: 'rosy', jaw: 'round', nose: 'hooked', hair: GREY, beard: 'long', moustache: 'big', old: true,
    body: B => { coat(['#1c1c2c', '#2a2a3a', '#46465c'], '#fff8ea')(B); band(B, '#2f5fa8', '#1c3c70'); B.O(GOLD, 58, 72, 4); B.O('#fff8ea', 58, 72, 1.5); },
    hat: (H, h) => { H.B(h[1], [[59, 26], [71, 34], [70, 50], [62, 48]]); H.B(h[1], [[29, 27], [23, 36], [25, 46], [31, 34]]); topHat(['#14101c', '#2a2436', '#48405c'], '#2f5fa8', { h: 22, w: 14, flare: 4, brim: 23 })(H); },
    item: B => { pole(B, [8, 92], [12, 52], 3); B.P('#1c3c80', [[12, 52], [34, 56], [33, 74], [12, 70]]); B.L('#fff8ea', [[13, 54], [22, 62]], 2); B.L('#fff8ea', [[22, 55], [13, 61]], 2); B.L('#c8262c', [[17, 54], [17, 62]], 2); B.L('#c8262c', [[13, 58], [22, 59]], 2); for (const [x, y] of [[27, 61], [30, 68], [24, 69], [17, 66]]) B.O('#fff8ea', x, y, 1.6); B.O(GOLD, 12, 50, 2.5); }
  },
  'Wool Grower': {
    skin: 'tan', jaw: 'wide', nose: 'long', hair: SANDY, beard: 'full', thick: true,
    body: waistcoat(['#8c7458', '#c8a880', '#e8d0a8'], ['#4c3420', '#6c4c30', '#8c6a44']),
    hat: (H, h) => { short(H, h); slouch(['#8c6c44', '#b8945c', '#d8b880'], '#4c3020', -2)(H); H.L('#bc7058', [[54, 45], [60, 46]]); },
    item: B => { for (const [x, y, r] of [[66, 80, 8], [76, 72, 9], [85, 80, 8], [72, 88, 9], [83, 90, 8]]) { B.O('#c8b8a8', x, y, r); B.O('#f1ece0', x + 1, y - 1, r - 2); B.O('#ffffff', x + 2, y - 3, r - 6); } B.L('#8a5434', [[60, 82], [88, 80]], 2); B.L('#8a5434', [[76, 64], [77, 92]], 2); }
  },
  'Customs Officer': {
    skin: 'light', jaw: 'square', nose: 'small', hair: BLACK, moustache: 'big', lidded: true, thick: true,
    body: B => { uniform(NAVY, GOLD, 2)(B); for (const x of [16, 72]) B.L(GOLD, [[x - 7, 72], [x + 7, 70]], 4); },
    hat: (H, h) => { short(H, h); peakCap(['#1c2c54', '#2f4a7a', '#4c70a4'], '#14101c', GOLD, 2)(H); H.L(GOLD, [[26, 22], [45, 19], [64, 22]], 2); },
    item: B => { B.B('#8c7458', [[56, 92], [60, 76], [68, 70], [66, 66], [82, 66], [80, 70], [88, 78], [88, 92]]); B.L('#4c3020', [[66, 70], [81, 70]], 3); paper(B, [[60, 58], [74, 55], [76, 68], [62, 70]], [[[60, 58], [69, 64]], [[69, 64], [74, 55]]]); B.O('#c8262c', 69, 64, 2); paper(B, [[74, 57], [86, 61], [83, 70], [72, 68]]); B.D('#2c58a8', 81, 61, 3, 3); }
  },
  'Gold Digger': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: GREY, beard: 'long', moustache: 'big', old: true, eyeW: 11,
    body: B => { plain(['#7c1c20', '#b83434', '#d85448'], '#efe2d4')(B); B.L('#3c2418', [[26, 70], [34, 92]], 5); B.L('#3c2418', [[64, 70], [58, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); slouch(['#3c2c20', '#5a4a3a', '#7c6850'], '#2a1c14', 4)(H); H.L('#2a1224', [[52, 8], [56, 14]], 2); dots(H, '#7c3c40', [[49, 47], [50, 48], [55, 46], [31, 47], [47, 28], [48, 29]]); },
    item: B => { B.B('#4a4660', [[52, 78], [70, 72], [88, 77], [80, 90], [62, 90]]); B.B('#8884a0', [[55, 78], [70, 74], [85, 77], [70, 82]]); B.B('#6c6478', [[60, 78], [70, 76], [80, 78], [70, 81]]); for (const [x, y, r] of [[66, 78, 2.6], [73, 76, 3.4], [78, 79, 2]]) { B.O('#c89030', x, y, r); B.O('#ffe08a', x + 0.5, y - 0.5, r - 1.2); } B.D('#ffffff', 74, 72, 2, 2); }
  },
  'Sailor from New Zealand': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true,
    body: B => { plain(['#a89ca8', '#e4dcd8', '#ffffff'], '#2f4a7a')(B); B.P('#2f4a7a', [[20, 72], [34, 66], [45, 80], [58, 65], [72, 71], [62, 78], [45, 88], [30, 80]]); B.L('#fff8ea', [[26, 73], [45, 84], [66, 72]]); B.P('#14101c', [[42, 80], [49, 80], [52, 92], [46, 86], [40, 92]]); },
    hat: (H, h) => { short(H, h); H.B('#2f4a7a', [[19, 20], [26, 10], [45, 7], [64, 10], [72, 20], [62, 26], [45, 22], [28, 26]]); H.B('#4c70a4', [[30, 11], [48, 8], [64, 12], [48, 14]]); H.L('#14101c', [[26, 23], [45, 20], [64, 23]], 4); H.O(GOLD, 38, 20, 2); },
    item: B => { for (let i = 0; i < 8; i++) { const a = i * 0.785; pole(B, [74, 78], [74 + Math.cos(a) * 17, 78 + Math.sin(a) * 17], 2); } ring(B, '#a87040', 74, 78, 11, 11, 4); B.O('#d8a050', 74, 78, 4); }
  },
  'Visitor from Canada': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: BROWN, beard: 'full', iris: '#2c5080',
    body: coat(['#4c141c', '#7a2a2e', '#a0444c'], '#e8d0a8'),
    hat: (H, h) => { short(H, h); H.B('#4c3020', [[21, 28], [19, 14], [30, 5], [48, 3], [64, 7], [72, 17], [68, 29], [56, 23], [44, 24], [32, 23]]); for (const [x, y] of [[26, 12], [33, 9], [42, 7], [52, 8], [62, 11], [68, 19], [30, 17], [44, 14], [56, 16], [24, 22], [64, 24], [36, 21]]) H.L('#8a6444', [[x, y], [x + 2, y + 3]], 2); H.L('#2c1c14', [[22, 26], [34, 21], [45, 23], [58, 21], [69, 27]], 2); },
    item: B => { pole(B, [66, 92], [78, 62], 5); B.P('#4a4660', [[64, 54], [88, 64], [84, 72], [60, 62]]); B.L('#a8a4bc', [[65, 57], [85, 66]], 3); B.P('#c8262c', [[20, 72], [22, 77], [26, 75], [25, 80], [30, 80], [26, 84], [27, 87], [21, 85], [20, 90], [19, 85], [13, 87], [14, 84], [10, 80], [15, 80], [14, 75], [18, 77]]); }
  },
  'Shearer': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: BROWN, moustache: 'big', stubble: true,
    body: B => { tunic(B, ['#2c4c60', '#4f6f80', '#7c9cac']); B.P('#d8b890', [[36, 65], [55, 65], [45, 80]]); B.L('#c8262c', [[24, 70], [60, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); H.B('#7a5a3a', [[24, 26], [28, 14], [46, 10], [62, 15], [68, 27], [46, 22]]); H.L('#a0805c', [[34, 15], [50, 13]], 2); H.L('#5a3e28', [[24, 25], [45, 20], [67, 26]], 3); H.B('#5a3e28', [[62, 22], [74, 30], [66, 32]]); },
    item: B => { B.P('#d0ccdc', [[70, 74], [67, 50], [76, 70]]); B.P('#ffffff', [[71, 71], [68, 55], [73, 69]]); B.P('#a8a4bc', [[76, 72], [83, 50], [84, 74]]); B.P('#e4e0f0', [[78, 70], [82, 56], [82, 71]]); B.L('#6c6880', [[73, 72], [76, 84], [78, 92]], 4); B.L('#6c6880', [[81, 72], [82, 84], [80, 92]], 4); B.O('#c8a064', 79, 83, 7, 4); }
  },
  'Migrant Farmer': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: FAIR, beard: 'jaw', stubble: true, eyeW: 11,
    body: kerchief(OLIVE, ['#8c5424', '#d8922c']),
    hat: (H, h) => { shaggy(H, h); H.P('#c9a860', [[27, 24], [31, 11], [45, 8], [60, 12], [63, 24]]); H.L('#8c5424', [[29, 20], [45, 18], [62, 20]], 3); H.B('#e8cc80', [[8, 28], [26, 22], [45, 22], [66, 21], [83, 27], [62, 28], [45, 27], [28, 29]]); H.L('#a87c38', [[10, 28], [30, 27], [46, 25], [64, 27], [81, 27]]); dots(H, '#bc7058', FRECKLES); },
    item: B => { for (const x of [60, 66, 72, 78, 84]) { B.L('#c8901c', [[74, 92], [x, 62]], 2); B.O('#f4c838', x, 60, 3, 6); B.L('#c8901c', [[x - 2, 57], [x + 2, 62]]); B.L('#ffe890', [[x + 1, 56], [x + 1, 61]]); } B.L('#8c2838', [[66, 80], [82, 80]], 5); }
  },
  'American Salesman': {
    skin: 'rosy', jaw: 'narrow', nose: 'hooked', hair: SANDY, moustache: true, eyeW: 11,
    body: B => { coat(['#8c7450', '#c9b48a', '#e8d8b0'], '#fff8ea')(B); B.P('#c8262c', [[36, 68], [45, 72], [55, 67], [54, 77], [45, 73], [37, 78]]); B.O('#8c1420', 45, 73, 3); },
    hat: (H, h) => { short(H, h); H.P('#e8d088', [[27, 24], [29, 12], [61, 11], [63, 24]]); H.P('#c8262c', [[28, 18], [62, 17], [63, 23], [27, 23]]); H.B('#c9a860', [[13, 26], [28, 22], [62, 21], [78, 25], [62, 28], [45, 27], [28, 29]]); H.L('#8c6830', [[31, 14], [59, 13]]); },
    item: B => { B.P('#8a5434', [[52, 86], [88, 84], [88, 92], [52, 92]]); B.L('#14101a', [[60, 86], [60, 70], [66, 64], [82, 66], [82, 86]], 7); B.L('#4a4660', [[61, 68], [66, 65], [80, 66]], 2); B.L(GOLD, [[65, 68], [78, 68]]); B.L('#d0ccdc', [[60, 72], [60, 84]], 2); ring(B, '#c89030', 83, 72, 5, 5, 2); B.O('#c8262c', 72, 60, 3, 4); }
  },
  'Chinese Traveler': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, moustache: true, lidded: true,
    back: (H, h) => { H.L(h[1], [[60, 30], [70, 48], [68, 66], [74, 84]], 7, 4); for (const y of [54, 62, 70, 78]) H.L(h[2], [[66, y], [72, y + 3]], 2); },
    body: B => { tunic(B, ['#1c3050', '#2f4a6a', '#48688c']); B.L('#14101c', [[45, 72], [52, 92]], 2); for (const [x, y] of [[46, 77], [49, 84], [51, 90]]) B.L('#e8b84a', [[x - 5, y], [x + 4, y - 1]], 2); B.L('#14101c', [[33, 66], [45, 74], [57, 65]], 3); },
    hat: (H, h) => { H.B('#c89480', [[28, 30], [33, 19], [45, 15], [58, 19], [62, 30], [46, 23]]); H.B('#14101c', [[27, 25], [30, 13], [45, 8], [60, 13], [63, 25], [45, 20]]); H.L('#342844', [[36, 12], [52, 11]], 2); H.L('#14101c', [[27, 24], [45, 19], [63, 24]], 4); H.O('#c8262c', 45, 7, 3.5); },
    item: B => { pole(B, [2, 58], [36, 74], 4); B.L('#c8a064', [[9, 62], [8, 74]]); B.B('#8c2838', [[0, 74], [10, 70], [18, 76], [16, 90], [3, 90]]); B.B('#c8463a', [[3, 76], [10, 73], [15, 77], [13, 86]]); B.L('#e8b84a', [[9, 72], [8, 89]], 2); B.O('#e8b84a', 9, 72, 2.5); }
  },

  // ---------------------------------------------------------------- the railway station, 1914
  'Stationmaster': {
    skin: 'rosy', jaw: 'wide', nose: 'straight', hair: GREY, moustache: 'big', old: true, thick: true,
    body: B => { uniform(['#1c2c54', '#2f4a7a', '#4c70a4'], GOLD)(B); B.L(GOLD, [[50, 79], [60, 86], [70, 80]], 2); },
    hat: (H, h) => { short(H, h); chops(H, h); peakCap(['#1c2c54', '#2f4a7a', '#4c70a4'], '#b8283c', GOLD, 4)(H); H.L(GOLD, [[26, 21], [45, 18], [64, 21]]); },
    item: B => { ring(B, '#c89030', 74, 80, 11, 11, 3); B.O('#fff4e0', 74, 80, 9.5); for (const [x, y] of [[74, 73], [81, 80], [74, 87], [67, 80]]) B.D('#2a1224', x, y, 2, 2); B.L('#2a1224', [[74, 80], [74, 74]], 2); B.L('#2a1224', [[74, 80], [79, 82]]); B.O(GOLD, 74, 67, 3); }
  },
  'Flower Seller': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: SANDY, female: true,
    body: kerchief(['#48582c', '#7a8a5a', '#9cac78'], ['#c8b0b4', '#f4f1e8']),
    hat: (H, h) => { bonnet(H, ['#c8b0b4', '#efe2d4', '#ffffff'], '#e0709c', h); H.O('#f08fb0', 58, 14, 5); H.O('#ffd75e', 58, 14, 2); },
    item: B => { for (const x of [64, 72, 80]) B.L('#3f7a3a', [[74, 92], [x, 70]], 2); B.P('#fff4e0', [[64, 80], [84, 80], [76, 92], [72, 92]]); for (const [x, y, c] of [[63, 70, '#f08fb0'], [72, 63, '#fff8ea'], [82, 68, '#c8262c'], [70, 75, '#ffd75e'], [79, 76, '#9c6cbc']]) { for (let i = 0; i < 5; i++) B.O(c, x + Math.cos(i * 1.257) * 3.5, y + Math.sin(i * 1.257) * 3.5, 2.8); B.O('#d8922c', x, y, 2); } B.L('#b8283c', [[68, 83], [80, 83]], 3); }
  },
  'Diplomat': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GREY, moustache: true, old: true, lidded: true, iris: '#2c5080',
    body: B => { coat(['#14101a', '#22202e', '#3c3850'], '#ffffff', '#2a1224')(B); band(B, '#e8b84a', '#a87c24'); B.O(GOLD, 24, 76, 4.5); B.O('#c8262c', 24, 76, 2); },
    hat: (H, h) => { short(H, h); topHat(['#14101a', '#24222e', '#44404c'], '#8a8a94', { h: 21, w: 15, brim: 23 })(H); ring(H, '#ffd25a', 52, 41, 8, 7.5, 1); H.L('#c89030', [[59, 45], [64, 60], [58, 72]]); },
    item: B => { paper(B, [[60, 62], [76, 60], [78, 80], [62, 82]], [[[63, 67], [73, 66]], [[63, 71], [74, 70]]]); paper(B, [[70, 66], [85, 68], [83, 82], [68, 80]], [[[73, 72], [81, 73]]]); B.O('#c8262c', 77, 76, 3); B.P('#3c1c14', [[54, 78], [88, 76], [87, 92], [55, 92]]); B.P('#6c3c24', [[57, 81], [85, 79], [84, 92], [58, 92]]); B.L(GOLD, [[68, 82], [76, 82]], 3); }
  },
  'Newsboy': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 12,
    body: waistcoat(['#8c8074', '#c8bca8', '#e8e0d0'], ['#4c3c28', '#7a6a4a', '#9c8a64']),
    hat: (H, h) => { shaggy(H, h); H.B('#5a4a3a', [[16, 24], [24, 10], [45, 5], [66, 10], [76, 22], [66, 28], [46, 22], [28, 27]]); H.B('#7c6850', [[28, 12], [46, 7], [62, 12], [46, 15]]); H.L('#3a2c20', [[45, 7], [30, 23]]); H.L('#3a2c20', [[45, 7], [62, 24]]); H.B('#3a2c20', [[15, 29], [28, 23], [48, 22], [28, 30]]); H.O('#3a2c20', 45, 6, 3); H.L('#7c3c40', [[52, 49], [56, 47]], 2); },
    item: B => { paper(B, [[2, 66], [34, 62], [38, 90], [6, 92]]); B.L('#2a1224', [[7, 71], [30, 68]], 5); B.L('#fff4e0', [[13, 70], [14, 71]]); B.L('#fff4e0', [[22, 69], [23, 70]]); for (const y of [78, 82, 86]) { B.L('#8c6c8c', [[9, y], [19, y - 1]]); B.L('#8c6c8c', [[23, y - 2], [33, y - 3]]); } }
  },
  'Young Recruit': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: FAIR, eyeW: 12, iris: '#2c5080',
    body: B => { uniform(['#404c34', '#6a7a5a', '#8c9c78'], '#d8a050')(B); B.L('#6c4428', [[24, 70], [34, 92]], 5); },
    hat: (H, h) => { short(H, h); peakCap(['#4c583c', '#6a7a5a', '#90a07c'], '#8c2838', '#d8a050', 1)(H); dots(H, '#bc7058', FRECKLES); },
    item: B => { pole(B, [86, 92], [74, 52], 6); B.L('#4a4660', [[77, 62], [70, 38]], 4); for (let i = 0; i < 5; i++) B.O('#f08fb0', 69 + Math.cos(i * 1.257) * 4, 34 + Math.sin(i * 1.257) * 4, 3); B.O('#ffd75e', 69, 34, 2.5); B.L('#3f7a3a', [[72, 46], [80, 42]], 3, 1); }
  },
  'Stoker': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { tunic(B, ['#1c2c54', '#2f4a7a', '#4c70a4']); B.P('#e4dcd8', [[36, 65], [55, 65], [52, 82], [40, 82]]); B.L('#c8262c', [[32, 67], [45, 76], [58, 66]], 4); },
    hat: (H, h) => { H.B('#e4dcd8', [[24, 28], [26, 16], [38, 11], [54, 11], [64, 18], [66, 28], [46, 22]]); H.L('#ffffff', [[36, 14], [54, 14]], 2); H.L('#a89ca8', [[25, 26], [45, 20], [65, 26]], 3); H.L('#e4dcd8', [[64, 24], [74, 32]], 5, 2); dots(H, '#2a1224', [[49, 47], [50, 47], [55, 45], [56, 46], [31, 48], [30, 49], [46, 27], [47, 27], [54, 50]]); H.L('#9cd8f0', [[58, 33], [60, 37]], 2, 1); },
    item: B => { pole(B, [2, 58], [20, 80], 5); B.P('#4a4660', [[14, 76], [26, 72], [38, 86], [26, 92], [14, 92]]); B.L('#a8a4bc', [[16, 78], [26, 74], [36, 85]], 2); for (const [x, y, r] of [[22, 77, 5], [29, 80, 4], [24, 83, 4]]) { B.O('#2a1224', x, y, r); B.O('#e85c24', x, y, r - 2); B.D('#ffe08a', x, y - 1, 2, 2); } }
  },
  'Balkan Traveler': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: 'big', thick: true, stubble: true,
    body: B => { waistcoat(['#a89c8c', '#d8ccc0', '#f4f1e8'], ['#4c1c20', '#7c3030', '#a04c40'], GOLD)(B); for (const y of [76, 82, 88]) { B.O('#e8b84a', 29, y, 2); B.O('#e8b84a', 63, y, 2); } B.L('#e8b84a', [[34, 70], [43, 84]]); B.L('#e8b84a', [[57, 69], [49, 84]]); },
    hat: (H, h) => { short(H, h); H.B('#1c1424', [[23, 27], [23, 16], [34, 9], [46, 13], [58, 8], [68, 16], [68, 28], [46, 22]]); H.B('#342844', [[46, 15], [58, 10], [66, 17], [56, 18]]); H.L('#453c54', [[27, 17], [45, 19], [66, 18]], 2); H.L('#14101a', [[24, 26], [45, 21], [67, 26]], 3); H.O('#c8463a', 36, 18, 2.5); },
    item: B => { B.P('#1c3430', [[62, 68], [86, 66], [88, 90], [64, 92]]); B.P('#2c544c', [[65, 70], [84, 69], [85, 87], [66, 89]]); B.L('#e8b84a', [[70, 76], [80, 75]], 2); B.L('#e8b84a', [[75, 72], [75, 84]], 2); B.L('#fff4e0', [[65, 91], [88, 89]], 3); }
  },
  'Arms Maker': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'jaw', moustache: 'big', lidded: true, eyeW: 8,
    body: B => { coat(['#20202a', '#3a3a46', '#56566a'], '#fff8ea', '#14101c')(B); B.P('#c89030', [[33, 81], [45, 91], [56, 79], [58, 92], [32, 92]]); B.L(GOLD, [[34, 85], [46, 91], [56, 85]], 2); },
    hat: (H, h) => { short(H, h); topHat(['#14101c', '#2a2a3a', '#46465a'], '#c89030', { h: 16, w: 18, flare: 1, brim: 26 })(H); },
    item: B => { B.P('#8c6c24', [[66, 92], [66, 66], [84, 66], [84, 92]]); B.P('#d8a840', [[69, 92], [69, 66], [79, 66], [79, 92]]); B.P('#4a4660', [[66, 66], [68, 54], [75, 44], [82, 54], [84, 66]]); B.P('#a8a4bc', [[70, 64], [71, 55], [75, 48], [76, 64]]); B.L('#c8262c', [[66, 70], [84, 70]], 3); }
  },
  'Old Gentleman': {
    skin: 'rosy', jaw: 'gaunt', nose: 'small', hair: WHITE, beard: 'full', moustache: true, old: true, lidded: true,
    body: coat(['#3c3c4c', '#5a5a6a', '#7c7c8c'], '#fff8ea', '#4c2850'),
    hat: (H, h) => { hairCap(H, h, 28); H.B(h[1], [[26, 26], [24, 14], [34, 8], [48, 10], [62, 12], [69, 24], [68, 40], [62, 36], [60, 24], [46, 20], [34, 23]]); H.L(h[3], [[30, 14], [42, 12], [56, 16], [64, 24]], 2); H.L(h[0], [[30, 22], [40, 16], [52, 17]]); },
    item: B => { B.L('#4c2c18', [[76, 92], [76, 68], [72, 62], [65, 63], [64, 69]], 5); B.L('#a87040', [[75, 92], [75, 68], [71, 63], [66, 64]], 2); B.L(GOLD, [[73, 76], [80, 76]], 3); }
  }
};

for (const name in FACES) FACES[name].moods = MOODS[name];
// townsfolk
Object.assign(FACES, {
  'Reforming Lawyer': folk('light long straight brown jawbeard gl', 'coat #4a4458 #b8312a', 'top #3a3a46 #8a8a94', 'paper', { 'Enlightenment writers go': 'happy', 'Business families have g': 'happy' }),
  'Printer': folk('light wide broad dark bigmo', 'apron #5a6a4a #4a4458', 'flat #7a5a3a', 'paper', { 'The king was short of mo': 'worried', 'Revolutionary leaders so': 'sad' }),
  'Former Jailer': folk('light square broad brown bigmo thick', 'uni #2f4a7a #b8312a', 'bicorn #22202e #f4f1e8', 'keys'),
  'Cabinetmaker': folk('light soft straight auburn mo', 'apron #7a3a2e #c8a064', 'cap #b8312a #e8dcc0', 'hammer'),
  'Seamstress': folk('rosy narrow small dark f', 'dress #5a4a6a #f4f1e8', 'bun', 'cloth #d8607c', { 'Robespierre fell in 1794': 'sad' }),
  'Schoolmaster': folk('light long long brown gl lid', 'coat #3a4a5a #3c5c48', 'part', 'book #7a2a2a', { 'Napoleon keeps equality ': 'happy' }),
  'Young Piecer': folk('rosy round small brown child wide', 'vest #5a5a5a #a8a89a', 'shaggy', 'spindle', { 'I crawl under the machin': 'sad' }),
  'Mill Mechanic': folk('light square straight ginger stubble mo', 'apron #5a6a7a #3a2a22', 'flat #4a4a56', 'spanner'),
  'Old Hand Weaver': folk('light gaunt hooked grey jawbeard old', 'vest #6a5a3a #d8d0c0', 'balding', 'shuttle #a8303c', { 'Some workers threaten to': 'worried' }),
  'Coal Miner': folk('tan wide broad black full mo stubble', 'vest #3a3440 #7a6a5a', 'flat #2a2a3a', 'shovel'),
  'Mill Woman': folk('light soft small brown f', 'apron #4f6f80 #e8e0d0', 'bonnet #e8e0d0 #5a6a4a', 'cloth #c8b890'),
  'Court Noble': folk('rosy long hooked grey bigmo old lid', 'uni #5a2a2e #e8b84a', 'helmet', 'cane'),
  'University Student': folk('light narrow straight fair wide', 'coat #3a5a4a #e8b84a', 'flat #3a5a4a', 'book #3c4c7c'),
  'Professor': folk('rosy round long white full mo old gl', 'coat #5a6a4a #5a4630', 'bowler #3a2a22', 'book #5a3a22'),
  'Union Organizer': folk('tan square straight black f thick', 'plain #7a3040 #f1ece0', 'flat #3a3440', 'paper', { 'Germany passed social in': 'sad' }),
  'Shop Manager': folk('light wide small dark bigmo', 'coat #c9b48a #b8312a', 'bowler #7a5a3a', 'purse'),
  'Suffragette': folk('rosy narrow straight auburn f ear', 'drape #f1ece0 #5a3a7a', 'lady #2f6a5a #5a3a7a #3f8a4a', 'flag #5a3a7a'),
  'Painter': folk('light gaunt long brown goatee mo', 'vest #4f6f80 #e8dcc0', 'flat #241c2c', 'palette'),
  'Football Player': folk('tan square broad brown bigmo', 'bands #b8303c #f4f1e8', 'part', 'ball', { 'Shorter hours gave worke': 'happy' }),
  'Colonial Secretary': folk('light long hooked salt mo lid', 'uni #3a4a5a #e8b84a', 'peaked #3a4a5a #e8b84a', 'scroll', { 'Britain first sent convi': 'happy' }),
  'Signalman': folk('tan round straight black bigmo', 'uni #3a5a4a #2a3a2a', 'peaked #2a3a2a #ffd25a', 'flag #c8262c'),
  'Retired Diplomat': folk('rosy soft long white bigmo old lid', 'coat #2a2632 #e8b84a', 'top #22202e #8a8a94', 'cane', { 'Europe has split into tw': 'worried' })
});
export default FACES;
