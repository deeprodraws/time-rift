// Chapter 30 cutscene shots: the Berlin Wall comes down, the map of 1991 where
// the Soviet Union breaks into its republics, the Paris summit where the last
// rift opens, the signing of the climate pact, and the rift closing for good.
// Original art, painted in code. Each shot has a file of its own:
//   ch30map (coastlines and borders), ch30people (the cast), ch30paris (tower,
//   roofs, flags, hall), ch30ages (the small pictures), ch30reel (cuts and camera).

import { wall } from './ch30shot1.js';
import { map } from './ch30shot2.js';
import { summit } from './ch30shot3.js';
import { signing } from './ch30shot4.js';
import { rift } from './ch30shot5.js';

export default { wall, map, summit, signing, rift };
