import subprocess, time, json, sys, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SHOTS = os.path.join(HERE, 'shots'); os.makedirs(SHOTS, exist_ok=True)
_c = os.environ.get('CHROME') or shutil.which('google-chrome')
CHROME = {'executable_path': _c} if _c else {}
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
GOOD_CFG = "window.FOODHUB_CONFIG = {firebase: {apiKey: 'AIzaTESTkey', authDomain: 'foodhub-test.firebaseapp.com', projectId: 'foodhub-test', storageBucket: 'foodhub-test.firebasestorage.app', messagingSenderId: '123', appId: '1:123:web:abc'}, adminUids: ADMINS, showSamples: true};"
INIT = open(HERE+'/mocks/init.js').read()
mods = {'firebase-app.js': open(HERE+'/mocks/fb-app.js').read(), 'firebase-auth.js': open(HERE+'/mocks/fb-auth.js').read(), 'firebase-firestore.js': open(HERE+'/mocks/fb-firestore.js').read()}
log, errs = [], []
def page_for(b, user='u_me', cfg=GOOD_CFG, admins="['u_me']", h=1400):
    ctx = b.new_context(viewport={'width': 390, 'height': h}, device_scale_factor=1.5)
    ctx.add_init_script(INIT)
    ctx.route('https://www.gstatic.com/firebasejs/**', lambda r: r.fulfill(status=200, body=mods[r.request.url.split('/')[-1]], headers={'Content-Type': 'application/javascript', 'Access-Control-Allow-Origin': '*'}))
    ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, body='', headers={'Content-Type': 'text/css'}))
    ctx.route('https://fonts.gstatic.com/**', lambda r: r.abort())
    ctx.route('**/config.js', lambda r: r.fulfill(status=200, body=cfg.replace('ADMINS', admins), headers={'Content-Type': 'application/javascript'}))
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(('pageerror', user, str(e))))
    pg.on('console', lambda m: errs.append(('console', user, m.text)) if m.type == 'error' and 'fonts' not in m.text else None)
    pg.goto(f'http://127.0.0.1:8765/index.html?as={user}')
    pg.wait_for_timeout(900)
    return pg
def step(name, fn):
    try: fn(); log.append(('ok', name))
    except Exception as e: log.append(('FAIL', name, str(e)[:300]))
with sync_playwright() as p:
    b = p.chromium.launch(**CHROME, args=['--no-sandbox'])
    # 1. visitor
    pg = page_for(b)
    pg.screenshot(path=SHOTS+'/1-visitor-home.png')
    log.append(('top bar', pg.inner_text('#top').replace('\n', ' ')))
    step('like as visitor opens sign-in', lambda: (pg.click('.rcard .eng[data-act="like"] >> nth=0'), pg.wait_for_timeout(300), log.append(('modal', pg.inner_text('#modal')[:120].replace('\n', ' | ')))))
    pg.screenshot(path=SHOTS+'/2-signin-modal.png')
    step('sign in', lambda: (pg.click('#modal button[data-act="signin"]'), pg.wait_for_timeout(700)))
    log.append(('after signin toast', pg.inner_text('#toast'), 'modal hidden', pg.is_hidden('#modal')))
    log.append(('member doc', pg.evaluate("JSON.stringify(__fbm.store.get('members/u_me'))")))
    # like + comment + made it
    def engage():
        pg.evaluate("location.hash='recipe-pbm-dhaba'"); pg.wait_for_timeout(500)
        pg.click('.d-eng .pill[data-act="like"]'); pg.wait_for_timeout(300)
        pg.fill('textarea[id^="cm-"]', 'Kitna cream daalna hai?'); pg.click('form[data-form="comment"] button[type="submit"]'); pg.wait_for_timeout(300)
        pg.click('.madeit button[data-act="made"]'); pg.wait_for_timeout(200); pg.click('.stars-in button[data-v="5"]'); pg.click('button[data-act="made-save"]'); pg.wait_for_timeout(400)
        pg.click('button[data-act="save"]'); pg.wait_for_timeout(300)
        log.append(('likes pill', pg.inner_text('.d-eng .pill[data-act="like"]').replace('\n', ' ')))
    step('engage', engage)
    # order Meera's dish
    def order():
        pg.evaluate("location.hash='recipe-rmeera01'"); pg.wait_for_timeout(500)
        pg.click('.market button[data-act="order"]'); pg.wait_for_timeout(200)
        pg.fill('#m-when', 'Saturday lunch'); pg.fill('#m-note', 'Indiranagar, 2nd cross'); pg.click('button[data-act="ord-send"]'); pg.wait_for_timeout(500)
        log.append(('order toast', pg.inner_text('#toast')))
        log.append(('orders', pg.evaluate("JSON.stringify([...__fbm.store.keys()].filter(k=>k.startsWith('orders/')))")))
    step('order', order)
    # post a recipe with a photo
    def post():
        pg.evaluate("location.hash='post'"); pg.wait_for_timeout(400)
        pg.set_input_files('#f-photo', HERE+'/photo.jpg'); pg.wait_for_timeout(800)
        pg.fill('#f-kitchen', 'Test Rasoi'); pg.fill('#f-city', 'Indore')
        pg.fill('#f-dish', 'dal makhani'); pg.fill('#f-title', 'Slow-cooked overnight')
        pg.fill('#f-iq-0', '1'); pg.select_option('#f-iu-0', 'cup'); pg.fill('#f-in-0', 'whole urad dal')
        pg.fill('#f-iq-1', '2'); pg.select_option('#f-iu-1', 'tbsp'); pg.fill('#f-in-1', 'butter')
        pg.fill('#f-st-0', 'Soak the dal overnight and pressure cook for 30 minutes.'); pg.fill('#f-st-1', 'Simmer with butter and cream for 45 minutes.')
        pg.click('form[data-form="post"] button[type="submit"]'); pg.wait_for_timeout(1500)
        log.append(('post hash', pg.evaluate('location.hash'), pg.inner_text('#toast'), 'err:', pg.inner_text('#form-err') if pg.query_selector('#form-err') else ''))
        log.append(('photo docs', pg.evaluate("[...__fbm.store.keys()].filter(k=>k.startsWith('photos/')).map(k=>k+':'+__fbm.store.get(k).data.length)")))
        log.append(('cover has img', pg.evaluate("!!document.querySelector('#sheet .cover.photo img')")))
    step('post with photo', post)
    pg.screenshot(path=SHOTS+'/3-new-recipe-photo.png')
    step('me tab', lambda: (pg.evaluate("location.hash='me'"), pg.wait_for_timeout(500)))
    pg.screenshot(path=SHOTS+'/4-me.png')
    log.append(('me orders', (pg.click('button[data-act="me-tab"][data-v="orders"]'), pg.wait_for_timeout(300), pg.inner_text('main')[-300:].replace('\n', ' | '))[2]))
    log.append(('violations u_me', pg.evaluate('JSON.stringify(__fbm.violations)')))
    log.append(('writes u_me', pg.evaluate('JSON.stringify(__fbm.writes)')))
    step('sign out', lambda: (pg.evaluate("location.hash='me'"), pg.wait_for_timeout(300), pg.click('button[data-act="signout"]'), pg.wait_for_timeout(200), pg.click('button[data-act="confirm-yes"]'), pg.wait_for_timeout(400), log.append(('after signout top', pg.inner_text('#top').replace('\n', ' ')))))
    # 2. seller Meera accepts Rohan's order
    pg2 = page_for(b, user='u_2', admins='[]')
    def seller():
        pg2.click('#top button[data-act="signin"]'); pg2.wait_for_timeout(700)
        pg2.evaluate("location.hash='me'"); pg2.wait_for_timeout(400)
        pg2.click('button[data-act="me-tab"][data-v="orders"]'); pg2.wait_for_timeout(300)
        pg2.click('button[data-act="ord-status"][data-s="accepted"]'); pg2.wait_for_timeout(600)
        log.append(('seller toast', pg2.inner_text('#toast')))
        log.append(('order doc', pg2.evaluate("JSON.stringify(__fbm.store.get('orders/otest0001').status)"), 'sales', pg2.evaluate("JSON.stringify(__fbm.store.get('members/u_2').sales)")))
        log.append(('setup box visible (no admins)', pg2.evaluate("location.hash='me'") or pg2.is_visible('code.uid')))
        log.append(('violations u_2', pg2.evaluate('JSON.stringify(__fbm.violations)')))
    step('seller accept', seller)
    pg2.screenshot(path=SHOTS+'/5-seller.png')
    # 3. not configured -> setup guide
    pg3 = page_for(b, cfg="window.FOODHUB_CONFIG = {firebase: {apiKey: 'PASTE_API_KEY', authDomain: 'PASTE_PROJECT_ID.firebaseapp.com', projectId: 'PASTE_PROJECT_ID', appId: 'PASTE_APP_ID'}, adminUids: ADMINS};", admins='[]', h=900)
    log.append(('setup screen', pg3.inner_text('main')[:160].replace('\n', ' | ')))
    pg3.screenshot(path=SHOTS+'/6-setup.png')
    b.close()
srv.terminate()
for l in log: print(*l)
print('--- errors ---')
for e in errs: print(e)
