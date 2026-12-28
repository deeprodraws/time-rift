// node study.mjs : the story pages before a round, alone and with a friend (pages injected into Snowball Square)
import { open, ev, sleep, shot, key, done, errs } from './play.mjs';
const U = 'http://127.0.0.1:8172/tools/party.html?ch=14&k=beards';
const T = `[{h:'Japan falls apart',t:'By 1500 Japan had an emperor and a shogun, but neither was really in charge. About 300 warlords, called daimyo, fought each other for land for a hundred years.',facts:[['Daimyo','A warlord who ruled his own piece of Japan'],['Shogun','The top general, who was supposed to rule them all']]},{h:'Three men unite it',t:'Three warlords, one after another, put the country back together.',facts:[['Nobunaga','Started it. He used guns, which were new in Japan'],['Hideyoshi','Finished it. He was born a peasant'],['Ieyasu','Kept it. His family ruled for over 250 years']]}]`;
await open(U); for (let i = 0; i < 100 && !(await ev('return !!(window.__learn&&__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;P.spec.teach=${T};P.lobby()`); await sleep(300); await shot('page1');
await key(' '); await sleep(300); await shot('page2'); await key('ArrowLeft'); await sleep(200);
console.log('back works', await ev('return !!P.pages&&P.phase')); await key(' '); await sleep(150); await key(' '); await sleep(300); await shot('lobby');
console.log('pages closed', await ev('return !P.pages'), 'phase', await ev('return P.phase')); await sleep(400); await key(' '); await sleep(300); console.log('after SPACE', await ev('return P.phase'));
console.log('deck', await ev(`const {Deck}=await import('/src/minigames/party/teach.js');const run=k=>{const d=new Deck([...'abcdefghijkl'].map(t=>({t})),Math.random,8);let s='';for(let i=0;i<24;i++){const c=d.next(),h=c.hint,ok=h||Math.random()<k;s+=h?c.item.t.toUpperCase():c.item.t;if(!ok)s+='!';d.answer(ok);}return s;};return [run(1),run(.6)].join('  ')`));
await done();
