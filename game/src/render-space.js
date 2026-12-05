// Procedural Canvas 2D space rendering: background, sun, orbit ellipse, Mother Wend, planets, tether, and Pip.

import { PALETTE, SCORCH_RADIUS, WIDTH, HEIGHT } from './config.js';
import { predictCometAt } from './comet.js';

export function drawBackdrop(ctx, stars) {
  const grad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  grad.addColorStop(0, '#130c18');
  grad.addColorStop(0.32, '#0b1024');
  grad.addColorStop(1, '#050814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle nebula glow
  const neb = ctx.createRadialGradient(420, 220, 20, 420, 220, 420);
  neb.addColorStop(0, 'rgba(64, 130, 175, 0.10)');
  neb.addColorStop(1, 'rgba(64, 130, 175, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  for (const s of stars) {
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawSun(ctx, sun) {
  const glow = ctx.createRadialGradient(sun.x, sun.y, sun.radius * 0.4, sun.x, sun.y, sun.radius * 2.5);
  glow.addColorStop(0, 'rgba(255, 198, 92, 0.45)');
  glow.addColorStop(0.5, 'rgba(255, 110, 48, 0.16)');
  glow.addColorStop(1, 'rgba(255, 110, 48, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.radius * 2.5, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(sun.x - 18, sun.y - 20, 12, sun.x, sun.y, sun.radius);
  body.addColorStop(0, '#fff2b2');
  body.addColorStop(0.55, '#ffb545');
  body.addColorStop(1, '#f26b26');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.radius, 0, Math.PI * 2);
  ctx.fill();

  // Scorch line dashed arc
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 108, 72, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 6]);
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, SCORCH_RADIUS + 40, -1.25, 1.25);
  ctx.stroke();
  ctx.restore();
}

export function drawOrbitPath(ctx, comet) {
  ctx.save();
  ctx.strokeStyle = 'rgba(143, 243, 255, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 6]);
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * 60;
    const p = predictCometAt(comet, t);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function drawComet(ctx, comet, sun, scale = 1) {
  const dx = comet.x - sun.x;
  const dy = comet.y - sun.y;
  const tailAngle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(comet.x, comet.y);
  ctx.scale(scale, scale);

  // Ion tail (straight cyan, pointing away from sun)
  ctx.save();
  ctx.rotate(tailAngle);
  const ionGrad = ctx.createLinearGradient(0, 0, 280, 0);
  ionGrad.addColorStop(0, 'rgba(143, 243, 255, 0.55)');
  ionGrad.addColorStop(1, 'rgba(143, 243, 255, 0)');
  ctx.fillStyle = ionGrad;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(280, -34);
  ctx.lineTo(280, 12);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();

  // Dust tail (curved gold-amber)
  const dustGrad = ctx.createLinearGradient(0, 0, 260, 48);
  dustGrad.addColorStop(0, 'rgba(255, 198, 92, 0.42)');
  dustGrad.addColorStop(1, 'rgba(255, 198, 92, 0)');
  ctx.fillStyle = dustGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(130, 12, 260, 56);
  ctx.lineTo(240, 82);
  ctx.quadraticCurveTo(110, 32, 0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Coma
  const coma = ctx.createRadialGradient(0, 0, 10, 0, 0, 54);
  coma.addColorStop(0, 'rgba(143, 243, 255, 0.45)');
  coma.addColorStop(1, 'rgba(143, 243, 255, 0)');
  ctx.fillStyle = coma;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();

  if (comet.broken) {
    for (const f of comet.fragments) {
      ctx.fillStyle = '#a4b7d1';
      ctx.beginPath();
      ctx.arc(f.dx, f.dy, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Irregular ice nucleus
  ctx.fillStyle = '#c4d6e8';
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-14, -22);
  ctx.lineTo(14, -20);
  ctx.lineTo(27, -2);
  ctx.lineTo(20, 18);
  ctx.lineTo(-10, 22);
  ctx.lineTo(-24, 10);
  ctx.closePath();
  ctx.fill();

  // Greenhouse dome
  ctx.fillStyle = PALETTE.green;
  ctx.beginPath();
  ctx.arc(-2, -16, 10, Math.PI, 0);
  ctx.fill();

  // Warm window lights & craters
  ctx.fillStyle = '#3d4c66';
  ctx.beginPath();
  ctx.arc(-8, 6, 4.5, 0, Math.PI * 2);
  ctx.arc(10, 4, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd56b';
  ctx.fillRect(-10, -7, 4, 4);
  ctx.fillRect(0, -6, 4, 4);
  ctx.fillRect(10, -5, 4, 4);

  ctx.restore();
}

export function drawPlanet(ctx, world, sun, overrideX, overrideY, overrideR) {
  const x = overrideX ?? world.x;
  const y = overrideY ?? world.y;
  const r = overrideR ?? world.radius;
  const pal = world.palette;

  ctx.save();
  ctx.translate(x, y);

  // Back ring
  if (world.rings) {
    ctx.save();
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(232, 206, 162, 0.45)';
    ctx.lineWidth = r * 0.24;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.95, r * 0.46, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Atmosphere rim
  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Clipped planet sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = pal.base;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  if (world.kind === 'gas') {
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = i % 2 === 0 ? pal.accent : pal.dark;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(-r, i * (r * 0.26) - 3, r * 2, r * 0.16);
    }
    ctx.globalAlpha = 1;
  } else if (world.kind === 'ocean') {
    ctx.fillStyle = pal.accent;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, r * 0.18, r * 0.45, r * 0.28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r, -r * 0.3);
    ctx.quadraticCurveTo(0, -r * 0.18, r, -r * 0.34);
    ctx.moveTo(-r, r * 0.22);
    ctx.quadraticCurveTo(0, r * 0.32, r, r * 0.18);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Polar cap
    ctx.fillStyle = '#dff9ff';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.9, r * 0.48, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = pal.dark;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.2, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.26, r * 0.28, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.12, -r * 0.35, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Terminator shading from sun direction
  const sunAngle = Math.atan2(sun.y - y, sun.x - x);
  const lx = Math.cos(sunAngle) * r * 0.45;
  const ly = Math.sin(sunAngle) * r * 0.45;
  const shade = ctx.createRadialGradient(lx, ly, r * 0.2, -lx * 0.9, -ly * 0.9, r * 1.45);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(3,6,18,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  ctx.restore();

  // Front ring
  if (world.rings) {
    ctx.save();
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(245, 224, 185, 0.72)';
    ctx.lineWidth = r * 0.22;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.95, r * 0.46, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawTether(ctx, comet, skiff, maxRange) {
  const dx = skiff.x - comet.x;
  const dy = skiff.y - comet.y;
  const dist = Math.hypot(dx, dy);
  const ratio = dist / maxRange;

  ctx.save();
  ctx.strokeStyle = ratio > 0.9 ? PALETTE.red : PALETTE.brass;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(comet.x, comet.y);
  ctx.lineTo(skiff.x, skiff.y);
  ctx.stroke();
  ctx.restore();

  return dist;
}

export function drawSkiff(ctx, skiff, scale = 1) {
  ctx.save();
  ctx.translate(skiff.x, skiff.y);
  ctx.rotate(skiff.angle);
  ctx.scale(scale, scale);

  // Ice-blue thrust plume
  if (skiff.thrusting) {
    const plumeLen = 22 + Math.sin(skiff.plumePhase * 22) * 5;
    const grad = ctx.createLinearGradient(-16, 0, -16 - plumeLen, 0);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, PALETTE.cyan);
    grad.addColorStop(1, 'rgba(143, 243, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-16 - plumeLen, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
  }

  // Brass tether hook at stern
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-18, 0, 4, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();

  // Two swept fins
  ctx.fillStyle = '#d85b3f';
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-20, -16);
  ctx.lineTo(-14, -4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.lineTo(-20, 16);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();

  // Coral seed-pod hull
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cream belly
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.ellipse(1, 3.2, 13, 4.5, 0, 0, Math.PI);
  ctx.fill();

  // Dark canopy
  ctx.fillStyle = '#0d1a2e';
  ctx.beginPath();
  ctx.ellipse(5, -2, 6.5, 3.8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}
