// End screen: result, MVP, accuracy per player, and the terms to review.

import { goHome } from '../core/launch.js';
import { sfx } from '../core/sfx.js';
import { W, H, CLASSES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button } from '../core/ui.js';
import { truncate } from '../core/util.js';
import { music } from '../core/music.js';
import { faceKey } from '../core/skin.js';
import { progressHook } from '../progress/hooks.js';

const PER_PAGE = 3;

export default class ResultsScene extends Phaser.Scene {
  constructor() { super('Results'); }

  init(data) { this.summary = data.summary; this.cfg = data.cfg; }

  create() {
    fitCamera(this);
    const s = this.summary;
    progressHook('fightEnd', this, { summary: s, cfg: this.cfg });
    music.play('story');   // the victory screen has music too
    const won = s.result === 'won';
    if (!s.table || !won) sfx.play(won ? 'victory' : 'defeat');   // an arena win is still playing its own tune
    const secs = Math.round(s.durationMs / 1000);
    const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

    txt(this, W / 2, 14, won ? 'VICTORY!' : 'DEFEATED', { title: true, size: 16, ox: 0.5, oy: 0.5, color: won ? '#ffd75e' : '#ff6b6b' });
    const sub = s.sub ? s.sub : won
      ? `${s.bossName} sealed in ${time}  -  ${s.supers} super attack${s.supers === 1 ? '' : 's'}`
      : `${s.bossName} survived with ${Math.ceil(s.bossHpLeft * 100)}% HP after ${time}`;
    txt(this, W / 2, 32, sub, { ox: 0.5, oy: 0.5, color: '#c9b8ff' });

    // Table
    // A boss arena sends its own columns (s.table).
    const cols = s.table ? [30, 120, 210, 290, 396] : [30, 104, 176, 240, 300, 360, 420];
    (s.table ? s.table.heads : ['PLAYER', 'CLASS', 'ACCURACY', 'RIGHT', 'STREAK', 'DAMAGE', 'HEALED']).forEach((h, i) => {
      txt(this, cols[i], 46, h, { color: '#6d6796' });
    });
    if (s.table) s.table.rows.forEach((row, r) => row.forEach((v, i) => txt(this, cols[i], 62 + r * 18, v, { color: r === 0 ? '#ffd75e' : '#ffffff' })));
    s.players.forEach((p, r) => {
      const y = 62 + r * 18;
      const c = CLASSES[p.cls];
      const mvp = p.id === s.mvpId;
      this.add.image(18, y + 8, faceKey(this, p.cls, p.tone));
      const row = [
        p.name + (mvp ? ' *MVP*' : ''), c.name, Math.round(p.accuracy * 100) + '%',
        `${p.correct}/${p.total}`, 'x' + p.bestStreak, String(p.damage), String(p.healing)
      ];
      row.forEach((v, i) => txt(this, cols[i], y, v, { color: i === 0 ? (mvp ? '#ffd75e' : '#ffffff') : i === 1 ? c.css : '#ffffff' }));
    });

    // Missed terms
    this.add.rectangle(8, 138, W - 16, 1, 0x3a2d6a).setOrigin(0);
    this.missTitle = txt(this, 10, 143, '', { color: '#ff8a8a' });
    this.missLines = [];
    for (let i = 0; i < PER_PAGE; i++) this.missLines.push(txt(this, 18, 162 + i * 27, '', { color: '#ffffff', wrap: W - 36, spacing: -3 }));
    this.pageNum = 0;
    this.pages = Math.max(1, Math.ceil(s.missed.length / PER_PAGE));
    this.showPage();

    if (this.cfg.mode === 'firebase') {
      // A rematch needs everyone back in a lobby, so multiplayer returns to the menu.
      button(this, W / 2 - 60, H - 22, 120, 18, 'Leave room', () => { this.cfg.room.leave(); this.scene.start('Menu'); });
    } else {
      button(this, W / 2 - 126, H - 22, 120, 18, 'Fight again', () => { sfx.play('boss'); this.scene.start('Battle', this.cfg); }, { sound: null });
      button(this, W / 2 + 6, H - 22, 120, 18, this.cfg.hub ? 'Back to island' : 'Main menu', () => goHome(this, this.cfg), { sound: this.cfg.hub ? null : 'select' });
    }
    if (this.pages > 1) {
      button(this, W - 78, H - 22, 70, 18, 'More >', () => {
        this.pageNum = (this.pageNum + 1) % this.pages;
        this.showPage();
      });
    }
  }

  showPage() {
    const missed = this.summary.missed;
    if (!missed.length && this.summary.table) return;   // action bosses ask nothing
    if (!missed.length) {
      this.missTitle.setColor('#7dff9a').setText('NOTHING MISSED - a flawless run!');
      return;
    }
    const page = this.pages > 1 ? `  (page ${this.pageNum + 1}/${this.pages})` : '';
    this.missTitle.setText(`REVIEW THESE - ${missed.length} missed${page}`);
    const start = this.pageNum * PER_PAGE;
    this.missLines.forEach((line, i) => {
      const m = missed[start + i];
      if (!m) { line.setText(''); return; }
      const times = m.count > 1 ? `(x${m.count}) ` : '';
      const sep = m.kind === 'causeEffect' ? ' -> ' : m.kind === 'timeline' ? ', ' : m.kind === 'boss' ? ' ' : ' = ';
      line.setText(truncate(`${times}${m.label}${sep}${m.detail}`, 130));
    });
  }
}
