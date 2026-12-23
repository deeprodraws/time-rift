// A walking or boss recording that loops inside the song instead of ending.
// It plays once from the start, then jumps from loop end back to loop start for
// ever (see looppoints.js). Web Audio does the jump to the sample, so it needs no
// timer. It answers to the same calls music.js makes on an <audio> element.

const XFADE = 0.08;   // seconds blended across the jump

// Blend the last moment before the jump with the same moment at the loop start.
function blend(buf, from, to) {
  const rate = buf.sampleRate, n = Math.round(XFADE * rate), h = n >> 1;
  const a = Math.round(from * rate), e = Math.round(to * rate);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) {
      const k = (i / (n - 1)) * Math.PI / 2;
      d[e - h + i] = d[e - h + i] * Math.cos(k) + d[a - h + i] * Math.sin(k);
    }
  }
  return [(a + h) / rate, (e + h) / rate];
}

export class LoopTape {
  // context() gives the AudioContext, or null before the first click
  constructor(file, points, context) {
    Object.assign(this, { file, points, context, paused: true, ended: false, _ends: {} });
    this._vol = 0; this._rate = 1; this._pos = 0; this._t0 = 0;
    this._src = null; this._gain = null; this._buf = null; this._want = false; this._loading = null;
    this._onError = null;
  }
  addEventListener(type, fn) { if (type === 'error') this._onError = fn; }
  get volume() { return this._vol; }
  set volume(v) { this._vol = v; if (this._gain) this._gain.gain.value = v; }
  get playbackRate() { return this._rate; }
  set playbackRate(r) {
    this._pos = this.currentTime;
    if (this._src) { this._t0 = this._src.context.currentTime; this._src.playbackRate.value = r; }
    this._rate = r;
  }
  // seconds into the file
  get currentTime() {
    if (!this._src) return this._pos;
    const t = this._pos + (this._src.context.currentTime - this._t0) * this._rate;
    const { loopStart: a, loopEnd: e } = this._src;
    return t < e ? t : a + (t - a) % (e - a);
  }
  set currentTime(t) {
    const was = !!this._src;
    this._halt(); this._pos = t;
    if (was) this._go();
  }
  play() {
    this._want = true;
    const ctx = this.context();
    if (!ctx) return Promise.resolve();   // unlock() calls again
    if (this._buf) { this._go(); return Promise.resolve(); }
    if (!this._loading) {
      this._loading = fetch(this.file)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(data => ctx.decodeAudioData(data))
        .then(buf => {
          const [a, e] = blend(buf, ...this.points);
          this._loop = [a, e]; this._buf = buf;
          if (this._want) this._go();
        })
        .catch(() => { if (this._onError) this._onError(); });
    }
    return this._loading;
  }
  pause() { this._want = false; this._pos = this.currentTime; this._halt(); }
  _go() {
    if (this._src) return;
    const ctx = this.context();
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = this._buf; src.loop = true;
    [src.loopStart, src.loopEnd] = this._loop;
    src.playbackRate.value = this._rate;
    gain.gain.value = this._vol;
    src.connect(gain).connect(ctx.destination);
    src.start(0, this._pos);
    this._src = src; this._gain = gain; this._t0 = ctx.currentTime; this.paused = false;
  }
  _halt() {
    if (this._src) { this._src.stop(); this._src.disconnect(); this._gain.disconnect(); }
    this._src = null; this._gain = null; this.paused = true;
  }
}
