// node nationstreet.mjs : the whole street of Run the Country at chosen moments, to look at the art. No playing.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 100000);
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=28&k=lead`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await sleep(400); await ev(`window.G=timeRift;window.P=__learn.party`); for (let i = 0; i < 20 && !(await ev(`P.askGo();return P.phase==='play'`)); i++) await sleep(100);
await ev(`G.loop.sleep();window.T=performance.now();window.go=(x,o,u)=>{Object.assign(P.n,o);P.game.show(P);P.me.x=P.me.rx=x;P.camX=Math.max(0,Math.min(1000,x-240));P.t=5;for(let i=0;i<3;i++){P.rest=P.year*(1-u);T+=16;G.step(T,16)}}`);
for (const [name, x, o, u] of [['s_west', 230, { trust: 6, army: 2 }, 0.4], ['s_mid', 640, { statue: 1 }, 0.4], ['s_ban', 300, { banned: true, everBanned: true, army: 4, statue: 3 }, 0.6], ['s_school', 980, { banned: false, school: 3, clinic: 2, factory: 1 }, 0.4], ['s_east', 1250, { factory: 2, farms: 6 }, 0.5], ['s_dusk', 1060, { }, 0.97]]) { await ev(`go(${x},${JSON.stringify(o)},${u})`); await sleep(60); await shot(name); }
await done();
