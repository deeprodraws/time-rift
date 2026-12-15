// Pixel-perfect scaling.
//
// The game world is always W x H (480x270). The canvas is W*zoom x H*zoom where
// zoom is the largest whole number that fits the window, and every scene camera
// is zoomed by the same amount. Sprites therefore scale by exact integers
// (crisp pixels) while text is rasterised at the real canvas resolution, so
// long history definitions stay readable.
//
// "Fits" is counted in real screen pixels. Windows laptops often run at 125% or
// 150% display scaling, where a browser would otherwise stretch the finished
// canvas by an uneven amount and leave letters lopsided. So the canvas is sized
// in device pixels and shown at 1/devicePixelRatio of that in CSS.

import { W, H } from '../config.js';

const ratio = () => window.devicePixelRatio || 1;

export function calcZoom() {
  const r = ratio();
  // the small extra covers ratios like 1.5 that leave 1079.9999 device pixels
  return Math.max(1, Math.floor(Math.min(window.innerWidth * r / W, window.innerHeight * r / H) + 0.01));
}

export let zoom = calcZoom();

// Round a map position to a whole canvas pixel, for a map drawn `scale` times
// larger. The camera and the hero must both use this: rounding them on
// different grids makes the hero shake back and forth while walking.
export function snap(v, scale) {
  const k = scale * zoom;
  return Math.round(v * k) / k;
}

export function fitCamera(scene) {
  const cam = scene.cameras.main;
  cam.setViewport(0, 0, W * zoom, H * zoom);
  cam.setZoom(zoom);
  cam.centerOn(W / 2, H / 2);
}

function retext(list, z) {
  list.forEach(o => {
    if (o.type === 'Text') o.setResolution(z);
    else if (o.list) retext(o.list, z);
  });
}

export function installScaling(game) {
  const apply = () => {
    const z = calcZoom(), css = 1 / ratio();
    if (z === zoom && game.scale.width === W * z && game.scale.zoom === css) return;
    zoom = z;
    game.scale.resize(W * z, H * z);
    game.scale.setZoom(css);
    game.scene.getScenes(true).forEach(s => {
      fitCamera(s);
      retext(s.children.list, z);
    });
  };
  window.addEventListener('resize', apply);
  if (game.isBooted) apply();
  else game.events.once('ready', apply);
}
