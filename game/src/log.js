// TAIL LOG state: dated discovery entries and recent slice retrieval.

export function createLog() {
  return [];
}

export function logFind(log, day, title, detail, tone = 'cyan') {
  const entry = {
    day: Math.round(day),
    title,
    detail,
    tone,
  };
  log.unshift(entry);
  return entry;
}

export function recentEntries(log, count = 7) {
  return log.slice(0, count);
}
