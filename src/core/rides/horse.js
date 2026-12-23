// The horse: chapter 3's steppe horse, reused as a ride.
import { HORSE_SIZE, HORSE_FRAMES, HORSE_LIFT, drawHorse } from '../../chapters/ch3/horse.js';

export default {
  size: HORSE_SIZE,        // [w, h] of the picture in each view: side (facing right), down, up
  frames: HORSE_FRAMES,    // frame 0 stands still, 1..frames-1 loop while moving
  beat: 95,                // ms per frame
  lift: HORSE_LIFT,        // how many pixels the rider is raised in each view
  seat: { side: -2, down: 0, up: 0 },   // rider's sideways shift, for a ride facing right
  bob: f => (f % 2 ? 1 : 0),            // extra pixels the rider rises on a frame
  shadow: { side: 2.2, down: 1.35, up: 1.35 },   // width of the shadow
  dressed: true,           // draws the rider's own legs, so there is one set of pictures per hero class
  draw: (face, f, cls) => drawHorse(face, f, 'bay', cls)   // -> { w, h, base, top } RGBA buffers
};
