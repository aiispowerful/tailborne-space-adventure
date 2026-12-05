// Capture screenshots listed in shots.json via headless Chrome CDP (Node 22, no dependencies).
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:8080';
const PORT = 9229;
const USER_DATA = join(process.cwd(), 'out-chrome-profile');

const shots = JSON.parse(readFileSync('shots.json', 'utf8'));
mkdirSync('screenshots', { recursive: true });
rmSync(USER_DATA, { recursive: true, force: true });

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA}`,
  '--window-size=1280,720',
  'about:blank',
], { stdio: 'ignore' });

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await delay(150);
  }
  throw new Error('Chrome CDP did not start');
}

function createCdp(ws) {
  let id = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  return (method, params = {}) => new Promise((resolve, reject) => {
    const reqId = id++;
    pending.set(reqId, { resolve, reject });
    ws.send(JSON.stringify({ id: reqId, method, params }));
  });
}

try {
  const wsUrl = await getWsUrl();
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  const call = createCdp(ws);
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (const s of shots) {
    await call('Page.navigate', { url: `${BASE_URL}/${s.query}` });
    for (let i = 0; i < 50; i++) {
      const ev = await call('Runtime.evaluate', { expression: 'Boolean(window.__shotReady)', returnByValue: true });
      if (ev.result?.value) break;
      await delay(100);
    }
    await delay(120);
    const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    const buf = Buffer.from(data, 'base64');
    writeFileSync(join('screenshots', s.name), buf);
    console.log(`${s.name}: ${buf.length} bytes`);
  }

  ws.close();
} finally {
  chrome.kill();
  try {
    rmSync(USER_DATA, { recursive: true, force: true });
  } catch {}
}
