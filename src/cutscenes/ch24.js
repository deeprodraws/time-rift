// Chapter 24's animated shots. Each is painted in its own file with the shared
// painters of scenery.js. How the look works: docs/cutscene-style.md

import { march } from './ch24march.js';              // the 1930s: armies on parade
import { blitz, tear } from './ch24blitz.js';        // London, 1940, and the rift over it
import { ruins, flags } from './ch24after.js';       // 1945, then the new nations

export default { march, blitz, tear, ruins, flags };
