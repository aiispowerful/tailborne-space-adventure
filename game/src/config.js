// Tuning constants, logical canvas dimensions, palette and timing for TAILBORNE.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;

export const ICE_MAX = 60;
export const PASS_COUNT = 5;
export const DAY_SECONDS = 1.5;
export const DAYS_PER_PASS = 60;
export const SLEEPERS_TOTAL = 212;
export const TOTAL_FINDS = 24;

export const BURN_RATE_PER_SEC = 1.0;
export const DOCK_REFILL_COMET_PCT_PER_2T = 1.0;
export const BASE_TETHER_RANGE = 340;
export const SCORCH_RADIUS = 135;

export const PALETTE = {
  bg: '#070b1a',
  bgDeep: '#040711',
  panel: 'rgba(10, 17, 34, 0.86)',
  panelEdge: 'rgba(143, 243, 255, 0.28)',
  cyan: '#8ff3ff',
  coral: '#ff7a59',
  cream: '#fff1e0',
  brass: '#ffc65c',
  green: '#7dffb0',
  red: '#ff5d6c',
  muted: '#8ea2c0',
  text: '#eef5ff',
  sunCore: '#ffd670',
  sunEdge: '#ff7b36',
};

export const FONT_UI = "Bahnschrift, 'Segoe UI', sans-serif";
export const FONT_TITLE = 'Georgia, serif';
