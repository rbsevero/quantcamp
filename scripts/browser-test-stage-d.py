# Headless-Chromium functional test (needs: pip install playwright; playwright install chromium). Starts server.mjs on port 8123.
# Hard-coded lesson metadata comes from /tmp/meta.json: generate it with the node snippet in README ("Browser test").
import json, subprocess, time, sys, urllib.request
from playwright.sync_api import sync_playwright
meta = json.load(open('/tmp/meta.json')); seed = meta.pop('seed')
srv = subprocess.Popen(['node', 'server.mjs'], cwd='/home/claude/quantcamp-stage1j', env={**__import__('os').environ, 'PORT': '8123'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(40):
    try: urllib.request.urlopen('http://127.0.0.1:8123/', timeout=1); break
    except Exception: time.sleep(0.25)
BASE, KEY = 'http://127.0.0.1:8123/', 'quantcamp.phase1.v1'
res = []
def check(name, ok, detail=''): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''))
tsa1 = meta['time-series-analysis']['first']
seed_state = {'completedLessons': [f'time-series-analysis:{tsa1}', f"black-scholes:{seed['bs']}"], 'lessonChecks': [{'courseId': 'time-series-analysis', 'lessonId': tsa1, 'correct': True, 'at': '2026-11-01T00:00:00.000Z'}]}
errors = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 420, 'height': 900})
        ctx.add_init_script(f"if(!localStorage.getItem('{KEY}'))localStorage.setItem('{KEY}', JSON.stringify({json.dumps(seed_state)}))")
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(('pageerror', str(e)[:160])))
        pg.on('console', lambda m: m.type == 'error' and errors.append(('console', m.text[:160])))
        def dismiss():
            b = pg.locator('#modal-root button:has-text("Explore first")')
            if b.count(): b.first.click(); pg.wait_for_timeout(200)
        def go(h, wait=350):
            pg.goto(BASE + '#/' + h); pg.wait_for_timeout(wait); dismiss()
        pg.goto(BASE); pg.wait_for_function("document.querySelector('#app').innerText.length>100", timeout=15000)
        pg.wait_for_timeout(800); dismiss()
        check('app loads and renders dashboard', 'Initializing QuantCamp' not in pg.inner_text('#app'))
        # existing pages
        for h in ['dashboard','paths','courses','practice','playground','projects','exams','library','roadmap','tutor','progress','profile']:
            go(h); t = pg.inner_text('#app'); check(f'page #{h} renders', len(t) > 150 and 'not found' not in t.lower()[:200], f'{len(t)} chars')
        # progress preserved
        st = json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))
        check('seeded v3.1.0 progress preserved after navigation', all(k in st['completedLessons'] for k in seed_state['completedLessons']) and any(c['lessonId'] == tsa1 for c in st['lessonChecks']), f"completed={len(st['completedLessons'])}")
        go('progress'); check('progress page shows lesson completion', 'LESSON COMPLETION' in pg.inner_text('#app').upper())
        # four lessons
        for cid, m in meta.items():
            go(f'course/{cid}'); ct = pg.inner_text('#app')
            check(f'{cid}: course page lists new lesson', m['newTitle'] in ct, f"{m['n']} lessons")
            go(f"lesson/{cid}/{m['newId']}", 500); lt = pg.inner_text('#app')
            check(f'{cid}: lesson page opens with title', m['newTitle'] in lt)
            check(f'{cid}: all 8 section headings render', all(h in lt for h in m['headings']))
            cards = pg.locator('section.lesson-assessment-card:not(.coding-assessment)')
            check(f'{cid}: 3 knowledge-check cards', cards.count() == 3, f'{cards.count()} found')
            before = len(json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))['lessonChecks'])
            for i in range(3):
                card = cards.nth(i); ans = m['answers'][i]; wrong = (ans + 1) % 4
                card.locator('input[type=radio]').nth(wrong).check(); card.locator('button[data-action=lesson-check]').click()
                fb = card.locator('.assessment-feedback'); w_ok = 'is-wrong' in (fb.get_attribute('class') or '') and 'Not quite' in fb.inner_text()
                card.locator('input[type=radio]').nth(ans).check(); card.locator('button[data-action=lesson-check]').click()
                c_ok = 'is-correct' in (fb.get_attribute('class') or '') and fb.inner_text().startswith('Correct.') and len(fb.inner_text()) > 80
                check(f'{cid}: question {i+1} wrong->feedback, right->correct+explanation', w_ok and c_ok)
            ls = json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))['lessonChecks']
            mine = [x for x in ls[before:] if x['lessonId'] == m['newId']]
            check(f'{cid}: 6 attempts recorded with checkIndex 0,1,2', len(mine) == 6 and sorted({x.get('checkIndex', 0) for x in mine}) == [0, 1, 2], f'{len(mine)} recorded')
            ed = pg.locator(f"textarea.lesson-code-editor"); check(f'{cid}: coding editor shows starter code', ed.count() == 1 and m['starter'] in ed.input_value())
        # nav between lessons / back
        ra = meta['regression-analysis']
        go(f"lesson/regression-analysis/{ra['newId']}")
        prev = pg.locator('a:has-text("Previous")').first; href = prev.get_attribute('href'); prev.click(); pg.wait_for_timeout(500); dismiss()
        check('Previous lesson link navigates to the prior lesson', pg.url.endswith(href) and ra['newTitle'] not in pg.inner_text('#app')[:600], href)
        pg.locator('button[data-action=complete-lesson]').first.click(); pg.wait_for_timeout(700)
        check('completing the prior lesson auto-advances to the new lesson', pg.url.endswith(f"/{ra['newId']}") and ra['newTitle'] in pg.inner_text('#app'), 'advanced')
        pg.go_back(); pg.wait_for_timeout(400)
        check('browser back returns to the previous lesson route', pg.url.endswith(href), pg.url.split('#')[-1].split('/')[-1][:40])
        go(f"lesson/regression-analysis/{ra['newId']}"); pg.locator('button[data-action=complete-lesson]').first.click(); pg.wait_for_timeout(300)
        st2 = json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))
        check('Mark as complete records new lesson and keeps earlier progress', f"regression-analysis:{ra['newId']}" in st2['completedLessons'] and all(k in st2['completedLessons'] for k in seed_state['completedLessons']), f"completed={len(st2['completedLessons'])}")
        # exams
        pool = pg.evaluate("""async()=>{const m=await import('/src/pages/exams.js');const out={};for(const c of ['time-series-analysis','financial-time-series','statistical-inference','regression-analysis']){const q=m.assessmentPoolForScope('course:'+c,true);out[c]={mcq:q.filter(x=>x.type==='mcq').length,extra:q.filter(x=>/^kc:.*:[23]$/.test(x.id)).length,undef:q.filter(x=>x.type==='mcq'&&!x.q).length}}return out}""")
        check('assessment pool includes extra Stage D questions, none with empty text', all(v['extra'] == 2 and v['undef'] == 0 for v in pool.values()), json.dumps(pool))
        go('exams/regression-analysis'); pg.select_option('#exam-scope', 'course:regression-analysis'); pg.click('#exam-start'); pg.wait_for_timeout(600)
        stage = pg.inner_text('#exam-stage'); check('assessment generates for regression-analysis scope', len(stage) > 80, stage[:70].replace('\n', ' '))
        # run code (needs Pyodide CDN -> expected unavailable offline)
        go(f"lesson/statistical-inference/{meta['statistical-inference']['newId']}")
        btn = pg.locator('section.coding-assessment button:has-text("Run")').first
        btn.click(); pg.wait_for_timeout(9000)
        out = pg.locator('section.coding-assessment pre, section.coding-assessment .code-output, section.coding-assessment output').first
        print('INFO run-code output:', (out.inner_text()[:160] if out.count() else '(no output element found)').replace('\n', ' '))
        b.close()
finally:
    srv.terminate()
real = [e for e in errors if 'pyodide' not in e[1].lower() and 'net::' not in e[1].lower() and 'Failed to load resource' not in e[1]]
print('INFO console/page errors (excluding offline network):', json.dumps(real[:6]))
print('INFO network-related errors:', len(errors) - len(real))
print(f'SUMMARY {sum(res)}/{len(res)} passed')
