// Central game state machine, simulation step, and mode-aware rendering.

import { DAY_SECONDS, FONT_UI, PALETTE, WIDTH, HEIGHT } from './config.js';
import { createRandom } from './random.js';
import { generateSystem } from './galaxy.js';
import { advanceCometOrbit, createComet, predictCometAt, syncCometPosition } from './comet.js';
import { applyGravityWells, applyThrust, createSkiff, integrateDrift } from './skiff.js';
import { reelToComet, tetherRange } from './tether.js';
import { plotRoute } from './route.js';
import { beginScan, sweepScan } from './scanner.js';
import { applyDiscovery } from './discoveries.js';
import { createLog } from './log.js';
import { createSurface, driveRover, drillSample, returnToSkiff } from './landfall.js';
import { inPlanetShadow, scheduleFlare, scorchDamage } from './hazards.js';
import { UPGRADES, buyUpgrade } from './refit.js';
import { checkEnding, launchSleepers } from './ending.js';
import { drawBackdrop, drawComet, drawOrbitPath, drawPlanet, drawSkiff, drawSun, drawTether } from './render-space.js';
import { drawRover, drawSiteMarker, drawTerrain, drawVentPlume } from './render-surface.js';
import { drawDiscoveryCard, drawFlareCard, drawHud, drawRouteCard, drawRoverHud } from './hud.js';
import { drawEndingBanner, drawHelpOverlay, drawRefitOverlay, drawTitle } from './screens.js';
import { initAudio, playDiscoveryChime, playFlareAlarm, playScanSweep, playThrust, toggleMute } from './audio.js';

export function createGame(seed) {
  const rng = createRandom(seed);
  const system = generateSystem(rng);
  const comet = createComet(system.sun);
  syncCometPosition(comet);
  const skiff = createSkiff(comet);

  return {
    seed,
    rng,
    system,
    comet,
    skiff,
    day: 165,
    mode: 'title', // 'title' | 'orbit' | 'scan' | 'landfall' | 'ending'
    showRefit: false,
    showHelp: false,
    activeWorld: null,
    homeWorld: null,
    route: null,
    scan: null,
    surface: null,
    flare: null,
    discoveryCard: null,
    ending: null,
    autoLaunchReady: false,
    sleepersWoken: 0,
    findsCount: 0,
    relics: 0,
    flashTimer: 0,
    shakeTimer: 0,
    log: createLog(),
    upgrades: {
      salvagedReel: false,
      slingUnlocked: false,
      reelII: false,
      deepEar: false,
      treads: false,
      heatSail: false,
    },
  };
}

export function stepGame(game, dt, input) {
  if (game.flashTimer > 0) game.flashTimer = Math.max(0, game.flashTimer - dt);
  if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);
  if (game.discoveryCard && game.discoveryCard.timer > 0) {
    game.discoveryCard.timer -= dt;
    if (game.discoveryCard.timer <= 0) game.discoveryCard = null;
  }

  if (!input) return;

  if (input.consumePress('KeyM')) toggleMute();
  if (input.consumePress('KeyH')) game.showHelp = !game.showHelp;

  const click = input.takeClick();

  if (game.mode === 'title') {
    if (input.consumePress('Space') || click) {
      initAudio();
      game.mode = 'orbit';
    }
    input.clearPressed();
    return;
  }

  if (game.ending) {
    if (input.consumePress('KeyR')) {
      Object.assign(game, createGame((game.seed + 1) >>> 0));
      game.mode = 'orbit';
    }
    input.clearPressed();
    return;
  }

  if (input.consumePress('Tab') && game.skiff.docked && game.mode === 'orbit') {
    game.showRefit = !game.showRefit;
  }
  if (game.showRefit) {
    UPGRADES.forEach((u, idx) => {
      if (input.consumePress(`Digit${idx + 1}`)) buyUpgrade(game, u.id);
    });
    input.clearPressed();
    return;
  }

  // Advance days in active play
  const deltaDays = dt / DAY_SECONDS;
  game.day += deltaDays;
  const passInfo = advanceCometOrbit(game.comet, deltaDays, game.upgrades.heatSail);
  if (passInfo.passed && !passInfo.broken) {
    applyDiscovery(game, 'relic', { title: `Pass ${game.comet.pass - 1} survived`, detail: `comet shed ${passInfo.loss}%` });
  }

  if (game.flare) {
    const left = game.flare.triggerDay - Math.round(game.day);
    game.flare.warningDays = Math.max(0, left);
    if (left <= 0) {
      if (!inPlanetShadow(game.skiff, game.system.worlds, game.system.sun) && !game.skiff.docked) {
        game.skiff.hull = Math.max(0, game.skiff.hull - 25);
        playFlareAlarm();
      }
      game.flare = null;
    }
  } else if (Math.round(game.day) % 28 === 0 && game.day > 170) {
    game.flare = scheduleFlare(game.day);
  }

  if (game.mode === 'orbit') {
    if (click) {
      for (const w of game.system.worlds) {
        if (w.hidden) continue;
        if (Math.hypot(click.x - w.x, click.y - w.y) <= w.radius + 18) {
          game.route = plotRoute(game.skiff, game.comet, w, game.upgrades);
          break;
        }
      }
    }

    const forward = input.isDown('KeyW') || input.isDown('ArrowUp');
    const left = input.isDown('KeyA') || input.isDown('ArrowLeft');
    const right = input.isDown('KeyD') || input.isDown('ArrowRight');
    const retro = input.isDown('KeyS') || input.isDown('ArrowDown');
    const turn = (right ? 1 : 0) - (left ? 1 : 0);

    if (input.isDown('KeyQ')) {
      reelToComet(game.skiff, game.comet, dt, game.upgrades);
    } else {
      game.skiff.reeling = false;
      applyThrust(game.skiff, dt, forward, turn, retro, game.upgrades);
      if (forward) playThrust();
    }

    applyGravityWells(game.skiff, game.system.worlds, game.system.sun, dt);
    integrateDrift(game.skiff, dt, game.comet);
    scorchDamage(game.skiff, game.system.sun, dt, game.upgrades.heatSail);

    // Check proximity to worlds for scan/land
    let nearWorld = null;
    for (const w of game.system.worlds) {
      if (w.hidden) continue;
      if (Math.hypot(game.skiff.x - w.x, game.skiff.y - w.y) <= w.radius + 46) {
        nearWorld = w;
        break;
      }
    }
    game.activeWorld = nearWorld;

    if (nearWorld && input.isDown('Space')) {
      game.mode = 'scan';
      game.scan = beginScan(nearWorld);
    } else if (nearWorld && input.consumePress('KeyE')) {
      game.mode = 'landfall';
      game.surface = createSurface(nearWorld, nearWorld.sites[0]);
    }
  } else if (game.mode === 'scan') {
    if (input.isDown('Space') && game.scan) {
      const res = sweepScan(game.scan, dt, game.upgrades);
      playScanSweep(game.scan.progress);
      if (res && res.site) {
        const key = res.site.mark || (res.site.kind === 'geyser' ? 'geyser' : 'relic');
        applyDiscovery(game, key, { world: game.scan.world });
        playDiscoveryChime(res.site.mark ? 'green' : 'cyan');
      }
    }
    if (input.consumePress('KeyE') && game.activeWorld) {
      game.mode = 'landfall';
      game.surface = createSurface(game.activeWorld, game.activeWorld.sites[0]);
    } else if (input.consumePress('KeyR')) {
      game.mode = 'orbit';
    }
  } else if (game.mode === 'landfall' && game.surface) {
    const dir = (input.isDown('KeyD') || input.isDown('ArrowRight') ? 1 : 0) -
      (input.isDown('KeyA') || input.isDown('ArrowLeft') ? 1 : 0);
    const hop = input.consumePress('KeyW') || input.consumePress('ArrowUp');
    driveRover(game.surface, dt, dir, hop, game.upgrades);

    if (input.consumePress('Space')) game.surface.rover.pingTimer = 0.6;
    if (input.consumePress('KeyF')) {
      const found = drillSample(game.surface);
      if (found) {
        if (found.kind === 'vent') {
          applyDiscovery(game, 'warmth', { world: game.surface.world });
          game.autoLaunchReady = true;
          playDiscoveryChime('green');
        } else {
          applyDiscovery(game, 'relic', { world: game.surface.world });
          playDiscoveryChime('cyan');
        }
      }
    }
    if (input.consumePress('KeyE') && returnToSkiff(game.surface)) {
      game.mode = 'orbit';
      game.surface = null;
    }
  }

  checkEnding(game);
  input.clearPressed();
}

function overlaps(a, b) {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
}

function placeLabelRect(placedLabels, slots, w, h) {
  for (const s of slots) {
    const rect = { x: s.x, y: s.y, w, h };
    if (!placedLabels.some((p) => overlaps(p, rect))) {
      placedLabels.push(rect);
      return rect;
    }
  }
  const fallback = { x: slots[0].x, y: slots[0].y, w, h };
  placedLabels.push(fallback);
  return fallback;
}

export function drawGame(ctx, game) {
  ctx.save();
  if (game.shakeTimer > 0) {
    ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
  }

  drawBackdrop(ctx, game.system.stars);

  if (game.mode === 'landfall' && game.surface) {
    drawTerrain(ctx, game.surface, game.comet, game.system, game.upgrades);
    for (const m of game.surface.markers) drawSiteMarker(ctx, m);
    drawVentPlume(ctx, game.surface);
    drawRover(ctx, game.surface.rover);
    drawRoverHud(ctx, game.surface);
  } else if (game.mode === 'scan' && game.activeWorld) {
    const w = game.activeWorld;
    const cx = 305;
    const cy = 385;
    const pr = 178;

    // Distant Mother Wend
    drawComet(ctx, { ...game.comet, x: 96, y: 112 }, { x: 20, y: 120 }, 0.42);
    ctx.fillStyle = PALETTE.cyan;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('Mother Wend · window closes D+11', 42, 158);

    // Orbit ring
    ctx.save();
    ctx.strokeStyle = 'rgba(143, 243, 255, 0.25)';
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, pr + 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawPlanet(ctx, w, { x: 20, y: 380 }, cx, cy, pr);

    // Sweep band
    if (game.scan) {
      const sweepX = cx - pr + game.scan.progress * pr * 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, pr, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sweepX, cy - pr);
      ctx.lineTo(sweepX, cy + pr);
      ctx.stroke();
      ctx.restore();
    }

    // Site pins (with collision-checked label slots)
    const pinPlaced = [
      { x: 18, y: 598, w: 486, h: 76 },
      { x: 600, y: 525, w: 120, h: 110 },
    ];
    for (const s of w.sites) {
      if (!s.discovered) continue;
      pinPlaced.push({ x: cx + s.dx * pr - 8, y: cy + s.dy * pr - 8, w: 16, h: 16 });
    }
    for (const s of w.sites) {
      if (!s.discovered) continue;
      const sx = cx + s.dx * pr;
      const sy = cy + s.dy * pr;
      ctx.fillStyle = s.mark === 'warmth' ? PALETTE.brass : s.mark ? PALETTE.green : PALETTE.coral;
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();

      const title = s.name.toUpperCase();
      ctx.font = `bold 15px ${FONT_UI}`;
      const w1 = ctx.measureText(title).width;
      ctx.font = `13px ${FONT_UI}`;
      const w2 = ctx.measureText(s.tag).width;
      const labelW = Math.ceil(Math.max(w1, w2)) + 8;
      const labelH = 36;
      const rect = placeLabelRect(pinPlaced, [
        { x: sx + 12, y: sy - 16 },
        { x: sx - labelW - 12, y: sy - 16 },
        { x: sx - labelW / 2, y: sy - 46 },
        { x: sx - labelW / 2, y: sy + 14 },
        { x: sx + 12, y: sy + 12 },
      ], labelW, labelH);

      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.fillText(title, rect.x, rect.y + 14);
      ctx.fillStyle = s.mark === 'warmth' ? PALETTE.brass : PALETTE.green;
      ctx.font = `13px ${FONT_UI}`;
      ctx.fillText(s.tag, rect.x, rect.y + 31);
    }

    // Moon Tinker
    if (w.moon) {
      drawPlanet(ctx, { kind: 'crater', palette: { base: '#a5aab3', dark: '#4f5560', accent: '#d8dde6', rim: '#c7cedb' } }, { x: 20, y: 380 }, 656, 558, 28);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText(w.moon.name.toUpperCase(), 656, 608);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${FONT_UI}`;
      ctx.fillText(w.moon.summary, 656, 626);
      ctx.textAlign = 'left';
    }

    // Scanning skiff in upper-right orbit
    const skx = 556;
    const sky = 186;
    ctx.strokeStyle = 'rgba(143, 243, 255, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(skx, sky, 50, 0, Math.PI * 2);
    ctx.arc(skx, sky, 82, 0, Math.PI * 2);
    ctx.stroke();

    // Scan beam
    ctx.fillStyle = 'rgba(143, 243, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(skx, sky);
    ctx.lineTo(cx + 30, cy - 110);
    ctx.lineTo(cx + 88, cy + 20);
    ctx.closePath();
    ctx.fill();

    drawSkiff(ctx, { ...game.skiff, x: skx, y: sky, angle: -0.5, thrusting: false }, 1.55);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(`PIP · SCANNING ${Math.round((game.scan?.progress || 0.82) * 100)}%`, skx, sky - 62);
    ctx.textAlign = 'left';

    drawDiscoveryCard(ctx, game.discoveryCard);
  } else {
    // System map (orbit or ending)
    drawSun(ctx, game.system.sun);
    drawOrbitPath(ctx, game.comet);

    ctx.fillStyle = PALETTE.coral;
    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.fillText('SCORCH LINE', 112, 558);

    // D+9, D+18, D+27 markers
    for (const d of [9, 18, 27]) {
      const mp = predictCometAt(game.comet, d);
      ctx.fillStyle = PALETTE.cyan;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `bold 14px ${FONT_UI}`;
      ctx.fillText(`D+${d}`, mp.x + 8, mp.y + 4);
    }

    const placedLabels = [
      { x: 18, y: 68, w: 300, h: 80 },
      { x: 505, y: 598, w: 290, h: 90 },
    ];

    for (const w of game.system.worlds) {
      if (w.hidden) continue;
      drawPlanet(ctx, w, game.system.sun);

      if (!w.scanned && w.name === 'Hesper Moth') {
        ctx.strokeStyle = PALETTE.brass;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y - 45, 22, 0, Math.PI * 2);
        ctx.arc(w.x, w.y - 45, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = PALETTE.brass;
        ctx.font = `bold 18px ${FONT_UI}`;
        ctx.textAlign = 'center';
        ctx.fillText('?', w.x, w.y - 39);
        ctx.textAlign = 'left';
      }

      const labelW = 140;
      const labelH = 38;
      const chosen = placeLabelRect(placedLabels, [
        { x: w.x - labelW / 2, y: w.y + w.radius + 14 },
        { x: w.x - labelW / 2, y: w.y - w.radius - 46 },
        { x: w.x - labelW - 14, y: w.y - 14 },
      ], labelW, labelH);

      ctx.textAlign = 'center';
      ctx.fillStyle = w.name === 'Hesper Moth' ? PALETTE.brass : PALETTE.text;
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.fillText(w.name.toUpperCase(), chosen.x + labelW / 2, chosen.y + 14);
      ctx.fillStyle = w.isHomeCandidate ? PALETTE.green : PALETTE.muted;
      ctx.font = `13px ${FONT_UI}`;
      ctx.fillText(w.scanned || w.name !== 'Hesper Moth' ? w.summary : 'unscanned signal', chosen.x + labelW / 2, chosen.y + 32);
      ctx.textAlign = 'left';
    }

    // Dotted route trajectory
    if (game.route && !game.ending) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      game.route.points.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    drawComet(ctx, game.comet, game.system.sun, 1);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 16px ${FONT_UI}`;
    ctx.fillText('MOTHER WEND', game.comet.x, game.comet.y + 52);
    ctx.fillStyle = game.comet.broken ? PALETTE.red : PALETTE.cyan;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(
      game.comet.broken ? `broke at perihelion · D${Math.round(game.day)}` : `our home · ${Math.round(game.comet.mass)}% left`,
      game.comet.x,
      game.comet.y + 70,
    );
    ctx.textAlign = 'left';

    if (!game.ending) {
      const dist = drawTether(ctx, game.comet, game.skiff, tetherRange(game.upgrades));
      ctx.fillStyle = PALETTE.brass;
      ctx.font = `bold 13px ${FONT_UI}`;
      ctx.fillText(`TETHER ${Math.round(dist / 5.5)} Mkm`, (game.comet.x + game.skiff.x) * 0.5 - 32, (game.comet.y + game.skiff.y) * 0.5 + 18);
    } else if (game.homeWorld) {
      // Sleeper pods descending to home world
      for (let i = 0; i < 3; i++) {
        const px = 365 + i * 38;
        const py = 238 + i * 16;
        ctx.fillStyle = PALETTE.cream;
        ctx.beginPath();
        ctx.ellipse(px, py, 10, 6, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.brass;
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.fillText('212 SLEEPERS IN PODS', 340, 212);
    }

    drawSkiff(ctx, game.skiff, game.ending ? 1.2 : 1.42);
    if (!game.ending) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.fillText('PIP', game.skiff.x - 10, game.skiff.y + 36);
    }

    drawFlareCard(ctx, game.flare);
    drawRouteCard(ctx, game.route);
  }

  drawHud(ctx, game);

  if (game.flashTimer > 0) {
    ctx.fillStyle = `rgba(143, 243, 255, ${game.flashTimer * 0.35})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  if (game.mode === 'title') drawTitle(ctx);
  if (game.showRefit) drawRefitOverlay(ctx, game);
  if (game.showHelp) drawHelpOverlay(ctx);
  if (game.ending) drawEndingBanner(ctx, game.ending);

  ctx.restore();
}
