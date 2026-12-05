// Top HUD bar, TAIL LOG panel, route/flare/discovery cards, key bar, and label collision helper.

import { FONT_TITLE, FONT_UI, ICE_MAX, PALETTE, PASS_COUNT, SLEEPERS_TOTAL, TOTAL_FINDS, WIDTH } from './config.js';
import { homeMarksFor } from './discoveries.js';
import { recentEntries } from './log.js';

export function drawIceGauge(ctx, ice) {
  const x = 285;
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('ICE', x, 24);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 27px ${FONT_UI}`;
  ctx.fillText(`${Math.round(ice)} t`, x + 34, 28);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText(`of ${ICE_MAX} t · fuel & air`, x + 104, 25);

  ctx.fillStyle = 'rgba(143, 243, 255, 0.16)';
  ctx.fillRect(x, 37, 190, 9);
  ctx.fillStyle = ice < 12 ? PALETTE.red : PALETTE.cyan;
  ctx.fillRect(x, 37, Math.max(0, Math.min(1, ice / ICE_MAX)) * 190, 9);
}

export function drawHomeMarks(ctx, world) {
  const marks = homeMarksFor(world);
  const x = 758;
  ctx.fillStyle = PALETTE.green;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('HOME MARKS', x, 19);

  const chips = [
    { label: 'WATER', ok: marks.water, w: 68 },
    { label: 'AIR', ok: marks.air, w: 54 },
    { label: 'WARMTH', ok: marks.warmth, w: 80 },
  ];

  let cx = x;
  for (const c of chips) {
    ctx.fillStyle = c.ok ? PALETTE.green : 'rgba(10, 22, 34, 0.85)';
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx, 25, c.w, 23, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.ok ? '#061510' : PALETTE.green;
    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.fillText(`${c.ok ? '✓' : '?'} ${c.label}`, cx + 7, 41);
    cx += c.w + 6;
  }
}

export function drawTailLog(ctx, log, upgrades, mode) {
  const x = 954;
  const y = 68;
  const w = 312;
  const h = mode === 'orbit' ? 520 : 592;

  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 18px ${FONT_UI}`;
  ctx.fillText('TAIL LOG', x + 16, y + 28);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('what we found', x + 106, y + 28);

  ctx.strokeStyle = 'rgba(143, 243, 255, 0.16)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 38);
  ctx.lineTo(x + w - 12, y + 38);
  ctx.stroke();

  const entries = recentEntries(log, 7);
  entries.forEach((e, idx) => {
    const ey = y + 48 + idx * 66;
    if (idx === 0) {
      ctx.fillStyle = 'rgba(143, 243, 255, 0.10)';
      ctx.beginPath();
      ctx.roundRect(x + 10, ey - 4, w - 20, 58, 6);
      ctx.fill();
    }

    const dotColor = PALETTE[e.tone] || PALETTE.cyan;
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(x + 22, ey + 13, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.fillText(`D${e.day}`, x + 33, ey + 17);

    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.fillText(e.title.slice(0, 26), x + 76, ey + 17);

    ctx.fillStyle = dotColor;
    ctx.font = `13px ${FONT_UI}`;
    ctx.fillText(e.detail.slice(0, 34), x + 76, ey + 37);
  });

  if (mode === 'orbit') {
    const uy = 598;
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.beginPath();
    ctx.roundRect(x, uy, w, 66, 8);
    ctx.fill();
    ctx.stroke();

    const fitted = [];
    if (upgrades.reelII || upgrades.salvagedReel) fitted.push('Reel II');
    if (upgrades.deepEar) fitted.push('Deep Ear');
    if (upgrades.treads) fitted.push('Treads');
    if (upgrades.heatSail) fitted.push('Heat Sail');

    ctx.fillStyle = PALETTE.brass;
    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.fillText('UPGRADES', x + 16, uy + 24);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(fitted.length ? fitted.join(' · ') : 'None fitted (TAB)', x + 102, uy + 24);

    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT_UI}`;
    ctx.fillText(upgrades.heatSail ? 'Heat Sail armed ✓' : 'next: Heat Sail (3 relics)', x + 16, uy + 48);
  }
}

export function drawRouteCard(ctx, route) {
  if (!route) return;
  const x = 510;
  const y = 602;
  const w = 278;
  const h = 84;

  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = route.catchable ? PALETTE.green : PALETTE.red;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.green;
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.fillText(`ROUTE · ${route.world.name.toUpperCase()}`, x + 14, y + 22);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT_UI}`;
  ctx.fillText(`burn −${route.iceCost} t ICE · ${route.days} days`, x + 14, y + 48);

  ctx.fillStyle = route.catchable ? PALETTE.cyan : PALETTE.red;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText(
    route.catchable ? `comet window D+${route.windowDay} ✓ catchable` : `comet window D+${route.windowDay} ✗ miss home`,
    x + 14,
    y + 70,
  );
}

export function drawDiscoveryCard(ctx, card) {
  if (!card) return;
  const x = 22;
  const y = 602;
  const w = 478;
  const h = 68;

  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.green;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.green;
  ctx.font = `bold 13px ${FONT_UI}`;
  ctx.fillText('DISCOVERY', x + 16, y + 22);
  ctx.textAlign = 'right';
  ctx.fillText(card.badge, x + w - 16, y + 22);
  ctx.textAlign = 'left';

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 19px ${FONT_UI}`;
  ctx.fillText(card.title, x + 16, y + 48);
}

export function drawFlareCard(ctx, flare) {
  if (!flare) return;
  const x = 18;
  const y = 68;
  const w = 296;
  const h = 76;

  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.red;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillText(`⚠ SOLAR FLARE IN ${flare.warningDays} DAYS`, x + 14, y + 26);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(`hide in ${flare.shelterWorld} shadow or burn ice`, x + 14, y + 52);
}

export function drawRoverHud(ctx, surface) {
  const r = surface.rover;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(18, 68, 250, 86, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.coral;
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.fillText('ROVER', 32, 90);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('BATTERY', 32, 114);
  ctx.fillStyle = 'rgba(125, 255, 176, 0.16)';
  ctx.fillRect(102, 104, 100, 11);
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(102, 104, Math.max(0, r.battery), 11);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.fillText(`${Math.round(r.battery)}%`, 212, 114);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('CARGO', 32, 138);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillText(`${r.cargo} / ${r.maxCargo} samples`, 102, 138);

  // Surface strip mini-map
  const mx = 18;
  const my = 608;
  const mw = 590;
  const mh = 66;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `bold 13px ${FONT_UI}`;
  ctx.fillText(`SURFACE · ${surface.world.name.toUpperCase()}, ${surface.siteName.toUpperCase()}`, mx + 14, my + 20);

  ctx.strokeStyle = 'rgba(143, 243, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mx + 24, my + 40);
  ctx.lineTo(mx + mw - 24, my + 40);
  ctx.stroke();

  for (const m of surface.markers) {
    const px = mx + 24 + ((m.x - 70) / 840) * (mw - 48);
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(px, my + 40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `12px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(m.label, px, my + 56);
  }
  // Rover dot
  const rx = mx + 24 + ((r.x - 70) / 840) * (mw - 48);
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.arc(rx, my + 40, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.font = `bold 12px ${FONT_UI}`;
  ctx.fillText('YOU', rx, my + 56);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, game) {
  // Top bar background
  ctx.fillStyle = 'rgba(6, 11, 24, 0.94)';
  ctx.fillRect(0, 0, WIDTH, 58);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.lineTo(WIDTH, 58);
  ctx.stroke();

  // Title & subtitle
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 28px ${FONT_TITLE}`;
  ctx.fillText('TAILBORNE', 16, 30);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  const sub = game.mode === 'landfall' && game.surface
    ? `Landfall · ${game.surface.world.name}`
    : game.ending
      ? 'Ending · the comet is gone, the people are not'
      : 'Mother Wend · a comet with one sun left';
  ctx.fillText(sub, 16, 48);

  drawIceGauge(ctx, game.skiff.ice);

  // Comet %
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('COMET', 506, 24);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 27px ${FONT_UI}`;
  ctx.fillText(`${Math.round(game.comet.mass)}%`, 558, 28);
  ctx.fillStyle = 'rgba(255, 198, 92, 0.16)';
  ctx.fillRect(506, 37, 132, 9);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(506, 37, (game.comet.mass / 100) * 132, 9);

  // Pass & Day
  ctx.fillStyle = PALETTE.red;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('PASS', 654, 24);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT_UI}`;
  ctx.fillText(`${game.comet.pass} / ${PASS_COUNT}`, 694, 28);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText(`DAY ${Math.round(game.day)}`, 654, 48);

  const focusWorld = game.homeWorld || game.activeWorld || game.system.worlds.find((w) => w.isHomeCandidate);
  drawHomeMarks(ctx, focusWorld);

  // Sleepers & Finds
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('SLEEPERS', 1020, 19);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT_UI}`;
  ctx.fillText(String(SLEEPERS_TOTAL), 1020, 46);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('FINDS', 1136, 19);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT_UI}`;
  ctx.fillText(`${game.findsCount} / ${TOTAL_FINDS}`, 1136, 46);

  drawTailLog(ctx, game.log, game.upgrades, game.mode);

  // Bottom key bar
  ctx.fillStyle = 'rgba(4, 7, 16, 0.92)';
  ctx.fillRect(0, 688, WIDTH, 32);
  ctx.font = `14px ${FONT_UI}`;
  const keys = game.mode === 'landfall'
    ? [['A/D', 'drive'], ['W', 'hop'], ['F', 'drill sample'], ['SPACE', 'ping'], ['E', 'back to Pip']]
    : game.mode === 'scan'
      ? [['SPACE', 'hold to scan'], ['1-4', 'pick site'], ['E', 'land rover'], ['R', 'leave orbit'], ['L', 'full log']]
      : game.ending
        ? [['R', 'new comet (new seed)'], ['ENTER', 'read the whole log'], ['M', 'final map']]
        : [['W', 'thrust'], ['A/D', 'turn'], ['SPACE', 'scan'], ['E', 'land'], ['Q', 'reel tether'], ['CLICK', 'plot route'], ['TAB', 'refit']];

  let kx = 14;
  for (const [k, label] of keys) {
    ctx.fillStyle = 'rgba(143, 243, 255, 0.14)';
    const kw = ctx.measureText(k).width + 12;
    ctx.beginPath();
    ctx.roundRect(kx, 693, kw, 22, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.fillText(k, kx + 6, 709);
    kx += kw + 6;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(label, kx, 709);
    kx += ctx.measureText(label).width + 18;
  }
}
