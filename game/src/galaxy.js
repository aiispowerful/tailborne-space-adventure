// Seeded planetary system generation, world placement, and outer-world concealment.

const EXTRA_NAMES = [
  'Bramble', 'Kestrel', 'Tallow', 'Vespera', 'Duskwell', 'Marrow', 'Siltvane', 'Cairn',
];

const WORLD_TEMPLATES = [
  {
    name: 'Quillmoor',
    kind: 'crater',
    radius: 21,
    rings: false,
    palette: { base: '#8d96a6', dark: '#464d5e', accent: '#c9d2e0', rim: '#a8b7cc' },
    water: false,
    air: false,
    warmth: false,
    summary: 'thin air · no water',
    angle: 0.72,
    dist: 245,
    hidden: false,
  },
  {
    name: 'Saltgrave',
    kind: 'ice',
    radius: 19,
    rings: false,
    palette: { base: '#7e6c9a', dark: '#3e3256', accent: '#b4a1d6', rim: '#9fd7ff' },
    water: false,
    air: false,
    warmth: false,
    summary: 'ice geyser · field refill',
    angle: 0.42,
    dist: 390,
    hidden: false,
    hasGeyser: true,
  },
  {
    name: 'Brackwater',
    kind: 'gas',
    radius: 39,
    rings: true,
    palette: { base: '#c49b66', dark: '#5e4326', accent: '#e7cb9a', rim: '#ffd89b' },
    water: false,
    air: false,
    warmth: false,
    summary: 'rings sing · sling lane',
    angle: -0.58,
    dist: 515,
    hidden: false,
    hasSling: true,
  },
  {
    name: 'Oriel Fen',
    kind: 'ocean',
    radius: 26,
    rings: false,
    palette: { base: '#3d9986', dark: '#174945', accent: '#9ff2dc', rim: '#7dffb0' },
    water: true,
    air: true,
    warmth: true,
    summary: 'water ✓ air ✓ warmth ?',
    angle: 0.16,
    dist: 650,
    hidden: false,
    isHomeCandidate: true,
    moon: { name: 'Tinker', radius: 10, summary: 'moon · ice' },
  },
  {
    name: 'Hesper Moth',
    kind: 'rock',
    radius: 22,
    rings: false,
    palette: { base: '#9e6b54', dark: '#4b2d22', accent: '#e0a27e', rim: '#ffc65c' },
    water: false,
    air: false,
    warmth: false,
    summary: 'dead city · star chart',
    angle: -0.28,
    dist: 755,
    hidden: false,
    hasDeadCity: true,
  },
  {
    name: 'Pale Loom',
    kind: 'ice',
    radius: 17,
    rings: false,
    palette: { base: '#5f87b8', dark: '#273f63', accent: '#a8d5ff', rim: '#8ff3ff' },
    water: false,
    air: false,
    warmth: false,
    summary: 'beyond tether · relic',
    angle: 0.28,
    dist: 785,
    hidden: false,
    beyondTether: true,
  },
];

function buildSitesForWorld(world, rng) {
  if (world.isHomeCandidate) {
    return [
      { id: 'glass-orchard', name: 'Glass Orchard', tag: 'AIR ✓', kind: 'air', dx: 0.18, dy: -0.25, discovered: false, mark: 'air' },
      { id: 'meltwater-sea', name: 'Meltwater Sea', tag: 'WATER ✓', kind: 'water', dx: -0.22, dy: 0.18, discovered: false, mark: 'water' },
      { id: 'vent-field', name: 'Vent Field', tag: 'WARMTH? land to confirm', kind: 'warmth', dx: 0.42, dy: 0.24, discovered: false, mark: 'warmth', needsRover: true },
      { id: 'hull-kess', name: 'Hull of the Kess', tag: 'relic ×1', kind: 'relic', dx: -0.34, dy: 0.56, discovered: false, relic: true },
    ];
  }
  const sites = [
    { id: `${world.id}-basin`, name: `${world.name} Basin`, tag: world.hasGeyser ? '+14 t ICE' : 'mineral seam', kind: world.hasGeyser ? 'geyser' : 'sample', dx: -0.2, dy: -0.15, discovered: false },
    { id: `${world.id}-ridge`, name: `${world.name} Ridge`, tag: rng.next() > 0.45 ? 'relic ×1' : 'beacon echo', kind: 'relic', dx: 0.25, dy: 0.22, discovered: false, relic: true },
  ];
  return sites;
}

export function placeWorlds(rng, sun) {
  const worlds = [];
  const count = 9 + rng.int(0, 3); // 9-12 worlds

  for (let i = 0; i < WORLD_TEMPLATES.length; i++) {
    const t = WORLD_TEMPLATES[i];
    const jitterA = rng.range(-0.04, 0.04);
    const jitterD = rng.range(-12, 12);
    const angle = t.angle + jitterA;
    const dist = t.dist + jitterD;
    const x = sun.x + Math.cos(angle) * dist;
    const y = sun.y + Math.sin(angle) * dist;
    const world = {
      id: t.name.toLowerCase().replace(/\s+/g, '-'),
      name: t.name,
      kind: t.kind,
      radius: t.radius,
      rings: t.rings,
      palette: { ...t.palette },
      x: Math.round(x),
      y: Math.round(y),
      water: t.water,
      air: t.air,
      warmth: t.warmth,
      confirmedWater: false,
      confirmedAir: false,
      confirmedWarmth: false,
      summary: t.summary,
      scanned: false,
      scanProgress: 0,
      hidden: Boolean(t.hidden),
      beyondTether: Boolean(t.beyondTether),
      isHomeCandidate: Boolean(t.isHomeCandidate),
      hasGeyser: Boolean(t.hasGeyser),
      hasSling: Boolean(t.hasSling),
      hasDeadCity: Boolean(t.hasDeadCity),
      moon: t.moon ? { ...t.moon } : null,
      sites: [],
    };
    world.sites = buildSitesForWorld(world, rng);
    worlds.push(world);
  }

  for (let i = WORLD_TEMPLATES.length; i < count; i++) {
    const name = EXTRA_NAMES[(i - WORLD_TEMPLATES.length) % EXTRA_NAMES.length];
    const angle = rng.range(-0.48, 0.48);
    const dist = rng.range(340, 810);
    const kind = rng.pick(['crater', 'ice', 'rock']);
    const wx = Math.max(190, Math.min(860, Math.round(sun.x + Math.cos(angle) * dist)));
    const wy = Math.max(150, Math.min(555, Math.round(sun.y + Math.sin(angle) * dist)));
    const world = {
      id: `${name.toLowerCase()}-${i}`,
      name,
      kind,
      radius: rng.int(14, 20),
      rings: false,
      palette: kind === 'ice'
        ? { base: '#6f9ec4', dark: '#2d4766', accent: '#bce6ff', rim: '#8ff3ff' }
        : { base: '#8a827c', dark: '#3e3936', accent: '#c9bfb8', rim: '#ffc65c' },
      x: wx,
      y: wy,
      water: false,
      air: false,
      warmth: false,
      confirmedWater: false,
      confirmedAir: false,
      confirmedWarmth: false,
      summary: dist > 720 ? 'beyond tether' : 'unscanned signal',
      scanned: false,
      scanProgress: 0,
      hidden: false,
      beyondTether: dist > 720,
      isHomeCandidate: false,
      hasGeyser: false,
      hasSling: false,
      hasDeadCity: false,
      moon: null,
      sites: [],
    };
    world.sites = buildSitesForWorld(world, rng);
    worlds.push(world);
  }

  return worlds;
}

export function hideOuterWorlds(worlds) {
  let hiddenCount = 0;
  for (let i = worlds.length - 1; i >= 0 && hiddenCount < 2; i--) {
    if (!worlds[i].isHomeCandidate && !worlds[i].hasGeyser && !worlds[i].hasSling && !worlds[i].hasDeadCity) {
      worlds[i].hidden = true;
      worlds[i].beyondTether = true;
      hiddenCount += 1;
    }
  }
  return hiddenCount;
}

export function generateSystem(rng) {
  const sun = { x: 24, y: 390, radius: 98 };
  const worlds = placeWorlds(rng, sun);
  hideOuterWorlds(worlds);

  const stars = [];
  for (let i = 0; i < 160; i++) {
    stars.push({
      x: rng.range(0, 1280),
      y: rng.range(0, 720),
      r: rng.range(0.5, 1.7),
      alpha: rng.range(0.25, 0.9),
      tint: rng.next() > 0.8 ? '#8ff3ff' : rng.next() > 0.7 ? '#ffd69a' : '#eef5ff',
    });
  }

  return { sun, worlds, stars };
}
