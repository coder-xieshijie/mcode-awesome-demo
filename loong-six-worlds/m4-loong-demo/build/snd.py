import os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'index.html')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True)
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.type + ':' + m.text) if m.type in ('error', 'warning') else None)
    pg.goto(URL + '#t=12&r=1')
    pg.wait_for_function('window.LOONG')
    pg.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
    pg.screenshot(path=os.path.join(HERE, 'shots', 'final_ink.png'))
    pg.click('#snd'); pg.evaluate('LOONG.play()'); pg.wait_for_timeout(2500)
    print('sound', pg.evaluate('AU.on'), pg.evaluate('AU.ac.state'), 'idx', pg.evaluate('AU.idx'), 't', round(pg.evaluate('LOONG.time()'), 2))
    pg.click('#pp'); pg.wait_for_timeout(200); print('paused ctx', pg.evaluate('AU.ac.state'))
    pg.keyboard.press('Space'); pg.wait_for_timeout(300); print('resumed ctx', pg.evaluate('AU.ac.state'), 'playing t', round(pg.evaluate('LOONG.time()'), 2))
    pg.keyboard.press('m'); print('muted', pg.evaluate('AU.on'))
    pg.evaluate('LOONG.seek(43.1); LOONG.play()'); pg.wait_for_timeout(900); print('after 1UP seek t', round(pg.evaluate('LOONG.time()'), 2), 'idx', pg.evaluate('AU.idx'))
    print('errors', json.dumps(errs))
    b.close()
