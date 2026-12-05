// Pip skiff Newtonian physics, ICE fuel burn, gravity wells, and particle trail.

import { BURN_RATE_PER_SEC, ICE_MAX } from './config.js';

export function createSkiff(comet) {
  return {
    x: comet.x + 28,
    y: comet.y + 12,
    vx: 0,
    vy: 0,
    angle: -0.25,
    ice: ICE_MAX,
    hull: 100,
    docked: true,
    thrusting: false,
    reeling: false,
    plumePhase: 0,
    trail: [],
    particles: [],
  };
}

export function burnIce(skiff, dt, slingDiscount = 1) {
  const spent = BURN_RATE_PER_SEC * dt * slingDiscount;
  skiff.ice = Math.max(0, skiff.ice - spent);
  return spent;
}

export function applyThrust(skiff, dt, forward, turn, retro, upgrades) {
  const turnSpeed = 2.9;
  skiff.angle += turn * turnSpeed * dt;
  skiff.thrusting = false;

  if (skiff.ice <= 0) return;

  const accel = 135;
  const slingFactor = upgrades.slingUnlocked ? 0.6 : 1.0;

  if (forward) {
    skiff.docked = false;
    skiff.vx += Math.cos(skiff.angle) * accel * dt;
    skiff.vy += Math.sin(skiff.angle) * accel * dt;
    burnIce(skiff, dt, slingFactor);
    skiff.thrusting = true;
    skiff.plumePhase += dt;
    if (skiff.particles.length < 48) {
      skiff.particles.push({
        x: skiff.x - Math.cos(skiff.angle) * 18,
        y: skiff.y - Math.sin(skiff.angle) * 18,
        vx: skiff.vx - Math.cos(skiff.angle) * 65,
        vy: skiff.vy - Math.sin(skiff.angle) * 65,
        life: 0.45,
      });
    }
  } else if (retro) {
    const speed = Math.hypot(skiff.vx, skiff.vy);
    if (speed > 2) {
      const nx = skiff.vx / speed;
      const ny = skiff.vy / speed;
      skiff.vx -= nx * accel * 0.85 * dt;
      skiff.vy -= ny * accel * 0.85 * dt;
      burnIce(skiff, dt * 0.7, slingFactor);
    }
  }
}

export function applyGravityWells(skiff, worlds, sun, dt) {
  if (skiff.docked) return;
  // Gentle solar pull
  const sdx = sun.x - skiff.x;
  const sdy = sun.y - skiff.y;
  const sDist = Math.max(120, Math.hypot(sdx, sdy));
  const sForce = 180000 / (sDist * sDist);
  skiff.vx += (sdx / sDist) * sForce * dt;
  skiff.vy += (sdy / sDist) * sForce * dt;

  // Planet gravity wells
  for (const w of worlds) {
    if (w.hidden) continue;
    const dx = w.x - skiff.x;
    const dy = w.y - skiff.y;
    const dist = Math.hypot(dx, dy);
    if (dist < w.radius * 4.5 && dist > w.radius + 8) {
      const pull = (w.radius * 260) / (dist * dist);
      skiff.vx += (dx / dist) * pull * dt;
      skiff.vy += (dy / dist) * pull * dt;
    }
  }
}

export function integrateDrift(skiff, dt, comet) {
  if (skiff.docked) {
    skiff.x = comet.x + 26;
    skiff.y = comet.y + 10;
    skiff.vx = 0;
    skiff.vy = 0;
    return;
  }

  skiff.x += skiff.vx * dt;
  skiff.y += skiff.vy * dt;
  // Slight space drag so play feels crisp and controllable
  skiff.vx *= 1 - 0.14 * dt;
  skiff.vy *= 1 - 0.14 * dt;

  // Clamp inside playfield
  skiff.x = Math.max(95, Math.min(935, skiff.x));
  skiff.y = Math.max(85, Math.min(665, skiff.y));

  if (Math.hypot(skiff.vx, skiff.vy) > 6) {
    skiff.trail.push({ x: skiff.x, y: skiff.y });
    if (skiff.trail.length > 42) skiff.trail.shift();
  }

  for (let i = skiff.particles.length - 1; i >= 0; i--) {
    const p = skiff.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) skiff.particles.splice(i, 1);
  }
}
