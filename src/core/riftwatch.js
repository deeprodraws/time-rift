// Lets the cutscene drawings say how wide the tear in time is, so its sounds
// come from the picture and not from a clock. kit.js reports every frame it
// paints a tear, CutsceneScene.js says when a shot begins and how far in it is,
// and soundscape.js asks for the news.
let size = null, top = 0, open = false, shut = false, at = 0, news = [];

export const rift = {
  begin() { size = null; top = 0; open = shut = false; at = 0; news = []; },   // a new shot
  time(ms) { at = ms; },
  saw(now) {
    const first = size === null;
    size = now; top = Math.max(top, now);
    if (!open && now > 0.03) { open = true; news.push(first && at < 250 && now > 0.25 ? 'here' : 'open'); }
    else if (open && !shut && top > 0.25 && now < top * 0.82) { shut = true; news.push('shut'); }
  },
  // 'open' (or 'here', if it was open from the start) and later 'shut', once each a shot.
  news() { const all = news; news = []; return all; },
};
