// Win/lose state checks, sleeper pod launch, and final score calculation.

import { SLEEPERS_TOTAL } from './config.js';
import { homeMarksFor } from './discoveries.js';
import { logFind } from './log.js';

export function scoreRun(game) {
  const iceLeft = Math.round(game.skiff.ice);
  const speedBonus = Math.max(0, (300 - Math.round(game.day)) * 15);
  return game.sleepersWoken * 20 + game.findsCount * 150 + iceLeft * 10 + speedBonus;
}

export function launchSleepers(game, world) {
  game.homeWorld = world;
  game.sleepersWoken = SLEEPERS_TOTAL;
  const scannedCount = game.system.worlds.filter((w) => w.scanned).length;
  const iceBurned = game.iceBurned ?? Math.max(24, Math.round(60 - game.skiff.ice + game.findsCount * 6));
  game.ending = {
    type: 'HOME_FOUND',
    title: 'HOME FOUND',
    subtitle: `${world.name} · new home established before Mother Wend broke apart`,
    score: scoreRun(game),
    stats: [
      { label: 'WORLDS SCANNED', value: `${scannedCount}` },
      { label: 'FINDS', value: `${game.findsCount} / 24` },
      { label: 'ICE BURNED', value: `${iceBurned} t` },
      { label: 'SLEEPERS', value: `${SLEEPERS_TOTAL}` },
    ],
  };
  logFind(game.log, game.day, `Pods away to ${world.name}`, `${SLEEPERS_TOTAL} sleepers, 0 lost`, 'green');
  return game.ending;
}

export function checkEnding(game) {
  if (game.ending) return game.ending;

  if (game.comet.broken) {
    game.ending = {
      type: 'LOST_WITH_COMET',
      title: 'LOST WITH THE COMET',
      subtitle: `Mother Wend broke at pass 5 · ${game.findsCount} / 24 finds`,
      score: scoreRun(game),
    };
    return game.ending;
  }

  if (game.skiff.ice <= 0 && !game.skiff.docked && Math.hypot(game.skiff.vx, game.skiff.vy) < 2) {
    game.ending = {
      type: 'ADRIFT',
      title: 'ADRIFT',
      subtitle: `Out of ICE away from Mother Wend · ${game.findsCount} / 24 finds`,
      score: scoreRun(game),
    };
    return game.ending;
  }

  for (const w of game.system.worlds) {
    if (homeMarksFor(w).count === 3 && game.autoLaunchReady) {
      return launchSleepers(game, w);
    }
  }

  return null;
}
