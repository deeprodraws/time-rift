// The authoritative fight rules. Engine-free and render-free on purpose:
// whoever is "host" runs exactly one of these. Today that is LocalSession;
// with Firebase it will be the host's browser.
//
// Input : apply(action) and update(now)
// Output: emit(eventName, data) + the plain-JSON `state` object
//
// Actions (all carry playerId):
//   { type:'answer', correct, kind, label, detail, power }   power 1 = a full question, 0.5 = a partial (one link / one arrow)
//   { type:'hit', dmg }                                      the player's soul touched a bullet
//
// Events:
//   answer {playerId, correct}      bossDamaged {amount, by, super}   heal {amount, by}
//   playerHit {playerId, amount, source}   playerDown {playerId}      playerRevive {playerId}
//   combo {value}   super {damage}   phase {phase}   bossPulse {dmg}  end {result, summary}
//   state (something changed; re-read session.state)

import { BALANCE as B } from '../config.js';

export class FightState {
  constructor({ chapter, players, startCombo }, emit) {
    this.emit = emit;
    const hp = (chapter.boss && chapter.boss.hp) || B.bossHp;
    const now = Date.now();
    this.state = {
      status: 'fighting',
      chapterId: chapter.id,
      boss: { name: (chapter.boss && chapter.boss.name) || 'Rift Warden', hp, maxHp: hp, phase: 1 },
      combo: Math.max(0, Math.min(B.comboMax - 1, startCombo || 0)),   // story mode can pre-charge it
      supers: 0,
      order: players.map(p => p.id),
      players: {},
      startedAt: now,
      endedAt: 0
    };
    players.forEach(p => {
      this.state.players[p.id] = {
        id: p.id, name: p.name, cls: p.cls, isBot: !!p.isBot,
        hp: B.playerMaxHp, maxHp: B.playerMaxHp, down: false, downUntil: 0,
        correct: 0, total: 0, streak: 0, bestStreak: 0, damage: 0, healing: 0, hitsTaken: 0,
        missed: {}
      };
    });
    this.nextPulse = now + B.bossPulse[0].every + 3000;
  }

  get fighting() { return this.state.status === 'fighting'; }

  apply(a) {
    if (!this.fighting) return;
    const p = this.state.players[a.playerId];
    if (!p || p.down) return;
    if (a.type === 'answer') this.answer(p, a);
    else if (a.type === 'hit') { p.hitsTaken++; this.damagePlayer(p, a.dmg || B.bulletDamage, 'bullet'); }
    this.emit('state');
  }

  answer(p, a) {
    const power = a.power == null ? 1 : a.power;
    p.total++;
    if (a.correct) {
      p.correct++;
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      this.emit('answer', { playerId: p.id, correct: true });
      const mult = 1 + Math.min(p.streak, B.streakCap) * B.streakBonus;
      if (p.cls === 'healer') {
        this.healAll(Math.round(B.healAmount * power), p);
        this.damageBoss(Math.round(B.healerDamage * power * mult), p);
      } else {
        this.damageBoss(Math.round(B.damage * power * mult), p);
      }
      this.addCombo(B.comboGain * power);
    } else {
      p.streak = 0;
      const key = a.kind + ':' + a.label;
      const prev = p.missed[key];
      p.missed[key] = { kind: a.kind, label: a.label, detail: a.detail || '', count: prev ? prev.count + 1 : 1 };
      this.emit('answer', { playerId: p.id, correct: false });
      if (p.cls === 'healer') this.eachPlayer(q => this.damagePlayer(q, B.healerWrongDamage, 'healer'));
      this.addCombo(-B.comboLoss);
    }
  }

  eachPlayer(fn) { this.state.order.forEach(id => fn(this.state.players[id])); }

  healAll(amount, by) {
    let total = 0;
    this.eachPlayer(q => {
      if (q.down) return;
      const before = q.hp;
      q.hp = Math.min(q.maxHp, q.hp + amount);
      total += q.hp - before;
    });
    by.healing += total;
    this.emit('heal', { amount, by: by.id });
  }

  damagePlayer(p, amount, source) {
    if (!this.fighting || p.down) return;
    p.hp = Math.max(0, p.hp - amount);
    this.emit('playerHit', { playerId: p.id, amount, source });
    if (p.hp > 0) return;
    p.down = true;
    p.downUntil = Date.now() + B.downMs;
    p.streak = 0;
    this.emit('playerDown', { playerId: p.id });
    if (this.state.order.every(id => this.state.players[id].down)) this.end('lost');
  }

  damageBoss(amount, by, isSuper = false) {
    if (!this.fighting) return;
    const boss = this.state.boss;
    boss.hp = Math.max(0, boss.hp - amount);
    if (by) by.damage += amount;
    this.emit('bossDamaged', { amount, by: by ? by.id : null, super: isSuper });
    if (boss.hp <= 0) { this.end('won'); return; }
    const frac = boss.hp / boss.maxHp;
    const phase = frac <= B.phaseAt[1] ? 3 : frac <= B.phaseAt[0] ? 2 : 1;
    if (phase > boss.phase) {
      boss.phase = phase;
      this.nextPulse = Date.now() + B.bossPulse[phase - 1].every;
      this.emit('phase', { phase });
    }
  }

  addCombo(delta) {
    if (!this.fighting) return;
    const s = this.state;
    s.combo = Math.max(0, Math.min(B.comboMax, s.combo + delta));
    if (s.combo >= B.comboMax) {
      s.combo = 0;
      s.supers++;
      this.emit('super', { damage: B.superDamage });
      this.damageBoss(B.superDamage, null, true);
    }
    this.emit('combo', { value: s.combo });
  }

  update(now) {
    if (!this.fighting) return;
    let changed = false;
    this.eachPlayer(p => {
      if (p.down && now >= p.downUntil) {
        p.down = false;
        p.hp = B.reviveHp;
        changed = true;
        this.emit('playerRevive', { playerId: p.id });
      }
    });
    if (now >= this.nextPulse) {
      const pulse = B.bossPulse[this.state.boss.phase - 1];
      this.nextPulse = now + pulse.every;
      this.emit('bossPulse', { dmg: pulse.dmg });
      this.eachPlayer(p => this.damagePlayer(p, pulse.dmg, 'boss'));
      changed = true;
    }
    if (changed) this.emit('state');
  }

  end(result) {
    if (!this.fighting) return;
    this.state.status = result;
    this.state.endedAt = Date.now();
    this.emit('end', { result, summary: this.summary() });
  }

  summary() {
    const s = this.state;
    const players = s.order.map(id => {
      const p = s.players[id];
      return {
        id, name: p.name, cls: p.cls, isBot: p.isBot,
        correct: p.correct, total: p.total, accuracy: p.total ? p.correct / p.total : 0,
        bestStreak: p.bestStreak, damage: p.damage, healing: p.healing,
        score: Math.round(p.damage + p.healing * 0.8 + p.bestStreak * 5)
      };
    });
    const mvp = players.reduce((a, b) => (b.score > a.score ? b : a));
    // Missed terms from human players only (bot misses are made up).
    const map = {};
    s.order.forEach(id => {
      const p = s.players[id];
      if (p.isBot) return;
      Object.keys(p.missed).forEach(key => {
        const m = p.missed[key];
        const e = map[key] || (map[key] = { kind: m.kind, label: m.label, detail: m.detail, count: 0, by: [] });
        e.count += m.count;
        e.by.push(p.name);
      });
    });
    return {
      result: s.status,
      bossName: s.boss.name,
      bossHpLeft: s.boss.hp / s.boss.maxHp,
      durationMs: (s.endedAt || Date.now()) - s.startedAt,
      supers: s.supers,
      mvpId: mvp.id,
      players,
      missed: Object.values(map).sort((a, b) => b.count - a.count)
    };
  }
}
