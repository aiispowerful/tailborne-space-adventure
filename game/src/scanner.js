// Orbital scanning state, sweep band progress, and sequential site pinning.

export function beginScan(world) {
  return {
    active: true,
    world,
    progress: world.scanProgress || 0,
    selectedSiteIndex: 0,
    pulseTimer: 0,
  };
}

export function revealSite(world, index) {
  if (!world || !world.sites || index < 0 || index >= world.sites.length) return null;
  const site = world.sites[index];
  if (site.discovered) return null;
  site.discovered = true;
  return site;
}

export function sweepScan(scan, dt, upgrades) {
  if (!scan || !scan.active || !scan.world) return null;
  const speed = upgrades.deepEar ? 0.42 : 0.28;
  scan.progress = Math.min(1, scan.progress + speed * dt);
  scan.world.scanProgress = scan.progress;
  scan.pulseTimer += dt;

  const total = scan.world.sites.length;
  for (let i = 0; i < total; i++) {
    const threshold = (i + 1) / (total + 0.35);
    if (scan.progress >= threshold && !scan.world.sites[i].discovered) {
      const site = revealSite(scan.world, i);
      if (site) return { site, done: scan.progress >= 1 };
    }
  }

  if (scan.progress >= 1) {
    scan.world.scanned = true;
  }
  return { site: null, done: scan.progress >= 1 };
}
