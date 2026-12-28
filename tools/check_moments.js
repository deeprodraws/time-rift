// Runs every moment of tools/review.html and lists the ones where the sound was not heard.
// On any page of the review server: const { check } = await import('/tools/check_moments.js'); check(); then read window.moments.
export async function check(only, lanes = 3) {
  const out = window.moments = { done: 0, total: 0, bad: {}, over: false }, frames = [];
  document.body.innerHTML = '';
  for (let i = 0; i < lanes; i++) { const f = document.createElement('iframe'); f.src = '/tools/review.html'; f.allow = 'autoplay'; f.style.cssText = 'width:32%;height:420px;border:0'; document.body.append(f); frames.push(f); }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const R = await Promise.all(frames.map(async f => { while (!f.contentWindow.review) await sleep(200); f.contentDocument.getElementById('game').contentDocument.getElementById('sound-on').click(); return f.contentWindow.review; }));
  const names = R[0].items.filter(i => i.go && (!only || only.includes(i.name))).map(i => i.name);
  out.total = names.length; out.none = R[0].items.filter(i => !i.go).map(i => i.name);
  await Promise.all(R.map(async r => {
    while (names.length) {
      const n = names.shift(), t = Date.now(); let heard = 0, err = '';
      const p = r.mom.show(r.items.find(i => i.name === n), () => { heard++; }).catch(e => { err = e.message; });
      let over = false; p.then(() => { over = Date.now(); });
      while (!heard && !err && !(over && Date.now() - over > 30000) && Date.now() - t < 90000) await sleep(80);
      if (!heard) out.bad[n] = err || 'not heard';
      out.done++;
    }
  }));
  out.over = true;
}
