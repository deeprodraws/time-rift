// The two settings of the front page.

// The chapter class is on. Today's Dive only asks about chapters up to this one,
// and Free Dive and The Deep Archive start with the units reached so far.
// Class starts chapter 16 in January 2027: raise it a few days after that.
export const CURRENT_CHAPTER = 15;

// Who gets the front page: 'arena' (Today's Dive and the other quiz games) or
// 'rift' (the chapters and Rift Island). The other one is a button away.
export const FRONT = 'arena';

// The scene the game opens on. Test tools add ?menu to go straight to the chapters.
export const firstScene = (search = '') => (FRONT === 'rift' || /[?&]menu\b/.test(search) ? 'Menu' : 'Front');
