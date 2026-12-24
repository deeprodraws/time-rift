// how long a party game takes to paint its pictures the first time: node paintms.mjs ch key
import { open, ev, sleep, done } from './play.mjs';
const quit = setTimeout(done, 45000), [ch, k] = process.argv.slice(2);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
console.log(k, 'build ms:', await ev(`const P=__learn.party,S=P.S;for(const q of S.textures.getTextureKeys())if(/^(canal|camp)_(top|land)/.test(q))0;const a=performance.now();P.lobbyAt=0;P.go();return Math.round(performance.now()-a)`));
clearTimeout(quit); await done();
