// Just enough of a browser and of Phaser for node to run an arena fight.
globalThis.window = globalThis.window || { addEventListener() {}, innerWidth: 960, innerHeight: 540, devicePixelRatio: 1 };
globalThis.document = globalThis.document || { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }), getElementById: () => ({}) };
globalThis.location = globalThis.location || { search: '', hostname: 'localhost' };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
globalThis.Phaser = { Scene: class {}, Math: { Clamp: (v, a, b) => Math.max(a, Math.min(b, v)), Between: a => a } };
