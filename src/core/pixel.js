// Pixel-perfect scaling.
//
// The game world is always W x H (480x270). The canvas is W*zoom x H*zoom where
// zoom is the largest whole number that fits the window, and every scene camera
// is zoomed by the same amount. Sprites therefore scale by exact integers
// (crisp pixels) while text is rasterised at the real canvas resolution, so
// long history definitions stay readable.

import { W, H } from '../config.js';

export function calcZoom() {
  return Math.max(1, Math.floor(Math.min(window.innerWidth / W, window.innerHeight / H)));
}

export let zoom = calcZoom();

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
    const z = calcZoom();
    if (z === zoom && game.scale.width === W * z) return;
    zoom = z;
    game.scale.resize(W * z, H * z);
    game.scene.getScenes(true).forEach(s => {
      fitCamera(s);
      retext(s.children.list, z);
    });
  };
  window.addEventListener('resize', apply);
  apply();
}
