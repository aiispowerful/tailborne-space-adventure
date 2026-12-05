// Discovery catalog, rule-changing effects, and HOME MARKS tracking per world.

import { ICE_MAX, TOTAL_FINDS } from './config.js';
import { logFind } from './log.js';

export const DISCOVERIES = {
  geyser: {
    id: 'geyser',
    title: 'Ice geyser, Saltgrave',
    detail: '+14 t ICE · refill without docking',
    tone: 'cyan',
  },
  wreck: {
    id: 'wreck',
    title: 'Wreck of the Lowly Hymn',
    detail: 'tether reel salvaged · range +20%',
    tone: 'brass',
  },
  sling: {
    id: 'sling',
    title: 'Brackwater rings sing',
    detail: 'sling lane unlocked · −40% burn',
    tone: 'brass',
  },
  beacon: {
    id: 'beacon',
    title: 'Beacon "Old Tally" decoded',
    detail: '2 hidden worlds marked',
    tone: 'coral',
  },
  deadCity: {
    id: 'deadCity',
    title: 'Hesper Moth: a dead city',
    detail: 'its map showed us the vents',
    tone: 'coral',
  },
  relic: {
    id: 'relic',
    title: 'Hull relic recovered',
    detail: 'Heat Sail part',
    tone: 'coral',
  },
  water: {
    id: 'water',
    title: 'Meltwater Sea, Oriel Fen',
    detail: 'WATER mark · sleepers can drink',
    tone: 'green',
    cardTitle: 'Meltwater Sea — under the ice, liquid water',
    cardBadge: '+1 HOME MARK',
  },
  air: {
    id: 'air',
    title: 'Glass Orchard, Oriel Fen',
    detail: 'AIR mark · trees breathe O2',
    tone: 'green',
    cardTitle: 'Glass Orchard — breathable oxygen canopy',
    cardBadge: '+1 HOME MARK',
  },
  warmth: {
    id: 'warmth',
    title: 'Vent Field sampled',
    detail: 'WARMTH mark · home confirmed',
    tone: 'green',
    cardTitle: 'Vent Field — geothermal warmth confirmed',
    cardBadge: '+1 HOME MARK',
  },
};

export function homeMarksFor(world) {
  if (!world) return { water: false, air: false, warmth: false, count: 0 };
  const water = Boolean(world.confirmedWater);
  const air = Boolean(world.confirmedAir);
  const warmth = Boolean(world.confirmedWarmth);
  return {
    water,
    air,
    warmth,
    count: (water ? 1 : 0) + (air ? 1 : 0) + (warmth ? 1 : 0),
  };
}

export function applyDiscovery(game, key, meta = {}) {
  const def = DISCOVERIES[key];
  if (!def) return null;

  let detail = meta.detail || def.detail;
  let title = meta.title || def.title;

  if (key === 'geyser') {
    game.skiff.ice = Math.min(ICE_MAX, game.skiff.ice + 14);
  } else if (key === 'wreck') {
    game.upgrades.salvagedReel = true;
  } else if (key === 'sling') {
    game.upgrades.slingUnlocked = true;
  } else if (key === 'beacon') {
    for (const w of game.system.worlds) {
      w.hidden = false;
    }
  } else if (key === 'deadCity') {
    const oriel = game.system.worlds.find((w) => w.isHomeCandidate);
    if (oriel) {
      const vent = oriel.sites.find((s) => s.id === 'vent-field');
      if (vent) vent.discovered = true;
    }
  } else if (key === 'relic') {
    game.relics += 1;
    detail = `relic · Heat Sail ${Math.min(3, game.relics)}/3`;
    if (game.relics >= 3) game.upgrades.heatSail = true;
  } else if (key === 'water' && meta.world) {
    meta.world.confirmedWater = true;
  } else if (key === 'air' && meta.world) {
    meta.world.confirmedAir = true;
  } else if (key === 'warmth' && meta.world) {
    meta.world.confirmedWarmth = true;
  }

  game.findsCount = Math.min(TOTAL_FINDS, game.findsCount + 1);
  const entry = logFind(game.log, game.day, title, detail, def.tone);
  game.discoveryCard = {
    title: def.cardTitle || title,
    badge: def.cardBadge || '+1 FIND',
    detail,
    timer: 5.0,
  };
  game.flashTimer = 0.25;
  game.shakeTimer = 0.22;
  return entry;
}
