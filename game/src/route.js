// Route plotting, dotted trajectory prediction, and ICE/day cost estimation.

import { catchWindow, tetherRange } from './tether.js';

export function routeCost(skiff, world, upgrades) {
  const dist = Math.hypot(world.x - skiff.x, world.y - skiff.y);
  const slingFactor = upgrades.slingUnlocked ? 0.6 : 1.0;
  const iceCost = Math.max(2, Math.round((dist / 22) * slingFactor));
  const days = Math.max(2, Math.round(dist / 36));
  return { dist, iceCost, days };
}

export function predictTrajectory(skiff, world) {
  const points = [];
  const mx = (skiff.x + world.x) * 0.5;
  const my = (skiff.y + world.y) * 0.5 - 26;
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * skiff.x + 2 * inv * t * mx + t * t * world.x;
    const y = inv * inv * skiff.y + 2 * inv * t * my + t * t * world.y;
    points.push({ x, y });
  }
  return points;
}

export function plotRoute(skiff, comet, world, upgrades) {
  const { dist, iceCost, days } = routeCost(skiff, world, upgrades);
  const points = predictTrajectory(skiff, world);
  const windowInfo = catchWindow(comet, skiff, world, days * 2, upgrades);
  const withinTether = Math.hypot(world.x - comet.x, world.y - comet.y) <= tetherRange(upgrades);

  return {
    world,
    dist,
    iceCost,
    days,
    points,
    withinTether,
    windowDay: windowInfo.dayOffset,
    catchable: windowInfo.catchable && skiff.ice >= iceCost,
  };
}
