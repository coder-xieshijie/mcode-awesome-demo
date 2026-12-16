import sys, os, json, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'index.html')
OUT = os.path.join(HERE, 'shots')
os.makedirs(OUT, exist_ok=True)

times = [float(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else [0.5, 3.0, 7.6]
perf = len(sys.argv) > 2 and sys.argv[2] == 'perf'

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True)
    pg = b.new_page(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
    logs, errs, reqs = [], [], []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('request', lambda r: reqs.append(r.url))
    t0 = time.time()
    pg.goto(URL + '#t=0&r=1')
    pg.wait_for_function('window.LOONG && window.LOONG.time() >= 0', timeout=20000)
    print('boot ms', int((time.time() - t0) * 1000))
    pg.add_style_tag(content='#ui{display:none!important}')
    for t in times:
        pg.evaluate('LOONG.seek(%f)' % t)
        pg.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
        fn = os.path.join(OUT, 't%06.2f.png' % t)
        pg.screenshot(path=fn)
    if perf:
        for a, bb in [(2, 6), (9, 13), (17, 21), (24, 28), (32, 36), (40, 44), (47, 51)]:
            pg.evaluate('LOONG.seek(%f); LOONG.play()' % a)
            res = pg.evaluate('''() => new Promise(res => {
                const d = []; let last = performance.now(); const t0 = last;
                function f(now){ d.push(now-last); last = now; if(now-t0 < %d*1000) requestAnimationFrame(f); else {
                    d.shift(); d.sort((x,y)=>x-y); const avg = d.reduce((s,x)=>s+x,0)/d.length;
                    res({avg: +avg.toFixed(2), p95: +d[Math.floor(d.length*0.95)].toFixed(2), max: +d[d.length-1].toFixed(2), n: d.length}); } }
                requestAnimationFrame(f); })''' % (bb - a))
            print('perf %5.1f-%5.1f' % (a, bb), res)
        pg.evaluate('LOONG.pause()')
    print('errors', json.dumps(errs, ensure_ascii=False))
    print('console', json.dumps(logs[:30], ensure_ascii=False))
    print('requests', json.dumps([r for r in reqs if not r.startswith('file://')]))
    b.close()
