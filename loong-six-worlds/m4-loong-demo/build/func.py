import os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'index.html')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True)
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.type + ':' + m.text) if m.type == 'error' else None)
    # 1) autoplay
    pg.goto(URL)
    pg.wait_for_function('window.LOONG')
    t1 = pg.evaluate('LOONG.time()'); pg.wait_for_timeout(1200); t2 = pg.evaluate('LOONG.time()')
    print('autoplay', round(t1, 2), '->', round(t2, 2), 'ok' if t2 > t1 + 0.8 else 'FAIL')
    print('canvas', pg.evaluate('[document.getElementById("c").width, document.getElementById("c").height]'))
    # 2) pause / play via button
    pg.click('#pp'); a = pg.evaluate('LOONG.time()'); pg.wait_for_timeout(500); c = pg.evaluate('LOONG.time()')
    print('pause', 'ok' if abs(c - a) < 0.01 else 'FAIL')
    pg.click('#pp'); pg.wait_for_timeout(500); d = pg.evaluate('LOONG.time()')
    print('resume', 'ok' if d > c + 0.3 else 'FAIL')
    # 3) scrub by pointer on bar
    box = pg.locator('#bar').bounding_box()
    pg.mouse.move(box['x'] + box['width'] * 0.25, box['y'] + box['height'] / 2)
    pg.mouse.down(); pg.mouse.move(box['x'] + box['width'] * 0.5, box['y'] + box['height'] / 2, steps=5); pg.mouse.up()
    t = pg.evaluate('LOONG.time()'); print('scrub to 50% ->', round(t, 2), 'ok' if 25 < t < 27.5 else 'FAIL')
    # 4) keyboard
    pg.keyboard.press('Space'); a = pg.evaluate('LOONG.time()'); pg.wait_for_timeout(300); c = pg.evaluate('LOONG.time()')
    pg.keyboard.press('ArrowRight'); e = pg.evaluate('LOONG.time()')
    print('space pause', 'ok' if abs(c - a) < 0.01 else 'FAIL', '| arrow +1s', round(e - c, 2))
    # 5) loop
    pg.evaluate('LOONG.seek(51.7); LOONG.play()'); pg.wait_for_timeout(900); t = pg.evaluate('LOONG.time()')
    print('loop', round(t, 2), 'ok' if t < 2 else 'FAIL')
    # 6) audio: offline render of each world segment
    res = pg.evaluate('''async () => {
      const SR = 44100, T = 52;
      const off = new OfflineAudioContext(2, SR * T, SR);
      const RealAC = window.AudioContext;
      window.AudioContext = function(){ return off; };
      audioInit();
      window.AudioContext = RealAC;
      for (const e of AU.ev) playEvent(e, e.t);
      const buf = await off.startRendering();
      const d = buf.getChannelData(0);
      const rms = (a, b) => { let s = 0, pk = 0; for (let i = Math.floor(a * SR); i < Math.floor(b * SR); i++) { s += d[i] * d[i]; if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]); } return [+Math.sqrt(s / ((b - a) * SR)).toFixed(4), +pk.toFixed(3)]; };
      const out = { events: AU.ev.length };
      for (let w = 0; w < 6; w++) out['world' + (w + 1)] = rms(worldStart(w), worldStart(w) + T_WORLD);
      out.title = rms(1.0, 1.6); out.cross1 = rms(worldStart(1), worldStart(1) + 0.25); out.cross5 = rms(worldStart(5), worldStart(5) + 0.25);
      out.oneup = rms(T_COLLECT, T_COLLECT + 0.5); out.gallery = rms(46, 47);
      return out;
    }''')
    print('audio', json.dumps(res))
    # 7) sound toggle on a live AudioContext (may be suspended in headless, but must not throw)
    pg.evaluate('LOONG.seek(20); LOONG.play()')
    pg.click('#snd'); pg.wait_for_timeout(1500)
    print('sound on', pg.evaluate('AU.on'), 'ctx state', pg.evaluate('AU.ac && AU.ac.state'), 'idx', pg.evaluate('AU.idx'))
    pg.keyboard.press('m'); print('sound off', pg.evaluate('AU.on'))
    print('errors', json.dumps(errs))
    b.close()
