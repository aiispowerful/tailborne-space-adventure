// Title, pause, help, refit overlay, and slim ending banner rendering.

import { FONT_TITLE, FONT_UI, PALETTE, WIDTH } from './config.js';
import { UPGRADES } from './refit.js';

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
  ctx.fillRect(0, 0, WIDTH, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 64px ${FONT_TITLE}`;
  ctx.fillText('TAILBORNE', WIDTH / 2, 255);

  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `20px ${FONT_UI}`;
  ctx.fillText('Your home is a dying comet. Five passes of the sun left. Find a world worth leaving it for.', WIDTH / 2, 305);

  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 190, 355, 380, 56, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', WIDTH / 2, 390);
  ctx.textAlign = 'left';
}

export function drawEndingBanner(ctx, ending) {
  if (!ending) return;
  const isWin = ending.type === 'HOME_FOUND';
  const accent = isWin ? PALETTE.green : PALETTE.red;
  const bannerH = ending.stats ? 124 : 94;

  ctx.save();
  ctx.fillStyle = 'rgba(7, 15, 28, 0.93)';
  ctx.fillRect(0, 58, 946, bannerH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 58 + bannerH);
  ctx.lineTo(946, 58 + bannerH);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `bold 32px ${FONT_TITLE}`;
  ctx.fillText(ending.title, 20, 96);
  const titleW = ctx.measureText(ending.title).width;

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(ending.subtitle, 36 + titleW, 94);

  if (ending.stats) {
    ending.stats.forEach((st, idx) => {
      const sx = 20 + idx * 210;
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 28px ${FONT_UI}`;
      ctx.fillText(st.value, sx, 142);
      ctx.fillStyle = PALETTE.cyan;
      ctx.font = `13px ${FONT_UI}`;
      ctx.fillText(st.label, sx, 162);
    });
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `bold 32px ${FONT_UI}`;
  ctx.fillText(`★ ${ending.score.toLocaleString('en-US')}`, 926, 98);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText('R · new comet   ENTER · log', 926, 158);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawRefitOverlay(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 28, 0.94)';
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(220, 140, 520, 360, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 24px ${FONT_UI}`;
  ctx.fillText('MOTHER WEND · REFIT BAY', 246, 182);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(`Finds: ${game.findsCount}/24   Relics: ${game.relics}   (Press 1-4 to fit, TAB to close)`, 246, 208);

  UPGRADES.forEach((u, idx) => {
    const y = 240 + idx * 62;
    const owned = Boolean(game.upgrades[u.id]);
    ctx.fillStyle = owned ? 'rgba(125, 255, 176, 0.14)' : 'rgba(20, 32, 54, 0.8)';
    ctx.beginPath();
    ctx.roundRect(246, y, 468, 50, 6);
    ctx.fill();

    ctx.fillStyle = owned ? PALETTE.green : PALETTE.text;
    ctx.font = `bold 17px ${FONT_UI}`;
    ctx.fillText(`${idx + 1}. ${u.name}`, 262, y + 23);

    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(u.desc, 262, y + 42);

    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? PALETTE.green : PALETTE.brass;
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.fillText(owned ? 'FITTED ✓' : (u.costRelics > 0 ? `${u.costRelics} relics` : `${u.costFinds} finds`), 698, y + 30);
    ctx.textAlign = 'left';
  });

  ctx.restore();
}

export function drawHelpOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 28, 0.94)';
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(240, 150, 480, 340, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 24px ${FONT_UI}`;
  ctx.fillText('FLIGHT & SURVEY CONTROLS', 268, 192);

  const lines = [
    'W / A / D / S — Thrust, turn, retro burn (spends ICE)',
    'CLICK world — Plot route & check comet catch window',
    'SPACE — Hold in orbit to scan & pin surface sites',
    'E — Land Burrowmoth rover (or return to Pip)',
    'A / D / W / F — Drive, hop, drill samples on surface',
    'Q — Reel tether back to Mother Wend (refills ICE)',
    'TAB — Refit shop while docked   M — Mute   H — Help',
  ];
  ctx.font = `16px ${FONT_UI}`;
  lines.forEach((line, i) => {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.text : PALETTE.cyan;
    ctx.fillText(line, 268, 238 + i * 34);
  });

  ctx.restore();
}
