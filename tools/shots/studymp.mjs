// node studymp.mjs : two friends read the story pages. One press must not start the round while one still reads.
import { open, ev, sleep, shot, done } from './play.mjs';
await open('http://127.0.0.1:8172/tools/party.html?ch=18&k=reform&mp=2');
const F = `const f=[...document.querySelectorAll('iframe')].map(x=>x.contentWindow),L=i=>f[i]&&f[i].__learn&&f[i].__learn.party,A=L(0),B=L(1);`;
for (let i = 0; i < 60 && !(await ev(F + 'return !!A')); i++) await sleep(200);
await sleep(1500);
// the friend accepts the invitation
for (let i = 0; i < 30 && !(await ev(F + 'if(B)return true;f[1].dispatchEvent(new f[1].KeyboardEvent("keydown",{code:"KeyY",key:"y",keyCode:89}));return false')); i++) await sleep(300);
const say = async s => console.log(s, JSON.stringify(await ev(F + 'return {A:A.phase,pagesA:!!A.pages,B:B?B.phase:"none",pagesB:!!(B&&B.pages),inn:A.net?A.net.joined().length:0}')));
await say('both open');
for (let i = 0; i < 4; i++) { await ev(F + 'A.down({code:"Space"});A.keys={};'); await sleep(110); }
await sleep(900); await ev(F + 'A.down({code:"Space"});A.keys={};'); await sleep(250); await say('A read, pressed once'); await shot('ask');
for (let i = 0; i < 4; i++) { await ev(F + 'B.down({code:"Space"});B.keys={};'); await sleep(150); } await sleep(500); await say('B has read'); await shot('both');
await ev(F + 'A.down({code:"Space"});A.keys={};'); await sleep(700); await say('A starts');
await done();
