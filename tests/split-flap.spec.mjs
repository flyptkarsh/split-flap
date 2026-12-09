import { test, expect } from '@playwright/test';

test('the interactive demo exposes working text, theme and layout controls without enabling sound', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const board = page.getByRole('img');
  await expect(board).toHaveAttribute('aria-label', /LONDON/);
  await expect(page.getByLabel('Sound', { exact: true })).not.toBeChecked();
  await page.getByRole('button', { name: 'Change departures' }).click();
  await expect(board).toHaveAttribute('aria-label', /DUBAI/);
  await page.getByLabel('Theme').selectOption('white');
  await expect(page.locator('split-flap')).toHaveAttribute('theme', 'white');
  await page.getByLabel('Rows', { exact: true }).fill('2');
  await page.getByLabel('Rows', { exact: true }).press('Tab');
  await expect(page.locator('split-flap .row')).toHaveCount(2);
  await expect(page.locator('split-flap .cell')).toHaveCount(48);
});

test('the departure example waits for delayed module registration before setting properties', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/dist/split-flap.js', async route => {
    await new Promise(resolve => setTimeout(resolve, 100));
    await route.continue();
  });
  await page.goto('/examples/departures.html?static=1');
  await expect(page.getByRole('img')).toHaveAttribute('aria-label', /LONDON/);
});

async function load(page) {
  await page.addInitScript(() => {
    const pending = new Set();
    let calls = 0;
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      calls++;
      const id = request(time => { pending.delete(id); callback(time); });
      pending.add(id);
      return id;
    };
    window.cancelAnimationFrame = id => { pending.delete(id); cancel(id); };
    window.animationProbe = { pending, calls: () => calls };
  });
  await page.goto('/examples/plain.html');
  await page.evaluate(() => window.board.destroy());
}

test('fixed layouts truncate, pad, normalize unsupported glyphs, and expose an accessible label', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await load(page);
  const result = await page.evaluate(() => {
    const board = SplitFlapLib.createSplitFlap(document.body, { lines: ['HELLO', 'OK?'], cols: 4, rows: 3 });
    const rows = [...board.host.shadowRoot.querySelectorAll('.row')];
    return {
      counts: rows.map(row => row.children.length),
      text: rows.map(row => [...row.querySelectorAll('.cell > .t:not(.flap) span')].map(s => s.textContent.replace(/\u00a0/g, ' ')).join('')),
      role: board.host.shadowRoot.querySelector('.board').getAttribute('role'),
      label: board.host.shadowRoot.querySelector('.board').getAttribute('aria-label'),
    };
  });
  expect(result.counts).toEqual([4, 4, 4]);
  expect(result.text).toEqual(['HELL', 'OK  ', '    ']);
  expect(result.role).toBe('img');
  expect(result.label).toBe('HELLO, OK?, ');
});

test('changed text settles correctly, reuses cells, and does not schedule unchanged text', async ({ page }) => {
  await load(page);
  await page.evaluate(() => {
    window.board = SplitFlapLib.createSplitFlap(document.body, { lines: ['AA'], charset: ' AB', flapMs: 1 });
    window.firstCell = board.host.shadowRoot.querySelector('.cell');
  });
  await expect.poll(() => page.evaluate(() => animationProbe.pending.size)).toBe(0);
  await page.evaluate(() => { board.lines = ['AB']; });
  await expect.poll(() => page.evaluate(() => animationProbe.pending.size)).toBe(0);
  const result = await page.evaluate(() => {
    const cells = [...board.host.shadowRoot.querySelectorAll('.cell > .t:not(.flap) span')];
    const calls = animationProbe.calls();
    board.lines = ['AB'];
    return { text: cells.map(s => s.textContent).join(''), sameCell: firstCell === board.host.shadowRoot.querySelector('.cell'), requested: animationProbe.calls() - calls };
  });
  expect(result).toEqual({ text: 'AB', sameCell: true, requested: 0 });
});

test('a custom element can disconnect during animation and reconnect with working updates', async ({ page }) => {
  await load(page);
  const result = await page.evaluate(() => {
    const element = document.createElement('split-flap');
    element.setAttribute('lines', '["LONG FLIGHT"]');
    document.body.append(element);
    element.remove();
    const pendingAfterRemove = animationProbe.pending.size;
    document.body.append(element);
    element.lines = ['BACK'];
    return { pendingAfterRemove, boards: element.shadowRoot.querySelectorAll('.board').length, cells: element.shadowRoot.querySelectorAll('.cell').length, label: element.shadowRoot.querySelector('.board')?.getAttribute('aria-label') };
  });
  expect(result).toEqual({ pendingAfterRemove: 0, boards: 1, cells: 4, label: 'BACK' });
});

test('clearing an animating grid cancels work for cells that are no longer visible', async ({ page }) => {
  await load(page);
  const result = await page.evaluate(() => {
    const board = SplitFlapLib.createSplitFlap(document.body, { lines: ['ZZZZZZ', 'ZZZZZZ'] });
    board.lines = [];
    return { cells: board.host.shadowRoot.querySelectorAll('.cell').length, pending: animationProbe.pending.size };
  });
  expect(result).toEqual({ cells: 0, pending: 0 });
});

test('reduced motion cancels an in-progress flip and paints the requested text immediately', async ({ page }) => {
  await load(page);
  await page.evaluate(() => { window.board = SplitFlapLib.createSplitFlap(document.body, { lines: ['ZZ'], flapMs: 1000 }); });
  await expect.poll(() => page.evaluate(() => [...board.host.shadowRoot.querySelectorAll('.flap')].some(el => el.style.visibility === 'visible'))).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const result = await page.evaluate(() => {
    board.lines = ['OK'];
    return { text: [...board.host.shadowRoot.querySelectorAll('.cell > .t:not(.flap) span')].map(s => s.textContent).join(''), pending: animationProbe.pending.size, visibleFlaps: [...board.host.shadowRoot.querySelectorAll('.flap')].filter(el => el.style.visibility === 'visible').length };
  });
  expect(result).toEqual({ text: 'OK', pending: 0, visibleFlaps: 0 });
});

test('the global class renders when custom elements and constructable stylesheets are unavailable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'customElements', { configurable: true, value: undefined });
    CSSStyleSheet.prototype.replaceSync = () => { throw new Error('Simulated missing constructable stylesheet support'); };
  });
  await page.goto('/examples/plain.html');
  const result = await page.evaluate(() => ({ styles: board.host.shadowRoot.querySelectorAll('style').length, label: board.host.shadowRoot.querySelector('.board').getAttribute('aria-label'), rows: board.host.shadowRoot.querySelectorAll('.row').length }));
  expect(result).toEqual({ styles: 1, label: 'HELLO FROM A WEBVIEW, NO MODULES NEEDED', rows: 2 });
});

test('destroy removes pending audio unlock listeners and closes an unlocked context', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.audioProbe = { created: 0, closed: 0 };
    window.AudioContext = class {
      state = 'running';
      constructor() { audioProbe.created++; }
      close() { audioProbe.closed++; return Promise.resolve(); }
    };
  });
  await load(page);
  await page.evaluate(() => {
    const beforeGesture = SplitFlapLib.createSplitFlap(document.body, { lines: ['A'], sound: true });
    beforeGesture.set({ sound: true });
    beforeGesture.destroy();
    document.dispatchEvent(new Event('pointerdown'));
  });
  expect(await page.evaluate(() => audioProbe.created)).toBe(0);
  await page.evaluate(() => {
    const afterGesture = SplitFlapLib.createSplitFlap(document.body, { lines: ['A'], sound: true });
    document.dispatchEvent(new Event('pointerdown'));
    afterGesture.destroy();
    document.dispatchEvent(new Event('keydown'));
  });
  expect(await page.evaluate(() => audioProbe)).toEqual({ created: 1, closed: 1 });
});
