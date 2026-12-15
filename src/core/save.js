// Story progress, kept in this browser (localStorage). One save per chapter.
// Everything is wrapped in try/catch because some school devices block storage;
// the game then simply plays without saving.

const key = chapterId => 'timeRift.story.' + chapterId;
const VERSION = 2;

export function loadSave(chapterId) {
  try {
    const s = JSON.parse(localStorage.getItem(key(chapterId)));
    return s && s.v === VERSION ? s : null;
  } catch (e) { return null; }
}

export function storeSave(chapterId, state) {
  try { localStorage.setItem(key(chapterId), JSON.stringify({ ...state, v: VERSION })); } catch (e) { /* no storage */ }
}

// Where a chapter is saved. In someone else's room the group's progress goes in
// a slot of its own, so your solo save is left alone.
export function saveId(chapterId, room) {
  if (!room) return chapterId;
  if (room.guest === undefined) {
    room.guest = !room.isHost;
    if (room.guest) clearSave(chapterId + '~room');   // start from the host's, not last time's
  }
  return room.guest ? chapterId + '~room' : chapterId;
}

export function clearSave(chapterId) {
  try { localStorage.removeItem(key(chapterId)); } catch (e) { /* no storage */ }
}
