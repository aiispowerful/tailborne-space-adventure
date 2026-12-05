// Solar flare scheduling, planet shadow shelter check, and scorch-line hull damage.

import { SCORCH_RADIUS } from './config.js';

export function scheduleFlare(day) {
  return {
    active: false,
    warningDays: 3,
    triggerDay: Math.round(day) + 3,
    shelterWorld: 'Brackwater',
  };
}

export function inPlanetShadow(skiff, worlds, sun) {
  const sAngle = Math.atan2(skiff.y - sun.y, skiff.x - sun.x);
  const sDist = Math.hypot(skiff.x - sun.x, skiff.y - sun.y);

  for (const w of worlds) {
    if (w.hidden) continue;
    const wDist = Math.hypot(w.x - sun.x, w.y - sun.y);
    if (sDist <= wDist) continue;
    const wAngle = Math.atan2(w.y - sun.y, w.x - sun.x);
    const angleDiff = Math.abs(Math.atan2(Math.sin(sAngle - wAngle), Math.cos(sAngle - wAngle)));
    const shadowHalfAngle = Math.atan2(w.radius * 1.35, wDist);
    if (angleDiff <= shadowHalfAngle && sDist - wDist < 160) {
      return w;
    }
  }
  return null;
}

export function scorchDamage(skiff, sun, dt, hasHeatSail) {
  const dist = Math.hypot(skiff.x - sun.x, skiff.y - sun.y);
  if (dist < SCORCH_RADIUS + 40 && !skiff.docked) {
    const rate = hasHeatSail ? 4 : 12;
    skiff.hull = Math.max(0, skiff.hull - rate * dt);
    return rate * dt;
  }
  return 0;
}
