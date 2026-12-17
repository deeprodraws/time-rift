// Chapter 25's animated shots. Each is painted in its own file with the shared
// painters of scenery.js. How the look works: docs/cutscene-style.md

import { orbit } from './ch25orbit.js';      // the planet tied together
import { kerala } from './ch25kerala.js';    // a dish on a roof in southern India
import { rift } from './ch25rift.js';        // the television tears open
import { planet } from './ch25two.js';       // the two faces of the new world
import { close } from './ch25close.js';      // one shared sky

export default { orbit, kerala, rift, planet, close };
