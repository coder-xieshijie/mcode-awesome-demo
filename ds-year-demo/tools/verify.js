const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const FILE = 'file://' + path.join(ROOT, 'index.html');
const OUT = path.join(ROOT, 'out');
fs.mkdirSync(OUT, { recursive: true });

async function overlapReport(page, scopeSel) {
  return await page.evaluate((scopeSel) => {
    const scope = scopeSel ? document.querySelector(scopeSel) : document.body;
    const isHidden = (el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return true;
      if (el.closest('.verdict-dialog:not([open])')) return true;
      const bust = el.closest('.bust');
      if (bust && !bust.closest('.excuse').classList.contains('broken')) return true;
      const r = el.getBoundingClientRect();
      return r.width < 2 || r.height < 2;
    };
    const sameGroup = (a, b) => {
      const groups = ['.title', '.seal', '.switch', '.verdict-quote', '.idcard-photo', '.vc-seal'];
      return groups.some(g => a.closest(g) && b.closest(g));
    };
    const leaves = [];
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || isHidden(el)) continue;
      if (el.closest('script,style')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = Array.from(range.getClientRects()).filter(x => x.width > 2 && x.height > 2);
      if (!rects.length) continue;
      leaves.push({ el, text: n.textContent.trim().slice(0, 28), rects });
    }
    const intersects = (a, b) => {
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      return x * y;
    };
    const overlaps = [];
    for (let i = 0; i < leaves.length; i++) {
      for (let j = i + 1; j < leaves.length; j++) {
        const A = leaves[i], B = leaves[j];
        if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
        if (sameGroup(A.el, B.el)) continue;
        if (A.el.classList.contains('bone-no') || B.el.classList.contains('bone-no')) continue;
        let area = 0;
        for (const ra of A.rects) for (const rb of B.rects) area += intersects(ra, rb);
        if (area > 24) {
          overlaps.push({ a: A.text, b: B.text, area: Math.round(area), aClass: String(A.el.className).slice(0, 24), bClass: String(B.el.className).slice(0, 24) });
        }
      }
    }
    const seen = new Set();
    const uniq = overlaps.filter(o => {
      const k = [o.a, o.b].sort().join('|');
      if (seen.has(k)) return false; seen.add(k); return true;
    });
    const doc = document.documentElement;
    const vw = window.innerWidth;
    const overflow = [];
    document.querySelectorAll('body *').forEach(el => {
      if (isHidden(el)) return;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1.5 || r.left < -1.5) {
        overflow.push({ tag: el.tagName, cls: String(el.className).slice(0, 40), left: Math.round(r.left), right: Math.round(r.right) });
      }
    });
    return {
      scrollWidth: doc.scrollWidth, innerWidth: vw,
      overflow: overflow.slice(0, 20),
      overlapCount: uniq.length, overlaps: uniq.slice(0, 25),
      pageHeight: doc.scrollHeight
    };
  }, scopeSel || null);
}

async function dialogCheck(page) {
  return await page.evaluate(() => {
    const d = document.getElementById('verdictDialog');
    const card = document.getElementById('verdictCard');
    const cr = card.getBoundingClientRect();
    const els = Array.from(card.querySelectorAll('.vc-top span,.vc-kicker,.vc-quote,.vc-rx,.vc-seal span,.vc-seal b,.vc-seal i,.vc-stats span,.vc-grades,.vc-sign'));
    const out = [];
    for (const e of els) {
      const r = e.getBoundingClientRect();
      out.push({ cls: e.className || e.tagName, txt: e.textContent.trim().slice(0, 12), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), inside: r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1 && r.left >= cr.left - 1 && r.right <= cr.right + 1 });
    }
    // pairwise text overlap in card
    const leaves = [];
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      const range = document.createRange(); range.selectNodeContents(n);
      const rects = Array.from(range.getClientRects()).filter(x => x.width > 2 && x.height > 2);
      if (rects.length) leaves.push({ el, text: n.textContent.trim().slice(0, 16), rects });
    }
    const overlaps = [];
    for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
      const A = leaves[i], B = leaves[j];
      if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
      let area = 0;
      for (const ra of A.rects) for (const rb of B.rects) {
        area += Math.max(0, Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left)) * Math.max(0, Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top));
      }
      if (area > 6) overlaps.push({ a: A.text, b: B.text, area: Math.round(area) });
    }
    return {
      open: d.open,
      card: { w: Math.round(cr.width), h: Math.round(cr.height), top: Math.round(cr.top), bottom: Math.round(cr.bottom) },
      vh: window.innerHeight, vw: window.innerWidth,
      outside: out.filter(x => !x.inside),
      overlaps,
      items: out.map(x => ({ cls: x.cls, top: x.top, bottom: x.bottom }))
    };
  });
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const report = { consoleErrors: [], pageErrors: [], views: {}, interactions: {} };
  const viewports = [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'mobile', width: 390, height: 844 },
    { name: 'tablet', width: 820, height: 1180 }
  ];
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') report.consoleErrors.push(vp.name + ': ' + m.text()); });
    page.on('pageerror', e => report.pageErrors.push(vp.name + ': ' + e.message));
    await page.goto(FILE, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, vp.name + '-real.png'), fullPage: true });
    report.views[vp.name] = { real: await overlapReport(page) };

    // 1 persona toggle
    await page.click('#modeSwitch');
    await page.waitForTimeout(350);
    report.views[vp.name].persona = await overlapReport(page);
    report.views[vp.name].modeAfterToggle = await page.evaluate(() => document.body.className + ' | ' + document.querySelector('#modeSwitch').getAttribute('aria-checked') + ' | switch label: ' + document.querySelector('#modeSwitch').getAttribute('aria-label'));
    if (vp.name !== 'tablet') await page.screenshot({ path: path.join(OUT, vp.name + '-persona.png'), fullPage: true });
    await page.click('#modeSwitch');
    await page.waitForTimeout(250);

    // 2 excuse cards
    const excBtns = page.locator('.excuse-quote');
    const excCount = await excBtns.count();
    for (let i = 0; i < excCount; i++) {
      await excBtns.nth(i).click();
      await page.waitForTimeout(650);
    }
    report.interactions[vp.name + '_excuses'] = await page.evaluate(() => Array.from(document.querySelectorAll('.excuse')).map(c => ({
      broken: c.classList.contains('broken'),
      expanded: c.querySelector('.excuse-quote').getAttribute('aria-expanded'),
      bustH: Math.round(c.querySelector('.bust').getBoundingClientRect().height),
      tap: c.querySelector('.tap').textContent
    })));
    report.views[vp.name].excusesOpen = await overlapReport(page);
    await page.locator('.excuse').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, vp.name + '-excuses.png'), fullPage: false });
    // toggle first back closed and check aria
    await excBtns.first().click();
    await page.waitForTimeout(300);
    report.interactions[vp.name + '_excuseClose'] = await page.evaluate(() => ({
      broken: document.querySelector('.excuse').classList.contains('broken'),
      expanded: document.querySelector('.excuse-quote').getAttribute('aria-expanded'),
      bustH: Math.round(document.querySelector('.excuse .bust').getBoundingClientRect().height)
    }));

    // 3 keys
    const keys = page.locator('.key');
    const keyCount = await keys.count();
    report.interactions[vp.name + '_keys'] = { count: keyCount, results: [] };
    for (let i = 0; i < keyCount; i++) {
      await keys.nth(i).click();
      await page.waitForTimeout(60);
      report.interactions[vp.name + '_keys'].results.push(await page.evaluate(() => ({
        no: document.getElementById('rNo').textContent,
        hit: document.getElementById('rHit').textContent,
        phrase: document.getElementById('rPhrase').textContent,
        sub: document.getElementById('rHitSub').textContent,
        pressed: document.querySelectorAll('.key[aria-pressed="true"]').length
      })));
    }
    await page.locator('.key[data-key="x100"]').click();
    await page.waitForTimeout(650);
    report.views[vp.name].afterKeys = await overlapReport(page);
    await page.locator('#catchphrases').scrollIntoViewIfNeeded();
    await page.locator('.receipt').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, vp.name + '-catchphrase.png'), fullPage: false });

    // 4 dialog
    await page.locator('#openVerdict').scrollIntoViewIfNeeded();
    await page.click('#openVerdict');
    await page.waitForTimeout(500);
    report.interactions[vp.name + '_dialog'] = await dialogCheck(page);
    await page.screenshot({ path: path.join(OUT, vp.name + '-verdict-dialog.png'), fullPage: false });
    if (vp.name === 'desktop') {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 8000 }),
        page.click('#downloadVerdict')
      ]);
      const dlPath = path.join(OUT, 'verdict-share.png');
      await download.saveAs(dlPath);
      report.download = { suggested: download.suggestedFilename(), bytes: fs.statSync(dlPath).size };
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    report.interactions[vp.name + '_dialogClosedEsc'] = await page.evaluate(() => !document.getElementById('verdictDialog').open);
    // reopen and close via button
    await page.click('#openVerdict');
    await page.waitForTimeout(150);
    await page.click('#closeVerdict');
    report.interactions[vp.name + '_dialogClosedBtn'] = await page.evaluate(() => !document.getElementById('verdictDialog').open);
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(ROOT, 'data', 'verify.json'), JSON.stringify(report, null, 2));
  const brief = {
    consoleErrors: report.consoleErrors, pageErrors: report.pageErrors, download: report.download,
    views: Object.fromEntries(Object.entries(report.views).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, vv && vv.overlapCount !== undefined ? { sw: vv.scrollWidth + '/' + vv.innerWidth, h: vv.pageHeight, overlaps: vv.overlapCount, overflow: vv.overflow.length, detail: vv.overlaps } : vv]))])),
    dialog: Object.fromEntries(Object.entries(report.interactions).filter(([k]) => k.endsWith('_dialog')).map(([k, v]) => [k, { card: v.card, vh: v.vh, outside: v.outside, overlaps: v.overlaps }])),
    misc: Object.fromEntries(Object.entries(report.interactions).filter(([k]) => !k.endsWith('_dialog') && !k.includes('_keys')))
  };
  console.log(JSON.stringify(brief, null, 2));
})().catch(e => { console.error('FATAL', e); process.exit(1); });
