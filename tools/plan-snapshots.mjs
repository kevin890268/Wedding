// 把 plan/snapshot.html 產生的三張靜態圖存成檔案。
//
//   node tools/plan-snapshots.mjs
//
// 會開一個看不見的 Edge（或 Chrome），載入 snapshot.html，等三張圖畫完，
// 存到 plan/snapshots/<版本日期>-<版本名稱>/。
// 標記位置用的是 plan/plan-core.js 裡寫的預設值，不是某台瀏覽器裡拖曳過的位置。
// 需要網路（空拍圖從 Esri 下載）。

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page = pathToFileURL(join(root, 'plan', 'snapshot.html')).href;

const browsers = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome'
];
const exe = browsers.find(p => existsSync(p));
if (!exe) { console.error('找不到 Edge 或 Chrome'); process.exit(1); }

const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), 'plan-snap-'));
const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const t = list.find(x => x.type === 'page');
      if (t) return t.webSocketDebuggerUrl;
    } catch { /* 瀏覽器還沒起來 */ }
    await sleep(200);
  }
  throw new Error('瀏覽器沒有回應');
}

function cdp(url) {
  const ws = new WebSocket(url);
  let id = 0; const wait = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const ready = new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const send = (method, params = {}) => new Promise(res => { const n = ++id; wait.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  return { ready, send, close: () => ws.close() };
}

async function evaluate(c, expr) {
  const r = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text);
  return r.result?.result?.value;
}

try {
  const c = cdp(await target());
  await c.ready;
  await c.send('Page.enable');
  await c.send('Page.navigate', { url: page });

  let snap;
  for (let i = 0; i < 120 && !snap; i++) { await sleep(500); snap = await evaluate(c, 'window.__snap || null'); }
  if (!snap) throw new Error('等了 60 秒，圖還沒畫完');
  if (snap.error) throw new Error(snap.error);

  const ver = await evaluate(c, 'window.PLAN.VERSION');
  const dir = join(root, 'plan', 'snapshots', `${ver.date}-${ver.name}`);
  mkdirSync(dir, { recursive: true });
  for (const s of snap) {
    writeFileSync(join(dir, s.file), Buffer.from(s.url.split(',')[1], 'base64'));
    console.log(`${s.file}${s.missing ? `（有 ${s.missing} 塊影像沒載入）` : ''}`);
  }
  console.log(`已存到 ${dir}`);
  c.close();
} catch (e) {
  console.error('失敗：' + e.message);
  process.exitCode = 1;
} finally {
  proc.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* 瀏覽器還鎖著暫存資料夾，留給系統清 */ }
}
