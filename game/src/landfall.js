// Landfall side-view surface exploration: Burrowmoth rover driving, hopping, drilling, and return.

export function createSurface(world, site) {
  const markers = [
    { id: 'pip', label: 'PIP', x: 110, kind: 'pip', collected: false, color: '#ff7a59' },
    { id: 'gate', label: 'GATE', title: 'BURIED GATE', sub: 'relic · 40 m', x: 430, kind: 'gate', collected: false, color: '#ff7a59' },
    { id: 'vent', label: 'VENT', title: 'VENT FIELD', sub: 'sample → WARMTH', x: 565, kind: 'vent', collected: false, color: '#ffc65c' },
    { id: 'mystery', label: '?', title: 'DEEP SEAM', sub: 'mineral sample', x: 740, kind: 'seam', collected: false, color: '#8ea2c0' },
    { id: 'sea', label: 'SEA', title: 'SHORE', sub: 'meltwater edge', x: 880, kind: 'sea', collected: false, color: '#7dffb0' },
  ];

  const crystals = [];
  for (let i = 0; i < 22; i++) {
    crystals.push({
      x: 40 + i * 44 + ((i * 19) % 17),
      h: 28 + ((i * 31) % 44),
      w: 8 + ((i * 7) % 6),
    });
  }

  return {
    world,
    siteName: site ? site.name : 'Vale 2',
    rover: {
      x: 310,
      y: 0,
      vy: 0,
      onGround: true,
      facing: -1,
      battery: 100,
      cargo: 0,
      maxCargo: 6,
      drilling: 0,
      pingTimer: 0,
    },
    markers,
    crystals,
    plumePhase: 0,
  };
}

export function terrainHeightAt(x) {
  return 565 + Math.sin(x * 0.008) * 14 + Math.cos(x * 0.021) * 6;
}

export function driveRover(surface, dt, dir, hop, upgrades) {
  const r = surface.rover;
  surface.plumePhase += dt;
  if (r.pingTimer > 0) r.pingTimer = Math.max(0, r.pingTimer - dt);
  if (r.drilling > 0) r.drilling = Math.max(0, r.drilling - dt);

  const speed = upgrades.treads ? 185 : 135;
  if (dir !== 0 && r.battery > 0) {
    r.x = Math.max(70, Math.min(910, r.x + dir * speed * dt));
    r.facing = dir > 0 ? 1 : -1;
    r.battery = Math.max(0, r.battery - 2.2 * dt);
  }

  if (hop && r.onGround && r.battery > 2) {
    r.vy = -210;
    r.onGround = false;
    r.battery = Math.max(0, r.battery - 2.5);
  }

  r.vy += 520 * dt;
  r.y += r.vy * dt;
  const groundY = terrainHeightAt(r.x);
  if (r.y >= groundY) {
    r.y = groundY;
    r.vy = 0;
    r.onGround = true;
  }

  // Recharge near Pip
  if (Math.abs(r.x - 110) < 42) {
    r.battery = Math.min(100, r.battery + 18 * dt);
  }
}

export function drillSample(surface) {
  const r = surface.rover;
  if (r.cargo >= r.maxCargo || r.battery < 4) return null;
  r.drilling = 0.55;
  r.battery = Math.max(0, r.battery - 4);

  for (const m of surface.markers) {
    if (m.kind === 'pip' || m.collected) continue;
    if (Math.abs(r.x - m.x) < 58) {
      m.collected = true;
      r.cargo += 1;
      return m;
    }
  }
  return null;
}

export function returnToSkiff(surface) {
  return Math.abs(surface.rover.x - 110) < 90 || surface.rover.battery <= 0;
}
