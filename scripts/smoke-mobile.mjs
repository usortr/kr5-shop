import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = process.env.SMOKE_BASE ?? 'http://localhost:4173/kr5-shop';
const PORT = process.env.SMOKE_PORT ?? '9223';
const SHOTS = fileURLToPath(new URL('../.qwen/tmp/shots/', import.meta.url));
fs.mkdirSync(SHOTS, { recursive: true });

let msgId = 0;
const pending = new Map();
let ws;
let context;

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject, method });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`timeout: ${method}`));
      }
    }, 30000);
  });
}

async function evaluate(fn, awaitPromise = false) {
  const res = await send('script.evaluate', {
    target: { context },
    expression: `(${fn})()`,
    awaitPromise,
  });
  if (res.type !== 'success') throw new Error(`evaluate failed: ${JSON.stringify(res)}`);
  const remote = res.result;
  if (remote.type === 'string' || remote.type === 'number' || remote.type === 'boolean') return remote.value;
  if (remote.type === 'array') return (remote.value ?? []).map((item) => item?.value ?? item);
  return null;
}

async function waitFor(selector, timeoutMs = 9000) {
  const ok = await evaluate(
    `async () => { const t0 = Date.now(); while (Date.now() - t0 < ${timeoutMs}) { if (document.querySelector(${JSON.stringify(selector)})) return true; await new Promise(r => setTimeout(r, 100)); } return false; }`,
    true,
  );
  if (!ok) throw new Error(`selector not found: ${selector}`);
}

for (const event of ['uncaughtException', 'unhandledRejection']) {
  process.on(event, (err) => {
    console.error('MOBILE FAIL:', err?.message ?? err);
    try {
      ws?.send(JSON.stringify({ id: 999999, method: 'session.end', params: {} }));
    } catch {}
    setTimeout(() => process.exit(1), 600);
  });
}

let connected = false;
for (let attempt = 0; attempt < 20 && !connected; attempt++) {
  try {
    ws = new WebSocket(`ws://127.0.0.1:${PORT}/session`);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
      setTimeout(() => reject(new Error('open timeout')), 1500);
    });
    connected = true;
  } catch {
    try { ws?.close(); } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}
if (!connected) throw new Error('cannot connect to firefox BiDi');

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject, method } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.type === 'error') reject(new Error(`${method} -> ${msg.error}: ${msg.message}`));
    else resolve(msg.result);
  }
};

await send('session.new', { capabilities: { alwaysMatch: { browserName: 'firefox' } } });
try {
  await send('network.setCacheBehavior', { cacheBehavior: 'bypass' });
} catch {}
const created = await send('browsingContext.create', { type: 'tab' });
const opener = created.context;
await send('browsingContext.navigate', { context: opener, url: BASE + '/', wait: 'complete' });
// Headless Firefox игнорирует --window-size в режиме отладки,
// поэтому мобильный viewport задаём окном window.open с явными размерами.
await send('script.evaluate', {
  target: { context: opener },
  expression: `window.open(${JSON.stringify(BASE + '/')}, '_blank', 'width=390,height=844')`,
  awaitPromise: false,
});
await new Promise((r) => setTimeout(r, 2000));
const tree = await send('browsingContext.getTree', {});
const allContexts = tree.contexts.flatMap((entry) => [entry, ...(entry.children ?? [])]);
for (const entry of allContexts) {
  const size = await send('script.evaluate', {
    target: { context: entry.context },
    expression: 'window.innerWidth',
    awaitPromise: false,
  }).catch(() => null);
  const width = size?.result?.value;
  if (typeof width === 'number' && width < 500) {
    context = entry.context;
    break;
  }
}
if (!context) throw new Error('mobile popup window not found');

const routes = [
  ['/', '.product-card', 'mobile-home'],
  ['/catalog', '.product-card', 'mobile-catalog'],
  ['/product/1', '.buy-panel', 'mobile-product'],
  ['/cart', '.empty-state, .cart-item', 'mobile-cart'],
  ['/contacts', '.faq__item', 'mobile-contacts'],
];

let failures = 0;
for (const [path, selector, name] of routes) {
  await send('browsingContext.navigate', { context, url: BASE + path, wait: 'complete' });
  await waitFor(selector);
  await new Promise((r) => setTimeout(r, 600));
  const overflow = await evaluate('() => document.documentElement.scrollWidth - document.documentElement.clientWidth');
  console.log(`${path} horizontal overflow: ${overflow}px`);
  if (overflow > 0) failures++;
  await send('browsingContext.activate', { context });
  await new Promise((r) => setTimeout(r, 300));
  const res = await send('browsingContext.captureScreenshot', { context });
  fs.writeFileSync(`${SHOTS}${name}.png`, Buffer.from(res.data, 'base64'));
}

try {
  await send('session.end', {});
} catch {}
ws.close();
console.log(failures === 0 ? 'mobile layout: OK' : `mobile layout: ${failures} overflow(s)`);
process.exit(failures === 0 ? 0 : 1);