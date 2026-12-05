// Mother Wend comet orbit, perihelion mass shedding, and future position prediction.

import { DAYS_PER_PASS, PASS_COUNT } from './config.js';

export function createComet(sun) {
  return {
    sunX: sun.x,
    sunY: sun.y,
    semiMajor: 340,
    semiMinor: 215,
    centerOffset: 430, // perihelion near sun at x ~ 114, aphelion ~ 794
    tilt: -0.04,
    angle: -2.35, // current orbital phase
    angularSpeed: (Math.PI * 2) / DAYS_PER_PASS,
    mass: 100,
    pass: 1,
    broken: false,
    x: 0,
    y: 0,
    fragments: [],
  };
}

export function predictCometAt(comet, dayOffset) {
  const angle = comet.angle + comet.angularSpeed * dayOffset;
  const lx = comet.centerOffset + Math.cos(angle) * comet.semiMajor;
  const ly = Math.sin(angle) * comet.semiMinor;
  const cosT = Math.cos(comet.tilt);
  const sinT = Math.sin(comet.tilt);
  return {
    x: comet.sunX + lx * cosT - ly * sinT,
    y: comet.sunY + lx * sinT + ly * cosT,
    angle,
    dayOffset,
  };
}

export function syncCometPosition(comet) {
  const pos = predictCometAt(comet, 0);
  comet.x = pos.x;
  comet.y = pos.y;
}

export function shedMass(comet, amount) {
  comet.mass = Math.max(0, comet.mass - amount);
  return comet.mass;
}

export function breakAtPerihelion(comet) {
  comet.broken = true;
  comet.mass = 0;
  comet.fragments = [
    { dx: -14, dy: -8, r: 9 },
    { dx: 12, dy: -6, r: 7 },
    { dx: -5, dy: 11, r: 8 },
    { dx: 16, dy: 9, r: 6 },
    { dx: 0, dy: -16, r: 5 },
  ];
}

export function advanceCometOrbit(comet, deltaDays, hasHeatSail) {
  const prevNorm = ((comet.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  comet.angle += comet.angularSpeed * deltaDays;
  const nextNorm = ((comet.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  syncCometPosition(comet);

  // Perihelion occurs near angle = PI (closest to sun on left)
  const crossedPerihelion = prevNorm < Math.PI && nextNorm >= Math.PI;
  if (!crossedPerihelion) return { passed: false, broken: false };

  comet.pass += 1;
  if (comet.pass >= PASS_COUNT) {
    breakAtPerihelion(comet);
    return { passed: true, broken: true };
  }

  const loss = hasHeatSail ? 5 : 9;
  shedMass(comet, loss);
  return { passed: true, broken: false, loss };
}
