// The longest freezes a slow computer feels before a game starts. node homerload.mjs 29 rim [slowdown 4] (slowloads twin, which knows that this art file is called homer)
// Opens the page fresh, slows the processor, then times the title card (all its art) and pressing start.
import { open, ev, sleep, done, cmd } from './play.mjs';
const [ch, k, slow = '4'] = process.argv.slice(2);
setTimeout(async () => { console.log('took too long'); await done(); }, 40000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=1`);
for (let i = 0; i < 100 && !(await ev('return !!(window.timeRift&&window.timeRift.scene.scenes.length)')); i++) await sleep(150);
await sleep(1500); await cmd('Emulation.setCPUThrottlingRate', { rate: +slow });
const name = { firedrill: 'camps', canals: 'canals', cuneiform: 'carts', catapult: 'siege', stars: 'stars', rim: 'homer' }[k] || k;
console.log(k, 'x' + slow, await ev(`const {partyFor}=await import('/src/minigames/party/index.js'),S=timeRift.scene.getScenes(true)[0],g=partyFor({party:'${name}'}),T=S.textures;
const A=await import('/src/minigames/party/${name}-art.js'),rows=[];const z0=performance.now();const sc=[0,1].map(i=>{const q=performance.now();A.backTex(S,i);A.parkTex(S,i);A.waveTex(S,i,0);A.waveTex(S,i,1);A.haloTex(S,i);A.bandTex(S,i);return Math.round(performance.now()-q)});rows.push(["scenes "+sc.join("/"),9999]);let t=performance.now(),t0=t;const add=T.addCanvas;T.addCanvas=function(n,...a){const z=performance.now();rows.push([n,Math.round(z-t)]);t=z;return add.call(this,n,...a)};
const only=Object.entries(A).filter(([n,f])=>/Tex$|Parts$|^paintAll$/.test(n)&&typeof f==='function'),parts=[];for(const [n,f] of only){const q=performance.now();try{f(S);parts.push(n+' '+Math.round(performance.now()-q))}catch(e){parts.push(n+' skipped')}}
const all=Math.round(performance.now()-t0);T.addCanvas=add;return 'all art '+all+' ms: '+parts.join(', ')+' | slowest '+rows.sort((a,b)=>b[1]-a[1]).slice(0,5).join(' ')`)); await done();
