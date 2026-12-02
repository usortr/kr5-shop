import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = process.env.SMOKE_BASE ?? 'http://localhost:4173/kr5-shop';
const SHOTS = fileURLToPath(new URL('../.qwen/tmp/shots/', import.meta.url));
fs.mkdirSync(SHOTS, { recursive: true });
const errors = [];
let msgId = 0;
const pending = new Map();
let ws;
let context;

for (const event of ['uncaughtException', 'unhandledRejection']) {
  process.on(event, (err) => {
    console.error('SMOKE FAIL:', err?.message ?? err);
    try {
      ws?.send(JSON.stringify({ id: 999999, method: 'session.end', params: {} }));
    } catch {}
    setTimeout(() => process.exit(1), 600);
  });
}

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
    serializationOptions: { maxObjectDepth: 2 },
  });
  if (res.type !== 'success') throw new Error(`evaluate failed: ${JSON.stringify(res)}`);
  const remote = res.result;
  if (remote.type === 'string' || remote.type === 'number' || remote.type === 'boolean') return remote.value;
  if (remote.type === 'null' || remote.type === 'undefined') return null;
  if (remote.type === 'array') return (remote.value ?? []).map((item) => item?.value ?? item);
  return remote;
}

async function waitFor(selector, timeoutMs = 9000) {
  const ok = await evaluate(
    `async () => { const t0 = Date.now(); while (Date.now() - t0 < ${timeoutMs}) { if (document.querySelector(${JSON.stringify(selector)})) return true; await new Promise(r => setTimeout(r, 100)); } return false; }`,
    true,
  );
  if (!ok) throw new Error(`selector not found: ${selector}`);
}

async function shot(name) {
  const res = await send('browsingContext.captureScreenshot', { context });
  fs.writeFileSync(`${SHOTS}${name}.png`, Buffer.from(res.data, 'base64'));
  console.log(`shot: ${name}`);
}

async function goto(path, selector) {
  await send('browsingContext.navigate', { context, url: BASE + path, wait: 'complete' });
  await waitFor(selector);
  await new Promise((r) => setTimeout(r, 700));
}

let connected = false;
for (let attempt = 0; attempt < 20 && !connected; attempt++) {
  try {
    ws = new WebSocket('ws://127.0.0.1:9222/session');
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
  } else if (msg.method === 'log.entryAdded') {
    const p = msg.params;
    if (p.level === 'error') errors.push(`[${p.type}] ${p.text}`);
  }
};

await send('session.new', { capabilities: { alwaysMatch: { browserName: 'firefox' } } });
try {
  await send('network.setCacheBehavior', { cacheBehavior: 'bypass' });
} catch {}
const created = await send('browsingContext.create', { type: 'tab' });
context = created.context;
await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });

// 1. Главная после загрузки
await goto('/', '.product-card');
await shot('home-loaded');

// 2. Каталог: фильтры + добавление в корзину с карточки
await goto('/catalog', '.product-card');
await shot('catalog');
const added = await evaluate(`() => {
  const btn = [...document.querySelectorAll('.product-card .add-to-cart')].find(b => b.tagName === 'BUTTON');
  if (!btn) return 'no-button';
  btn.click();
  return 'clicked';
}`);
await new Promise((r) => setTimeout(r, 400));
const stepper = await evaluate(`() => Boolean(document.querySelector('.product-card .stepper'))`);
const badge = await evaluate(`() => document.querySelector('.site-header__actions .icon-btn__badge')?.textContent ?? 'none'`);
console.log('add-to-cart:', added, '| stepper:', stepper, '| header badge:', badge);
await shot('catalog-added');

// 3. URL-фильтры
await goto('/catalog?cat=audio&sort=price-asc', '.product-card');
const cats = await evaluate(`() => [...document.querySelectorAll('.product-card__category')].map(e => e.textContent)`);
console.log('filtered categories:', JSON.stringify([...new Set(cats)]));
await shot('catalog-filtered');

// 4. Поиск с подсказками
await goto('/', '.product-card');
await evaluate(`() => {
  const input = document.querySelector('.search__input');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'наушники');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('focus', { bubbles: true }));
}`);
await waitFor('.search__item');
const suggestions = await evaluate(`() => [...document.querySelectorAll('.search__item-name')].map(e => e.textContent)`);
console.log('suggestions:', JSON.stringify(suggestions));
await shot('search');

// 5. Страница товара + отзыв
await goto('/product/1', '.buy-panel');
await shot('product');
await evaluate(`() => {
  const stars = document.querySelectorAll('.star-input__btn');
  stars[4].click();
  const set = (el, value) => {
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set(document.querySelector('#review-author'), 'Тестовый покупатель');
  set(document.querySelector('#review-text'), 'Отличный ноутбук, всё работает быстро и тихо.');
  document.querySelector('.review-form button[type=submit]').click();
}`);
await waitFor('.review-card--own');
console.log('review posted: ok');
await shot('product-review');

// 6. Корзина: промокод + оформление заказа
await goto('/cart', '.cart-item');
await evaluate(`() => {
  const set = (el, value) => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set(document.querySelector('.promo-form__input'), 'SPRUCE10');
  [...document.querySelectorAll('.promo-form button')].find(b => b.textContent.includes('Применить')).click();
}`);
await waitFor('.promo-applied');
const totalBefore = await evaluate(`() => document.querySelector('.summary-row--total .summary-row__value').textContent`);
console.log('promo applied, total:', totalBefore);
await evaluate(`() => {
  const set = (el, value) => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set(document.querySelector('#order-name'), 'Фёдор');
  set(document.querySelector('#order-phone'), '9991234567');
  document.querySelector('.checkout button[type=submit]').click();
}`);
await waitFor('.order-success');
const orderNumber = await evaluate(`() => document.querySelector('.order-success__number').textContent`);
console.log('order placed:', orderNumber);
await shot('order-success');

// 7. Мои заказы
await goto('/orders', '.order-card');
await shot('orders');

// 8. Избранное: добавление и страница
await goto('/catalog', '.product-card');
await evaluate(`() => {
  const btn = document.querySelector('.product-card__fav');
  if (btn.getAttribute('aria-pressed') !== 'true') btn.click();
}`);
await new Promise((r) => setTimeout(r, 300));
await goto('/favorites', '.product-card');
await shot('favorites');

// 9. Контакты и 404
await goto('/contacts', '.faq__item');
await shot('contacts');
await send('browsingContext.navigate', { context, url: BASE + '/no-such-page', wait: 'complete' });
await waitFor('.not-found');
await shot('404');

// 10. Мобильная раскладка проверяется отдельным CLI-скриншотом (window-size)

console.log('console errors:', errors.length ? JSON.stringify(errors, null, 2) : 'none');
try {
  await send('session.end', {});
} catch {}
ws.close();
process.exit(errors.length > 0 ? 1 : 0);