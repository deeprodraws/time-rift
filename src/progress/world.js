// Progression inside a chapter's overworld (WorldScene and the chapter scenes
// built on it). One call from WorldScene.create: attachWorld(this). From then
// on it watches the story (flags, areas, time shards) for Codex triggers,
// draws the hidden discoveries of the current area, dresses the hero in the
// adds the C key for the Codex. It never edits a chapter's
// own code or save, and if anything here fails it switches itself off.
import { TILE } from '../core/tiles.js';
import { burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { makePerson } from '../core/people.js';
import { loadProgressData, PD } from './data.js';
import { progress } from './store.js';
import * as E from './engine.js';
import { iconTex, glintTex, stoneTex, doorTex } from './art.js';
import { openCodex } from './ui.js';
import { openRoom } from './room.js';
import { toast } from './toast.js';

const LOOKS = {
  stranger: { robe: '#3a3348', hat: 'hood', hatCol: '#2a2438', sash: '#7a5a2a' },
  scholar: { robe: '#4a3f6a', hat: 'cap', hatCol: '#2a2438', collar: '#e8dcb8', item: 'book' },
  merchant: { tunic: '#8a5a2a', legs: '#4a3a2a', hat: 'scarf', hatCol: '#c9a24a', sash: '#2f6b5a', item: 'scroll' },
  pilgrim: { robe: '#7a6a52', hat: 'hood', hatCol: '#5a4a3a', sash: '#3a2a22', item: 'staff' }
};
const SKIN_BY_CHAPTER = { 7: 'dark', 8: 'brown', 15: 'tan' };

const at = ([tx, ty]) => ({ x: tx * TILE + 8, y: ty * TILE + 14 });

export function attachWorld(S) {
  const gen = (S.__progressGen = (S.__progressGen || 0) + 1);
  loadProgressData().then(() => {
    if (S.__progressGen !== gen || !S.sys.isActive() || !S.state) return;
    try { new WorldProgress(S); } catch (e) { console.warn('[progress] world', e); }
  }).catch(() => {});
}

class WorldProgress {
  constructor(S) {
    this.S = S;
    this.chId = S.chapter && S.chapter.id;
    this.ch = PD.chapters[this.chId] || null;
    this.dead = false;
    this.items = [];          // secret things drawn in this area
    this.layerRef = null;
    this.pollT = 0;
    this.shardMap = this.mapShards();
    // Catch up on what happened before progression existed (or before data loaded).
    this.seenFlags = {};
    this.seenTaken = {};
    this.catchUp();

    this.onPost = (time, delta) => {
      if (this.dead) return;
      try { this.frame(time, Math.min(delta, 100)); } catch (e) { this.dead = true; console.warn('[progress] switched off for this visit', e); }
    };
    S.events.on('postupdate', this.onPost);
    this.onKey = ev => {
      if (this.dead) return;
      try {
        if (ev.key === 'c' || ev.key === 'C') this.openCodex();
        // After the scene's own SPACE handlers, so a story person or an open
        // dialog always comes first.
        else if (ev.key === ' ' || ev.key === 'Enter') this.S.time.delayedCall(0, () => { if (!this.dead) this.interact(); });
      } catch (e) { console.warn('[progress] key', e); }
    };
    S.input.keyboard.on('keydown', this.onKey);
    S.progress = this;   // the journal's Codex button and tests use this
    S.events.once('shutdown', () => this.destroy());
  }

  destroy() {
    this.dead = true;
    this.S.events.off('postupdate', this.onPost);
    if (this.S.input && this.S.input.keyboard) this.S.input.keyboard.off('keydown', this.onKey);
    if (this.S.progress === this) this.S.progress = null;
  }

  openCodex() {
    // the journal does not count as busy: the Codex button and C both close it first
    if (this.S.busy() && !(this.S.overlay && this.S.overlay.isJournal && !this.S.dialog.active && !this.S.quiz)) return;
    openCodex(this.S, { chapter: this.chId });
  }

  // eid "area:x,y" of every time shard in the chapter, with its scroll text.
  mapShards() {
    const out = {};
    const areas = (this.S.world && this.S.world.areas) || {};
    Object.entries(areas).forEach(([id, a]) => {
      let n = 0;
      (a.map || []).forEach((row, ty) => {
        for (let tx = 0; tx < row.length; tx++) if (row[tx] === '*') out[`${id}:${tx},${ty}`] = (a.scrolls || [])[n++] || '';
      });
    });
    return out;
  }

  catchUp() {
    const st = this.S.state, S = this.S;
    const before = Object.keys(progress().codex).length;
    E.hushed(() => {
      Object.keys(st.flags || {}).forEach(f => { this.seenFlags[f] = 1; if (st.flags[f]) E.onFlag(this.chId, f, S); });
      Object.keys(st.taken || {}).forEach(eid => { this.seenTaken[eid] = 1; if (eid in this.shardMap) E.onScroll(this.chId, this.shardMap[eid], S); });
      if (this.ch && st.area) E.onArea(this.chId, st.area, S);
      this.checkAllShards();
    });
    this.lastArea = st.area;
    const got = Object.keys(progress().codex).length - before;
    if (got > 0) toast(S, { kind: 'codex', title: 'Codex updated', text: `${got} entr${got === 1 ? 'y' : 'ies'} from your earlier play`, sub: 'Press C to read them' });
  }

  checkAllShards() {
    const ids = Object.keys(this.shardMap);
    if (!ids.length) return;
    if (ids.every(eid => this.S.state.taken[eid])) {
      const st = progress().stats;
      if (!st.shardsAll[this.chId]) { st.shardsAll[this.chId] = 1; }
      E.fire('allShards', this.S);
    }
  }

  // ---------- every frame ----------

  frame(time, dt) {
    const S = this.S;
    if (S.layer !== this.layerRef) this.drawArea();

    // Watch the story a few times a second.
    this.pollT -= dt;
    if (this.pollT <= 0) {
      this.pollT = 400;
      const st = S.state;
      for (const f in st.flags) if (!this.seenFlags[f] && st.flags[f]) { this.seenFlags[f] = 1; E.onFlag(this.chId, f, S); }
      for (const eid in st.taken) if (!this.seenTaken[eid]) {
        this.seenTaken[eid] = 1;
        if (eid in this.shardMap) { E.onScroll(this.chId, this.shardMap[eid], S); this.checkAllShards(); }
      }
      if (st.area !== this.lastArea) { this.lastArea = st.area; E.onArea(this.chId, st.area, S); }
    }

    // Secrets: glints, people turning, the stones, and the hint line.
    let near = null, best = 1e9;
    for (const it of this.items) {
      const d = Math.hypot(it.x - S.px, it.y - S.py);
      if (it.kind === 'artifact' || it.kind === 'page') {
        it.t -= dt;
        if (it.t <= 0) { it.t = 1800 + Math.random() * 1600; this.glint(it); }
        it.img.y = it.y - 3 + Math.sin(time / 500 + it.x) * 1;
      }
      if (it.kind === 'npc') it.img.setFlipX(S.px < it.x);
      if (it.kind === 'duo') this.duoFrame(it);
      const reach = it.kind === 'npc' ? 22 : it.kind === 'duo' ? 14 : 16;
      if (d < reach && d < best) { best = d; near = it; }
    }
    this.near = near;
    if (near && !S.busy() && !(S.npcs || []).some(n => S.near(n, 24))) S.hint.setText(this.hintFor(near));
  }

  hintFor(it) {
    const s = it.s;
    if (it.kind === 'artifact') return 'SPACE: something glints here';
    if (it.kind === 'page') return 'SPACE: pick up a lost Codex page';
    if (it.kind === 'npc') return `SPACE: talk to ${s.name.replace(/^(A|An|The) /, m => m.toLowerCase())}`;
    if (it.kind === 'duo') return E.secretFound(s.id) ? `SPACE: read ${s.name.toLowerCase()}` : 'An old stone. It needs two travelers, one on each stone.';
    if (it.kind === 'room') {
      if (this.roomOpen(s)) return `SPACE: enter ${s.name.toLowerCase()}`;
      return `A sealed door. It opens at ${s.needs.codex} Codex entries from this chapter (you have ${E.chapterFound(this.chId)}).`;
    }
    return '';
  }

  roomOpen(s) { return E.chapterFound(this.chId) >= ((s.needs && s.needs.codex) || 0); }

  // ---------- drawing the area's secrets ----------

  drawArea() {
    const S = this.S;
    this.layerRef = S.layer;
    this.items = [];
    if (!this.ch || !S.layer) return;
    const area = S.state.area;
    this.ch.secrets.filter(s => s.area === area).forEach(s => {
      if (s.kind === 'page') {
        // A lost Codex page (the Codex demo only): picking it up adds one entry.
        if (E.hasEntry(s.codex)) return;
        const p = at(s.at);
        const img = S.add.image(p.x, p.y - 3, iconTex(S, 'scroll')).setOrigin(0.5, 1);
        const sh = S.add.image(p.x, p.y - 1, 'shadow_s');
        (S.shadows || S.layer).add(sh);
        S.layer.add(img);
        this.items.push({ kind: 'page', s, img, sh, x: p.x, y: p.y, t: 300 });
      } else if (s.kind === 'artifact') {
        if (E.secretFound(s.id)) return;
        const p = at(s.at);
        const img = S.add.image(p.x, p.y - 3, iconTex(S, s.sprite)).setOrigin(0.5, 1);
        const sh = S.add.image(p.x, p.y - 1, 'shadow_s');
        (S.shadows || S.layer).add(sh);
        S.layer.add(img);
        this.items.push({ kind: 'artifact', s, img, sh, x: p.x, y: p.y, t: 300 });
      } else if (s.kind === 'npc') {
        const key = 'prog_npc_' + s.id;
        if (!S.textures.exists(key)) makePerson(S, key, { skin: SKIN_BY_CHAPTER[this.ch.number] || 'fair', ...(LOOKS[s.look] || LOOKS.stranger) });
        const p = at(s.at);
        const img = S.add.image(p.x, p.y, key).setOrigin(0.5, 1);
        const sh = S.add.image(p.x, p.y - 1, 'shadow');
        (S.shadows || S.layer).add(sh);
        S.layer.add(img);
        this.items.push({ kind: 'npc', s, img, sh, x: p.x, y: p.y });
      } else if (s.kind === 'duo') {
        s.at.forEach((pos, i) => {
          const p = at(pos);
          const lit = E.secretFound(s.id);
          const img = S.add.image(p.x, p.y + 1, stoneTex(S, lit)).setOrigin(0.5, 1);
          S.layer.add(img);
          this.items.push({ kind: 'duo', s, img, x: p.x, y: p.y, i });
        });
      } else if (s.kind === 'room') {
        const p = at(s.at);
        const img = S.add.image(p.x, p.y + 2, doorTex(S, this.roomOpen(s))).setOrigin(0.5, 1);
        S.layer.add(img);
        this.items.push({ kind: 'room', s, img, x: p.x, y: p.y });
      }
    });
  }

  glint(it) {
    const S = this.S;
    const g = S.add.image(it.x + Phaser.Math.Between(-3, 3), it.y - 9 + Phaser.Math.Between(-2, 2), glintTex(S)).setScale(0.2).setAlpha(0.95);
    S.layer.add(g);
    S.tweens.add({ targets: g, scale: 1, angle: 45, duration: 220, yoyo: true, onComplete: () => g.destroy() });
  }

  // ---------- the two old stones ----------

  // Who stands on stone i: me, or another player in the same area.
  standing(it) {
    const S = this.S, R = 8;
    if (Math.hypot(S.px - it.x, S.py - it.y) < R) return true;
    const peers = S.peers && S.peers.peers;
    if (!peers) return false;
    return Object.values(peers).some(p => p && p.a === S.state.area && p.x != null && Math.hypot(p.x - it.x, p.y - it.y) < R + 2);
  }

  duoFrame(it) {
    const S = this.S, s = it.s;
    const on = this.standing(it);
    const lit = E.secretFound(s.id) || on;
    const key = stoneTex(S, lit);
    if (it.img.texture.key !== key) it.img.setTexture(key);
    if (it.i !== 0 || E.secretFound(s.id)) return;
    const pair = this.items.filter(o => o.kind === 'duo' && o.s === s);
    if (pair.length === 2 && pair.every(o => this.standing(o)) && !S.busy()) {
      // Both stones held: this needs a second player, since one person can only stand on one.
      const meOn = pair.filter(o => Math.hypot(S.px - o.x, S.py - o.y) < 8).length;
      if (meOn !== 1) return;
      E.findSecret(s.id, S);
      E.fire('duo', S);
      sfx.play('secret');
      S.cameras.main.flash(260, 120, 240, 255);
      pair.forEach(o => burst(S, S.sx(o.x), S.sy(o.y - 8), 0x7df0ff, 14, 30));
      S.dialog.say([{ name: s.name, text: s.text }]);
    }
  }

  // ---------- SPACE ----------

  interact() {
    const S = this.S, it = this.near;
    if (!it || S.busy()) return;
    if ((S.npcs || []).some(n => S.near(n, 24))) return;   // a story person comes first
    const s = it.s;
    if (it.kind === 'page') {
      this.items.splice(this.items.indexOf(it), 1);
      it.img.destroy(); it.sh.destroy();
      sfx.play('pickup');
      burst(S, S.sx(it.x), S.sy(it.y - 6), 0xffd75e, 10, 24);
      E.unlockEntry(s.codex, S);
      // A sealed door in this area may have just opened.
      this.items.filter(o => o.kind === 'room').forEach(o => o.img.setTexture(doorTex(S, this.roomOpen(o.s))));
    } else if (it.kind === 'artifact') {
      this.items.splice(this.items.indexOf(it), 1);
      it.img.destroy(); it.sh.destroy();
      sfx.play('secret');
      burst(S, S.sx(it.x), S.sy(it.y - 6), 0xc98aff, 10, 24);
      E.findSecret(s.id, S);
      S.dialog.say([{ name: s.name, text: s.text }]);
    } else if (it.kind === 'npc') {
      sfx.play('talk');
      const say = (lines, then) => S.dialog.say(lines.map(text => ({ name: s.name, text })), then);
      E.findSecret(s.id, S);
      const q = s.quest;
      if (!q) { say(s.lines || ['...']); return; }
      if (E.questDone(s.id)) { say(s.lines || q.after); return; }
      if (E.secretFound(q.needs)) { say(q.after, () => E.finishQuest(s.id, S)); return; }
      say([...(s.lines || []), ...(q.before || [])]);
    } else if (it.kind === 'duo') {
      if (E.secretFound(s.id)) S.dialog.say([{ name: s.name, text: s.text }]);
      else S.dialog.say([{ name: 'An old stone', text: 'A faint rune glows under your feet, then fades. Its twin stands somewhere in this place. It seems to need two travelers, one on each stone, at the same time.' }]);
    } else if (it.kind === 'room') {
      if (!this.roomOpen(s)) {
        const n = (s.needs && s.needs.codex) || 0, have = E.chapterFound(this.chId);
        S.dialog.say([{ name: s.name, text: `A seal of purple light holds this door shut. It will open for someone who knows this era: ${n} Codex entries from this chapter. You have ${have}.` }]);
        return;
      }
      const first = E.findSecret(s.id, S);
      if (first) E.fire('room', S);
      openRoom(S, s, first);
    }
  }
}
