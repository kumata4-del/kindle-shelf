"""実 Chrome での通し検証。docs/ をそのまま配り、共有ロックを取って 1 画角ずつ動かす。

  python -X utf8 tests/browser.py                全部（撮った画面は work/shots/）
  python -X utf8 tests/browser.py pc study data   画角と場面を選ぶ
"""
import base64, contextlib, functools, http.server, io, json, msvcrt, os, re, shutil, sys, threading, time, traceback, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'work' / 'shots'
LOCK = ROOT.parent / '.chrome_webgl.lock'
VIEWS = {'pc': (1440, 900), 'phone': (390, 844), 'wide': (844, 390)}
SECRET = 'imaginary-home,never-read-this-line'


@contextlib.contextmanager
def chrome_lock():
    """ほかの案件と同じ 1 バイトのロック。取れるまで待ち、必ず放す"""
    fd = os.open(LOCK, os.O_RDWR | os.O_CREAT)
    try:
        for _ in range(1200):
            try:
                os.lseek(fd, 0, 0)
                msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
                break
            except OSError:
                time.sleep(1)
        else:
            raise TimeoutError('Chrome の共有ロックを 20 分待っても取れませんでした')
        try:
            yield
        finally:
            os.lseek(fd, 0, 0)
            msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
    finally:
        os.close(fd)


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # 分割した書体をまとめて取りに来ても断らない


class Quiet(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.replace('/kindle-shelf/', '/', 1))

    def log_message(self, *_):
        pass


# --- 合成の Kindle.zip。値はすべて架空
def kindle_zip(numbers, stream=False):
    asin, title = (lambda n: f'B0TEST{n:04}'), (lambda n: f'架空の本 {n}')
    genres = ['Mystery, Thriller & Suspense', 'Business & Economics', '料理・グルメ', 'Science Fiction & Fantasy', 'Comics & Graphic Novels']
    index = lambda name: f'Kindle.UnifiedLibraryIndex/datasets/Kindle.UnifiedLibraryIndex.{name}/Kindle.UnifiedLibraryIndex.{name}.csv'
    entries = [(f'Digital.Content.Ownership/Digital.Content.Ownership.{n}.json', json.dumps({
        'rights': [{'rightType': 'Download', 'origin': {'originType': 'Purchase'}, 'rightStatus': 'Active', 'acquiredDate': f'20{10 + n % 15}-0{1 + n % 9}-1{n % 10}T00:00:00Z'}],
        'resource': {'resourceType': 'KindleEBook', 'ASIN': asin(n), 'Product Name': title(n)}})) for n in numbers]
    entries.insert(len(entries) // 2, ('Kindle.Devices/Frustration Free Setup Credentials.csv', ('ssid,password\n' + SECRET + '\n') * 9))
    entries += [
        (index('CustomerAuthorNameRelationship'), 'Product Name,ASIN,Author Name\r\n' + '\r\n'.join(f'{title(n)},{asin(n)},架空 太郎{n % 7}' for n in numbers)),
        (index('CustomerGenres'), 'Product Name,ASIN,Genre\n' + '\n'.join(f'{title(n)},{asin(n)},"{genres[n % 5]}"' for n in numbers)),
    ]
    out = io.BytesIO()

    class OneWay(io.RawIOBase):
        """巻き戻せない書き込み先。zipfile は長さを後書きにする"""
        def writable(self): return True
        def write(self, data): return out.write(data)

    with zipfile.ZipFile(OneWay() if stream else out, 'w', zipfile.ZIP_DEFLATED) as made:
        for name, data in entries:
            made.writestr(name, data, zipfile.ZIP_STORED if 'Credentials' in name else None)
    raw = out.getvalue()
    at = raw.index(b'ssid,password')
    return raw, (at, at + len(('ssid,password\n' + SECRET + '\n') * 9))


# --- 書誌サイトのまね。番号と本はすべて架空
PIXEL = base64.b64decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7')
def outside(url, cover):
    if 'api.openbd.jp' in url: return 'application/json', b'[null]'
    if '/ncid/' in url: return 'application/json', json.dumps({'@graph': [{'dc:title': [{'@value': '架空の書誌'}], 'dc:creator': '架空太郎著', 'dc:publisher': ['架空書房'], 'dc:date': '2020', 'dcterms:extent': '321p', 'dcterms:hasPart': [{'@id': 'urn:isbn:9784000000000'}]}]}).encode()
    if 'ci.nii.ac.jp' in url:
        if '%E8%A6%8B%E3%81%A4%E3%81%8B%E3%82%89%E3%81%AA%E3%81%84' in url: return 'application/json', json.dumps({'@graph': [{'items': []}]}).encode()
        return 'application/json', json.dumps({'@graph': [{'items': [{'@id': 'https://ci.nii.ac.jp/ncid/BA00000000', 'title': '架空の書誌', 'dc:creator': '架空 太郎', 'dc:publisher': ['架空書房'], 'dc:date': '2020'}]}]}).encode()
    if 'ssl-images-amazon.com' in url: return ('image/jpeg', cover) if cover else ('image/gif', PIXEL)
    return None


AUDIT = r"""() => {
  const problems = [];
  const root = document.querySelector('dialog[open]') ?? document.body;
  for (const el of document.querySelectorAll('dialog:not([open])')) if (el.checkVisibility()) problems.push('閉じた小窓が見えている');
  if (document.documentElement.scrollWidth > innerWidth + 1) problems.push(`画面が横に ${document.documentElement.scrollWidth - innerWidth}px あふれている`);
  const name = (el) => `${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className}「${(el.textContent || el.value || '').trim().slice(0, 18)}」`;
  const scrolls = (style) => /auto|scroll|hidden|clip/.test(style.overflowX + style.overflowY);
  // 祖先に切り取られたあとの、実際に見えている範囲
  const seen = (box, el) => {
    let [l, t, r, b] = [Math.max(0, box.left), Math.max(0, box.top), Math.min(innerWidth, box.right), Math.min(innerHeight, box.bottom)];
    for (let up = el; up && up !== document.documentElement; up = up.parentElement) {
      const style = getComputedStyle(up);
      if (!scrolls(style)) continue;
      const frame = up.getBoundingClientRect();
      [l, t, r, b] = [Math.max(l, frame.left), Math.max(t, frame.top), Math.min(r, frame.right), Math.min(b, frame.bottom)];
    }
    return r - l > 1 && b - t > 1 ? { l, t, r, b } : null;
  };
  const front = ({ l, t, r, b }, el) => [[0.5, 0.5], [0.04, 0.5], [0.96, 0.5]].some(([x, y]) => { const top = document.elementFromPoint(l + (r - l) * x, t + (b - t) * y); return top && (el.contains(top) || top.contains(el)); });
  const texts = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement;
    if (!walk.currentNode.data.trim() || el.closest('.spine, option, [hidden], script, style, .tag, .toasts') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    for (const box of range.getClientRects()) {
      const part = seen(box, el);
      if (part && front(part, el)) texts.push({ el, ...part });
    }
  }
  const boxes = [...root.querySelectorAll('button:not(.spine, .face, .card-front, .flat-jacket, .toast button), select, input:not([type=file]), textarea')]
    .filter((el) => el.checkVisibility()).flatMap((el) => { const part = seen(el.getBoundingClientRect(), el); return part && front(part, el) ? [{ el, ...part }] : []; });
  const cross = (list, what) => {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [a, b] = [list[i], list[j]];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 3) problems.push(`${what}: ${name(a.el)} と ${name(b.el)}`);
    }
  };
  cross(texts, '文字が重なっている');
  cross(boxes, '操作の部品が重なっている');
  for (const { el } of boxes) {
    if (el.matches('button') && el.scrollWidth > el.clientWidth + 1) problems.push(`文字がボタンからはみ出している: ${name(el)}`);
    if (el.matches('select')) {
      const probe = document.createElement('canvas').getContext('2d');
      const style = getComputedStyle(el);
      probe.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if (probe.measureText(el.selectedOptions[0]?.text ?? '').width > el.clientWidth - 24) problems.push(`選択中の文字が欠けている: ${name(el).slice(0, 12)}「${el.selectedOptions[0].text}」`);
    }
  }
  // 棚の本どうしと、段からのはみ出し
  for (const run of document.querySelectorAll('.run')) {
    const books = [...run.children].map((el) => ({ el, l: el.offsetLeft, r: el.offsetLeft + el.offsetWidth })).sort((a, b) => a.l - b.l);
    books.forEach((book, i) => { if (i && books[i - 1].r > book.l + 0.5) problems.push(`本が重なっている: ${name(book.el)}`); });
    if (books.length && books.at(-1).r > run.scrollWidth + 1) problems.push('本が段からはみ出している');
  }
  return problems;
}"""


class Tab:
    """1 つの画角。例外・コンソール・外部通信・見た目の崩れを、場面をまたいで集める"""
    def __init__(self, play, base, view, args=()):
        self.view, self.base, self.problems, self.asked, self.checks = view, base, [], [], 0
        self.cover = None
        self.play = play
        self.browser = None
        self.start(args)

    def start(self, args=()):
        if self.browser: self.browser.close()
        width, height = VIEWS[self.view]
        self.touch = self.view != 'pc'
        self.browser = self.play.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', *args])
        self.context = self.browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1 if self.view == 'pc' else 2, has_touch=self.touch, is_mobile=self.touch, locale='ja-JP', accept_downloads=True)
        self.context.route(lambda url: not url.startswith(self.base), self.answer)
        self.context.add_init_script("""
          // File のどこが切り出されたかを、読む前に控える
          window.cuts = [];
          const slice = Blob.prototype.slice;
          Blob.prototype.slice = function (a = 0, b = this.size, type) { if (this instanceof File) cuts.push([a, Math.min(b, this.size)]); return slice.call(this, a, b, type); };
          for (const way of ['arrayBuffer', 'text', 'stream']) { const read = Blob.prototype[way]; Blob.prototype[way] = function () { if (this instanceof File) cuts.push([0, this.size]); return read.call(this); }; }
        """)
        self.page = self.open()

    def answer(self, route):
        url = route.request.url
        if url.startswith(('blob:', 'data:')): return route.continue_()
        self.asked.append(url)
        reply = outside(url, self.cover)
        if reply: route.fulfill(content_type=reply[0], body=reply[1], headers={'access-control-allow-origin': '*'})
        else:
            self.problems.append(f'予定にない外部通信: {url}')
            route.abort()

    def open(self):
        page = self.context.new_page()
        page.on('pageerror', lambda error: self.problems.append(f'JS 例外: {error}'))
        page.on('console', lambda line: line.type in ('error', 'warning') and self.problems.append(f'コンソール {line.type}: {line.text}'))
        page.on('requestfailed', lambda request: request.url.startswith(self.base) and self.problems.append(f'読み込み失敗: {request.url} {request.failure}'))
        page.set_default_timeout(9000)
        page.goto(self.base)
        page.wait_for_selector('.spine, .record-view, .study .empty')
        page.evaluate('document.fonts.ready')
        # 最初の画面は 3D の棚。ほとんどの場面は書斎から始める
        if page.locator('.record-view').count() and page.locator('body[data-mode=shelf]').count():
            page.locator('.views [data-view=study]').click()
            page.wait_for_selector('.study')
        return page

    def reload(self):
        self.rest(0.3)
        self.until(self.page, "document.fonts.status === 'loaded'")  # 書体を読んでいる途中で開き直すと、中断が読み込みの失敗に数えられる
        self.page.reload()

    def rest(self, seconds):
        """time.sleep で待つと、そのあいだ通信の中継まで止まってしまう"""
        self.page.wait_for_timeout(seconds * 1000)

    def check(self, ok, what, detail=''):
        self.checks += 1
        if not ok: self.problems.append(f'{what} {detail}'.strip())
        return ok

    def shot(self, name, wait=0.25, audit=True):
        self.rest(wait)
        if audit: self.problems += [f'[{name}] {problem}' for problem in dict.fromkeys(self.page.evaluate(AUDIT))][:8]
        self.checks += 1
        SHOTS.mkdir(parents=True, exist_ok=True)
        self.page.screenshot(path=SHOTS / f'{self.view}-{name}.jpg', type='jpeg', quality=88)

    # --- 画面の操作。狭い画面では絞り込みがたたまれている
    def tools(self, open_=True):
        more = self.page.locator('.open-tools')
        if more.is_visible() and (more.get_attribute('aria-expanded') == 'true') != open_: more.click()

    def pick(self, label, value):
        self.tools()
        self.page.locator('.tools').get_by_label(label, exact=True).select_option(value)
        self.tools(False)

    def go(self, view):
        self.page.locator(f'.views [data-view={view}]').click()
        self.page.wait_for_selector('.study' if view == 'study' else '.record-view')

    def close(self):
        while self.page.locator('dialog[open]').count(): self.page.keyboard.press('Escape'); self.rest(0.08)

    def store(self, what):
        """保存された中身を、アプリを通さず IndexedDB から直に読む"""
        return self.page.evaluate("""([db, table]) => new Promise((done, fail) => {
          const open = indexedDB.open(db);
          open.onerror = () => fail(open.error);
          open.onsuccess = () => { const all = open.result.transaction(table).objectStore(table).getAll(); all.onsuccess = () => { open.result.close(); done(all.result); }; };
        })""", what)

    def drop(self, files):
        self.page.evaluate("""(files) => {
          const data = new DataTransfer();
          for (const [name, text] of files) data.items.add(new File([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))], name));
          for (const type of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }));
        }""", [[name, base64.b64encode(raw).decode()] for name, raw in files])

    def until(self, page, test, arg=None):
        """条件がそろうまで待つ。Playwright の wait_for_function は eval を使うので、このアプリの CSP では動かない"""
        for _ in range(180):
            if page.evaluate(test, arg): return
            self.rest(0.05)
        raise TimeoutError(test)

    def toast(self, pattern):
        self.page.locator('.toast', has_text=re.compile(pattern)).first.wait_for(timeout=20000)


SCENES = {}
def scene(run):
    SCENES[run.__name__] = run
    return run


def open_book(tab, title):
    """検索で 1 冊に絞って、その本を押す"""
    page = tab.page
    page.locator('.search input').fill(title)
    page.locator(f'.study [aria-label^="{title}、"]').first.click()
    page.locator('dialog .book-title', has_text=title).wait_for()

def clear(tab):
    tab.page.locator('.search input').fill('')

def number(tab):
    """「8 / 112 冊」の左の数"""
    return int(re.match(r'[\d,]+', tab.page.locator('.count').text_content()).group().replace(',', ''))

def tiny_png(page):
    """縦じまの画像。書影の代わりに使う"""
    return base64.b64decode(page.evaluate("""() => { const c = document.createElement('canvas'); c.width = 300; c.height = 430; const p = c.getContext('2d');
      for (let i = 0; i < 10; i++) { p.fillStyle = i % 2 ? '#0a7' : '#fd3'; p.fillRect(i * 30, 0, 30, 430); } return c.toDataURL('image/png').split(',')[1]; }"""))


@scene
def study(tab):
    page = tab.page
    tab.check(number(tab) == 112, 'デモは 112 冊', page.locator('.count').text_content())
    for theme in ('night', 'wood', 'nordic'):
        tab.pick('書斎のテーマ', theme)
        tab.shot(f'study-{theme}', 0.7)
    tab.pick('書斎のテーマ', 'night')
    if tab.view == 'pc': tab.check(page.locator('.tools').bounding_box()['height'] < 60, '絞り込みと並べ替えが 1 行に収まる')
    # 見出しは 10 ジャンル、面陳は★の本だけ
    plates, faces, spines = set(), set(), set()
    page.evaluate("document.querySelector('.study').scrollTop = 0")
    for _ in range(60):
        got = page.evaluate("""() => { const el = document.querySelector('.study'); return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
          setTimeout(() => el.scrollBy(0, el.clientHeight * 0.6));
          done([[...document.querySelectorAll('.plate span')].map((el) => el.textContent), [...document.querySelectorAll('.face')].map((el) => el.dataset.id), [...document.querySelectorAll('.spine')].map((el) => el.dataset.id), el.scrollTop + el.clientHeight >= el.scrollHeight - 2]); }))); }""")
        plates.update(got[0]); faces.update(got[1]); spines.update(got[2])
        if got[3]: break
    tab.shot('study-bottom')
    tab.check(len(plates) == 10, '真鍮の見出しが 10 枚', str(plates))
    if tab.view != 'phone':
        tab.check(len(faces | spines) == 112 and not faces & spines, '全部の本が 1 度ずつ棚にある', f'{len(faces)} + {len(spines)}')
        tab.check(len(faces) == 13, '★の 13 冊だけが面陳', str(len(faces)))
    page.evaluate("document.querySelector('.study').scrollTop = 0")
    # 並べ替え 7 種と、逆順
    firsts = {}
    for sort in page.evaluate("[...document.querySelector('[aria-label=\"並べ替え\"]').options].map((o) => o.value)"):
        tab.pick('並べ替え', sort)
        tab.tools(); page.locator('.tools .order').click(); tab.tools(False)
        firsts[sort] = page.locator('.run > *').first.get_attribute('data-id')
    tab.check(len(firsts) >= 6 and len(set(firsts.values())) >= 3, '並べ替えが効く', str(firsts))
    tab.pick('並べ替え', 'added')
    # 続けて並べる、拡大、横に流す
    tab.tools(); page.get_by_text('続けて並べる', exact=True).click(); tab.tools(False)
    tab.shot('study-flat', 0.5)
    tab.check(page.locator('.plate').count() == 0, '続けて並べると見出しが消える')
    tab.tools(); page.get_by_text('ジャンル別', exact=True).click()
    before = page.locator('.shelf-row').first.bounding_box()['height']
    page.get_by_label('本を大きく').click(); page.get_by_label('本を大きく').click()
    tab.check(page.locator('.shelf-row').first.bounding_box()['height'] > before * 1.25, '拡大すると本が大きくなる')
    tab.tools(False)
    tab.shot('study-large', 0.5)
    tab.tools()
    for _ in range(4): page.get_by_label('本を小さく').click()
    tab.tools(False)
    tab.shot('study-small', 0.5)
    tab.tools(); page.get_by_label('本を大きく').click(); page.get_by_label('本を大きく').click()
    if tab.view != 'phone': page.get_by_text('横に流す', exact=True).click()
    if tab.view != 'pc':
        gap = page.evaluate("document.querySelector('.tools').getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom")
        tab.check(0 <= gap < 4, '絞り込みは上の帯のすぐ下に開く', f'{gap}px')
        tab.shot('tools')
    tab.tools(False)
    strip = page.locator('.swipe').first
    if strip.evaluate('(el) => el.scrollWidth > el.clientWidth + 10'):
        page.locator('.slide button').nth(1).click(); tab.rest(0.6)
        tab.check(strip.evaluate('(el) => el.scrollLeft') > 60, '棚が横に流れる')
    else: tab.check(tab.view != 'phone', 'スマホの棚は横に流せる長さがある')
    tab.shot('study-swipe')
    if tab.view != 'phone': tab.tools(); page.get_by_text('横に流す', exact=True).click(); tab.tools(False)
    # 差し札とキーボード
    if tab.view == 'pc':
        page.locator('.spine').nth(3).hover()
        tab.check(page.locator('.tag').is_visible(), '背に触れると差し札が出る')
        tab.shot('tag', 0.4)
    page.locator('[data-id][tabindex="0"]').first.focus()
    at = page.evaluate('document.activeElement.dataset.id')
    for key in ('ArrowRight', 'ArrowDown', 'ArrowDown', 'End', 'Home'): page.keyboard.press(key)
    tab.check(page.evaluate('document.activeElement.dataset.id') == at, 'Home で最初の本に戻る')
    page.keyboard.press('ArrowRight'); page.keyboard.press('Enter')
    tab.check(page.locator('dialog .book-title').is_visible(), 'Enter で詳細が開く')
    tab.close()
    tab.check(page.evaluate('document.activeElement.dataset.id') not in (None, at), '閉じると、開いた本に戻る')


@scene
def detail(tab):
    page = tab.page
    title = '雨宿り文庫'
    open_book(tab, title)
    tab.check('未取得' in page.locator('dialog .hint').first.text_content(), 'ページ数の未取得を伝える')
    tab.check(page.locator('#detail-pages').input_value() == '', '未取得の欄は空')
    tab.shot('detail', 0.4)
    width = lambda: page.locator(f'.study [aria-label^="{title}、"]').first.evaluate('(el) => el.offsetWidth')
    standard = width()
    page.locator('#detail-pages').fill('640'); page.keyboard.press('Tab')
    tab.until(page, "(old) => document.querySelector('.study [aria-label^=\"雨宿り文庫、\"]').offsetWidth > old + 15", arg=standard)
    # 記録
    page.locator('dialog .choices').get_by_text('読書中', exact=True).click()
    page.locator('dialog .stars button').nth(3).click()
    page.locator('dialog #detail-done').fill('2026-12-24'); page.locator('dialog #detail-done').dispatch_event('change')
    page.locator('#detail-memo').fill('玄関の棚に置いてある群青色の本。')
    page.locator('dialog .shelf-toggles').get_by_text('人生ベスト', exact=True).click()
    page.get_by_label('新しい棚の名前').fill('旅先に持っていく'); page.get_by_text('作って入れる').click()
    page.locator('dialog .shelf-toggles [aria-pressed=true]', has_text='旅先に持っていく').wait_for()
    tab.shot('detail-filled', 0.6)
    # 書誌と装丁
    page.get_by_text('書誌と表紙を直す').click()
    page.get_by_label('書名', exact=True).fill('雨宿り文庫 改訂版'); page.keyboard.press('Tab')
    page.get_by_label('著者（複数').fill('小暮 灯、玉木 環'); page.keyboard.press('Tab')
    page.locator('#detail-genre').select_option('tech')
    page.locator('.designs button').nth(4).click()
    page.locator('.designs [aria-pressed=true]').wait_for()
    page.locator('.fix').evaluate('(el) => el.scrollIntoView()')
    tab.check(page.locator('#detail-query').input_value() == '雨宿り文庫 改訂版', '書名を直すと、調べる言葉も付いてくる', page.locator('#detail-query').input_value())
    tab.shot('detail-fix', 0.5)
    page.locator('dialog input[type=file]').set_input_files({'name': 'cover.png', 'mimeType': 'image/png', 'buffer': tiny_png(page)})
    page.get_by_text('画像を外す').wait_for()
    page.locator('dialog .fav').click()
    page.locator('.sheet-body').evaluate('(el) => { el.scrollTop = 0; }')
    tab.shot('detail-image', 0.6)
    colour = page.locator('dialog .detail-cover canvas').evaluate("(el) => [...el.getContext('2d').getImageData(el.width / 20, el.height / 2, 1, 1).data]")
    tab.check(colour[0] > 200 and colour[1] > 170 and colour[2] < 120, '選んだ画像が表紙になる', str(colour))
    tab.close()
    clear(tab)
    tab.pick('ジャンル', 'tech')
    tab.shot('detail-shelf', 0.9)
    tab.check(page.locator('.face[aria-label^="雨宿り文庫 改訂版、小暮 灯、玉木 環"]').count() == 1, '直した本が、移した先のジャンルで面陳になる')
    # 開き直しても残る
    tab.reload(); page.wait_for_selector('.spine')
    open_book(tab, '雨宿り文庫 改訂版')
    state = page.evaluate("""() => ({ pages: document.querySelector('#detail-pages').value, memo: document.querySelector('#detail-memo').value, done: document.querySelector('#detail-done').value, stars: document.querySelectorAll('dialog .stars .on').length,
      status: document.querySelector('dialog .choices [aria-pressed=true]').textContent, shelves: [...document.querySelectorAll('dialog .shelf-toggles [aria-pressed=true]')].map((el) => el.textContent), fav: document.querySelector('dialog .fav').getAttribute('aria-pressed') })""")
    tab.check(state == {'pages': '640', 'memo': '玄関の棚に置いてある群青色の本。', 'done': '2026-12-24', 'stars': 4, 'status': '読了', 'shelves': ['人生ベスト', '旅先に持っていく'], 'fav': 'true'}, '開き直しても記録が残る', str(state))
    # 画像を外す、元に戻す、★を外すと背表紙に戻る
    page.get_by_text('書誌と表紙を直す').click()
    page.get_by_text('画像を外す').click()
    page.get_by_text('取り込んだときの内容に戻す').click()
    page.locator('dialog .book-title', has_text=re.compile('^雨宿り文庫$')).wait_for()
    page.locator('dialog .fav').click()
    tab.check(page.locator('#detail-memo').input_value().startswith('玄関'), '書誌を戻してもメモは残る')
    page.locator('#detail-pages').fill('0'); page.keyboard.press('Tab')
    tab.toast('1 から 9999')
    tab.close()
    page.locator('.search input').fill('雨宿り文庫')
    tab.check(page.locator('.study .spine[aria-label^="雨宿り文庫、"]').count() == 1, '★を外すと背表紙に戻る')
    clear(tab)


@scene
def search(tab):
    page = tab.page
    box = page.locator('.search input')
    for text, least, what in (('足もとを見て', 1, 'メモ'), ('動機で泣かされた', 1, 'メモ'), ('さおとめ', 2, '著者のよみ'), ('テクノロジー', 11, 'ジャンル'), ('人生ベスト', 6, 'カスタム棚'), ('ｷｵｸﾉ', 1, '半角かな')):
        box.fill(text)
        tab.check(number(tab) >= least, f'{what}で探せる', f'{text}: {number(tab)} 冊')
    # ★評価。詳細で付けた星で当たり、ほかの星の数では当たらない
    open_book(tab, '港町の控え帳')
    page.locator('#detail-memo').fill('reviewme'); page.locator('dialog .stars button').nth(4).click(); tab.rest(0.3)
    tab.close()
    for text, count in (('reviewme ★5', 1), ('reviewme ★★★★★', 1), ('reviewme ★4', 0)):
        box.fill(text)
        tab.check(number(tab) == count, f'{text} で探す', f'{number(tab)} 冊')
        if text == 'reviewme ★5': tab.shot('search-stars')
    open_book(tab, '港町の控え帳')
    page.locator('#detail-memo').fill(''); page.locator('dialog .stars button').nth(4).click(); tab.rest(0.3)
    tab.close()
    box.fill('人生ベスト')
    here = number(tab)
    tab.shot('search', 0.5)
    tab.go('record'); page.wait_for_selector('.now')
    tab.check(int(page.locator('.now input[type=range]').get_attribute('max')) == here - 1, '3D にも同じ本だけが並ぶ')
    tab.shot('search-record', 2)
    box.fill('どこにもない書名')
    page.locator('.none-here').wait_for()
    tab.shot('search-none')
    tab.go('study')
    tab.check(page.locator('.study .empty').is_visible(), '本棚でも、無いことを伝える')
    page.locator('.study .empty button').click()
    tab.check(number(tab) == 112 and box.input_value() == '', '解除で全部戻る')


@scene
def shelves(tab):
    page = tab.page
    manage = lambda: (tab.tools(), page.get_by_label('カスタム棚を編集').click(), page.locator('.shelves-sheet').wait_for())
    manage()
    page.locator('.shelves-sheet .new-shelf input').fill('雨の日に読む'); page.get_by_text('棚を作る').click()
    page.get_by_label('「雨の日に読む」の名前').wait_for()
    page.locator('.shelves-sheet .new-shelf input').fill('雨の日に読む'); page.get_by_text('棚を作る').click()
    tab.rest(0.3)
    tab.check(page.get_by_label('「雨の日に読む」の名前').count() == 1, '同じ名前の棚は増えない')
    page.get_by_label('「雨の日に読む」の名前').fill('雪の日に読む'); page.keyboard.press('Enter')
    page.get_by_label('「雪の日に読む」の名前').wait_for()
    tab.shot('shelves', 0.4)
    page.get_by_label('「雪の日に読む」を削除').click()
    tab.shot('shelves-ask')
    page.get_by_text('棚を削除', exact=True).click()
    page.get_by_label('「雪の日に読む」の名前').wait_for(state='detached')
    page.locator('.shelf-list li', has=page.get_by_label('「人生ベスト」の名前')).get_by_text('冊を見る').click()
    here = number(tab)
    tab.check(6 <= here <= 9, '棚の本だけに絞られる', str(here))
    tab.go('record'); page.wait_for_selector('.now')
    tab.check(number(tab) == here, '3D でも同じ棚に絞られている')
    tab.go('study')
    tab.pick('カスタム棚', '')
    tab.check(number(tab) == 112, '棚の絞り込みを外せる')


@scene
def gacha(tab):
    page = tab.page
    page.locator('.top .draw').click()
    tab.check('冊の中から' in page.locator('.gacha-pool').text_content(), '候補の冊数を示す')
    page.locator('.gacha-go .primary').click()
    tab.shot('gacha-turning', 0.35, audit=False)
    tab.shot('gacha-1', 1.6)
    tab.check(page.locator('.card').count() == 1, '1 冊を引く')
    tab.check('未読' in page.locator('.card-info p').text_content(), '未読だけから選ぶ')
    tab.check(page.locator('dialog a[href]').count() == 0, 'Kindle を起動するリンクを置かない')
    page.locator('.gacha .choices').get_by_text('3 冊', exact=True).click()
    page.locator('.gacha .choices').get_by_text('すべて', exact=True).click()
    page.get_by_text('200 ページ以下').click()
    page.locator('.gacha-go .primary').click()
    tab.shot('gacha-3', 1.9)
    tab.check(page.locator('.card').count() == 3, '3 冊を引く')
    tab.check(all(int(re.search(r'(\d+) ページ', text).group(1)) <= 200 for text in page.locator('.card-info p').all_text_contents()), '200 ページ以下だけ')
    page.locator('.gacha-terms').get_by_label('ジャンル').select_option('life')
    page.locator('.gacha-terms').get_by_label('カスタム棚').select_option('demo-shelf-2')
    tab.check(page.locator('.gacha-go .primary').is_disabled(), '候補がなければ引けない')
    page.locator('.gacha-terms').get_by_label('カスタム棚').select_option('')
    page.locator('.gacha-go .primary').click(); tab.rest(1.4)
    card = page.locator('.card').first
    book = card.get_attribute('data-id')
    was = card.locator('.fav').get_attribute('aria-pressed')
    card.locator('.fav').click()
    tab.until(page, '([id, was]) => document.querySelector(`.card[data-id="${id}"] .fav`).getAttribute("aria-pressed") !== was', arg=[book, was])
    page.locator('.card').first.get_by_role('button', name='棚に入れる').click()
    chip = page.locator('.card').first.locator('.shelf-toggles [aria-pressed=false]').first
    shelf = next(shelf['id'] for shelf in tab.store(['kindle-shelf-demo', 'shelves']) if shelf['name'] == chip.text_content())
    chip.click()
    tab.until(page, "document.querySelector('.card .shelf-toggles').contains(document.activeElement) && document.activeElement.getAttribute('aria-pressed') === 'true'")
    tab.shot('gacha-shelf', 0.3)
    wide = page.evaluate('''() => { const [card, chip] = ['.card', '.card .shelf-toggles button'].map((name) => document.querySelector(name)); const was = chip.textContent;
      chip.textContent = 'とても長い棚の名前'.repeat(4).slice(0, 30); const over = [...card.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > card.getBoundingClientRect().right + 1).length; chip.textContent = was; return over; }''')
    tab.check(wide == 0, '30 字の棚の名前でも、札からはみ出さない', str(wide))
    # 別の札で棚を選び始めても、キーボードの位置は押したボタンのまま
    page.locator('.card').nth(1).get_by_role('button', name='棚に入れる').press('Enter')
    tab.until(page, "document.activeElement.closest('.card') === document.querySelectorAll('.card')[1] && document.activeElement.getAttribute('aria-expanded') === 'true'")
    page.locator('.card').first.get_by_text('詳細とメモ').click()
    # 欄に書いたまま Esc で札へ戻っても、直した書名が残る
    title = page.locator('.book-title').text_content()
    page.get_by_text('書誌と表紙を直す').click()
    page.locator('#detail-title').press('End'); page.keyboard.type(' 新版'); page.keyboard.press('Escape')
    tab.until(page, '(title) => document.querySelector(".card h3").textContent === title', arg=f'{title} 新版')
    page.locator('.card').first.get_by_text('詳細とメモ').click()
    page.locator('#detail-memo').fill('くじで出会った本')
    page.keyboard.press('Escape')
    page.locator('.gacha-table').wait_for()
    tab.check(page.locator('.card').count() == 3, '詳細を閉じると、引いた札に戻る')
    note = next(note for note in tab.store(['kindle-shelf-demo', 'notes']) if note.get('memo') == 'くじで出会った本')
    tab.check(shelf in note.get('shelves', []) and bool(note.get('fav')) == (was == 'false'), '札から★・棚・メモを残せる', str(note))
    page.locator('.card').first.get_by_text('ターンテーブル').click()
    page.locator('.liner').wait_for()
    tab.check(not page.locator('dialog').is_visible(), '小窓が閉じている')
    tab.check(page.locator('.liner textarea').input_value() == 'くじで出会った本', '札からターンテーブルへ進める')
    tab.shot('gacha-turntable', 2)
    page.locator('.transport .eject').click()
    tab.go('study')


@scene
def record(tab):
    page = tab.page
    # はじめて開いたときは、夜の 3D の棚のフロー
    page.evaluate('localStorage.clear()'); tab.reload(); page.wait_for_selector('.now')
    tab.check(page.evaluate("[document.body.dataset.view, document.body.dataset.layout, document.documentElement.dataset.theme].join()") == 'record,flow,night', '最初の画面は、夜の 3D の棚')
    tab.go('study'); tab.reload(); page.wait_for_selector('.spine')
    tab.check(page.locator('.record-view').count() == 0, '書斎を選んでおけば、次も書斎で開く')
    tab.go('record'); page.wait_for_selector('.now')
    if tab.view == 'pc': print('  GPU:', page.evaluate("(() => { const gl = document.createElement('canvas').getContext('webgl2'); const info = gl?.getExtension('WEBGL_debug_renderer_info'); return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'なし'; })()"))
    page.evaluate("""() => { window.paint_ = { n: 0, ms: 0 }; for (const name of ['fillText', 'measureText']) { const run = CanvasRenderingContext2D.prototype[name]; CanvasRenderingContext2D.prototype[name] = function (...args) { const from = performance.now(); const out = run.apply(this, args); paint_.n++; paint_.ms += performance.now() - from; return out; }; } }""")
    slider = page.locator('.now input[type=range]')
    canvas = page.locator('.stage canvas')
    for i, mode in enumerate(('フロー', 'クレート', 'ウォール', 'リング')):
        page.locator('.modes').get_by_text(mode, exact=True).click()
        slider.fill(str(20 + i * 9))
        tab.shot(f'record-{i + 1}', 2)
        box = canvas.bounding_box()
        # 何も写っていない画面は、PNG にすると極端に小さい
        size = len(page.screenshot(clip={'x': box['x'], 'y': box['y'], 'width': box['width'] * 0.5, 'height': box['height'] * 0.5}))
        tab.check(size > 30000, f'{mode}: 何か写っている', f'{size} バイト')
        middle = (box['x'] + box['width'] * (0.32 if tab.view == 'wide' else 0.5), box['y'] + box['height'] * (0.5 if tab.view == 'wide' else 0.3))
        # クレートは横に払うと隣のジャンルの箱へ、ほかは隣の本へ
        seen = lambda: page.locator('.crates [aria-pressed=true]').text_content() if mode == 'クレート' else slider.input_value()
        was = seen()
        page.mouse.move(*middle); page.mouse.down()
        for step in range(1, 7): page.mouse.move(middle[0] - step * 26, middle[1]); tab.rest(0.02)
        page.mouse.up()
        tab.check(seen() != was, f'{mode}: 横に払うと送られる', was)
        tab.rest(0.5)
        if mode == 'クレート': page.locator('.crates').get_by_text('すべて').click()
    print('  字を描く・測る:', page.evaluate("[paint_.n, Math.round(paint_.ms)]"), '（回数, ms）')
    if tab.view == 'pc':
        for theme in ('wood', 'nordic'):
            tab.pick('書斎のテーマ', theme)
            for i, mode in ((1, 'フロー'), (4, 'リング')):
                page.locator('.modes').get_by_text(mode, exact=True).click()
                tab.shot(f'record-{theme}-{i}', 1.4)
        tab.pick('書斎のテーマ', 'night')
    page.evaluate('document.activeElement.blur()')
    # 数字キーで魅せ方を替え、クレートの札でジャンルの箱へ移る
    page.keyboard.press('2')
    tab.check(page.evaluate('document.body.dataset.layout') == 'crate', '数字キーで魅せ方が替わる')
    slider.fill('30')
    whole = page.locator('.pos').text_content()
    page.locator('.crates').get_by_text('ミステリー').click()
    tab.check(number(tab) == 11 and page.locator('.pos').text_content().endswith('/ 11'), '札を押すと、その箱の本だけになる', f'{number(tab)} {whole}')
    page.keyboard.press('ArrowLeft')
    tab.check(page.locator('.crates [aria-pressed=true]').text_content().replace('\u200b', '') == '小説・文学', '左右のキーで隣の箱へ移る')
    tab.shot('record-crate', 1.4)
    page.locator('.crates').get_by_text('すべて').click()
    tab.check(page.locator('.pos').text_content() == whole, '元の箱に戻ると、見ていた場所のまま', whole)
    page.keyboard.press('1')
    tab.rest(1.6)
    # 並べ替えると先頭から。★だけなら、見ている本も棚もそのまま
    page.locator('.open-tools').click(); tab.shot('record-tools', 0.4)
    gap = page.evaluate("document.querySelector('.tools').getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom")
    tab.check(0 <= gap < 4, '3D でも、絞り込みは上の帯のすぐ下に開く', f'{gap}px')
    page.locator('.tools').get_by_label('並べ替え', exact=True).select_option('author')
    tab.check(slider.input_value() == '0', '並べ替えると、棚の先頭から見せる', slider.input_value())
    page.locator('.tools').get_by_label('並べ替え', exact=True).select_option('added')
    page.locator('.search input').click()
    tab.check(not page.locator('.tools').is_visible(), '小窓の外を押すと、絞り込みが閉じる')
    page.locator('.open-tools').click(); page.keyboard.press('Escape')
    tab.check(not page.locator('.tools').is_visible(), 'Esc で絞り込みが閉じる')
    slider.fill('30'); page.evaluate('document.activeElement.blur()')
    for told in ('お気に入りに入れました', 'お気に入りから外しました'):
        page.keyboard.press('f'); tab.toast(told)
    tab.check(slider.input_value() == '30', '★を押しても、見ている本のまま', slider.input_value())
    page.keyboard.press('Tab'); page.evaluate('document.activeElement.blur()'); page.keyboard.press('/')
    tab.check(page.evaluate("document.activeElement.type") == 'search', '/ で検索の欄へ移る')
    page.keyboard.press('Escape')
    was = int(slider.input_value())
    page.keyboard.press('ArrowRight')
    tab.check(int(slider.input_value()) == was + 1, '矢印キーで送られる')
    title = page.locator('.now-title').text_content()
    page.keyboard.press('Enter')
    page.locator('.liner').wait_for()
    tab.shot('turntable-start', 0.9)
    tab.shot('turntable', 3)
    tab.check(page.locator('.liner h2').text_content() == title, '選んだ本が載る')
    page.locator('.liner textarea').fill('針を落として読んだ')
    page.locator('.transport').get_by_text('次の盤').click()
    tab.check(page.locator('.liner h2').text_content() != title, '次の本に載せ替える')
    page.locator('.transport').get_by_text('前の盤').click()
    tab.until(page, "document.querySelector('.liner textarea').value === '針を落として読んだ'")
    tab.rest(2.4)
    page.locator('.transport').get_by_text('一時停止').click()
    tab.rest(1.6)
    page.evaluate("() => { window.frames_ = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { frames_++; return raf(f); }; }")
    tab.rest(0.6)
    tab.check(page.evaluate('frames_') <= 3, '止めたら描き続けない', str(page.evaluate('frames_')))
    if tab.view == 'pc':
        page.locator('.top .light').click(); tab.shot('turntable-light', 0.8)
        page.locator('.top .light').click(); tab.rest(0.4)
    # 5 機種。押しても数字キーでも替わる
    tab.check(page.locator('.decks button').count() == 5, 'プレーヤーは 5 機種')
    for i, kind in enumerate(('silver', 'halo', 'astral', 'skeleton', 'walnut')):
        if i % 2: page.keyboard.press(str((i + 1) % 5 + 1))
        else: page.locator(f'.decks [data-deck={kind}]').click()
        tab.until(page, '(kind) => document.querySelector(`.decks [data-deck=${kind}]`).getAttribute("aria-pressed") === "true"', arg=kind)
        tab.shot(f'deck-{kind}', 1.1)
    page.locator('.liner').get_by_text('詳細を開く').click()
    page.locator('dialog .detail-grid').wait_for()
    tab.close()
    page.keyboard.press('Escape')
    page.locator('.now').wait_for()
    page.locator('.modes').get_by_text('フロー', exact=True).click()
    tab.go('study')


@scene
def data(tab):
    page = tab.page
    page.locator('.top .data').click()
    page.locator('.data-sheet').wait_for()
    tab.shot('data-demo', 0.3)
    tab.close()
    # 1 回目: 40 冊。認証情報の本文は切り出しもしない
    raw, secret = kindle_zip(range(40))
    page.evaluate('cuts.length = 0')
    tab.drop([('Kindle.zip', raw)])
    tab.toast('新着 40 冊を追加、既存 0 冊')
    tab.shot('imported', 0.6)
    cuts = page.evaluate('cuts')
    tab.check(cuts and not [cut for cut in cuts if cut[0] < secret[1] and cut[1] > secret[0]], '認証情報の本文を 1 バイトも切り出さない')
    tab.check(number(tab) == 40, '自分の本棚に切り替わる', str(number(tab)))
    page.locator('.top .draw').click()
    # 前に選んだ条件を覚えているので、ゆるめてから引く
    page.locator('.gacha-terms .choices').first.get_by_text('すべて', exact=True).click()
    page.locator('.gacha-terms').get_by_label('ジャンル').select_option('all')
    if page.locator('.gacha-terms .toggle').get_attribute('aria-pressed') == 'true': page.locator('.gacha-terms .toggle').click()
    page.locator('.gacha-go .primary').click(); tab.rest(1.4)
    page.locator('.card').first.get_by_role('button', name='棚に入れる').click()
    tab.check(page.locator('dialog .new-shelf input').is_visible(), '棚が 1 つも無くても、札から棚を作れる')
    tab.close()
    open_book(tab, '架空の本 7')
    page.locator('#detail-pages').fill('512'); page.keyboard.press('Tab')
    page.locator('#detail-memo').fill('二度目の取り込みでも残るメモ')
    page.locator('dialog .stars button').nth(4).click()
    page.locator('dialog .fav').click()
    page.locator('dialog #detail-done').fill('2026-11-30'); page.locator('dialog #detail-done').dispatch_event('change')
    page.get_by_label('新しい棚の名前').fill('人生ベスト'); page.get_by_text('作って入れる').click()
    page.locator('dialog .shelf-toggles [aria-pressed=true]').wait_for()
    page.get_by_text('書誌と表紙を直す').click()
    page.locator('#detail-genre').select_option('sf')
    page.locator('dialog input[type=file]').set_input_files({'name': 'cover.png', 'mimeType': 'image/png', 'buffer': tiny_png(page)})
    page.get_by_text('画像を外す').wait_for()
    tab.close(); clear(tab)
    before = tab.store(['kindle-shelf-mine', 'notes'])
    sizes = lambda: page.evaluate("() => new Promise((done) => { const open = indexedDB.open('kindle-shelf-mine'); open.onsuccess = () => { const all = open.result.transaction('covers').objectStore('covers').getAll(); all.onsuccess = async () => { open.result.close(); done(await Promise.all(all.result.map((blob) => blob.size))); }; }; })")
    covers = sizes()
    # 2 回目: 38〜54 の 17 冊。新しいのは 15 冊
    raw, secret = kindle_zip(range(55))
    page.locator('.top .data').click()
    tab.shot('data-mine', 0.3)
    page.evaluate("new MutationObserver(() => { if (document.querySelector('dialog[open] .progress:not([hidden])')) window.sawProgress = true; }).observe(document.body, { subtree: true, childList: true, attributes: true })")
    page.locator('.data-sheet input[type=file]').first.set_input_files({'name': 'Kindle.zip', 'mimeType': 'application/zip', 'buffer': raw})
    tab.toast('新着 15 冊を追加、既存 40 冊の記録を保持')
    tab.shot('imported-again', 0.5)
    after = tab.store(['kindle-shelf-mine', 'notes'])
    tab.check(page.evaluate('window.sawProgress') and not page.locator('.progress').is_visible(), '小窓から入れたときの進み具合は、小窓の上に出て、終わると消える')
    tab.check(before == after and len(covers) == 1 and sizes() == covers, '2 回目の取り込みで、記録は 1 つも変わらない', f'{before} → {after}')
    # 長さが後書きの ZIP は、読み方を本人に選んでもらう
    tab.go('record'); page.locator('.now input[type=range]').fill('20')
    seen = page.locator('.now-title').text_content()
    late, secret = kindle_zip(range(60), stream=True)
    page.evaluate('cuts.length = 0')
    tab.drop([('Kindle.zip', late)])
    page.get_by_text('この ZIP の読み方を選んでください').wait_for()
    tab.check(not [cut for cut in page.evaluate('cuts') if cut[0] < secret[1] and cut[1] > secret[0]], '後書きの ZIP でも、選ぶ前に認証情報へ触れない')
    tab.shot('tail', 0.3)
    page.get_by_text('末尾を確かめて読む').click()
    tab.toast('新着 5 冊を追加、既存 55 冊')
    tab.check(page.locator('.pos').text_content().endswith('/ 60') and page.locator('.now-title').text_content() == seen, '取り込みで本が増えても、3D で見ていた本のまま', seen)
    tab.go('study')
    tab.check(not [cut for cut in page.evaluate('cuts') if cut[0] < secret[1] and cut[1] > secret[0]], '後書きの ZIP を読んでも、認証情報へ触れない')
    # 切れた ZIP、名前の長さ（53）を書き換えた ZIP、関係のないファイル
    raw, secret = kindle_zip(range(55))
    at = raw.index(b'Kindle.Devices/Frustration') - 4
    wrong = [('Kindle.zip', raw[:at] + size.to_bytes(2, 'little') + raw[at + 2:]) for size in (49, 52, 73)]
    for name, body in (*wrong, ('Kindle.zip', raw[:len(raw) * 2 // 3]), ('Kindle.zip', b'not a zip'), ('memo.docx', b'x'), ('list.csv', b'\x00\x01\x02')):
        page.evaluate('cuts.length = 0')
        tab.drop([(name, body)])
        page.locator('.toast.error').last.wait_for()
        tab.check(not [cut for cut in page.evaluate('cuts') if cut[0] < secret[1] and cut[1] > secret[0]], '読めない ZIP でも、認証情報へ触れない')
        text = page.locator('.toast.error span').last.text_content()
        tab.check(len(text) > 12 and 'undefined' not in text, '読めないファイルを案内する', text)
        page.evaluate("document.querySelectorAll('.toast button').forEach((el) => el.click())")
    tab.check(number(tab) == 60, '失敗した取り込みで本は変わらない', str(number(tab)))
    # バックアップ → 消去 → 復元
    page.locator('.top .data').click()
    with page.expect_download() as saved: page.get_by_text('バックアップを書き出す').click()
    backup = Path(saved.value.path()).read_bytes()
    tab.check(SECRET.encode() not in backup and len(json.loads(backup)['books']) == 60, 'バックアップに 60 冊が入る')
    page.get_by_text('自分の本棚をすべて消す').click()
    tab.shot('data-ask', 0.3)
    page.get_by_text('すべて消す', exact=True).click()
    tab.toast('自分の本棚を消しました')
    tab.check(number(tab) == 112 and not tab.store(['kindle-shelf-mine', 'notes']), '消すとデモに戻る')
    tab.drop([('kindle-shelf.json', backup)])
    tab.toast('新着 60 冊を追加')
    plain = lambda notes: sorted(json.dumps(note, sort_keys=True) for note in notes)
    tab.check(plain(tab.store(['kindle-shelf-mine', 'notes'])) == plain(after) and sizes() == covers, 'バックアップから記録と表紙が元どおり戻る')
    open_book(tab, '架空の本 7')
    tab.check(page.locator('#detail-memo').input_value() == '二度目の取り込みでも残るメモ' and page.locator('#detail-pages').input_value() == '512', '復元した本に、メモとページ数がある')
    tab.shot('restored', 0.6)
    tab.close(); clear(tab)
    # 2 つのタブ
    other = tab.open()
    tab.check(int(re.match(r'\d+', other.locator('.count').text_content()).group()) == 60, '別のタブでも自分の本棚が開く')
    open_book(tab, '架空の本 9')
    page.locator('#detail-memo').fill('最初のタブで書いた')
    other.locator('.search input').fill('架空の本 9')
    other.locator('.study [aria-label^="架空の本 9、"]').first.click()
    other.locator('dialog .stars button').nth(2).click()
    tab.until(page, "document.querySelectorAll('dialog .stars .on').length === 3")
    tab.until(other, "document.querySelector('#detail-memo').value === '最初のタブで書いた'")
    note = [note for note in tab.store(['kindle-shelf-mine', 'notes']) if note.get('memo') == '最初のタブで書いた']
    tab.check(note and note[0].get('rating') == 3, '2 つのタブの記録が、どちらも残る', str(note))
    other.close()
    tab.close(); clear(tab)
    # デモへ戻す、自分の本棚へ戻る
    page.locator('.top .data').click()
    page.get_by_text('デモの本棚へ戻す').click(); page.get_by_text('デモに切り替える').click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚へ戻る').wait_for()
    tab.check(page.get_by_text('自分の本棚をすべて消す').count() == 0, 'デモを見ているあいだは、自分の本棚を消せない')
    page.get_by_text('自分の本棚へ戻る').click()
    tab.until(page, "document.querySelector('.count').textContent.includes('60')")
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    page.locator('.top .data').click()
    page.get_by_text('デモを最初の状態に戻す').click(); page.get_by_text('最初の状態に戻す', exact=True).click()
    tab.until(page, "!document.querySelector('dialog[open]')")
    tab.check(not [note for note in tab.store(['kindle-shelf-demo', 'notes']) if note.get('memo') == 'くじで出会った本'], 'デモが最初の状態に戻る')


@scene
def care(tab):
    """入力の途中・やり直し・行き来で、記録や見ていた場所を失わない"""
    page = tab.page
    focused = lambda: page.evaluate('document.activeElement.dataset.id')
    # 読めない数字と、ファイル選びの取り消し
    open_book(tab, '時計塔に四人いる')
    pages = page.locator('#detail-pages').input_value()
    page.locator('#detail-pages').press('End'); page.keyboard.type('-3'); page.keyboard.press('Tab')
    tab.toast('1 から 9999')
    tab.check(pages and page.locator('#detail-pages').input_value() == pages, '読めない数字では、ページ数を消さない', pages)
    page.locator('dialog input[type=file]').dispatch_event('cancel')
    tab.check(page.locator('dialog .detail-grid').is_visible(), 'ファイル選びをやめても、詳細は閉じない')
    # メモを書いてすぐ、ゆっくり棚のボタンを押す
    chip = page.locator('dialog .shelf-toggles button', has_text='積読消化中')
    was = chip.get_attribute('aria-pressed')
    page.locator('#detail-memo').fill('書いてすぐ棚へ')
    chip.hover(); page.mouse.down(); tab.rest(0.3); page.mouse.up()
    tab.until(page, "(was) => [...document.querySelectorAll('dialog .shelf-toggles button')].find((el) => el.textContent === '積読消化中').getAttribute('aria-pressed') !== was", arg=was)
    # ★を変えて閉じても、その本に戻る
    page.locator('dialog .fav').click(); tab.rest(0.3)
    tab.close()
    tab.check(page.locator(f'.study [data-id="{focused()}"][aria-label^="時計塔に四人いる"]').count() == 1, '直して閉じても、開いた本にキーボードの位置が戻る')
    # 欄に書いたまま Esc で閉じると、保存のあとで棚を並べ直す。それでも本に戻る
    book = focused()
    page.keyboard.press('Enter'); page.get_by_text('書誌と表紙を直す').click()
    page.locator('#detail-author').press('End'); page.keyboard.type(' 改'); page.keyboard.press('Escape')
    page.locator(f'.study [data-id="{book}"][aria-label*=" 改、"]').wait_for()
    tab.check(focused() == book, '並べ直したあとも、キーボードの位置は開いた本のまま')
    size = page.viewport_size
    page.set_viewport_size({**size, 'width': size['width'] - 60}); tab.rest(0.4)
    tab.check(focused() == book, '窓の大きさを変えても、キーボードの位置は同じ本のまま')
    page.set_viewport_size(size); tab.rest(0.3)
    clear(tab)
    if tab.view == 'pc':
        # マウスで開いて閉じたあと、離れた場所で大きさを変えても、開いた本へ引き戻さない
        page.locator('.study .spine').nth(3).click(); page.locator('dialog .close').click(); page.locator('dialog').wait_for(state='hidden')
        page.evaluate("document.querySelector('.study').scrollTop = 330"); tab.rest(0.2)
        top = "document.querySelector('.study').scrollTop"
        page.mouse.move(700, 600); page.keyboard.down('Control')
        for by in (-100, 100): page.mouse.wheel(0, by); tab.rest(0.3)
        page.keyboard.up('Control')
        tab.check(abs(page.evaluate(top) - 330) < 40 and not page.locator('.study :focus-visible').count() and page.locator('.tag').is_hidden(), '大きさを変えても、見ている場所と本の名札は変わらない', str([page.evaluate(top), page.locator('.study :focus-visible').count()]))
        page.evaluate(top + ' = 0')
    # 開いた本が絞り込みで消えても、Tab で棚に入れる
    for genre, sort in (('tech', 'title'), ('life', 'author'), ('all', 'pages')):
        tab.pick('ジャンル', genre); tab.pick('並べ替え', sort)
        tab.check(page.locator('.study [data-id][tabindex="0"]').count() >= 1, f'{genre} {sort}: キーボードで棚に入れる')
    tab.pick('並べ替え', 'added')
    # 3D と行き来しても、見ていた段のまま
    page.evaluate("document.querySelector('.study').scrollTop = 900"); tab.rest(0.2)
    place = page.evaluate("document.querySelector('.study').scrollTop")
    tab.go('record'); page.wait_for_selector('.now'); tab.go('study')
    tab.check(place > 300 and abs(page.evaluate("document.querySelector('.study').scrollTop") - place) < 2, '3D から戻っても、見ていた段のまま', str(place))
    # 絞り込みから外れた本の、次の本へ進む。メモは欄を出なくても残る
    tab.pick('読書ステータス', 'unread')
    tab.go('record')
    page.locator('.now input[type=range]').fill('21')
    follower = page.locator('.now-title').text_content()
    page.locator('.now input[type=range]').fill('20')
    page.locator('.now .set').click()
    page.locator('.liner textarea').fill('欄に入ったまま')
    tab.rest(0.9)
    tab.check(any(note.get('memo') == '欄に入ったまま' for note in tab.store(['kindle-shelf-demo', 'notes'])), 'ターンテーブルのメモは、欄に入ったままでも残る')
    page.locator('.liner .choices').get_by_text('読了', exact=True).click(); tab.rest(0.4)
    page.locator('.transport').get_by_text('次の盤').click()
    tab.check(page.locator('.liner h2').text_content() == follower, '読了にして絞り込みから外れても、次の本へ進む', follower)
    # 「次の本」はキーボードで続けて押せる
    after = page.locator('.transport').get_by_text('次の盤')
    after.focus(); first = page.locator('.liner h2').text_content(); page.keyboard.press('Enter'); second = page.locator('.liner h2').text_content(); page.keyboard.press('Enter')
    tab.check(len({first, second, page.locator('.liner h2').text_content()}) == 3, '「次の本」を Enter で続けて押せる')
    # 盤をのせたまま書斎で条件を変えて戻る。残る本なら、のせたまま新しい並びに。外れる本なら、棚に戻す
    playing = page.locator('.liner h2').text_content()
    tab.go('study'); tab.pick('並べ替え', 'title'); tab.go('record')
    tab.check(page.locator('.liner').is_visible() and page.locator('.liner h2').text_content() == playing, '書斎で並べ替えて戻っても、のせた盤はそのまま', playing)
    tab.go('study'); tab.pick('読書ステータス', 'done'); tab.go('record')
    tab.check(page.evaluate('document.body.dataset.mode') == 'shelf' and page.locator('.now-title').text_content() != playing, '書斎で絞り込んで外れた盤は、棚に戻す', playing)
    # 書いた直後に開き直しても、メモは残る
    page.locator('.now .set').click(); page.locator('.liner textarea').fill('書いてすぐ開き直す'); page.reload(); page.wait_for_selector('.record-view')
    tab.check(any(note.get('memo') == '書いてすぐ開き直す' for note in tab.store(['kindle-shelf-demo', 'notes'])), '書いた直後に開き直しても、メモは残る')
    tab.go('study'); tab.pick('並べ替え', 'added'); tab.pick('読書ステータス', 'unread'); tab.go('record'); page.locator('.now').wait_for()
    # 本棚を見ているあいだに並べ替えて記録を付けても、3D に戻ると同じ本を見ている
    seen = page.locator('.now-title').text_content()
    tab.go('study'); tab.pick('並べ替え', 'title')
    open_book(tab, page.locator('.study .spine').first.get_attribute('aria-label').split('、')[0]); page.locator('dialog .stars button').nth(2).click(); tab.rest(0.3); tab.close(); clear(tab)
    tab.go('record')
    tab.check(page.locator('.now-title').text_content() == seen, '並べ替えと評価のあとも、3D で見ていた本のまま', seen)
    tab.go('study'); tab.pick('並べ替え', 'added'); tab.pick('読書ステータス', 'all')
    # 棚の「N 冊を見る」は、数字のとおりに出す
    tab.pick('読書ステータス', 'reading')
    tab.tools(); page.get_by_label('カスタム棚を編集').click()
    show = page.locator('.shelf-list li').nth(1).get_by_text('冊を見る')
    promised = int(re.match(r'\d+', show.text_content()).group()); show.click()
    tab.check(number(tab) == promised, '「N 冊を見る」で N 冊が出る', f'{promised} / {number(tab)}')
    tab.pick('カスタム棚', '')
    if tab.touch:
        # 2 本指で広げる。1 回の動きで、最後まで大きくなり続ける
        page.evaluate("document.querySelector('.study').scrollTop = 0"); tab.rest(0.2)
        before = page.locator('.shelf-row').first.bounding_box()['height']
        session = tab.context.new_cdp_session(page)
        x, y = [n / 2 for n in VIEWS[tab.view]]
        touch = lambda kind, gap: session.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x - gap, 'y': y, 'id': 1}, {'x': x + gap, 'y': y, 'id': 2}]})
        touch('touchStart', 40)
        for gap in range(42, 62, 2): touch('touchMove', gap); tab.rest(0.03)
        touch('touchEnd', 0)
        grown = page.locator('.shelf-row').first.bounding_box()['height'] / before
        tab.check(grown > 1.3, '2 本指で広げた分だけ本が大きくなる', f'{grown:.2f} 倍')
        page.evaluate("localStorage.clear()"); tab.reload(); page.wait_for_selector('.now'); tab.go('study')
    else:
        # 右端の本の差し札が、細くつぶれない
        last = page.locator('.shelf-row').first.locator('.spine').last
        for _ in range(3): page.mouse.move(5, 500); last.hover(); tab.rest(0.1)
        box = page.locator('.tag').bounding_box()
        tab.check(box['width'] > 110 and box['height'] < 110 and box['x'] + box['width'] <= 1440, '右端の差し札も読める形で出る', str(box))
    # 決めた 3 画角のあいだにある幅でも、上の帯に収まる
    sizes = {'pc': [(1100, 800), (820, 1180), (744, 1133)], 'phone': [(360, 780), (344, 800), (320, 640)], 'wide': [(740, 360), (800, 1280)]}[tab.view]
    # Windows の画面用の書体は、かなが細い。iPhone や Android と同じ全角のかなで測る
    page.evaluate("document.documentElement.style.setProperty('--sans', 'Zen Kaku Gothic New')")
    for width, height in (*sizes, VIEWS[tab.view]):
        page.set_viewport_size({'width': width, 'height': height})
        for view in ('record', 'deck', 'study'):
            if view == 'deck': page.locator('.now .set').click(); page.locator('.liner').wait_for()
            else: tab.go(view)
            tab.shot(f'width-{width}-{view}', 0.9 if view == 'record' else 0.4)
            out = page.evaluate("""() => { const top = document.querySelector('.top').getBoundingClientRect(); return [...document.querySelectorAll('.top button, .top input')].filter((el) => el.checkVisibility()).filter((el) => { const box = el.getBoundingClientRect(); return box.right > innerWidth || box.bottom > top.bottom + 1 || box.width < 24; }).map((el) => el.className || el.type); }""")
            tab.check(not out, f'幅 {width} {view}: 上の帯に全部の操作が収まる', str(out))
            if view == 'deck': page.locator('.transport .eject').click(); page.locator('.now').wait_for(); continue
            tab.tools(); tab.rest(0.1)
            hid = page.evaluate("(() => { const box = document.querySelector('.tools'); return [...box.querySelectorAll('button, select')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > box.getBoundingClientRect().right + 1).map((el) => el.className || el.ariaLabel); })()")
            tab.check(not hid, f'幅 {width} {view}: 絞り込みの部品が横に切れない', str(hid)); tab.tools(False)
            tab.check(page.locator('.search input').evaluate('(el) => el.clientWidth') >= 60, f'幅 {width} {view}: 検索の欄に文字が入る')
            fits = page.locator('.search input').evaluate('''(el) => { const style = getComputedStyle(el); const pen = document.createElement('canvas').getContext('2d'); pen.font = style.font;
          const edges = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((sum, name) => sum + parseFloat(style[name]), 0);
          return Math.round(el.getBoundingClientRect().width - edges - pen.measureText(el.placeholder).width); }''')
            tab.check(fits >= 0, f'幅 {width} {view}: 検索の欄の案内が途中で切れない', str(fits))
        page.locator('.top .draw').click()
        page.locator('.gacha .choices').get_by_text('3 冊', exact=True).click(); page.locator('.gacha-go .primary').click(); tab.rest(1.6)
        page.locator('.card').first.get_by_role('button', name='棚に入れる').click()
        page.locator('.card .shelf-toggles').scroll_into_view_if_needed()
        tab.shot(f'width-{width}-draw', 0.3)
        out = page.evaluate("[...document.querySelectorAll('.card button')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)")
        tab.check(not out, f'幅 {width}: 札のボタンから文字がはみ出さない', str(out))
        tab.close()
    page.evaluate("document.documentElement.style.removeProperty('--sans')")
    if tab.view == 'wide':
        # 小さいスマホの横向き。縦向きの決まりと横向きの決まりが、両方当たる幅
        page.set_viewport_size({'width': 667, 'height': 375})
        open_book(tab, '時計塔に四人いる'); tab.shot('small-detail', 0.4)
        page.locator('dialog .detail-cover button').last.click(); page.locator('.liner').wait_for()
        tab.shot('small-turntable', 2)
        box = page.locator('.liner').bounding_box()
        tab.check(box['x'] < 40 and 260 < box['width'] < 360 and box['height'] > 220, '小さい横長でも、記録の欄は左側に高く出る', str(box))
        page.locator('.transport .eject').click(); tab.go('study'); clear(tab)
    if tab.touch:
        # 向きを変えると、横に流すかどうかの表示も付いてくる
        page.set_viewport_size({'width': 390, 'height': 844}); tab.rest(0.4)
        upright = page.locator('.only-study > .toggle').get_attribute('aria-pressed')
        page.set_viewport_size({'width': 844, 'height': 390}); tab.rest(0.4)
        tab.check([upright, page.locator('.only-study > .toggle').get_attribute('aria-pressed')] == ['true', 'false'], '向きを変えると「横に流す」の表示も変わる')
    page.set_viewport_size(dict(zip(('width', 'height'), VIEWS[tab.view])))


@scene
def lookup(tab):
    page = tab.page
    tab.check(not tab.asked, 'ここまでの外部通信は 0 件', str(tab.asked[:3]))
    open_book(tab, '霧笛が二度鳴れば')
    page.get_by_text('書誌と表紙を直す').click()
    ask = page.get_by_role('button', name='書誌を再検索')
    query = page.get_by_label('書名か ISBN')
    query.fill('見つからない本')
    ask.click()
    page.get_by_text('見つかりませんでした。').wait_for()
    tab.check(tab.asked and all('ci.nii.ac.jp' in url for url in tab.asked), '押したときだけ問い合わせる', str(tab.asked))
    page.locator('.seek').evaluate('(el) => el.scrollIntoView()')
    tab.shot('lookup-none')
    page.locator('#detail-query').fill('9784000000000')
    tab.cover = page.evaluate("""() => { const c = document.createElement('canvas'); c.width = 300; c.height = 430; const p = c.getContext('2d'); for (let i = 0; i < 400; i++) { p.fillStyle = `hsl(${i * 37} 60% 50%)`; p.fillRect((i * 53) % 300, (i * 91) % 430, 40, 40); } return c.toDataURL('image/jpeg').split(',')[1]; }""")
    tab.cover = base64.b64decode(tab.cover)
    ask.click()
    page.get_by_text('321 ページを使う').click()
    tab.toast('ページ数を 321 に')
    page.get_by_text('この表紙を使う').first.click()
    tab.toast('表紙を取り込みました')
    page.locator('.seek').evaluate('(el) => el.scrollIntoView()')
    tab.shot('lookup-found', 0.5)
    tab.check(page.locator('#detail-pages').input_value() == '321', '見つけたページ数が入る')
    tab.context.set_offline(True)
    count = len(tab.asked)
    ask.click()
    page.get_by_text('オフラインのため').wait_for()
    tab.check(len(tab.asked) == count, 'オフラインでは問い合わせない')
    tab.context.set_offline(False)
    tab.close(); clear(tab)
    tab.asked.clear()


@scene
def many(tab):
    page = tab.page
    raw, secret = kindle_zip(range(2000))
    start = time.time()
    tab.drop([('Kindle.zip', raw)])
    tab.toast('新着 2,000 冊を追加')
    took = time.time() - start
    tab.check(took < 15, '2,000 冊の取り込み', f'{took:.1f} 秒')
    nodes = page.evaluate("document.querySelectorAll('.study *').length")
    tab.check(nodes < 2500, '見えている分だけを DOM に置く', str(nodes))
    smooth = """(run) => new Promise((done) => { const gaps = []; let last = performance.now(); let n = 0; const el = document.querySelector('.study');
      const step = (now) => { gaps.push(now - last); last = now; el?.scrollBy(0, 90); if (++n < 90) requestAnimationFrame(step); else { gaps.sort((a, b) => a - b); done([gaps[45], gaps[85]].map(Math.round)); } }; requestAnimationFrame(step); })"""
    calm = page.evaluate(smooth.replace('scrollBy(0, 90)', 'scrollBy(0, 0)'))  # 何もしないときの間隔。ほかの案件で混んでいるかが分かる
    pace = page.evaluate(smooth)
    tab.shot('many', 0.4)
    start = time.time()
    page.locator('.search input').fill('本 19')
    found = number(tab)
    typed = page.evaluate("""() => { const box = document.querySelector('.search input'); const from = performance.now(); box.value = '架空'; box.dispatchEvent(new Event('input')); return Math.round(performance.now() - from); }""")
    tab.check(typed < 120, '2,000 冊の検索', f'{typed} ms')
    clear(tab)
    tab.tools(); page.get_by_text('続けて並べる', exact=True).click(); tab.tools(False)
    flat = page.evaluate(smooth)
    tab.tools(); page.get_by_text('ジャンル別', exact=True).click(); tab.tools(False)
    tab.go('record'); page.wait_for_selector('.now')
    paces = {}
    for mode in ('フロー', 'クレート', 'ウォール', 'リング'):
        page.locator('.modes').get_by_text(mode, exact=True).click()
        page.locator('.now input[type=range]').fill('1000')
        tab.rest(1.2)
        page.evaluate("document.querySelector('.now input[type=range]').value = 1012; document.querySelector('.now input[type=range]').dispatchEvent(new Event('input'))")
        paces[mode] = page.evaluate(smooth)[1]
    tab.shot('many-record', 0.6)
    print(f'  2,000 冊: 取り込み {took:.1f} 秒、要素 {nodes} 個、検索 {typed} ms、スクロールの間隔 中央 {pace[0]} ms・95% {pace[1]} ms（続けて並べる {flat[1]} ms）、3D の 95% {paces}、静止時 {calm}（{found} 冊）')
    tab.check(max(pace[1], flat[1], *paces.values()) < 60 + calm[1], '2,000 冊でも滑らか', f'{pace} {flat} {paces}（静止時 {calm}）')
    tab.go('study')
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")


@scene
def flat(tab):
    """WebGL が使えないブラウザ。平面の表示に切り替わり、エラーを出さない"""
    tab.start(['--disable-3d-apis'])
    page = tab.page
    tab.go('record')
    page.locator('.stage .flat').wait_for()
    tab.check('平面で表示' in page.locator('.flat .hint').text_content(), '3D が使えないことを伝える')
    page.locator('.now input[type=range]').fill('12')
    tab.shot('flat', 0.6)
    page.locator('.now .set').click()
    page.locator('.liner').wait_for()
    tab.shot('flat-turntable', 0.6)
    disc, label = (page.locator(f'.flat-disc{part}').evaluate('(el) => { const box = el.getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]; }') for part in ('', ' canvas'))
    tab.check(max(abs(a - b) for a, b in zip(disc, label)) < 2, '平面の盤でも、ラベルは盤の真ん中', f'{disc} {label}')
    page.locator('.transport .play').click(); page.locator('.liner .fav').click(); tab.toast('お気に入り')
    tab.check(page.locator('.flat.stopped').count() == 1, '平面の盤は、★を押しても止まったまま')
    page.locator('.transport .eject').click()
    tab.go('study')


def main():
    words = sys.argv[1:]
    views = [word for word in words if word in VIEWS] or list(VIEWS)
    scenes = [word for word in words if word in SCENES] or list(SCENES)
    site = ROOT / 'work' / 'site'  # 検証のあいだに作り直しても混ざらないよう、写しを配る
    shutil.rmtree(site, ignore_errors=True)
    shutil.copytree(ROOT / 'docs', site)
    server = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/kindle-shelf/'
    bad = 0
    for view in views:
        since = time.time()
        with chrome_lock(), sync_playwright() as play:
            print(f'{view}: ロックを {time.time() - since:.0f} 秒待った', flush=True)
            tab = Tab(play, base, view)
            try:
                if tab.problems: print('NG  起動', *tab.problems, sep='\n    ', flush=True)
                for name in scenes:
                    start, before = time.time(), len(tab.problems)
                    try:
                        SCENES[name](tab)
                    except Exception:
                        tab.problems.append('途中で止まった: ' + traceback.format_exc(limit=-3))
                        with contextlib.suppress(Exception): tab.page.screenshot(path=SHOTS / f'{view}-stopped-{name}.jpg', type='jpeg')
                        with contextlib.suppress(Exception): tab.start()
                    found = tab.problems[before:]
                    print(f"{'NG' if found else 'ok'}  {view} {name} {time.time() - start:.1f}s", *found, sep='\n    ' if found else ' ', flush=True)
                if tab.asked: tab.problems.append(f'押していないのに外部へ通信した: {tab.asked[:3]}')
                bad += len(tab.problems)
                print(f'{view}: 確認 {tab.checks} 件、問題 {len(tab.problems)} 件', flush=True)
            finally:
                tab.browser.close()
    server.shutdown()
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
