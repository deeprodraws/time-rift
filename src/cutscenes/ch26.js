// Chapter 26's animated shots. Each is painted in its own file with the shared
// painters of scenery.js. How the look works: docs/cutscene-style.md

import { ruins } from './ch26ruins.js';        // Europe in 1945, two new flags
import { curtain } from './ch26curtain.js';    // the Iron Curtain
import { airlift } from './ch26airlift.js';    // Berlin, 1948, and the rift
import { split, sputnik } from './ch26after.js'; // two Europes, then the beeping star

export default { ruins, curtain, airlift, split, sputnik };
