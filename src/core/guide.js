// A gold arrow that shows where to go next.
// A quest step can say where it happens: "go": { "area": "hangzhou", "npc": "2" }.
// npc can be one key, a list of keys (the nearest one still marked with "!" wins), or "gate".
// In the right place the arrow bobs over that person. Anywhere else it points to the way out.
// "go": { "shards": true } points at time shards lying in this place, else at the way out.
// Steps without "go" show no arrow, so chapters that do not use this are unchanged.
import { W, H } from '../config.js';
import { txt } from './ui.js';
import { doorTarget } from './indoor.js';

const TOP = 16, BOT = 15, PAD = 14;
const HIGH = 46;   // the arrow stays below the HUD chips under the top bar

export function currentStep(scene) {
  for (const q of scene.world.quests || []) {
    if (q.start && !scene.ok(q.start)) continue;
    const step = q.steps.find(s => !scene.ok(s.done));
    if (step) return step;
  }
  return null;
}

export class Guide {
  constructor(scene) {
    this.scene = scene;
    this.arrow = scene.add.triangle(0, 0, 0, -6, 0, 6, 13, 0, 0xffd75e).setStrokeStyle(1, 0x3a2600).setDepth(60).setVisible(false);
    this.label = txt(scene, 0, 0, '', { ox: 0.5, oy: 0.5, color: '#ffd75e' }).setFontSize(13).setDepth(60).setVisible(false);
    this.targets = [];
  }

  // Work out the possible targets again (after talking, after the step changes).
  refresh() {
    const s = this.scene, step = currentStep(s), go = step && (step.go || (s.world.sea && step.door && { area: step.door[0], door: step.door[1] }));
    this.targets = [];
    if (!go) { this.auto(step); return; }
    const exits = () => Object.entries(s.area.exits || {}).forEach(([ch, def]) => (s.exits[ch] || []).forEach(t =>
      this.targets.push({ x: t.x, y: t.y, h: 22, name: def.name || 'Way out' })));
    if (go.shards) {      // time shards still lying in this place, else the way out to look elsewhere
      if (s.shards.length) this.targets = s.shards.map(sh => ({ x: sh.x, y: sh.y, h: 22, name: 'Time shard' }));
      else exits();
      return;
    }
    if (go.area !== s.state.area) { exits(); return; }
    if (go.npc === 'gate') { if (s.gate) this.targets = [{ x: s.gate.x, y: s.gate.y, h: 40, name: 'The rift' }]; return; }
    if (go.door) { const d = doorTarget(s, go.door); this.targets = d ? [{ ...d, name: go.door.slice(5) }] : [{ door: go.door }]; return; }
    const keys = [].concat(go.npc || []).map(String);
    const list = s.npcs.filter(n => keys.includes(String(n.key)));
    const marked = list.filter(n => n.mark.visible);
    this.targets = (marked.length ? marked : list).map(n => ({ npc: n, h: 46, name: n.def.name }));
  }

  // A chapter with no "go" on its steps and no arrow of its own still gets one: find who
  // or what gives the flags this step still needs, here or through the nearest way out.
  auto(step) {
    const s = this.scene;
    if (!step || s.mod || s.code || s.world.sea || s.scene.key !== 'World') return;
    const name = c => c.replace(/^!/, '').replace(/>=\d+$/, '');
    const need = [].concat(step.done || []).filter(c => !s.ok(c)).map(name);
    if (!need.length) return;
    const gives = act => !!act && ((act.set || []).some(f => need.includes(f)) || Object.keys(act.add || {}).some(f => need.includes(f)));
    const talkGives = def => (def.talk || []).some(t => gives(t.do) || (t.quiz && t.quiz.win && gives(t.quiz.win.do)));
    const here = [];
    s.npcs.forEach(n => { if (talkGives(n.def)) here.push({ npc: n, h: 46, name: n.def.name }); });
    s.items.forEach(it => { if (it.img.visible && gives(it.def.do)) here.push({ x: it.x, y: it.y, h: 22, name: 'Pick up' }); });
    if (here.length) {
      const marked = here.filter(t => t.npc && t.npc.mark.visible);
      this.targets = marked.length ? marked : here;
      return;
    }
    // Not in this place: which other places have it, and which way out leads there first?
    const areas = s.world.areas, holds = {};
    Object.entries(areas).forEach(([id, a]) => {
      holds[id] = Object.values(a.npcs || {}).some(talkGives) || Object.values(a.items || {}).some(d => gives(d.do));
    });
    const seen = { [s.state.area]: true };
    let queue = Object.entries(s.area.exits || {}).filter(([, d]) => areas[d.to]).map(([ch, d]) => ({ ch, id: d.to }));
    while (queue.length) {
      const next = [];
      for (const q of queue) {
        if (seen[q.id]) continue;
        seen[q.id] = true;
        if (holds[q.id]) {
          const def = s.area.exits[q.ch];
          this.targets = (s.exits[q.ch] || []).map(t => ({ x: t.x, y: t.y, h: 22, name: def.name || 'This way' }));
          return;
        }
        Object.values(areas[q.id].exits || {}).forEach(d => { if (areas[d.to] && !seen[d.to]) next.push({ ch: q.ch, id: d.to }); });
      }
      queue = next;
    }
  }

  update(time) {
    const s = this.scene;
    const pos = t => t.npc ? { x: t.npc.img.x, y: t.npc.img.y } : t;
    let best = null, bd = Infinity;
    if (this.targets[0] && this.targets[0].door) this.refresh();   // the doors were not ready yet
    for (const t of this.targets) {
      if (t.door) continue;
      const p = pos(t), d = Math.hypot(p.x - s.px, p.y - s.py);
      if (d < bd) { bd = d; best = t; }
    }
    const show = best && !s.busy() && bd > 20;
    this.arrow.setVisible(!!show); this.label.setVisible(!!show);
    if (!show) return;
    const p = pos(best);
    const x = s.sx(p.x), y = s.sy(p.y - best.h) + Math.sin(time / 180) * 3;
    if (x > PAD && x < W - PAD && y > HIGH && y < H - BOT - PAD) {
      // On screen: bob straight down over the target.
      this.arrow.setPosition(x, y).setRotation(Math.PI / 2);
      this.label.setText(best.name).setPosition(x, y - 14);
    } else {
      // Off screen: sit on the edge and point the way.
      const cx = s.sx(s.px), cy = s.sy(s.py - 16), a = Math.atan2(y - cy, x - cx);
      const ex = Math.min(Math.max(x, PAD), W - PAD), ey = Math.min(Math.max(y, HIGH), H - BOT - PAD);
      this.arrow.setPosition(ex, ey).setRotation(a);
      const lx = Math.min(Math.max(ex - Math.cos(a) * 22, 50), W - 50), ly = Math.min(Math.max(ey - Math.sin(a) * 14, TOP + 8), H - BOT - 8);
      this.label.setText(best.name).setPosition(lx, ly);
    }
  }
}
