// Deterministic screenshot staging for ?shot=orbit|scan|land|home&seed=7.

import { breakAtPerihelion, syncCometPosition } from './comet.js';
import { plotRoute } from './route.js';
import { beginScan, revealSite } from './scanner.js';
import { applyDiscovery } from './discoveries.js';
import { createSurface, terrainHeightAt } from './landfall.js';
import { scheduleFlare } from './hazards.js';
import { launchSleepers } from './ending.js';

function seedCommonHistory(game, oriel) {
  game.day = 184;
  applyDiscovery(game, 'relic', { title: 'Pass 2 survived', detail: 'comet shed 9% · Heat Sail 1/3' });
  game.day = 191;
  applyDiscovery(game, 'relic', { title: 'Quillmoor: thin air, dry', detail: 'not home · cratered plains' });
  game.day = 196;
  applyDiscovery(game, 'water', { world: oriel, title: 'Oriel Fen: meltwater + air', detail: 'two HOME MARKS on one world' });
  applyDiscovery(game, 'air', { world: oriel, title: 'Glass Orchard', detail: 'AIR mark · trees breathe O2' });
  game.day = 199;
  applyDiscovery(game, 'beacon');
  game.day = 204;
  applyDiscovery(game, 'sling');
  game.day = 209;
  applyDiscovery(game, 'wreck');
  game.day = 212;
  applyDiscovery(game, 'geyser');
  game.discoveryCard = null;
  game.flashTimer = 0;
  game.shakeTimer = 0;
}

export function stageShot(name, game) {
  const oriel = game.system.worlds.find((w) => w.isHomeCandidate) || game.system.worlds[3];
  const hesper = game.system.worlds.find((w) => w.hasDeadCity);

  // Position Mother Wend cleanly on the left-center ellipse
  game.comet.pass = 3;
  game.comet.mass = 71;
  game.comet.angle = -2.25;
  syncCometPosition(game.comet);

  seedCommonHistory(game, oriel);
  game.upgrades.reelII = true;
  game.upgrades.deepEar = true;
  game.upgrades.treads = true;

  if (name === 'orbit') {
    game.mode = 'orbit';
    game.day = 212;
    game.skiff.docked = false;
    game.skiff.ice = 38;
    game.skiff.x = game.comet.x + 175;
    game.skiff.y = game.comet.y + 92;
    game.skiff.angle = 0.08;
    game.skiff.thrusting = true;
    game.route = plotRoute(game.skiff, game.comet, oriel, game.upgrades);
    game.flare = scheduleFlare(game.day);
    game.flare.shelterWorld = 'Brackwater';
    if (hesper) hesper.scanned = false;
    // Keep Pale Loom clear of the route card and hide extra clutter around Pip/Hesper Moth
    for (const w of game.system.worlds) {
      if (!['Quillmoor', 'Saltgrave', 'Brackwater', 'Oriel Fen', 'Hesper Moth', 'Pale Loom'].includes(w.name)) {
        w.hidden = true;
      }
    }
    const pale = game.system.worlds.find((w) => w.name === 'Pale Loom');
    if (pale) { pale.x = 855; pale.y = 520; }
    return;
  }

  if (name === 'scan') {
    game.mode = 'scan';
    game.day = 218;
    game.comet.mass = 69;
    game.skiff.ice = 29;
    game.activeWorld = oriel;
    game.scan = beginScan(oriel);
    game.scan.progress = 0.82;
    for (let i = 0; i < oriel.sites.length; i++) revealSite(oriel, i);
    applyDiscovery(game, 'water', { world: oriel });
    game.findsCount = 11;
    game.flashTimer = 0;
    game.shakeTimer = 0;
    return;
  }

  if (name === 'land') {
    game.mode = 'landfall';
    game.day = 218;
    applyDiscovery(game, 'water', { world: oriel });
    game.day = 220;
    game.comet.mass = 68;
    game.comet.angle = 1.5;
    syncCometPosition(game.comet);
    game.skiff.ice = 27;
    game.activeWorld = oriel;
    const surface = createSurface(oriel, { name: 'Vale 2' });
    surface.rover.x = 305;
    surface.rover.y = terrainHeightAt(surface.rover.x);
    surface.rover.battery = 64;
    surface.rover.cargo = 3;
    surface.rover.pingTimer = 0.4;
    game.surface = surface;
    game.findsCount = 12;
    game.discoveryCard = null;
    game.flashTimer = 0;
    game.shakeTimer = 0;
    return;
  }

  if (name === 'home') {
    game.mode = 'orbit';
    game.day = 301;
    game.comet.pass = 5;
    breakAtPerihelion(game.comet);
    game.comet.x = 248;
    game.comet.y = 338;
    oriel.x = 562;
    oriel.y = 435;
    oriel.radius = 165;
    oriel.summary = 'water ✓ air ✓ warmth ✓';
    // Hide outer extra worlds in the zoomed home shot so labels stay spacious
    for (const w of game.system.worlds) {
      if (w !== oriel && !['Quillmoor', 'Saltgrave', 'Pale Loom'].includes(w.name)) {
        w.hidden = true;
      }
    }
    const pale = game.system.worlds.find((w) => w.name === 'Pale Loom');
    if (pale) { pale.x = 835; pale.y = 545; }
    game.skiff.docked = false;
    game.skiff.ice = 6;
    game.skiff.x = 456;
    game.skiff.y = 335;
    game.skiff.angle = 0.62;
    game.skiff.thrusting = true;
    applyDiscovery(game, 'warmth', { world: oriel });
    for (const w of game.system.worlds) {
      if (['Quillmoor', 'Saltgrave', 'Brackwater', 'Oriel Fen', 'Hesper Moth', 'Pale Loom'].includes(w.name)) {
        w.scanned = true;
      }
    }
    game.findsCount = 18;
    game.iceBurned = 142;
    launchSleepers(game, oriel);
    game.log[0] = {
      day: 301,
      title: 'Mother Wend broke apart',
      detail: 'we were already gone',
      tone: 'red',
    };
    game.flashTimer = 0;
    game.shakeTimer = 0;
  }
}
