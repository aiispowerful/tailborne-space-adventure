// Refit upgrade catalog and purchase logic while docked at Mother Wend.

export const UPGRADES = [
  { id: 'reelII', name: 'Reel II', costFinds: 4, costRelics: 0, desc: 'Tether range +25%, faster reel' },
  { id: 'deepEar', name: 'Deep Ear', costFinds: 6, costRelics: 0, desc: 'Orbital scan +50% faster' },
  { id: 'treads', name: 'Treads', costFinds: 5, costRelics: 0, desc: 'Burrowmoth drives +35% faster' },
  { id: 'heatSail', name: 'Heat Sail', costFinds: 0, costRelics: 3, desc: 'Survives 4th close pass' },
];

export function buyUpgrade(game, upgradeId) {
  const item = UPGRADES.find((u) => u.id === upgradeId);
  if (!item || game.upgrades[upgradeId]) return false;
  if (game.findsCount < item.costFinds || game.relics < item.costRelics) return false;

  game.upgrades[upgradeId] = true;
  if (item.costRelics > 0) game.relics = Math.max(0, game.relics - item.costRelics);
  return true;
}
