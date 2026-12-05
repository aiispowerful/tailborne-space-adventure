// Side-view Landfall surface rendering: sky, hills, glass-orchard crystals, Pip, Burrowmoth, vent plume.

import { PALETTE, FONT_UI } from './config.js';
import { predictCometAt } from './comet.js';
import { tetherRange } from './tether.js';
import { drawPlanet, drawComet } from './render-space.js';
import { terrainHeightAt } from './landfall.js';

function windowDaysRemaining(comet, world, upgrades) {
  const range = tetherRange(upgrades || {});
  for (let d = 1; d <= 60; d++) {
    const pos = predictCometAt(comet, d);
    if (Math.hypot(pos.x - world.x, pos.y - world.y) > range) {
      return Math.max(1, d - 1);
    }
  }
  return 60;
}

export function drawTerrain(ctx, surface, comet, system, upgrades) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 56, 0, 660);
  sky.addColorStop(0, '#0a1428');
  sky.addColorStop(0.55, '#193b52');
  sky.addColorStop(1, '#205958');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 56, 955, 620);

  // Subtle stars in upper sky
  ctx.fillStyle = 'rgba(238, 245, 255, 0.55)';
  for (let i = 0; i < 45; i++) {
    const sx = ((i * 197) % 920) + 15;
    const sy = 70 + ((i * 83) % 210);
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }

  // Gas giant + Mother Wend in the sky (clear of the ROVER panel)
  const gasWorld = system.worlds.find((w) => w.kind === 'gas') || system.worlds[0];
  if (gasWorld) {
    drawPlanet(ctx, gasWorld, system.sun, 495, 255, 64);
  }
  drawComet(ctx, { ...comet, x: 355, y: 108 }, { x: 185, y: 128 }, 0.48);

  const daysLeft = windowDaysRemaining(comet, surface.world, upgrades);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(`Mother Wend overhead · ${daysLeft} days to window`, 315, 152);

  // Far mountain ridge
  ctx.fillStyle = '#183f45';
  ctx.beginPath();
  ctx.moveTo(0, 680);
  for (let x = 0; x <= 955; x += 24) {
    const y = 470 + Math.sin(x * 0.011) * 26 + Math.cos(x * 0.025) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(955, 680);
  ctx.closePath();
  ctx.fill();

  // Glass-orchard crystal spires on the ridges
  for (const c of surface.crystals) {
    const baseY = 486 + Math.sin(c.x * 0.011) * 18;
    const h = c.h * 1.25;
    const w = c.w * 1.2;
    ctx.fillStyle = 'rgba(143, 243, 255, 0.34)';
    ctx.beginPath();
    ctx.moveTo(c.x - w * 0.55, baseY);
    ctx.lineTo(c.x, baseY - h);
    ctx.lineTo(c.x + w * 0.55, baseY);
    ctx.closePath();
    ctx.fill();
    // Bright crystal facet edge
    ctx.fillStyle = 'rgba(125, 255, 176, 0.28)';
    ctx.beginPath();
    ctx.moveTo(c.x, baseY - h);
    ctx.lineTo(c.x + w * 0.55, baseY);
    ctx.lineTo(c.x, baseY);
    ctx.closePath();
    ctx.fill();
  }

  // Foreground terrain
  ctx.fillStyle = '#113038';
  ctx.beginPath();
  ctx.moveTo(0, 680);
  for (let x = 0; x <= 955; x += 12) {
    ctx.lineTo(x, terrainHeightAt(x));
  }
  ctx.lineTo(955, 680);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(125, 255, 176, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= 955; x += 12) {
    if (x === 0) ctx.moveTo(x, terrainHeightAt(x));
    else ctx.lineTo(x, terrainHeightAt(x));
  }
  ctx.stroke();

  // Glowing foreground glass-orchard crystals near the Buried Gate
  const fgCrystals = [
    { x: 388, h: 46, w: 14 },
    { x: 400, h: 30, w: 10 },
    { x: 458, h: 42, w: 13 },
    { x: 472, h: 28, w: 9 },
  ];
  for (const fc of fgCrystals) {
    const gy = terrainHeightAt(fc.x) + 2;
    const glow = ctx.createRadialGradient(fc.x, gy - fc.h * 0.5, 2, fc.x, gy - fc.h * 0.5, fc.h);
    glow.addColorStop(0, 'rgba(143, 243, 255, 0.35)');
    glow.addColorStop(1, 'rgba(143, 243, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fc.x, gy - fc.h * 0.5, fc.h, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7de8ff';
    ctx.beginPath();
    ctx.moveTo(fc.x - fc.w * 0.5, gy);
    ctx.lineTo(fc.x, gy - fc.h);
    ctx.lineTo(fc.x + fc.w * 0.5, gy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b9ffdf';
    ctx.beginPath();
    ctx.moveTo(fc.x, gy - fc.h);
    ctx.lineTo(fc.x + fc.w * 0.5, gy);
    ctx.lineTo(fc.x, gy);
    ctx.closePath();
    ctx.fill();
  }

  // Landed Pip on legs
  const px = 110;
  const py = terrainHeightAt(px) - 24;
  ctx.save();
  ctx.translate(px, py);
  // Landing legs
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.lineTo(-18, 25);
  ctx.moveTo(10, 12);
  ctx.lineTo(18, 25);
  ctx.stroke();
  // Upright hull
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1a2e';
  ctx.beginPath();
  ctx.ellipse(0, -6, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('PIP (landed)', px, py - 34);
  ctx.textAlign = 'left';
}

export function drawVentPlume(ctx, surface) {
  const vent = surface.markers.find((m) => m.kind === 'vent');
  if (!vent) return;
  const vx = vent.x;
  const vy = terrainHeightAt(vx) + 4;

  // Glowing vent mouth
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.ellipse(vx, vy, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rising steam rings
  for (let i = 0; i < 8; i++) {
    const t = ((surface.plumePhase * 0.4 + i / 8) % 1);
    const py = vy - 12 - t * 185;
    const r = 10 + t * 22;
    ctx.fillStyle = `rgba(218, 232, 236, ${(1 - t) * 0.28})`;
    ctx.beginPath();
    ctx.arc(vx + Math.sin(t * 6 + i) * 4, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = PALETTE.brass;
  ctx.font = `bold 16px ${FONT_UI}`;
  ctx.fillText('VENT FIELD', vx + 26, vy - 140);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText(vent.collected ? 'WARMTH ✓ confirmed' : 'sample → WARMTH', vx + 26, vy - 120);
}

export function drawSiteMarker(ctx, marker) {
  if (marker.kind === 'pip' || marker.kind === 'vent' || marker.kind === 'sea' || marker.kind === 'seam') return;
  const y = terrainHeightAt(marker.x);

  // Buried gate monoliths
  ctx.fillStyle = '#536078';
  ctx.fillRect(marker.x - 10, y - 30, 8, 30);
  ctx.fillRect(marker.x + 4, y - 26, 8, 26);

  ctx.fillStyle = PALETTE.coral;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(marker.title, marker.x, y - 48);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText(marker.collected ? 'collected ✓' : marker.sub, marker.x, y - 32);
  ctx.textAlign = 'left';
}

export function drawRover(ctx, rover) {
  const ry = rover.y || terrainHeightAt(rover.x);
  ctx.save();
  ctx.translate(rover.x, ry - 27);
  ctx.scale(1.5, 1.5);

  // Ping arc
  if (rover.pingTimer > 0) {
    ctx.strokeStyle = 'rgba(143, 243, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 56, Math.PI, 0);
    ctx.stroke();
  }

  // Six wheels
  ctx.fillStyle = '#1b2436';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * 15, 13, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f82a3';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Coral chassis
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.roundRect(-38, -10, 76, 20, 6);
  ctx.fill();

  // Cream stripe
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-34, -2, 68, 5);

  // Dark sensor cab
  ctx.fillStyle = '#0d1a2e';
  ctx.beginPath();
  ctx.roundRect(14, -22, 20, 14, 4);
  ctx.fill();

  // Articulated drill arm
  const armAngle = rover.drilling > 0 ? 0.45 : -0.2;
  ctx.save();
  ctx.translate(-32, -6);
  ctx.rotate(armAngle);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-18, -14);
  ctx.lineTo(-30, -4);
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('BURROWMOTH', rover.x, ry - 82);
  ctx.textAlign = 'left';
}
