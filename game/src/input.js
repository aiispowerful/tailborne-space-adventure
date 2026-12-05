// Keyboard and mouse input state mapped to logical 1280x720 canvas coordinates.

import { HEIGHT, WIDTH } from './config.js';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickPos = null;

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
    };
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    if (!keys.has(code)) pressed.add(code);
    keys.add(code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener('pointerdown', (e) => {
    clickPos = toLogical(e);
  });

  return {
    isDown(code) {
      return keys.has(code);
    },
    consumePress(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    takeClick() {
      const c = clickPos;
      clickPos = null;
      return c;
    },
    clearPressed() {
      pressed.clear();
    },
  };
}
