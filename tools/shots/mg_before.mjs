import {chapter,ev,shot,sleep,done,hush} from './play.mjs';
await chapter('ch21-russia-and-japan');
await ev(`const m=await import('/src/minigames/learn.js');const L=(await import('/src/minigames/learn/ch21.js')).LEARN;const L23=(await import('/src/minigames/learn/ch22.js')).LEARN;window.go=(sp)=>{if(s.overlay)s.closeOverlay();const r=s.panel('Test');m.playLearn(s,r,sp,()=>{})};window.LL={...L,nile:L23.nile}`);
for(const k of ['compare','who','meiji','war','nile','tsar']){await ev(`go(LL.${k})`);await sleep(2600);await shot('b_'+k)}
await done();
