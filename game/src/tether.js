// Tether range calculation, reeling back to Mother Wend, and comet catch-window check.

import { BASE_TETHER_RANGE, DOCK_REFILL_COMET_PCT_PER_2T, ICE_MAX } from './config.js';
import { predictCometAt, shedMass } from './comet.js';

export function tetherRange(upgrades) {
  let mult = 1.0;
  if (upgrades.salvagedReel) mult += 0.2;
  if (upgrades.reelII) mult += 0.25;
  return Math.round(BASE_TETHER_RANGE * mult);
}

export function reelToComet(skiff, comet, dt, upgrades) {
  const dx = comet.x - skiff.x;
  const dy = comet.y - skiff.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 32) {
    skiff.docked = true;
    skiff.reeling = false;
    skiff.vx = 0;
    skiff.vy = 0;
    const needed = ICE_MAX - skiff.ice;
    if (needed > 0.1 && comet.mass > 5) {
      const massCost = Math.min(comet.mass - 1, (needed / 2) * DOCK_REFILL_COMET_PCT_PER_2T);
      const refilled = (massCost / DOCK_REFILL_COMET_PCT_PER_2T) * 2;
      skiff.ice = Math.min(ICE_MAX, skiff.ice + refilled);
      shedMass(comet, Math.round(massCost));
    }
    return true;
  }

  const speed = upgrades.reelII ? 210 : 155;
  skiff.docked = false;
  skiff.reeling = true;
  skiff.vx = (dx / dist) * speed;
  skiff.vy = (dy / dist) * speed;
  skiff.angle = Math.atan2(dy, dx);
  return false;
}

export function catchWindow(comet, skiff, targetWorld, travelDays, upgrades) {
  const futureComet = predictCometAt(comet, travelDays);
  const returnDist = Math.hypot(futureComet.x - targetWorld.x, futureComet.y - targetWorld.y);
  const range = tetherRange(upgrades);
  const catchable = returnDist <= range * 1.15 && !comet.broken;
  return {
    dayOffset: Math.max(1, Math.round(travelDays)),
    futureComet,
    returnDist,
    catchable,
  };
}
