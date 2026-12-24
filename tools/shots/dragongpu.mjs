// node dragongpu.mjs : which part of Lantern Dragons keeps the graphics card busy (faked in software)? Hides one part after another.
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=20&k=names`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
console.log(await ev(`const P=__learn.party,G=timeRift;P.pages=null;G.loop.sleep();let T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();const st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(900);G.scene.render=R;P.game.draw=()=>{};
const g=G.renderer.gl,fin=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));let calls=0;const d0=g.drawArrays.bind(g);g.drawArrays=(...a)=>{calls++;d0(...a)};
const ms=()=>{st(4);fin();calls=0;const t=performance.now();st(30);fin();return ((performance.now()-t)/30).toFixed(1)+' ('+Math.round(calls/30)+' draws)'};const out=['all '+ms()];
const hide=(n,l)=>{l=[].concat(l);const v=l.map(m=>m.renderFlags),a=l.map(m=>m.alpha);l.forEach(m=>m.renderFlags=0);out.push('without '+n+' '+ms());l.forEach((m,i)=>m.renderFlags=v[i])};
hide('sky',P.sky);hide('water',P.water);hide('mist',P.mist);hide('pools',P.players.flatMap(p=>p.pools));hide('halos',P.lamps.map(o=>o.halo));hide('actors',P.actors);hide('signs',P.signs);hide('hud',P.hud);hide('floor',P.floor);return out.join('\\n')`)); await done();
