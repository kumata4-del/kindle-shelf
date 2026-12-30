"""実 Chrome での通し検証。docs/ の写しを配り、共有ロックを取って 1 画角ずつ動かす。

  python -X utf8 tests/browser.py                全部（撮った画面は work/shots/）
  python -X utf8 tests/browser.py pc study data   画角と場面を選ぶ
"""
import base64, contextlib, ctypes, functools, http.server, io, json, msvcrt, os, re, shutil, sys, threading, time, traceback, zipfile
from pathlib import Path
from urllib.parse import quote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'work' / 'shots'
LOCK = ROOT.parent / '.chrome_webgl.lock'
VIEWS = {'pc': (1440, 900), 'phone': (390, 844), 'wide': (844, 390)}
SECRET = 'imaginary-home,never-read-this-line'


@contextlib.contextmanager
def chrome_lock():
    """ほかの案件と同じ 1 バイトのロック。空きを見に行くのを繰り返すと、待ち行列に並ぶ案件に先を越され続けるので、同じ列に並んで待つ"""
    fd = os.open(LOCK, os.O_RDWR | os.O_CREAT)
    late = threading.Timer(2400, lambda: (print('Chrome の共有ロックを 40 分待っても取れませんでした', flush=True), os._exit(1)))
    late.daemon = True; late.start()
    try:
        # 2=占有。空くまで戻らない
        if not ctypes.windll.kernel32.LockFileEx(ctypes.c_void_p(msvcrt.get_osfhandle(fd)), 2, 0, 1, 0, (ctypes.c_void_p * 4)()): raise ctypes.WinError()
        late.cancel()
        yield
    finally:
        os.close(fd)  # 閉じれば、ロックも外れる


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # 分割した書体をまとめて取りに来ても断らない


class Quiet(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.replace('/kindle-shelf/', '/', 1))

    def log_message(self, *_):
        pass


# --- 合成の Kindle.zip。値はすべて架空
def kindle_zip(numbers, stream=False, shelf=()):
    """shelf は、番号の順の (書名, 売り場の名前, 著者)。著者は省ける。無ければ「架空の本 n」と、5 つの売り場"""
    asin, title = (lambda n: f'B0TEST{n:04}'), (lambda n: shelf[n][0] if shelf else f'架空の本 {n}')
    author = lambda n: shelf[n][2] if shelf and len(shelf[n]) > 2 else f'架空 太郎{n % 7}'
    genres = ['Mystery, Thriller & Suspense', 'Business & Economics', '料理・グルメ', 'Science Fiction & Fantasy', 'Comics & Graphic Novels']
    index = lambda name: f'Kindle.UnifiedLibraryIndex/datasets/Kindle.UnifiedLibraryIndex.{name}/Kindle.UnifiedLibraryIndex.{name}.csv'
    entries = [(f'Digital.Content.Ownership/Digital.Content.Ownership.{n}.json', json.dumps({
        'rights': [{'rightType': 'Download', 'origin': {'originType': 'Purchase'}, 'rightStatus': 'Active', 'acquiredDate': f'20{10 + n % 15}-0{1 + n % 9}-1{n % 10}T00:00:00Z'}],
        'resource': {'resourceType': 'KindleEBook', 'ASIN': asin(n), 'Product Name': title(n)}})) for n in numbers]
    entries.insert(len(entries) // 2, ('Kindle.Devices/Frustration Free Setup Credentials.csv', ('ssid,password\n' + SECRET + '\n') * 9))
    entries += [
        (index('CustomerAuthorNameRelationship'), 'Product Name,ASIN,Author Name\r\n' + '\r\n'.join(f'{title(n)},{asin(n)},{author(n)}' for n in numbers)),
        (index('CustomerGenres'), 'Product Name,ASIN,Genre\n' + '\n'.join(f'{title(n)},{asin(n)},"{shelf[n][1] if shelf else genres[n % 5]}"' for n in numbers)),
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
    if '/ncid/BA00000491' in url: return 'application/json', json.dumps({'@graph': [{'dc:title': [{'@value': '架空の庭'}], 'dc:subject': ['NDC9:491.6']}]}).encode()
    if quote('架空の庭') in url: return 'application/json', json.dumps({'@graph': [{'items': [{'@id': 'https://ci.nii.ac.jp/ncid/BA00000491', 'title': '架空の庭'}]}]}).encode()
    if '/ncid/' in url: return 'application/json', json.dumps({'@graph': [{'dc:title': [{'@value': '架空の書誌'}], 'dc:creator': '架空太郎著', 'dc:publisher': ['架空書房'], 'dc:date': '2020', 'dcterms:extent': '321p', 'dcterms:hasPart': [{'@id': 'urn:isbn:9784000000000'}]}]}).encode()
    if 'ci.nii.ac.jp' in url:
        if '%E8%A6%8B%E3%81%A4%E3%81%8B%E3%82%89%E3%81%AA%E3%81%84' in url: return 'application/json', json.dumps({'@graph': [{'items': []}]}).encode()
        return 'application/json', json.dumps({'@graph': [{'items': [{'@id': 'https://ci.nii.ac.jp/ncid/BA00000000', 'title': '架空の書誌', 'dc:creator': '架空 太郎', 'dc:publisher': ['架空書房'], 'dc:date': '2020'}]}]}).encode()
    if 'ssl-images-amazon.com' in url:
        found = cover(re.search(r'/P/([A-Z0-9]+)', url)[1]) if callable(cover) else cover
        return ('image/jpeg', found) if found else ('image/gif', PIXEL)
    if 'covers.openlibrary.org' in url: return 'image/gif', PIXEL
    if re.fullmatch(r'https://read\.amazon\.co\.jp/\?asin=B0TEST\d{4}', url): return 'text/html', b'<title>reader</title>'
    return None


AUDIT = r"""() => {
  const problems = [];
  const root = document.querySelector('dialog[open]') ?? document.body;
  for (const el of document.querySelectorAll('dialog:not([open])')) if (el.checkVisibility()) problems.push('閉じた小窓が見えている');
  if (document.documentElement.scrollWidth > innerWidth + 1) problems.push(`画面が横に ${document.documentElement.scrollWidth - innerWidth}px あふれている`);
  const name = (el) => `${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className}「${(el.textContent || el.value || '').trim().slice(0, 18)}」`;
  const scrolls = (style) => /auto|scroll|hidden|clip/.test(style.overflowX + style.overflowY);
  // 祖先に切り取られたあとの、実際に見えている範囲。3D の棚のページは、上の帯の裏へ流れていく
  const bar = document.querySelector('.top').getBoundingClientRect().bottom;
  const seen = (box, el) => {
    let [l, t, r, b] = [Math.max(0, box.left), Math.max(el.closest('.halls') ? bar : 0, box.top), Math.min(innerWidth, box.right), Math.min(innerHeight, box.bottom)];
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
  const boxes = [...root.querySelectorAll('button:not(.spine, .face, .card-front, .flat-jacket, .toast button), a.button, select, input:not([type=file]), textarea')]
    .filter((el) => el.checkVisibility({ visibilityProperty: true })).flatMap((el) => { const part = seen(el.getBoundingClientRect(), el); return part && front(part, el) ? [{ el, ...part }] : []; });
  const cross = (list, what) => {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [a, b] = [list[i], list[j]];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if ([a, b].some(({ el }) => el.closest('.cover-chip')) && [a, b].some(({ el }) => el.closest('.study'))) continue; // 棚は、浮いた札の下を流れる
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
        self.cover = None  # Amazon の画像のまね。番号を渡すと画像を返す関数か、どの本にも返す画像
        self.cut = False   # 外部の回線だけを切る
        self.play = play
        self.browser = None
        self.start(args)

    def start(self, args=(), touch=None):
        """touch=True なら、指の使えるノート PC のつもりで開く"""
        if self.browser: self.browser.close()
        width, height = VIEWS[self.view]
        mobile = self.view != 'pc'
        self.touch = mobile if touch is None else touch
        # 中ボタンで開いたタブは、下の route が付く前に読み込みを始める。検証サーバーのほかは、名前を引けなくして外へ出さない
        self.browser = self.play.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', *args])
        self.context = self.browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1 if self.view == 'pc' else 2, has_touch=self.touch, is_mobile=mobile, locale='ja-JP', accept_downloads=True)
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
        if self.cut: return route.abort()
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


FLOW = '.hall[data-layout=flow] '
SCENES = {}
OWN = {'data', 'lookup', 'covers', 'crates', 'many', 'spines'}  # 自分の本棚を開くか、再検索を押す場面。ほかは外部通信 0 件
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
    tab.go('record'); page.wait_for_selector('.halls')
    tab.check(int(page.locator(FLOW + 'input[type=range]').get_attribute('max')) == here - 1, '3D にも同じ本だけが並ぶ')
    tab.shot('search-record', 2)
    box.fill('どこにもない書名')
    page.locator(FLOW + '.none-here').wait_for()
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
    tab.go('record'); page.wait_for_selector('.halls')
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
    page.locator('.eject').click()
    tab.go('study')


def swipe(tab, at, dx, dy, steps=8, pace=0.012, during=lambda: None, then=None):
    """指で払う。縦に流すか、棚が受けるかは、ブラウザが touch-action を見て決める。then=離さずに、続けて曲げて動かす量"""
    cdp = tab.context.new_cdp_session(tab.page)
    touch = lambda kind, *points: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in points]})
    touch('touchStart', at)
    for x, y, (go_x, go_y) in [(*at, (dx, dy))] + ([(at[0] + dx, at[1] + dy, then)] if then else []):
        for step in range(1, steps + 1): touch('touchMove', (x + go_x * step / steps, y + go_y * step / steps)); tab.rest(pace); during()
    touch('touchEnd')
    cdp.detach()


COLUMNS = {'pc': (6, 2), 'phone': (3, 3), 'wide': (5, 1)}  # ウォールの、画面に並ぶ列と段
box_at = lambda page: page.locator('.crates button').evaluate_all("(all) => all.findIndex((el) => el.getAttribute('aria-pressed') === 'true')")  # 正面の箱の番号
HALLS = [('flow', 'フロー'), ('crate', 'クレート'), ('wall', 'ウォール'), ('ring', 'リング')]

@scene
def record(tab):
    """4 つの魅せ方が縦に並ぶ 1 ページ"""
    page = tab.page
    # はじめて開いたときは、夜の 3D の棚のいちばん上
    page.evaluate('localStorage.clear()'); tab.reload(); page.wait_for_selector('.halls')
    tab.check(page.evaluate("[document.body.dataset.view, document.documentElement.dataset.theme].join()") == 'record,night', '最初の画面は、夜の 3D の棚')
    tab.check(page.evaluate("[...document.querySelectorAll('.hall')].map((el) => el.dataset.layout).join()") == 'flow,crate,wall,ring', '1 ページに、フロー・クレート・ウォール・リングの順で並ぶ')
    tab.go('study'); tab.reload(); page.wait_for_selector('.spine')
    tab.check(page.locator('.record-view').count() == 0, '書斎を選んでおけば、次も書斎で開く')
    tab.go('record'); page.wait_for_selector('.halls')
    if tab.view == 'pc': print('  GPU:', page.evaluate("(() => { const gl = document.createElement('canvas').getContext('webgl2'); const info = gl?.getExtension('WEBGL_debug_renderer_info'); return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'なし'; })()"))
    roll = lambda: page.evaluate("Math.round(document.querySelector('.halls').scrollTop)")
    hall = lambda id: page.locator(f'.hall[data-layout={id}]')
    slider = lambda id: hall(id).locator('input[type=range]')
    width, height = VIEWS[tab.view]
    aligned = lambda id: abs(hall(id).bounding_box()['y'] - (0 if id == 'flow' else page.locator('.top').bounding_box()['height'])) < 2
    tab.rest(1.5)

    # 絵の真ん中で縦に回しても払っても、ページが流れる。選んでいる本は変わらない（クレートの束は先頭の本なので、奥へ押す指はページのもの）
    before, stuck = roll(), 0
    end = page.evaluate("(() => { const el = document.querySelector('.halls'); return el.scrollHeight - el.clientHeight; })()")
    at = (width * 0.5, height * 0.42)
    page.mouse.move(*at)
    for _ in range(60):
        if tab.touch: swipe(tab, at, 0, -150); tab.rest(0.25)
        else: page.mouse.wheel(0, 120); tab.rest(0.05)
        now = roll()
        stuck += now <= before and now < end - 1
        before = now
        if now >= end - 1: break
    tab.check(before >= end - 1 and not stuck, '縦に流すと、4 つの棚を止まらずに通り抜けて、いちばん下に着く', f'{before} / {end}、止まった回数 {stuck}')
    tab.check([slider(id).input_value() for id, _ in HALLS] == ['0'] * 4, '縦に流しても、選んでいる本は変わらない')
    if tab.touch:
        # 目盛りは親指の届く所にある。その上から縦に払えばページが流れ、横に払えば本を選ぶ
        dial = slider('ring').bounding_box()
        on = (dial['x'] + dial['width'] / 2, dial['y'] + dial['height'] / 2)
        swipe(tab, on, 0, 150); tab.rest(0.4)
        tab.check(roll() < before and slider('ring').input_value() == '0', '目盛りの上から縦に流しても、本は変わらない', f"{before} → {roll()}、{slider('ring').input_value()}")
        tab.rest(1)  # 惰性が残ったまま下端へ飛ばすと、残りのぶんだけ戻される
        page.evaluate("document.querySelector('.halls').scrollTo(0, 1e6)"); tab.rest(0.4)
        swipe(tab, on, 100, 0); tab.rest(0.4)
        tab.check(int(slider('ring').input_value()) > 60 and roll() == before, '目盛りを横に払うと、本を選べる', slider('ring').input_value())
        slider('ring').fill('0'); tab.rest(0.4)

    for i, (id, name) in enumerate(HALLS):
        page.locator('.hall').filter(visible=True).first.wait_for()
        page.keyboard.press(str(i + 1)); tab.rest(0.9)
        tab.check(aligned(id), f'{name}: 数字キーで、その棚が画面にそろう', str(hall(id).bounding_box()))
        slider(id).fill(str(20 + i * 9))
        tab.shot(f'record-{i + 1}', 1.6)
        box = hall(id).locator('canvas').first.bounding_box()
        top = max(box['y'], page.locator('.top').bounding_box()['height'])
        # 何も写っていない画面は、PNG にすると極端に小さい
        size = len(page.screenshot(clip={'x': 0, 'y': top, 'width': width * 0.5, 'height': (height - top) * 0.5}))
        tab.check(size > 30000, f'{name}: 何か写っている', f'{size} バイト')
        # 横に払うと本が送られ、ページは縦に動かない。クレートだけは、隣のジャンルの箱へ
        seen = lambda: page.locator('.crates [aria-pressed=true]').text_content() if id == 'crate' else slider(id).input_value()
        was, stay = seen(), roll()
        middle = (width * (0.32 if tab.view == 'wide' else 0.5), top + (height - top) * 0.3)
        if tab.touch: swipe(tab, middle, -150, 0)
        else:
            page.mouse.move(*middle); page.mouse.down()
            for step in range(1, 7): page.mouse.move(middle[0] - step * 26, middle[1]); tab.rest(0.02)
            page.mouse.up()
        tab.check(seen() != was and roll() == stay, f'{name}: 横に払うと棚が送られ、ページは動かない', f'{was} → {seen()}、{stay} → {roll()}')
        if not tab.touch:
            was = seen(); page.mouse.wheel(120, 0); tab.rest(0.3)
            tab.check(seen() != was and roll() == stay, f'{name}: 横のホイールでも送られる', f'{was} → {seen()}')
        tab.rest(0.5)
        if id == 'crate': page.locator('.crates').get_by_text('すべて').click()
    # 4 つとも描き終えたら、描き続けない
    page.mouse.move(2, 2); tab.rest(1.5)
    page.evaluate("() => { window.frames_ = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { frames_++; return raf(f); }; }")
    tab.rest(0.6)
    tab.check(page.evaluate('frames_') <= 3, '止まった棚は描き続けない', str(page.evaluate('frames_')))
    if tab.view == 'pc':
        for theme in ('wood', 'nordic'):
            tab.pick('書斎のテーマ', theme)
            for i in (1, 2, 3, 4):
                page.keyboard.press(str(i)); tab.shot(f'record-{theme}-{i}', 1)
        tab.pick('書斎のテーマ', 'night')
    page.evaluate('document.activeElement.blur()')

    # 縦のキーはページを、左右のキーは本を動かす。クレートの札は、クレートの中だけの選択
    page.keyboard.press('1'); tab.rest(0.9)
    page.keyboard.press('PageDown'); tab.rest(0.7)
    tab.check(roll() > height * 0.4, 'PageDown でページが流れる', str(roll()))
    hall('flow').locator('.modes').get_by_text('クレート', exact=True).evaluate('(el) => el.click()'); tab.rest(1)
    tab.check(aligned('crate'), '下の並びの名前を押すと、その棚へ流れる')
    crate = '.hall[data-layout=crate] '
    slider('crate').fill('30')
    whole, others = page.locator(crate + '.pos').text_content(), slider('flow').get_attribute('max')
    page.locator('.crates').get_by_text('ミステリー').click()
    tab.check(page.locator(crate + '.pos').text_content().endswith('/ 11'), '札を押すと、その箱の本だけになる', page.locator(crate + '.pos').text_content())
    tab.check(slider('flow').get_attribute('max') == others and number(tab) == 112, 'クレートの箱を替えても、ほかの棚はそのまま')
    page.keyboard.press('Shift+ArrowLeft')
    tab.check(page.locator('.crates [aria-pressed=true]').text_content().replace('\u200b', '') == '小説・文学', 'Shift＋左右のキーで隣の箱へ移る')
    tab.shot('record-crate', 1)
    page.locator('.crates').get_by_text('すべて').click()
    tab.check(page.locator(crate + '.pos').text_content() == whole, '元の箱に戻ると、見ていた場所のまま', whole)
    page.keyboard.press('1'); tab.rest(1)

    # 並べ替えると先頭から。★だけなら、見ている本も棚もそのまま
    page.locator('.open-tools').click(); tab.shot('record-tools', 0.4)
    gap = page.evaluate("document.querySelector('.tools').getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom")
    tab.check(0 <= gap < 4, '3D でも、絞り込みは上の帯のすぐ下に開く', f'{gap}px')
    page.locator('.tools').get_by_label('並べ替え', exact=True).select_option('author')
    tab.check(slider('flow').input_value() == '0', '並べ替えると、棚の先頭から見せる', slider('flow').input_value())
    page.locator('.tools').get_by_label('並べ替え', exact=True).select_option('added')
    page.locator('.search input').click()
    tab.check(not page.locator('.tools').is_visible(), '小窓の外を押すと、絞り込みが閉じる')
    page.locator('.open-tools').click(); page.keyboard.press('Escape')
    tab.check(not page.locator('.tools').is_visible(), 'Esc で絞り込みが閉じる')
    slider('flow').fill('30'); page.evaluate('document.activeElement.blur()')
    for told in ('お気に入りに入れました', 'お気に入りから外しました'):
        page.keyboard.press('f'); tab.toast(told)
    tab.check(slider('flow').input_value() == '30', '★を押しても、見ている本のまま', slider('flow').input_value())
    page.keyboard.press('Tab'); page.evaluate('document.activeElement.blur()'); page.keyboard.press('/')
    tab.check(page.evaluate("document.activeElement.type") == 'search', '/ で検索の欄へ移る')
    page.keyboard.press('Escape')
    page.keyboard.press('1'); tab.rest(0.9)  # Tab で、ページが次の棚まで流れている
    was = int(slider('flow').input_value())
    page.keyboard.press('ArrowRight')
    tab.check(int(slider('flow').input_value()) == was + 1, '矢印キーで送られる')

    # どの棚からでも盤をのせられて、同じ棚へ戻る
    for i, (id, name) in enumerate(HALLS):
        page.keyboard.press(str(i + 1)); tab.rest(0.8)
        title = page.locator(f'.hall[data-layout={id}] .now-title').text_content()
        page.keyboard.press('Enter')
        page.locator('.liner').wait_for()
        tab.check(page.locator('.liner h2').text_content() == title, f'{name}: 選んだ本が載る')
        tab.rest(0.4)
        page.keyboard.press('Escape'); page.locator(f'.hall[data-layout={id}] .set').wait_for()
        tab.check(aligned(id), f'{name}: 取り出すと、同じ棚へ戻る')
    # 前の棚のボタンにフォーカスが残っていても、Enter は、いま見ている棚の本をのせる
    page.keyboard.press('1'); tab.rest(0.9); hall('flow').locator('.set').focus()
    page.evaluate("document.querySelector('.halls').scrollTop = document.querySelectorAll('.hall')[3].offsetTop"); tab.rest(0.4)
    page.keyboard.press('Enter'); page.locator('.liner').wait_for(); tab.rest(0.4)
    page.keyboard.press('Escape'); hall('ring').locator('.set').wait_for()
    tab.check(aligned('ring'), '見えなくなったボタンは、Enter で押されない')
    # 半分だけ見えている棚から出した盤も、画面にそろった棚へ戻る
    page.evaluate("document.querySelector('.halls').scrollTop = document.querySelectorAll('.hall')[2].offsetTop - innerHeight * .62"); tab.rest(0.4)
    hall('wall').locator('canvas').click(position={'x': width * 0.55, 'y': 110}); page.locator('.liner').wait_for(); tab.rest(1)
    page.keyboard.press('Escape'); hall('wall').locator('.set').wait_for()
    tab.check(aligned('wall'), '半分だけ見えていた棚は、戻ったときに画面にそろう')
    tab.shot('record-back', 2.6)
    tab.go('study')


@scene
def player(tab):
    """プレーヤー: 5 機種、読書タイマー、BGM"""
    page = tab.page
    page.evaluate('localStorage.clear()')
    # 時計だけを進められるようにし、鳴っている音の大きさを量る
    page.context.add_init_script("""
      { const now = Date.now; let skew = 0; Date.now = () => now() + skew; window.skip_ = (minutes) => { skew += minutes * 60000; };
        const connect = AudioNode.prototype.connect; const ears = new WeakMap();
        AudioNode.prototype.connect = function (to, ...rest) {
          if (to instanceof AudioDestinationNode && to.context instanceof AudioContext) {
            if (!ears.has(to.context)) ears.set(to.context, new AnalyserNode(to.context, { fftSize: 32768 }));
            const ear = window.ear_ = ears.get(to.context); connect.call(this, ear);
          }
          return connect.call(this, to, ...rest);
        };
        window.loud_ = () => { if (!window.ear_) return 0; const wave = new Float32Array(ear_.fftSize); ear_.getFloatTimeDomainData(wave); return Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length); }; }
    """)
    page.reload(); page.wait_for_selector('.halls'); tab.rest(1)
    flow = page.locator(FLOW + 'input[type=range]')
    flow.fill('30')
    title = page.locator(FLOW + '.now-title').text_content()
    page.locator(FLOW + '.set').click()
    page.locator('.liner').wait_for()
    tab.shot('turntable-start', 0.9)
    tab.shot('turntable', 3)
    tab.check(page.locator('.liner h2').text_content() == title, '選んだ本が載る')
    page.locator('.liner textarea').fill('針を落として読んだ')
    page.locator('.keys').get_by_text('次の盤').click()
    tab.check(page.locator('.liner h2').text_content() != title, '次の本に載せ替える')
    page.locator('.keys').get_by_text('前の盤').click()
    tab.until(page, "document.querySelector('.liner textarea').value === '針を落として読んだ'")

    # 25 分の片面。針が下りてから時計が動き、時間のとおりに内周へ進む
    clock = lambda: page.locator('.clock').text_content()
    tab.until(page, "/残り 24:5/.test(document.querySelector('.clock').textContent)")
    minutes = lambda: page.evaluate("""() => new Promise((done) => { const open = indexedDB.open('kindle-shelf-demo'); open.onsuccess = () => { const all = open.result.transaction('notes').objectStore('notes').getAll(); all.onsuccess = () => { open.result.close(); done(all.result.reduce((sum, row) => sum + ((row.note ?? row).minutes ?? 0), 0)); }; }; })""")
    tab.check(minutes() == 0, '1 分たつまでは、読書時間を足さない', str(minutes()))
    page.evaluate('skip_(12.5)'); tab.shot('side-half', 1.6)
    tab.check(re.match(r'残り 12:[0-2]', clock()) and minutes() == 12, '半分の所で、12 分が記録に足されている', f'{clock()} {minutes()}')
    tab.until(page, 'loud_() > 0.002')
    print('  BGM の大きさ:', round(page.evaluate('loud_()'), 4))
    page.locator('.tune').click(); tab.shot('tuner', 0.3, tab.view == 'pc')
    volume = page.locator('.tuner').get_by_label('BGM の音量')
    volume.focus(); page.keyboard.press('ArrowRight')
    tab.check(volume.input_value() == '65' and page.locator('.liner h2').text_content() == title, '音量のつまみの矢印キーで、盤は替わらない', volume.input_value())
    page.locator('.tuner').get_by_text('BGM を流す').click(); tab.rest(3)
    tab.check(page.evaluate('loud_()') < 0.0005, 'BGM を切ると、無音のタイマーになる', str(page.evaluate('loud_()')))
    tab.check(re.match(r'残り 12:', clock()), 'BGM を切っても、時計は動いている', clock())
    page.locator('.tuner').get_by_text('BGM を流す').click(); page.locator('.tune').click()
    page.keyboard.press('Space'); tab.rest(1.2)
    held = clock(); page.evaluate('skip_(30)'); tab.rest(1.3)
    tab.check(clock() == held and minutes() == 12, '一時停止のあいだは、時計も記録も進まない', f'{held} → {clock()}')
    page.evaluate("() => { window.frames_ = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { frames_++; return raf(f); }; }")
    for _ in range(14):  # 盤は、ラベルが正面を向くまで、最長 6 秒かけて止まる
        page.evaluate('frames_ = 0'); tab.rest(0.5)
        if page.evaluate('frames_') <= 3: break
    tab.check(page.evaluate('frames_') <= 3, '止めたら描き続けない', str(page.evaluate('frames_')))
    page.keyboard.press('Space'); tab.rest(1.5)
    page.evaluate('skip_(12)'); tab.shot('side-late', 1.3)
    page.locator('.tune').click()  # 開いたままでも、案内に重ならない
    page.evaluate('skip_(1)')
    page.locator('.side-end').wait_for()
    tab.check(minutes() == 25 and '累計は 25 分です' in page.locator('.side-end').text_content(), '内周に着くと、25 分が記録に残る', f"{minutes()} {page.locator('.side-end').text_content()}")
    tab.check('再生' in page.locator('.play').text_content(), '針が上がって、ひとりでに止まる')
    tab.check(not page.locator('.tuner').is_visible(), 'BGM の小窓は、案内に場所を譲る')
    tab.shot('side-end', 1.4, tab.view != 'phone')
    tab.rest(1.5)
    tab.check(page.evaluate('loud_()') < 0.0005, '止まったあとは静か', str(page.evaluate('loud_()')))
    page.locator('.side-end').get_by_text('一言メモを残す').click()
    tab.check(page.evaluate("document.activeElement.matches('.liner textarea')") and not page.locator('.side-end').is_visible(), '「一言メモを残す」で、メモの欄へ移る')
    page.keyboard.press('End'); page.keyboard.type('。25 分'); page.evaluate('document.activeElement.blur()')
    # 書斎のタブを 2 回押して戻っても、時計は続きから動く
    page.keyboard.press('Space'); tab.until(page, "/残り 24:5/.test(document.querySelector('.clock').textContent)")
    tab.go('study'); page.locator('.views [data-view=study]').click(); tab.go('record'); held = clock(); tab.rest(2.2)
    tab.check(clock() != held, '書斎へ寄り道しても、時計が止まったままにならない', f'{held} → {clock()}')
    page.keyboard.press('Space'); tab.rest(0.3)
    # 45 分に替えると、外周から始め直す。途中で取り出しても、読んだ分は残る
    page.locator('.side-row').get_by_text('45分').click(); page.keyboard.press('Space')
    tab.until(page, "/残り 44:5/.test(document.querySelector('.clock').textContent)")
    page.evaluate('skip_(3.2)'); tab.rest(1.3)
    page.keyboard.press('Escape'); page.locator('.halls').wait_for(); tab.rest(0.5)
    tab.check(minutes() == 28, '途中で取り出しても、読んだ 3 分が足される', str(minutes()))
    tab.reload(); page.wait_for_selector('.halls'); tab.rest(0.5)
    tab.check(minutes() == 28, '開き直しても、読書時間が残る', str(minutes()))
    page.locator(FLOW + 'input[type=range]').fill('30'); page.locator(FLOW + '.set').click(); page.locator('.liner').wait_for(); tab.rest(3.2)
    tab.check('28 分' in page.locator('.liner').text_content(), 'ノートにも累計が出る', page.locator('.liner .facts').first.text_content())

    if tab.view == 'pc':
        page.locator('.top .light').click(); tab.shot('turntable-light', 0.8)
        page.locator('.top .light').click(); tab.rest(0.4)
    # 5 機種。押しても数字キーでも替わる
    tab.check(page.locator('.decks button').count() == 5, 'プレーヤーは 5 機種')
    page.evaluate('skip_(22)')
    for i, kind in enumerate(('silver', 'halo', 'astral', 'skeleton', 'walnut')):
        if i % 2: page.keyboard.press(str((i + 1) % 5 + 1))
        else: page.locator(f'.decks [data-deck={kind}]').click()
        tab.until(page, '(kind) => document.querySelector(`.decks [data-deck=${kind}]`).getAttribute("aria-pressed") === "true"', arg=kind)
        tab.shot(f'deck-{kind}', 1.1)
    # 金色のボタンは「Kindle で読む」だけ。デモの本では案内を出し、どこも開かない
    gold = page.locator('.liner .primary')
    tab.check(gold.count() == 1 and gold.text_content() == 'Kindle で読む' and gold.is_visible() and not page.locator('.liner a[href]').count(), 'ライナーノーツの金色のボタンは「Kindle で読む」', str(gold.all_text_contents()))
    playing = page.locator('.liner h2').text_content(); gold.click(); tab.toast('デモ本のため Kindle は開きません'); tab.shot('turntable-demo-kindle')
    tab.check(len(tab.context.pages) == 1 and not tab.asked and not page.locator('dialog[open]').count(), 'デモの本では、何も開かず、通信もしない', str(tab.asked[:3]))
    more = page.locator('.liner .more'); more.scroll_into_view_if_needed(); tab.shot('turntable-more', 0.3)
    more.click(); page.locator('dialog .detail-grid').wait_for()
    tab.check(page.locator('dialog .book-title').text_content() == playing and page.locator('dialog').get_by_text('書誌と表紙を直す').is_visible(), '「本の詳細・手直し」で、のせている本の詳細が開く')
    read = page.locator('dialog .read-time')
    tab.check(read.is_visible() and re.search(r'累計読書時間 (28|5\d) 分', read.text_content()), '詳細にも、累計の読書時間が出る', read.text_content())
    tab.close()
    page.keyboard.press('Escape')
    page.locator(FLOW + '.set').wait_for()
    tab.start()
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
    tab.go('record'); page.locator(FLOW + 'input[type=range]').fill('20')
    seen = page.locator(FLOW + '.now-title').text_content()
    late, secret = kindle_zip(range(60), stream=True)
    page.evaluate('cuts.length = 0')
    tab.drop([('Kindle.zip', late)])
    page.get_by_text('この ZIP の読み方を選んでください').wait_for()
    tab.check(not [cut for cut in page.evaluate('cuts') if cut[0] < secret[1] and cut[1] > secret[0]], '後書きの ZIP でも、選ぶ前に認証情報へ触れない')
    tab.shot('tail', 0.3)
    page.get_by_text('末尾を確かめて読む').click()
    tab.toast('新着 5 冊を追加、既存 55 冊')
    tab.check(page.locator(FLOW + '.pos').text_content().endswith('/ 60') and page.locator(FLOW + '.now-title').text_content() == seen, '取り込みで本が増えても、3D で見ていた本のまま', seen)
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
    tab.go('record'); page.wait_for_selector('.halls'); tab.go('study')
    tab.check(place > 300 and abs(page.evaluate("document.querySelector('.study').scrollTop") - place) < 2, '3D から戻っても、見ていた段のまま', str(place))
    # 絞り込みから外れた本の、次の本へ進む。メモは欄を出なくても残る
    tab.pick('読書ステータス', 'unread')
    tab.go('record')
    page.locator(FLOW + 'input[type=range]').fill('21')
    follower = page.locator(FLOW + '.now-title').text_content()
    page.locator(FLOW + 'input[type=range]').fill('20')
    page.locator(FLOW + '.set').click()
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
    tab.check(page.evaluate('document.body.dataset.mode') == 'shelf' and page.locator(FLOW + '.now-title').text_content() != playing, '書斎で絞り込んで外れた盤は、棚に戻す', playing)
    # 書いた直後に開き直しても、メモは残る
    page.locator(FLOW + '.set').click(); page.locator('.liner textarea').fill('書いてすぐ開き直す'); page.reload(); page.wait_for_selector('.record-view')
    tab.check(any(note.get('memo') == '書いてすぐ開き直す' for note in tab.store(['kindle-shelf-demo', 'notes'])), '書いた直後に開き直しても、メモは残る')
    tab.go('study'); tab.pick('並べ替え', 'added'); tab.pick('読書ステータス', 'unread'); tab.go('record'); page.locator('.halls').wait_for()
    # 本棚を見ているあいだに並べ替えて記録を付けても、3D に戻ると同じ本を見ている
    seen = page.locator(FLOW + '.now-title').text_content()
    tab.go('study'); tab.pick('並べ替え', 'title')
    open_book(tab, page.locator('.study .spine').first.get_attribute('aria-label').split('、')[0]); page.locator('dialog .stars button').nth(2).click(); tab.rest(0.3); tab.close(); clear(tab)
    tab.go('record')
    tab.check(page.locator(FLOW + '.now-title').text_content() == seen, '並べ替えと評価のあとも、3D で見ていた本のまま', seen)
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
        page.evaluate("localStorage.clear()"); tab.reload(); page.wait_for_selector('.halls'); tab.go('study')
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
            if view == 'deck': page.locator(FLOW + '.set').click(); page.locator('.liner').wait_for()
            else: tab.go(view)
            tab.shot(f'width-{width}-{view}', 0.9 if view == 'record' else 0.4)
            out = page.evaluate("""() => { const top = document.querySelector('.top').getBoundingClientRect(); return [...document.querySelectorAll('.top button, .top input')].filter((el) => el.checkVisibility()).filter((el) => { const box = el.getBoundingClientRect(); return box.right > innerWidth || box.bottom > top.bottom + 1 || box.width < 24; }).map((el) => el.className || el.type); }""")
            tab.check(not out, f'幅 {width} {view}: 上の帯に全部の操作が収まる', str(out))
            if view == 'deck': page.locator('.eject').click(); page.locator('.halls').wait_for(); continue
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
        tab.close(); clear(tab); tab.go('record'); page.locator(FLOW + '.set').click(); page.locator('.liner').wait_for()
        tab.shot('small-turntable', 2)
        box = page.locator('.liner').bounding_box()
        tab.check(box['x'] < 40 and 260 < box['width'] < 360 and box['height'] > 220, '小さい横長でも、記録の欄は左側に高く出る', str(box))
        page.locator('.eject').click(); tab.go('study'); clear(tab)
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
    open_book(tab, '霧笛が二度鳴れば'); page.get_by_text('書誌と表紙を直す').click()
    tab.check(page.get_by_role('button', name='書誌を再検索').count() == 0, 'デモの本には、外部へ聞くボタンを出さない')
    tab.close(); clear(tab)
    page.locator('.top .data').click(); page.locator('.data-sheet').get_by_text('取得しない', exact=True).click(); tab.close()
    tab.drop([('Kindle.zip', kindle_zip(range(3))[0])]); tab.toast('新着 3 冊を追加')
    tab.check(not tab.asked, '表紙の自動取得を切っておけば、取り込んでも通信しない', str(tab.asked[:3]))
    open_book(tab, '架空の本 1')
    page.get_by_text('書誌と表紙を直す').click()
    page.get_by_label('書名', exact=True).fill('架空の本 1 改訂版'); page.keyboard.press('Tab')
    tab.until(page, "document.querySelector('#detail-query').value === '架空の本 1 改訂版'")  # 書名を直すと、調べる言葉も付いてくる
    ask = page.get_by_role('button', name='書誌を再検索')
    query = page.get_by_label('書名か ISBN')
    query.fill('見つからない本')
    ask.click()
    page.get_by_text('見つかりませんでした。').wait_for()
    tab.check(tab.asked and all('ci.nii.ac.jp' in url or '/images/P/B0TEST0001.' in url for url in tab.asked), '押したときだけ問い合わせる', str(tab.asked))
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
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    page.locator('.top .data').click(); page.locator('.data-sheet').get_by_text('自動で取得する', exact=True).click(); tab.close()


@scene
def many(tab):
    page = tab.page
    tab.cover = real_covers(page, 1)[0]  # 表紙を集めながらでも滑らかなことを見る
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
    tab.go('record'); page.wait_for_selector('.halls')
    paces = {}
    for i, (id, name) in enumerate(HALLS):
        page.keyboard.press(str(i + 1)); tab.rest(0.9)
        slider = page.locator(f'.hall[data-layout={id}] input[type=range]')
        slider.fill('1000'); tab.rest(0.7)
        slider.evaluate("(el) => { el.value = 1012; el.dispatchEvent(new Event('input')); }")
        paces[name] = page.evaluate(smooth)[1]
    # 4 つの棚を、はじめから終わりまで縦に流す
    page.keyboard.press('1'); tab.rest(1)
    paces['縦に流す'] = page.evaluate(smooth.replace('.study', '.halls').replace('scrollBy(0, 90)', 'scrollBy(0, 40)'))[1]
    tab.shot('many-record', 0.6)
    print(f'  2,000 冊: 取り込み {took:.1f} 秒、要素 {nodes} 個、検索 {typed} ms、スクロールの間隔 中央 {pace[0]} ms・95% {pace[1]} ms（続けて並べる {flat[1]} ms）、3D の 95% {paces}、静止時 {calm}（{found} 冊）')
    tab.check(max(pace[1], flat[1], *paces.values()) < 60 + calm[1], '2,000 冊でも滑らか', f'{pace} {flat} {paces}（静止時 {calm}）')
    tab.go('study')
    # 表紙のフォルダを一括で落とす。1 枚は 45 KB ほど
    took = page.evaluate("""async (raw) => {
      const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)), data = new DataTransfer();
      for (let n = 0; n < 1800; n++) data.items.add(new File([bytes, new Uint8Array(Math.max(0, 45000 - bytes.length))], `B0TEST${String(n).padStart(4, 0)}.jpg`));
      const from = performance.now(); document.body.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
      while (![...document.querySelectorAll('.toast')].some((el) => el.textContent.includes('1,800 冊に表紙を反映'))) { if (performance.now() - from > 30000) return -1; await new Promise((done) => setTimeout(done, 20)); }
      return Math.round(performance.now() - from); }""", base64.b64encode(tab.cover).decode())
    print(f'  1,800 枚の表紙フォルダ: {took} ms')
    tab.check(0 < took < 6000, '1,800 枚の表紙フォルダがまとめて付く', f'{took} ms')
    # 背の色を拾っている最中と、拾い終えたあとの滑らかさ
    start, busy = time.time(), page.evaluate(smooth)
    for _ in range(300):
        if len(tab.store(['kindle-shelf-mine', 'looks'])) >= 1800: break
        tab.rest(0.2)
    took, real = time.time() - start, page.evaluate("(() => { const all = [...document.querySelectorAll('.study .spine')]; return [all.filter((el) => el.classList.contains('real')).length, all.length]; })()")
    page.evaluate("document.querySelector('.study').scrollTop = 0"); after = page.evaluate(smooth)
    print(f'  1,800 冊の背の色: {took:.1f} 秒、拾う最中の 95% {busy[1]} ms、拾ったあとの 95% {after[1]} ms、画面の背 {real}')
    tab.check(took < 60 and real[0] > real[1] * 0.8 and max(busy[1], after[1]) < 60 + calm[1], '背の色を拾うあいだも、拾ったあとも滑らか', f'{took:.1f} 秒 {busy} {after} {real}')
    tab.shot('many-covers', 0.6)
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    tab.rest(0.5); tab.cover = None


@scene
def flat(tab):
    """WebGL が使えないブラウザ。平面の表示に切り替わり、エラーを出さない"""
    tab.start(['--disable-3d-apis'])
    page = tab.page
    tab.go('record')
    page.locator(FLOW + '.flat').wait_for()
    tab.check('平面で表示' in page.locator('.halls > .hint').text_content(), '3D が使えないことを伝える')
    for i, (id, name) in enumerate(HALLS):
        page.keyboard.press(str(i + 1)); tab.rest(0.8)
        page.locator(f'.hall[data-layout={id}] input[type=range]').fill('12')
        tab.check(page.locator(f'.hall[data-layout={id}] .flat-jacket').count() >= 5, f'{name}: 平面でもジャケットが並ぶ')
        tab.shot(f'flat-{i + 1}', 0.4)
        # 選んでいるジャケットをマウスで引く。クレートは、縦に引くとめくれ、横に引くと隣の箱へ移る。ウォールは、画面に並ぶ列のぶんだけ動く。引き始めたジャケットを押したことにはならない
        cols, rows = COLUMNS[tab.view]
        for dx, dy, want, box in [(0, 40, 13, 0), (70, 0, 0, 1), (-70, 0, 13, 0)] if id == 'crate' else [(70, 0, 12 + cols * rows if id == 'wall' else 13, 0)]:
            x, y = page.locator(f'.hall[data-layout={id}] .flat-jacket').evaluate_all("(all) => { const box = all.find((el) => +el.style.getPropertyValue('--far') === 0).getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]; }")
            page.mouse.move(x + dx / 2, y - dy / 2); page.mouse.down(); page.mouse.move(x - dx / 2, y + dy / 2, steps=4); page.mouse.up(); tab.rest(0.8)
            got = (page.locator(f'.hall[data-layout={id}] input[type=range]').input_value(), box_at(page), page.locator('body[data-mode=shelf]').count())
            tab.check(got == (str(want), box, 1), f'{name}: 平面をマウスで左に {dx}、下に {dy} 引くと、{box} 番目の箱の {want + 1} 冊目になる', str(got))
    page.keyboard.press('1'); tab.rest(0.8)
    page.locator(FLOW + '.set').click()
    page.locator('.liner').wait_for()
    tab.shot('flat-turntable', 0.6)
    disc, label = (page.locator(f'.flat-disc{part}').evaluate('(el) => { const box = el.getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]; }') for part in ('', ' canvas'))
    tab.check(max(abs(a - b) for a, b in zip(disc, label)) < 2, '平面の盤でも、ラベルは盤の真ん中', f'{disc} {label}')
    page.locator('.play').click(); page.locator('.liner .fav').click(); tab.toast('お気に入り')
    tab.check(page.locator('.flat.stopped').count() == 1, '平面の盤は、★を押しても止まったまま')
    page.locator('.side-row').get_by_text('45分').click(); tab.rest(1.6)
    tab.check(page.locator('.clock').text_content() == '残り 45:00', '止めたまま長さを替えても、時計は動き出さない', page.locator('.clock').text_content())
    page.locator('.eject').click()
    # 空のプレーヤーが棚をふさがない。となりのジャケットを押せて、絵の上でもページが流れる
    was = page.locator(FLOW + '.now-title').text_content()
    beside = page.locator(FLOW + '.flat-jacket').nth(3); beside.click(position={'x': beside.bounding_box()['width'] * 0.85, 'y': 40}); tab.rest(0.4)
    tab.check(page.locator(FLOW + '.now-title').text_content() != was or page.locator('.liner').is_visible(), '平面のジャケットを押せる')
    page.keyboard.press('Escape'); tab.rest(0.5)
    middle = (VIEWS[tab.view][0] / 2, VIEWS[tab.view][1] * 0.4)
    if tab.touch: swipe(tab, middle, 0, -150)
    else: page.mouse.move(*middle); page.mouse.wheel(0, 240)
    tab.rest(0.5)
    tab.check(page.evaluate("document.querySelector('.halls').scrollTop") > 60, '平面の棚の上でも、ページが縦に流れる')
    tab.start()  # 次の場面のために、3D の使えるブラウザに戻す


@scene
def columns(tab):
    """ウォールの列。スマホ縦で 3、横持ちで 5、パソコンで 6。端の列が切れず、重ならない"""
    cols, rows = COLUMNS[tab.view]
    width, height = VIEWS[tab.view]
    wall = '.hall[data-layout=wall] '
    for name, args in (('3D', ()), ('平面', ('--disable-3d-apis',))):
        tab.start(args)
        page = tab.page
        tab.go('record'); tab.rest(1)
        chip = page.locator('.cover-chip').get_by_label('案内を閉じる')
        if chip.is_visible(): chip.click()
        page.keyboard.press('3'); tab.rest(1.6)
        slider = page.locator(wall + 'input[type=range]')
        top, foot = max(page.locator(wall).bounding_box()['y'], page.locator('.top').bounding_box()['height']), page.locator(wall + '.now').bounding_box()['y']
        if name == '3D':
            # 指した 1 枚が選ばれるので、列と段の数だけ指して回る
            got = []
            for i in range(cols * rows):
                page.mouse.move(width * (i // rows + 0.5) / cols, top + (foot - top) * (i % rows + 0.55) / rows); tab.rest(0.45); got.append(int(slider.input_value()))
            tab.check(got == list(range(cols * rows)), f'{name} のウォール: {cols} 列 {rows} 段が、画面の幅に等しく並ぶ', str(got))
            page.mouse.move(2, 2)
        for book in (0, 40, 111):
            slider.fill(str(book)); page.evaluate('document.activeElement.blur()'); tab.shot(f'{name}-wall-{book}', 1.6)
            if name == '3D': continue
            boxes = page.locator(wall + '.flat-jacket').evaluate_all("(all) => all.map((el) => { const box = el.getBoundingClientRect(); return [box.left, box.top, box.right, box.bottom]; })")
            sign = page.locator(wall + '.hall-name').bounding_box()
            middles = {round((left + right) / 2 / (width / cols) - 0.5, 1) for left, _, right, _ in boxes}
            clash = [(a, b) for k, a in enumerate(boxes + [[sign['x'], sign['y'], sign['x'] + 90, sign['y'] + 20]]) for b in boxes[:k] if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]]
            tab.check(middles == set(range(cols)) and len(boxes) <= cols * rows and not clash, f'{name}のウォール: {cols} 列が重ならずに並ぶ（{book + 1} 冊目）', f'{sorted(middles)} {len(boxes)} 枚 {clash}')
            tab.check(all(left >= 0 and right <= width and over >= top - 1 and under <= foot + 1 for left, over, right, under in boxes), f'{name}のウォール: ジャケットが画面と区画からはみ出さない（{book + 1} 冊目）', f'{top}〜{foot} {boxes}')
        if tab.view == 'phone':  # 低い画面でも 3 列のままで、見出しに掛からない
            page.set_viewport_size({'width': 360, 'height': 640}); page.keyboard.press('3'); slider.fill('0'); page.evaluate('document.activeElement.blur()'); tab.shot(f'{name}-wall-short', 1.6)
            under = page.locator(wall + '.hall-name').evaluate('(el) => el.getBoundingClientRect().bottom')
            if name == '平面':
                tops = page.locator(wall + '.flat-jacket').evaluate_all('(all) => all.map((el) => el.getBoundingClientRect()).map(({ left, top }) => [Math.round(left / 60), top])')
                tab.check(len({left for left, _ in tops}) == 3 and min(over for _, over in tops) >= under, '平面のウォール: 低い画面でも 3 列で、見出しに掛からない', f'{under} {tops}')
                tab.tools(); tab.rest(0.3)
                on = page.locator('.tools').evaluate("(el) => { const box = el.getBoundingClientRect(), jacket = document.querySelector('.hall[data-layout=wall] .flat-jacket').getBoundingClientRect(); return [box.bottom - jacket.top, !!document.elementFromPoint(jacket.left + 20, Math.min(box.bottom, jacket.bottom) - 3).closest('.tools')]; }")
                tab.check(on[0] > 6 and on[1], '平面のウォール: 開いた絞り込みの上に、選んだジャケットが出てこない', str(on)); tab.tools(False)
        if tab.view == 'wide':  # iPhone の横持ちの切り欠き。端の列が隠れない
            tab.context.new_cdp_session(page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'left': 59, 'right': 59, 'bottom': 21}})
            page.set_viewport_size({'width': 852, 'height': 393}); page.keyboard.press('3'); slider.fill('0'); page.evaluate('document.activeElement.blur()'); tab.shot(f'{name}-wall-notch', 1.6)
            if name == '平面':
                sides = page.locator(wall + '.flat-jacket').evaluate_all('(all) => all.map((el) => el.getBoundingClientRect()).map(({ left, right }) => [left, right])')
                tab.check(len(sides) in (4, 5) and min(left for left, _ in sides) >= 59 and max(right for _, right in sides) <= 852 - 59, '平面のウォール: 切り欠きのある画面では、その内側に 4〜5 列が収まる', str(sides))
    tab.start()


def flips(tab, name):
    """クレートの指。束の上の縦の動きは本をめくり、どこからでも横に払えば隣の箱へ移り、束の外の縦の動きはページのもの"""
    page, crate = tab.page, '.hall[data-layout=crate] '
    width, height = VIEWS[tab.view]
    slider = page.locator(crate + 'input[type=range]')
    roll = lambda: page.evaluate("Math.round(document.querySelector('.halls').scrollTop)")
    now = lambda: int(slider.input_value())
    front = lambda: page.locator('.crates [aria-pressed=true]').text_content()
    title = lambda: page.locator(crate + '.now-title').text_content()
    state = lambda: (now(), roll(), front(), title(), page.evaluate('flips_'))
    box_of = lambda part: page.locator(crate + part).bounding_box()
    def at_crate(book=40):
        page.evaluate('document.activeElement.blur()'); page.keyboard.press('2'); tab.rest(0.9)  # そろう前に fill すると、ページの流れが途中で止まる
        if now() != book: slider.fill(str(book)); page.evaluate('document.activeElement.blur()'); tab.rest(0.6)
    page.locator(FLOW + '.title-box').click(); at_crate()  # 1 回触れておくと、音を出せるようになる
    hall, foot = box_of(''), box_of('.now')['y']
    y = (hall['y'] + foot) / 2
    middle = (width / 2, y)  # いちばん前のジャケットの上
    fast = {'steps': 3, 'pace': 0.004}
    buttons = lambda id: page.locator(f'.hall[data-layout={id}] button:not(.flat-jacket, .crates *)').evaluate_all("(all) => all.map((el) => el.getAttribute('aria-label') || el.textContent)")
    tab.check(buttons('crate') == buttons('flow') and page.get_by_text('縦でめくる').count() == 0, f'{name}: めくり方を替えるボタンは無い。ほかの棚と同じボタンだけが並ぶ', str(buttons('crate')))
    tab.shot(f'{name}-flip', 0.3)

    def turned(what, want, dx, dy, start=middle, **how):
        """払って、枚数・書名・箱・ページの位置・音を、払う前と比べる。want は枚数か、その幅"""
        low, high = want if isinstance(want, tuple) else (want, want)
        was = state(); swipe(tab, start, dx, dy, **how); tab.rest(1); is_ = state()
        moved, rang = is_[0] - was[0], is_[4] - was[4]
        ok = low <= moved <= high and is_[1:3] == was[1:3] and (is_[3] != was[3]) == bool(moved) and 1 <= rang <= abs(moved) + 1 if moved else low <= 0 <= high and is_[1:4] == was[1:4] and rang == 0
        tab.check(ok, f'{name}: {what}と {want} 枚', f'{was} → {is_}')
    def slid(what, want, dx, dy, start=middle, **how):
        """横に払って、箱がいくつ動いたかを見る。want が 0 なら何も変わらない。どちらでも、めくる音はせず、ページは動かず、何も押されない"""
        box, was = box_at(page), state(); swipe(tab, start, dx, dy, **how); tab.rest(1.2); is_ = state()
        ok = box_at(page) - box == want and (is_[1], is_[4]) == (was[1], was[4]) and (want or is_ == was) and page.locator('body[data-mode=shelf]').count() == 1
        tab.check(ok, f'{name}: {what}と、箱が {want} 動く', f'{box} → {box_at(page)}、{was} → {is_}')
    turned('手前へ短く払う', 1, 0, 36, steps=4)
    turned('奥へ短く払う', -1, 0, -36, steps=4)
    reach = min(180, (foot - hall['y']) * 0.7)
    top, low = (middle[0], y - reach / 2), (middle[0], y + (15 if tab.view == 'wide' else reach / 2))  # 横持ちでは、束のすぐ下に札がある
    long = round((reach - 7) / 60)
    turned('手前へゆっくり長く引く', (long - 1, long + 1), 10, reach, top, steps=20, pace=0.06)
    turned('奥へゆっくり長く押す', (-long - 1, 1 - long), -10, -reach, low, steps=20, pace=0.06)
    turned('手前へ速く払う', (long + 2, 15), 4, reach, top, **fast)
    turned('奥へ速く払う', (-15, -long - 2), 4, -reach, low, **fast)
    # 指に付いて、途中の本を飛ばさず、1 回の指で画面の外まで何枚でも
    at_crate(); seen, spots = [], []
    def look():
        seen.append(now())
        if name == '平面': spots.append(page.locator(crate + '.flat-jacket').evaluate_all("(all) => Math.min(...all.map((el) => +el.style.getPropertyValue('--far')))"))
    far = height - top[1] - 4
    swipe(tab, top, 0, far, steps=round(far / 12), pace=0.05, during=look); tab.rest(1)
    many = round((far - 7) / 60)
    tab.check(seen == sorted(seen) and set(seen) == set(range(40, seen[-1] + 1)) and abs(now() - 40 - many) <= 1 and many >= 3, f'{name}: 引き続けると、1 枚ずつ続けて {many} 枚ほどめくれる', f'{seen} → {now()}')
    if spots: tab.check(len({round(far_, 2) for far_ in spots}) > 6, f'{name}: めくっている途中の 1 枚が、指に付いて動く', str(spots))
    # 滑り終わる前に続けて払っても、払ったぶんだけめくれる。滑っている束は、触れると止まる
    at_crate(); stay = roll()
    for _ in range(5): swipe(tab, middle, 0, 36, steps=4); tab.rest(0.08)
    tab.rest(1); tab.check((now(), roll()) == (45, stay), f'{name}: 短く 5 回続けて払うと 5 枚', f'{now()}、{stay} → {roll()}')
    at_crate(); swipe(tab, top, 0, reach, **fast); page.touchscreen.tap(*middle); tab.rest(1)
    tab.check(page.locator('body[data-mode=shelf]').count() == 1 and now() > 40, f'{name}: 滑っている束を止めた指では、盤がのらない', str(now()))
    # 横に払うと、隣の箱へ。左へ払えば右隣、右へ払えば左隣。1 回で 1 箱、先頭と末尾で止まる
    at_crate()
    across = width * 0.45
    slid('先頭の箱を右へ払う', 0, across, 4, (width * 0.3, y))
    for what, dx, dy, x, how in (('軽く', 40, 0, 0, {'steps': 4}), ('長く速く', across, 4, 0.2, fast), ('束の上から', width * 0.4, 0, 0, {}), ('端から端までゆっくり', width * 0.8, 10, 0.4, {'steps': 20, 'pace': 0.02}), ('横に近い斜めに', 100, 85, 0, {}), ('画面の端から', width * 0.3, 0, 0.48, {})):
        slid(f'{what}左へ払う', 1, -dx, dy, (width * (0.5 + x), y), **how)
        slid(f'{what}右へ払う', -1, dx, -dy, (width * (0.5 - x), y), **how)
    over = (width * 0.6, box_of('.hall-name')['y'] + 16)
    slid('絵の上の端を左へ払う', 1, -across, 3, over); slid('絵の上の端を右へ払う', -1, across, -3, (width * 0.4, over[1]))
    slid('ゆっくり少しだけ左へ動かす', 0, -32, 0, steps=8, pace=0.08)
    slid('左へ払いかけて戻す', 0, -across * 0.6, 0, then=(across * 0.6, 0))
    slid('書名の上を左へ払う', 0, -120, 0, (width * 0.4, box_of('.title-box')['y'] + 30))
    tab.check(now() == 40, f'{name}: 箱を行き来しても、見ていた本のまま', str(now()))
    # 向きは動き始めで決まり、離すまで替わらない
    slid('左へ払ってから下へ曲げる', 1, -across * 0.6, 0, then=(0, 90)); slid('右へ払ってから上へ曲げる', -1, across * 0.6, 0, then=(0, -90))
    turned('手前へ引いてから左へ曲げる', (1, 2), 0, 66, then=(-across, 0)); turned('奥へ押してから右へ曲げる', (-2, -1), 0, -66, then=(across, 0))
    # 指を置いているあいだ、箱が付いてくる
    trail, pitch = [], page.locator(crate + '.flat-row').evaluate('(el) => el.clientWidth') if name == '平面' else float(page.locator('.crates').evaluate("(el) => el.style.getPropertyValue('--pitch')")[:-2])
    def follow():
        trail.append(page.locator(crate + '.flat-row').evaluate('(el) => el.style.translate') if name == '平面' else page.screenshot(clip={'x': 0, 'y': y - 40, 'width': width, 'height': 80}))
        if len(trail) == 5: page.screenshot(path=SHOTS / f'{tab.view}-{name}-slide.jpg', type='jpeg', quality=88)
    swipe(tab, middle, -pitch * 0.7, 0, steps=6, pace=0.04, during=follow); tab.rest(1.2)
    tab.check(len(set(trail)) >= 5 and box_at(page) == 1, f'{name}: 横に動かしているあいだ、箱が指に付いてくる', f'{len(set(trail))} とおり')
    page.locator('.crates button').last.evaluate('(el) => el.click()'); tab.rest(1.2)
    end = box_at(page)
    slid('末尾の箱を左へ払う', 0, -across, 4, (width * 0.7, y)); slid('末尾の箱を右へ払う', -1, across, 4, (width * 0.3, y))
    tab.check(end == page.locator('.crates button').count() - 1, f'{name}: 末尾の箱まで見た', str(end))
    page.locator('.crates').get_by_text('すべて').evaluate('(el) => el.click()'); tab.rest(1.2)

    # 束の外の縦の指は、ページのもの。どこから始めても、選んでいる本は変わらない
    name_box, strip, chosen = box_of('.hall-name'), page.locator('.crates').bounding_box(), page.locator('.crates [aria-pressed=true]').bounding_box()
    spots = {'見出し': (name_box['x'] + 40, name_box['y'] + 14), '左の余白': (6, y), '右の余白': (width - 6, y), '札': (chosen['x'] + chosen['width'] / 2, chosen['y'] + 14), '札の列の端': (width - 12, strip['y'] + strip['height'] / 2),
             '書名': (box_of('.title-box')['x'] + 40, box_of('.title-box')['y'] + 20), 'ボタン': (box_of('.set')['x'] + 40, box_of('.set')['y'] + 20), 'いちばん下': (width / 2, height - 14)}
    if tab.view != 'phone': spots |= {'左の箱': (width * 0.25, y), '右の箱': (width * 0.75, y)}
    if box_of('.dial'): spots['目盛り'] = (box_of('.dial')['x'] + 60, box_of('.dial')['y'] + 12)
    for what, (x, at) in spots.items():
        was = state(); swipe(tab, (x, at), 0, -80 if at > 130 else 60); tab.rest(0.6); is_ = state()
        tab.check(abs(is_[1] - was[1]) > 30 and is_[0] == was[0] and is_[2:] == was[2:], f'{name}: {what}から縦に払うと、ページが流れて本は変わらない', f'{was} → {is_}')
        tab.check(page.locator('body[data-mode=shelf]').count() == 1, f'{name}: {what}は、払っただけでは押されない')
        at_crate()
    # クレートで行き止まりにならない。指を置く所を変えずに、上からも下からも通り抜けられる
    far_end = page.evaluate("(() => { const el = document.querySelector('.halls'); return el.scrollHeight - el.clientHeight; })()")
    for what, x in (('左の余白', 10), ('右の余白', width - 10), ('束の真ん中', width / 2)):
        spot = (x, y)  # 真ん中でも、続けて払っていれば、流れてきた束に指が当たっただけではめくれない
        for way, goal in ((-1, far_end), (1, 0)):
            page.evaluate('(to) => document.querySelector(".halls").scrollTo({ top: to, behavior: "instant" })', 0 if way < 0 else far_end); tab.rest(0.3)
            was = now()
            for _ in range(40):
                swipe(tab, (spot[0], spot[1] if way < 0 else min(spot[1], height - 170)), 0, way * 130, steps=5, pace=0.008); tab.rest(0.12)
                if abs(roll() - goal) < 3: break
            tab.check(abs(roll() - goal) < 3 and now() == was, f'{name}: {what}を払い続けると、クレートを{"下" if way < 0 else "上"}へ通り抜ける', f'{roll()} / {goal}、{was} → {now()}')
    # 端では止まる。端から先へ引く指は、ページを流す
    last = int(slider.get_attribute('max'))
    for at, way in ((0, -1), (last, 1)):
        at_crate(at); was = state(); swipe(tab, middle, 0, way * 90); tab.rest(0.6)
        tab.check(now() == at and abs(roll() - was[1]) > 30, f'{name}: {"先頭" if way < 0 else "末尾"}から先へ引くと、本は動かずページが流れる', f'{was} → {state()}')
        at_crate(at); turned(f'{"先頭" if way < 0 else "末尾"}から戻る向きへ短く払う', -way, 0, -way * 36, steps=4)
        at_crate(at - way * 2); turned(f'{"先頭" if way < 0 else "末尾"}の 2 枚手前で速く払う', way * 2, 0, way * reach, **fast)  # 末尾の近くでは奥の本が減り、top は束の外になる

    # 盤をのせて、詳細を開いて閉じても、続きからめくれる
    at_crate(); turned('手前へ短く払う', 1, 0, 36, steps=4)
    on = title(); page.locator(crate + '.set').tap(); page.locator('.liner').wait_for(); tab.rest(2.5)
    tab.check(page.locator('.liner h2').text_content() == on, f'{name}: めくって選んだ本が、ライナーノーツとプレーヤーに出る')
    page.locator('.liner .more').tap(); page.locator('dialog[open]').wait_for(); page.keyboard.press('Escape'); tab.rest(0.4)
    page.locator('.eject').tap(); tab.rest(1)  # 盤が棚へ戻る途中でも
    turned('盤を戻したあとに手前へ短く払う', 1, 0, 36, steps=4)
    # 押す操作と、矢印のボタン・キーは前のまま
    was = now()
    page.keyboard.press('ArrowRight'); tab.rest(0.5)
    tab.check(now() == was + 1, f'{name}: 矢印キーで 1 枚進む', f'{was} → {now()}')
    page.locator('.crates').get_by_text('すべて').evaluate("(el) => el.nextSibling.click()"); tab.rest(1)
    tab.check(front() != 'すべて' and now() == 0, f'{name}: 札を押すと、箱が替わる', front())
    slid('替えた箱を左へ払う', 1, -100, 0); slid('その箱を右へ払う', -1, 100, 0)
    turned('替えた箱で手前へ短く払う', 1, 0, 36, steps=4)
    box_ = front()
    if name == '3D':
        pitch = float(page.locator('.crates').evaluate("(el) => el.style.getPropertyValue('--pitch')")[:-2])
        page.touchscreen.tap(min(width - 8, width / 2 + pitch), hall['y'] + (foot - hall['y']) * 0.6); tab.rest(1.2)
        tab.check(front() not in ('すべて', box_), f'{name}: 横に見えている箱を押すと、その箱へ移る', f'{box_} → {front()}')
    page.locator('.crates').get_by_text('すべて').evaluate('(el) => el.click()'); tab.rest(1.2)
    if tab.view == 'phone':
        was, tabs = now(), page.locator('.crates'); left = tabs.evaluate('(el) => el.scrollLeft')
        swipe(tab, (width * 0.8, strip['y'] + 22), -200, 0, **fast); tab.rest(0.6)
        tab.check(now() == was and front() == 'すべて' and tabs.evaluate('(el) => el.scrollLeft') > left + 50, f'{name}: 札の列を勢いよく流しても、本はめくれない', f'{was} → {now()}')
    on = title(); page.touchscreen.tap(*middle); tab.rest(0.4)
    tab.check(page.locator('body[data-mode=deck]').count() == 1 and page.locator('.liner h2').text_content() == on, f'{name}: いちばん前のジャケットを押すと、プレーヤーにのる')
    page.locator('.eject').wait_for(); tab.rest(2); page.locator('.eject').tap(); tab.rest(2.5)


@scene
def flip(tab):
    """クレートの束を、指でめくる。3D でも平面でも同じ。広い画面は、指の使えるノート PC のつもりで確かめる"""
    count = """() => { window.flips_ = 0; const make = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { flips_++; return make.call(this); }; }"""
    for name, args in (('3D', ()), ('平面', ('--disable-3d-apis',))):
        tab.start(args, touch=True); tab.page.evaluate(count)
        tab.go('record'); tab.rest(1.5)
        chip = tab.page.locator('.cover-chip').get_by_label('案内を閉じる')
        if chip.is_visible(): chip.tap()
        flips(tab, name)
    tab.start()


@scene
def gap(tab):
    """平面の束は、ジャケットの形のとおり。ジャケットを並べる枠の空いた所から払うと、ページが流れる。Chrome は、すぐ外の指をジャケットに触れたとして送ってくる"""
    tab.start(('--disable-3d-apis',), touch=True)
    page, crate = tab.page, '.hall[data-layout=crate] '
    tab.go('record'); tab.rest(1)
    chip = page.locator('.cover-chip').get_by_label('案内を閉じる')
    if chip.is_visible(): chip.tap()
    slider = page.locator(crate + 'input[type=range]')
    state = lambda: (int(slider.input_value()), page.evaluate("Math.round(document.querySelector('.halls').scrollTop)"))
    last = int(slider.get_attribute('max'))
    def pull(book, part, spot_in, dy):
        """book 冊目を選んで、part の中の spot_in から縦に払う。触れた部品と、払う前と後の (本, ページの位置) を返す"""
        page.keyboard.press('2'); tab.rest(0.9); slider.fill(str(book)); page.evaluate('document.activeElement.blur()'); tab.rest(0.5)
        box = page.locator(crate + part).first.bounding_box(); x, y = spot_in(box['width'], box['height'])
        spot, was = (box['x'] + x, box['y'] + y), state()
        on = page.evaluate("([x, y]) => document.elementFromPoint(x, y).closest('.flat-jacket, .flat-row').className", spot)
        swipe(tab, spot, 0, dy); tab.rest(0.7)
        return on, was, state()
    corner = lambda x: lambda w, h: (x * (w - 3) + 1.5, h * 0.08)
    for book, where, spot_in, dy in ((last, '上端の真ん中', lambda w, h: (w / 2, 7), -60), (last, 'ジャケットの 4px 上', lambda w, h: (w / 2, h * 0.14 - 4), -60), (last, '左上', corner(0), -60), (40, '右上', corner(1), -60), (0, '左上', corner(0), 60)):
        on, was, is_ = pull(book, '.flat-row', spot_in, dy)
        tab.check(on == 'flat-row' and is_[0] == book and (was[1] - is_[1]) * dy > 30 * abs(dy), f'平面: {book + 1} 冊目で、枠の{where}の空いた所から{"上" if dy < 0 else "下"}へ払うと、ページが流れて本は変わらない', f'{on} {was} → {is_}')
    for book, dy, want in ((last, -36, last - 1), (40, 36, 41)):
        on, was, is_ = pull(book, '.flat-jacket', lambda w, h: (w / 2, 7), dy)
        tab.check(on == 'flat-jacket' and is_ == (want, was[1]), f'平面: {book + 1} 冊目で、ジャケットの上端のすぐ内側から払うと、1 枚めくれてページは動かない', f'{on} {was} → {is_}')
    tab.start()


def real_covers(page, count):
    """実物の写真の代わりに使う、番号入りの赤紫の書影"""
    return [base64.b64decode(raw) for raw in page.evaluate("""(count) => Array.from({ length: count }, (_, i) => {
      const c = document.createElement('canvas'); c.width = 480; c.height = 700; const p = c.getContext('2d');
      p.fillStyle = '#e6007e'; p.fillRect(0, 0, 480, 700); p.fillStyle = '#fff'; p.fillRect(60, 90, 360, 230);
      p.fillStyle = '#e6007e'; p.font = '700 150px sans-serif'; p.textAlign = 'center'; p.fillText(i, 240, 260); p.fillStyle = '#ffd400'; p.fillRect(60, 560, 360, 60);
      return c.toDataURL('image/jpeg', .9).split(',')[1]; })""", count)]

def pink(tab, box):
    """画面のその範囲で、書影の赤紫が占める割合（%）"""
    raw = tab.page.screenshot(type='jpeg', quality=90, clip=box)
    return tab.page.evaluate("""async (raw) => { const image = await createImageBitmap(new Blob([Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))])); const c = new OffscreenCanvas(image.width, image.height), p = c.getContext('2d'); p.drawImage(image, 0, 0);
      const d = p.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 70 && d[i + 1] < d[i] * .45 && d[i + 2] > d[i] * .25 && d[i + 2] < d[i] * .95) n++; return +(400 * n / d.length).toFixed(2); }""", base64.b64encode(raw).decode())

@scene
def covers(tab):
    """本物の表紙。書影のサーバーは手元のまねで、番号の末尾が 9 の本だけ画像が無い"""
    page = tab.page
    mine, whole = 'kindle-shelf-mine', {'x': 0, 'y': 0, **dict(zip(('width', 'height'), VIEWS[tab.view]))}
    shots = real_covers(page, 62)
    tab.cover = lambda code: shots[int(code[-4:])] if code.startswith('B0TEST') and code[-1] != '9' else None
    # デモでは案内だけを出し、どの画面でも 1 件も通信しない
    chip = page.locator('.cover-chip')
    tab.check('自分の Kindle.zip を取り込むと本物の表紙を自動取得します（表紙フォルダの一括ドロップにも対応）' in chip.text_content(), 'デモの画面に、本物の表紙の案内が出ている')
    tab.go('record'); page.wait_for_selector('.halls'); tab.rest(1.5)
    tab.shot('covers-guide')
    plain = pink(tab, whole)
    chip.get_by_role('button', name='案内を閉じる').click()
    tab.check(not chip.is_visible() and not tab.asked, 'デモの本棚では、外部への通信が 0 件', str(tab.asked[:3]))
    # 取り込むと、見えている本から順に、ひとりでに替わっていく
    raw, _ = kindle_zip(range(60))
    tab.drop([('Kindle.zip', raw)])
    tab.toast('新着 60 冊を追加')
    since = time.time()
    while time.time() - since < 10 and pink(tab, whole) < plain + 1: tab.rest(0.1)
    tab.check(time.time() - since < 3, '取り込んで 3 秒以内に、棚の表紙が本物に替わり始める', f'{time.time() - since:.1f} 秒')
    chip.wait_for()
    tab.check(re.search(r'表紙を取得中[\d,]+ / 60', chip.text_content()), '進み具合が出る', chip.text_content())
    tab.shot('covers-running', 0)
    order = page.evaluate("[...document.querySelectorAll('.hall')].map((el) => el.dataset.layout)")
    tab.check(order == ['flow', 'crate', 'wall', 'ring'], '区画の順番', str(order))
    # 一時停止と再開
    chip.get_by_role('button').click(); tab.rest(0.6)
    count = len(tab.asked); tab.rest(1)
    tab.check(len(tab.asked) == count and '一時停止中' in chip.text_content(), '一時停止で止まる', f'{count} → {len(tab.asked)} {chip.text_content()}')
    chip.get_by_role('button').click()
    # 待つあいだに、1 冊は画像を、1 冊は装丁を、本人が選ぶ
    tab.go('study')
    for title, label in (('架空の本 49', None), ('架空の本 59', '装丁')):
        open_book(tab, title); page.get_by_text('書誌と表紙を直す').click()
        if label: page.locator('dialog .designs button').nth(3).click()
        else: page.locator('dialog input[type=file]').set_input_files({'name': 'mine.png', 'mimeType': 'image/png', 'buffer': tiny_png(page)}); page.get_by_text('画像を外す').wait_for()
        tab.close(); clear(tab)
    for _ in range(400):
        if not chip.is_visible(): break
        tab.rest(0.1)
    art = lambda table='art': page.evaluate("""([db, table]) => new Promise((done) => { const open = indexedDB.open(db); open.onsuccess = () => { const all = open.result.transaction(table).objectStore(table).getAllKeys(); all.onsuccess = () => { open.result.close(); done(all.result); }; }; })""", [mine, table])
    tab.check(len(art()) == 54 and set(art('misses')) - {'B0TEST0049', 'B0TEST0059'} == {f'B0TEST00{n}9' for n in range(4)} and art('covers') == ['B0TEST0049'], '54 冊に付き、無い 4 冊に印が付き、本人が選んだ 2 冊には触れない', f"{len(art())} {art('misses')} {art('covers')}")
    # どの画面でも本物になっている
    def look(name):
        tab.go('record'); page.wait_for_selector('.halls')
        for i, (id, label) in enumerate(HALLS):
            page.keyboard.press(str(i + 1)); tab.rest(1.4)
            box = page.locator(f'.hall[data-layout={id}]').bounding_box()
            top = max(0, box['y']); share = pink(tab, {'x': 0, 'y': top, 'width': whole['width'], 'height': min(whole['height'], box['y'] + box['height']) - top})
            tab.check(share > 1.5, f'{name} {label}: 3D の棚に本物の表紙が並ぶ', f'{share}%')
            tab.shot(f'covers-{name}-{i + 1}')
        page.keyboard.press('1'); tab.rest(1)
        page.locator(FLOW + '.set').click(); tab.rest(3.2)
        area = page.locator('.deck-area').bounding_box()
        tab.check(pink(tab, area) > 0.15, f'{name}: 盤のラベルも本物の表紙', f'{pink(tab, area)}%')
        tab.shot(f'covers-{name}-deck')
        page.locator('.eject').click(); tab.rest(1.6)
        tab.go('study')
        open_book(tab, '架空の本 8')
        if page.locator('dialog .fav').get_attribute('aria-pressed') != 'true': page.locator('dialog .fav').click()
        tab.rest(0.4)
        page.locator('dialog .detail-cover canvas').first.scroll_into_view_if_needed(); tab.rest(0.2)
        cover = page.locator('dialog .detail-cover canvas').first.bounding_box()
        tab.check(pink(tab, cover) > 30, f'{name}: 詳細の表紙も本物', f'{pink(tab, cover)}%')
        tab.shot(f'covers-{name}-detail')
        tab.close(); page.locator('.study .face').first.wait_for(); tab.rest(1)
        face = page.locator('.study .face').first.bounding_box()
        tab.check(pink(tab, face) > 30, f'{name}: 書斎の面陳も本物', f'{pink(tab, face)}%')
        tab.shot(f'covers-{name}-study'); clear(tab)
        page.locator('.top .draw').click()
        page.locator('.gacha .choices').first.get_by_text('すべて', exact=True).click()
        if page.locator('.gacha-terms .toggle').get_attribute('aria-pressed') == 'true': page.locator('.gacha-terms .toggle').click()
        page.locator('.gacha-go .primary').click(); tab.rest(1.6)
        tab.shot(f'covers-{name}-draw'); tab.close()
    look('fetched')
    # 開き直すと、回線が無くても、すぐに同じ表紙が出る
    tab.asked.clear(); tab.cut = True
    tab.reload(); page.wait_for_selector('.study .spine'); look('offline')
    tab.check(not tab.asked, '開き直しても、付いた本も無かった本も、もう探しに行かない', str(tab.asked[:3]))
    tab.cut = False
    # 無かった本だけを、頼まれたときに探し直す
    page.locator('.top .data').click(); page.get_by_text('未取得の表紙を再取得').wait_for()
    page.locator('.cover-status').scroll_into_view_if_needed(); tab.shot('covers-data')
    page.get_by_text('未取得の表紙を再取得').click()
    for _ in range(300):
        if tab.asked and len(art('misses')) == 4: break
        tab.rest(0.1)
    codes = {re.search(r'/P/([A-Z0-9]+)', url)[1] for url in tab.asked if 'amazon' in url}
    tab.check(codes == {'B0TEST0009', 'B0TEST0019', 'B0TEST0029', 'B0TEST0039'}, '再取得で探すのは、無かった本だけ', str(codes))
    tab.close(); tab.rest(0.5); tab.asked.clear()
    # 表紙のフォルダを落とすと、番号の合う本にまとめて付き、開き直しても残る
    tab.drop([(f'B0TEST00{n}9.png', tiny_png(page)) for n in range(4)] + [('9784000000000.jpg', shots[1]), ('memo.jpg', shots[1])])
    tab.toast('4 冊に表紙を反映しました。合う本の無い画像は 2 枚です。')
    tab.reload(); page.wait_for_selector('.study .spine')
    tab.check(sorted(art('covers')) == [f'B0TEST00{n}9' for n in range(5)] and not tab.asked, '落とした表紙が残り、外部へ聞かない', f"{art('covers')} {tab.asked[:3]}")
    open_book(tab, '架空の本 19'); tab.shot('covers-dropped', 0.5); tab.close(); clear(tab)
    # 切ると、新しい本が来ても探さない
    page.locator('.top .data').click(); page.locator('.data-sheet').get_by_text('取得しない', exact=True).click(); tab.close()
    raw, _ = kindle_zip(range(62)); tab.drop([('Kindle.zip', raw)]); tab.toast('新着 2 冊を追加、既存 60 冊'); tab.rest(1)
    tab.check(not tab.asked and not chip.is_visible(), '設定を切ると、通信しない', str(tab.asked[:3]))
    page.locator('.top .data').click(); page.locator('.data-sheet').get_by_text('自動で取得する', exact=True).click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    tab.rest(0.5); tab.cover = None


@scene
def crates(tab):
    """ジャンルの箱。空の箱は並ばず、本を移すと現れる。棚を決めきれない本は、図書館の分類で直る"""
    page, crate = tab.page, '.hall[data-layout=crate] '
    fiction, social = '文学・フィクション', '政治・哲学・社会科学'
    shelf = [(f'架空の夏 {n}', 'ミステリー') for n in range(6)] + [(f'図解 架空の病理学 {n}', 'マンガ・ラノベ') for n in range(5)] + [('架空の庭', fiction)] + [(f'架空の星 {n} (ハヤカワブンコエスエフ)', fiction) for n in range(7)]
    names = lambda: [text.replace('\u200b', '') for text in page.locator('.crates button').all_text_contents()]
    front = lambda: page.locator('.crates [aria-pressed=true]').all_text_contents()
    pos = lambda: page.locator(crate + '.pos').text_content()
    guides = lambda: page.locator('.none-here:visible').count()
    def at_crate():
        page.evaluate('document.activeElement.blur()'); page.keyboard.press('2'); tab.rest(1.6) # 検索の欄にいるままでは、2 の字が入る
    def become(want):
        """盤が棚へ戻り終えると、並べ直される"""
        for _ in range(80):
            if names() == want: return True
            tab.rest(0.1)
        return False
    tab.cover = real_covers(page, 1)[0] # 表紙がすぐ見つかれば、分類の番が早く来る
    raw, _ = kindle_zip(range(len(shelf)), shelf=shelf)
    tab.drop([('Kindle.zip', raw)]); tab.toast(f'新着 {len(shelf)} 冊を追加')
    tab.go('record'); page.wait_for_selector('.halls'); at_crate()
    tab.until(page, "[...document.querySelectorAll('.crates button')].some((el) => el.title === '6 冊' && el.textContent.startsWith('科学'))")
    tab.check(names() == ['すべて', 'ミステリー', 'SF・ファンタジー', '科学・数学'], '本のあるジャンルの箱だけが並び、図書館の分類で 1 冊が科学へ移る', str(names()))
    sent = [url for url in tab.asked if 'ci.nii.ac.jp' in url]
    tab.check(len(sent) == 2 and all(quote('架空の庭') in url or 'BA00000491' in url for url in sent), '分類を聞くのは、棚を決めきれない 1 冊だけ', str(sent))
    tab.shot('crates-few', 1)
    if tab.touch:
        spot, trail = (VIEWS[tab.view][0] / 2, VIEWS[tab.view][1] * 0.4), []
        for dx in (120, -120, -120, -120, -120, 120): swipe(tab, spot, dx, 0); tab.rest(1); trail.append(box_at(page))
        tab.check(trail == [0, 1, 2, 3, 3, 2], '横に払うと、並んでいる箱のあいだだけを動く', str(trail))
        page.locator('.crates').get_by_text('すべて').evaluate('(el) => el.click()'); tab.rest(0.8)
    # 箱が少ないときは輪にせず、両端で止まる
    page.keyboard.press('Shift+ArrowLeft'); tab.rest(0.6)
    tab.check(front() == ['すべて'], '左の端より先へは行かない', str(front()))
    for _ in range(5): page.keyboard.press('Shift+ArrowRight'); tab.rest(0.5)
    tab.check(front()[0].startswith('科学') and pos().endswith('/ 6'), '右の端の箱で止まる', f'{front()} {pos()}')
    tab.shot('crates-end', 1)
    # 詳細の一覧には全部のジャンルがあり、空だったジャンルへ移すと、その箱が現れる
    page.locator(crate + '.set').click(); page.wait_for_selector('body[data-mode=deck]'); tab.rest(2.5)
    choice = page.locator('.liner select')
    tab.check(choice.locator('option').count() == 11, '手で選ぶ一覧には、10 ジャンルと未分類がすべてある')
    choice.select_option('life'); tab.toast('ジャンルを「暮らし・アート」にしました')
    page.locator('.eject').click()
    tab.check(become(['すべて', 'ミステリー', 'SF・ファンタジー', '科学・数学', '暮らし・アート']), '本を移すと、空だった箱が現れる', str(names()))
    page.locator('.crates').get_by_text('暮らし').click(); tab.rest(1)
    tab.check(pos().endswith('/ 1'), '現れた箱に、移した本が入っている', pos())
    tab.shot('crates-moved', 0.6)
    # その 1 冊も出ていくと、箱が消えて「すべて」に戻る
    page.locator(crate + '.set').click(); page.wait_for_selector('body[data-mode=deck]'); tab.rest(2.5)
    choice.select_option('mystery'); tab.toast('ジャンルを「ミステリー」にしました')
    page.locator('.eject').click()
    tab.check(become(['すべて', 'ミステリー', 'SF・ファンタジー', '科学・数学']) and front() == ['すべて'] and guides() == 0, '空になった箱は消え、「すべて」を見せる', f'{names()} {front()}')
    # 検索で箱が減る。合う本が無ければ、箱を並べずに案内する
    page.locator('.crates').get_by_text('科学').evaluate('(el) => el.click()'); tab.rest(1) # 横持ちでは、離れた箱の札は画面の外にある
    search = page.locator('.search input')
    search.fill('ハヤカワ'); tab.rest(1.2)
    tab.check(names() == ['すべて', 'SF・ファンタジー'] and front() == ['すべて'] and pos() == '1 / 7', '検索に合う箱だけが残り、見ていた箱が隠れたら「すべて」を見せる', f'{names()} {front()} {pos()}')
    at_crate(); tab.shot('crates-search', 0.6)
    search.fill('どこにも無い書名'); tab.rest(0.8)
    tab.check(guides() == 4 and names() == ['すべて'], '合う本が無ければ、4 つの区画のどれも案内を出す', f'{guides()} {names()}')
    tab.shot('crates-none', 1)
    search.fill(''); tab.rest(0.8)
    tab.check(guides() == 0 and len(names()) == 4 and front()[0].startswith('科学'), '検索を消すと、箱が戻り、見ていた箱を開く', f'{names()} {front()}')
    if not page.locator('.by-genre').is_visible(): tab.tools()
    page.locator('.by-genre').select_option('business'); tab.tools(False); tab.rest(0.8)
    tab.check(guides() == 4 and front() == [], '1 冊も無いジャンルを選んでも、案内を出す', f'{guides()} {front()}')
    at_crate(); tab.shot('crates-empty-genre', 0.6)
    page.locator('.crates').get_by_text('SF').click(); tab.rest(1)
    tab.check(pos().endswith('/ 7'), '案内の出ているあいだも、ほかの箱へ移れる', pos())
    page.locator(FLOW + '.none-here button').evaluate('(el) => el.click()'); tab.rest(0.8)
    tab.check(guides() == 0, '「条件をすべて外す」で元に戻る')
    page.locator('.top .data').click()
    page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    at_crate(); tab.cover = None
    tab.check(len(names()) == 11, 'デモでは 10 ジャンルの箱がそろう', str(names()))
    tab.go('study')


# どの本に触れても、差し札が画面から切れず、ほかの物の下にも隠れないか。棚を縦にも横にも終わりまで流して、全部の本を調べる
TAGS = """async () => {
  const study = document.querySelector('.study'), tag = document.querySelector('.tag'), bad = [], ids = new Set();
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  for (let top = 0; ; top += study.clientHeight * 0.6) {
    for (let turn = 0, more = true; more; turn++) {
    study.scrollTop = top; await frame();
    const view = study.getBoundingClientRect(), rows = [...study.querySelectorAll('.books.swipe')].filter((el) => { const at = el.getBoundingClientRect(); return at.bottom > view.top && at.top < innerHeight; });
    for (const row of rows) row.scrollLeft = turn * row.clientWidth * 0.7;
    if (rows.length) await frame();
    more = rows.some((row) => row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
    for (const book of study.querySelectorAll('[data-id]')) {
      const box = book.getBoundingClientRect(), clip = book.closest('.books').getBoundingClientRect(); // 横に流す棚では、柱の裏の本に触れない
      if (box.right < Math.max(4, clip.left + 1) || box.left > Math.min(innerWidth - 4, clip.right - 1) || box.bottom < view.top + 4 || box.top > innerHeight - 4) continue;
      ids.add(book.dataset.id);
      book.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
      if (tag.hidden) { bad.push(`${book.ariaLabel.slice(0, 16)} 札が出ない`); continue; }
      const at = tag.getBoundingClientRect();
      const out = [at.left < 0 && '左', at.right > study.clientWidth && '右', at.top < view.top && '上', at.bottom > innerHeight && '下', (tag.scrollWidth > tag.clientWidth + 1 || tag.scrollHeight > tag.clientHeight + 1) && '中の文字'].filter(Boolean);
      tag.style.pointerEvents = 'auto';
      for (const line of tag.children) { const text = document.createRange(); text.selectNodeContents(line); for (const one of text.getClientRects()) if (one.top + one.height / 2 < line.getBoundingClientRect().bottom) for (const x of [one.left + 2, one.right - 2]) { const hit = document.elementFromPoint(x, one.top + one.height / 2); if (hit && !tag.contains(hit)) out.push(`${hit.className} の下`); } }
      tag.style.pointerEvents = '';
      if (out.length) bad.push([book.ariaLabel.slice(0, 16), ...new Set(out)].join(' '));
    }
    for (const row of rows) if (!more) row.scrollLeft = 0;
    }
    if (top + study.clientHeight >= study.scrollHeight) break;
  }
  study.scrollTop = 0;
  return [ids.size, bad]; }"""
# 札を出したまま棚を流す。本に付いて動き、切れずに、本が見えなくなったら消えるか
FOLLOW = """async () => {
  const study = document.querySelector('.study'), tag = document.querySelector('.tag'), bad = []; let kept = 0;
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  study.scrollTop = 200; await frame();
  const view = study.getBoundingClientRect(), mid = view.top + view.height / 2;
  const book = [...study.querySelectorAll('[data-id]')].filter((el) => { const at = el.getBoundingClientRect(); return at.left > 0 && at.right < innerWidth; }).sort((a, b) => Math.abs(a.getBoundingClientRect().top - mid) - Math.abs(b.getBoundingClientRect().top - mid))[0];
  for (const way of [1, -1]) {
    study.scrollTop = 200; await frame();
    book.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    for (let n = 1; n < 40; n++) {
      study.scrollTop = 200 + way * n * 25; await frame();
      const at = tag.getBoundingClientRect(), on = book.isConnected ? book.getBoundingClientRect() : { top: 0, bottom: 0 };
      if (tag.hidden) { if (on.bottom > view.top + 1 && on.top < innerHeight - 1) bad.push(`見えている本の札が消えた ${way * n * 25}`); break; }
      kept++;
      if (on.bottom <= view.top || on.top >= innerHeight) bad.push(`見えない本の札が残った ${way * n * 25}`);
      if (at.top < view.top || at.bottom > innerHeight || at.left < 0 || at.right > study.clientWidth) bad.push(`切れた ${way * n * 25}: ${Math.round(at.top)}〜${Math.round(at.bottom)}`);
    }
  }
  tag.hidden = true; study.scrollTop = 0; await frame();
  return [kept, bad]; }"""
LONG = ['架空の長い書名の本 ─ 世界を変えた十二の発明と、それを支えた名もなき職人たちの百年にわたる物語とその舞台裏のすべて、増補改訂版 上巻', 'ImaginaryHandbookOfExtraordinarilyLongTitlesWithoutAnySpaces Volume One']

@scene
def tags(tab):
    """差し札が、画面のどの端でも切れない"""
    page = tab.page
    names = ('左の端',) if tab.view == 'phone' else ('左の端', '右の端')
    for zoom in ('1', '1.6', '0.6'):
        page.evaluate("(zoom) => { const was = JSON.parse(localStorage.getItem('kindle-shelf.prefs') ?? '{}'); localStorage.setItem('kindle-shelf.prefs', JSON.stringify({ deck: 'walnut', ...was, view: 'study', zoom: +zoom, guide: true })); }", zoom)
        tab.reload(); page.wait_for_selector('.study .spine'); page.evaluate('document.fonts.ready')
        tab.check(page.locator('.cover-chip').is_visible(), '隅の札が出ているところで確かめる')
        seen, bad = page.evaluate(TAGS)
        tab.check(seen == 112 and not bad, f'大きさ {zoom}: どの本の差し札も画面に収まる', f'{seen} 冊 {len(bad)} 件 {bad[:4]}')
        kept, bad = page.evaluate(FOLLOW)
        tab.check(kept > 4 and not bad, f'大きさ {zoom}: 棚を流しても、差し札は切れない', f'{kept} {bad[:3]}')
        if zoom == '0.6': continue
        # いちばん上の段の、両端の本
        for name in names:
            page.evaluate("""(at) => { const rows = [...document.querySelectorAll('.shelf-row')].sort((a, b) => a.offsetTop - b.offsetTop); [...rows[0].querySelectorAll('[data-id]')].at(at).dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); }""", 0 if name == '左の端' else -1)
            tab.shot(f'tag-{name}-{zoom}', 0.2)
    page.evaluate("localStorage.setItem('kindle-shelf.prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('kindle-shelf.prefs')), zoom: 1, swipe: true }))")
    tab.reload(); page.wait_for_selector('.study .spine')
    # 横に流す棚を、キーボードで端まで進む。棚が流れても、選んだ本の札は出たまま
    page.locator('.study [data-id][tabindex="0"]').first.focus(); lost = []
    for n in range(11):
        page.keyboard.press('ArrowRight'); tab.rest(0.06)
        box, on = page.evaluate("(() => { const [tag, book, study] = [document.querySelector('.tag'), document.activeElement, document.querySelector('.study')].map((el) => el.getBoundingClientRect()); return [[tag.left, tag.top - study.top, tag.right, tag.bottom], [book.left, book.right]]; })()")
        if not box[2] or box[0] < 0 or box[1] < 0 or box[2] > VIEWS[tab.view][0] or box[3] > VIEWS[tab.view][1] or on[0] < -1: lost.append([n, box, on])
    tab.check(not lost, '矢印キーで進んでも、選んだ本の差し札が出る', str(lost[:3]))
    page.evaluate("localStorage.setItem('kindle-shelf.prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('kindle-shelf.prefs')), swipe: null }))")
    tab.reload(); page.wait_for_selector('.study .spine')


# 棚から取り出す動きを、止めて測る。返すのは、はじめと終わりのずれ（px）、画面からはみ出した時刻、着いたあとの様子
STATE = """() => ({ flying: document.querySelectorAll('.air').length, gaps: document.querySelectorAll('[data-away]').length, open: document.querySelectorAll('dialog[open]').length, hidden: [...document.querySelectorAll('.detail-cover canvas')].filter((el) => el.style.visibility).length })"""
FLY = """(id) => {
  const book = document.querySelector(`.study [data-id="${id}"]`), from = book.getBoundingClientRect();
  book.focus({ preventScroll: true }); book.click();
  const moves = document.getAnimations().filter((one) => one.constructor === Animation && one.effect.target?.closest('dialog'));
  const seek = (t) => { for (const one of moves) { one.pause(); one.currentTime = t; } };
  const off = (a, b) => Math.max(...['left', 'top', 'width', 'height'].map((side) => Math.abs(a[side] - b[side])));
  const box = document.querySelector('.took'), cover = document.querySelector('.detail-cover canvas').getBoundingClientRect();
  seek(0);
  const start = Math.max(off(from, (box.querySelector('.spine') ?? box.querySelector('canvas')).getBoundingClientRect()), ...[...book.querySelectorAll('.spine > span')].map((text, i) => { const [one, other] = [text, box.querySelectorAll('.spine > span')[i]].map((el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); }); return off(one, other); }));
  const out = [];
  for (let t = 0; t <= 400; t += 10) { seek(t);
    for (const face of box.children) { const at = face.getBoundingClientRect(); if (at.width && (at.left < -1 || at.top < -1 || at.right > innerWidth + 1 || at.bottom > innerHeight + 1) && !(from.left < 0 || from.right > innerWidth || from.top < 0 || from.bottom > innerHeight)) out.push([t, face.className, Math.round(at.left), Math.round(at.top), Math.round(at.right), Math.round(at.bottom)].join(' ')); } }
  if (document.documentElement.scrollWidth > innerWidth) out.push('横にあふれた');
  seek(399.99);
  const end = off(cover, box.querySelector('canvas').getBoundingClientRect());
  window.seek = seek; window.resume = () => moves.forEach((one) => one.finish());
  return { start, end, out, moves: moves.length }; }"""

@scene
def takeout(tab):
    """棚から取り出して、詳細へ。途中で何をされても、飛んでいる本や隙間を残さない"""
    page = tab.page
    state = lambda: page.evaluate(STATE)
    clean, landed = {'flying': 0, 'gaps': 0, 'open': 0, 'hidden': 0}, {'flying': 0, 'gaps': 1, 'open': 1, 'hidden': 0}
    page.evaluate("document.querySelector('.study').scrollTop = 0"); tab.rest(0.2)
    seen = page.evaluate("""() => { const top = document.querySelector('.study').getBoundingClientRect().top; const books = [...document.querySelectorAll('.study [data-id]')].filter((el) => { const at = el.getBoundingClientRect(); return at.left >= 0 && at.right <= innerWidth && at.top >= top && at.bottom <= innerHeight; });
      const spines = books.filter((el) => el.matches('.spine')).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left); return [spines[0], spines[spines.length >> 1], spines.at(-1), books.find((el) => el.matches('.face'))].map((el) => el?.dataset.id); }""")
    book = lambda id: page.locator(f'.study [data-id="{id}"]')
    # 端の本も、面陳の本も、棚の位置から始まり、画面の中を通って、詳細の表紙にぴったり重なる
    for name, id in zip(('左の端の本', '中ほどの本', '右の端の本', '面陳の本'), seen):
        if not id: tab.check(name == '面陳の本', f'{name}がある'); continue
        got = page.evaluate(FLY, id)
        tab.check(got['moves'] == 4 and got['start'] < 1.5 and got['end'] < 1, f'{name}: 棚の本に重なって始まり、詳細の表紙に重なって終わる', str(got))
        tab.check(not got['out'], f'{name}: 飛ぶあいだ、画面からはみ出さない', str(got['out'][:3]))
        tab.check(state() == {'flying': 1, 'gaps': 1, 'open': 1, 'hidden': 1}, f'{name}: 飛んでいるのは 1 冊で、棚に隙間がある', str(state()))
        if name == '中ほどの本':
            for ms in (60, 150, 210, 300): page.evaluate('(ms) => seek(ms)', ms); tab.shot(f'takeout-{ms}', 0.05, audit=False)
        page.evaluate('resume()'); tab.rest(0.15)
        tab.check(state() == landed, f'{name}: 着くと、小窓だけになる', str(state()))
        if name == '中ほどの本':
            tab.shot('takeout-landed')
            page.locator('dialog .fav').click(); page.locator(f'.study .face[data-id="{id}"]').wait_for(state='attached')
            tab.check(state() == landed, '詳細で★を付けて棚が並べ直されても、隙間は残る', str(state()))
            page.locator('dialog .fav').click(); page.locator(f'.study .spine[data-id="{id}"]').wait_for(state='attached')
            tab.check(state() == landed, '★を外してまた並べ直されても、隙間は残る', str(state()))
        page.keyboard.press('Escape'); tab.rest(0.1)
        tab.check(state() == clean and page.evaluate('document.activeElement.dataset.id') == id, f'{name}: 閉じると棚に戻る', str(state()))
    # 実際の速さ。押してから 0.6 秒のあいだの、画面の更新の間隔
    one, other = seen[0], seen[1]
    pace = """(id) => new Promise((done) => { const gaps = []; let last = performance.now(), n = 0; if (id) document.querySelector(`.study [data-id="${id}"]`).click(); const step = (now) => { gaps.push(now - last); last = now; if (++n < 36) requestAnimationFrame(step); else done(gaps.sort((a, b) => a - b).slice(-3).map(Math.round)); }; requestAnimationFrame(step); })"""
    calm, fly = page.evaluate(pace, ''), page.evaluate(pace, one)
    print(f'  取り出し: 画面の更新のいちばん長い間隔 {fly} ms（静止時 {calm} ms）')
    tab.check(fly[1] < 60 + calm[1], '取り出す動きが滑らか', f'{fly} {calm}')
    tab.close()
    # 続けて 2 回押す、途中で別の本を押す、途中で Esc、途中で画面を回す
    spot = lambda id: page.evaluate("(id) => { const at = document.querySelector(`.study [data-id=\"${id}\"]`).getBoundingClientRect(); return [at.left + at.width / 2, at.top + at.height * 0.6]; }", id)
    shows = lambda id: book(id).get_attribute('aria-label').startswith(page.locator('dialog .book-title').text_content() + '、')  # 書名にも「、」が入る
    page.mouse.dblclick(*spot(one)); tab.rest(0.7)
    tab.check(state() == landed and shows(one), '続けて 2 回押しても、小窓は 1 つ', str(state()))
    page.keyboard.press('Escape'); tab.rest(0.1); tab.check(state() == clean, '1 回の Esc で閉じる', str(state()))
    # 書名を押しているあいだに表紙の色が届くと、背の中の字は入れ替わる
    at = book(one).locator('.spine-title').bounding_box(); page.mouse.move(at['x'] + at['width'] / 2, at['y'] + at['height'] / 2); page.mouse.down()
    book(one).evaluate('(el) => el.replaceChildren(...[...el.childNodes].map((node) => node.cloneNode(true)))'); page.mouse.up(); tab.rest(0.7)
    tab.check(state() == landed, '押しているあいだに背の字が入れ替わっても、本が開く', str(state())); page.keyboard.press('Escape'); tab.rest(0.1)
    [a, b] = [spot(one), spot(other)]
    page.mouse.click(*a); tab.rest(0.1); page.mouse.click(*b); tab.rest(0.7)
    tab.check(state() == landed and shows(one), '飛んでいるあいだに別の本を押しても、はじめの本の詳細が開く', str(state()))
    tab.close()
    for wait in (0, 0.05, 0.12, 0.2, 0.3, 0.38):
        page.mouse.click(*a); tab.rest(wait); page.keyboard.press('Escape'); tab.rest(0.03)
        tab.check(state() == clean and page.evaluate('document.activeElement.dataset.id') == one, f'{wait} 秒後に Esc: 何も残らず、本に戻る', str(state()))
    page.mouse.click(*a); page.keyboard.press('Escape'); page.mouse.click(*b); tab.rest(0.7)
    tab.check(state() == landed and shows(other), 'すぐ閉じて別の本を押すと、その本の詳細が開く', str(state()))
    tab.close()
    # 閉じた知らせが届く前に、次の本を開く
    page.evaluate("([one, other]) => { const book = (id) => document.querySelector(`.study [data-id=\"${id}\"]`); book(one).click(); document.querySelector('dialog').dispatchEvent(new Event('cancel', { cancelable: true })); book(other).focus(); book(other).click(); }", [one, other]); tab.rest(0.7)
    tab.check(state() == landed and shows(other), '閉じた直後に開いた本の詳細は、片付けられない', str(state()))
    page.keyboard.press('Escape'); tab.rest(0.1); tab.check(state() == clean, 'その詳細も、1 回の Esc で閉じる', str(state()))
    size = page.viewport_size
    page.mouse.click(*a); tab.rest(0.12); page.set_viewport_size({'width': size['height'], 'height': size['width']}); tab.rest(0.2)
    now = state()
    tab.check({**now, 'gaps': 0} == {**landed, 'gaps': 0} and page.locator('dialog .detail-cover canvas').is_visible(), '途中で画面を回しても、小窓だけが残る', str(now))
    tab.shot('takeout-turned')
    page.set_viewport_size(size); tab.rest(0.3); tab.close(); tab.check(state() == clean, '回したあとに閉じても、何も残らない', str(state()))
    # キーボードでも同じ動き。動きを減らす設定では、すぐに開く
    book(one).focus(); page.keyboard.press('Enter')
    tab.check(state()['flying'] == 1, 'Enter でも本を取り出す', str(state())); tab.rest(0.6); tab.check(state() == landed, 'Enter で開いた小窓', str(state())); tab.close()
    book(one).focus(); page.keyboard.press('Enter'); page.keyboard.press('Enter'); tab.rest(0.1); page.keyboard.press('Space'); tab.rest(0.6)
    tab.check(state() == landed, '続けて Enter を押しても、開いた小窓を閉じない', str(state())); page.keyboard.press('Enter'); tab.rest(0.1); tab.check(state() == clean, '着いたあとの Enter は「閉じる」に効く', str(state()))
    page.emulate_media(reduced_motion='reduce')
    quick = page.evaluate(f"(id) => {{ document.querySelector(`.study [data-id=\"${{id}}\"]`).click(); return [({STATE})(), getComputedStyle(document.querySelector('dialog')).opacity]; }}", one)
    tab.check(quick == [{**clean, 'open': 1}, '1'], '動きを減らす設定では、飛ばさずにすぐ開く', str(quick))
    tab.shot('takeout-still', 0.1); tab.close()
    page.emulate_media(reduced_motion='no-preference')
    # 書斎から開いた詳細は「Kindle で読む」。デモの本では、どこも開かない
    book(one).click(); tab.rest(0.6)
    read, spin = page.locator('dialog .detail-cover').get_by_text('Kindle で読む'), page.locator('dialog').get_by_text('ターンテーブルで眺める')
    tab.check(read.is_visible() and not spin.count() and not page.locator('dialog a[href]').count(), '書斎の詳細には「Kindle で読む」があり、「ターンテーブルで眺める」は無い')
    read.click(); tab.toast('デモ本のため Kindle は開きません'); tab.shot('takeout-demo-kindle')
    tab.check(len(tab.context.pages) == 1 and not tab.asked, 'デモの本では、何も開かず、通信もしない', str(tab.asked[:3]))
    tab.close()
    # 下まで流して閉じても、次の本は上から始まる。表紙の着く先が、画面の外にならない
    book(one).click(); tab.rest(0.6); page.locator('.sheet-body').evaluate('(el) => { el.scrollTop = 9999; }'); tab.close()
    got = page.evaluate(FLY, other)
    tab.check(got['end'] < 1 and not got['out'], '流して閉じたあとでも、表紙は画面の中に着く', str(got['out'][:2])); page.evaluate('resume()'); tab.rest(0.1); tab.close()
    tab.go('record'); page.locator(FLOW + '.set').click(); page.locator('.liner .more').click()
    tab.check(spin.is_visible() and not read.count() and state() == {**landed, 'gaps': 0}, '3D から開いた詳細は「ターンテーブルで眺める」のまま')
    tab.close(); page.locator('.eject').click(); tab.go('study')


def many_covers(page, count):
    """作りの違う架空の表紙。地、帯、題字の色の組が 16 通り"""
    return [base64.b64decode(raw) for raw in page.evaluate("""(count) => { const sets = [['#f7f5ef', '#c8102e', '#111'], ['#0f2747', '#e8d9a8', '#f4e7c0'], ['#d62828', '#fff', '#fff'], ['#ffea00', '#111', '#111'], ['#2f5d50', '#f2c14e', '#fff'], ['#efe3cf', '#6b4f3a', '#3b2a1d'], ['#111', '#e63946', '#fff'], ['#39ff14', '#ff00c8', '#000'],
        ['#87a7c7', '#26415f', '#fff'], ['#7a6a4f', '#584a35', '#eee'], ['#fff', '#fff', '#222'], ['#5b2a86', '#f7b801', '#fff'], ['#f4a7b9', '#fff', '#a11d48'], ['#c7c9cc', '#1d3557', '#111'], ['#e76f51', '#264653', '#fff'], ['#000', '#d4af37', '#d4af37']];
      return Array.from({ length: count }, (_, i) => { const [base, band, ink] = sets[i % 16], kind = (i >> 4) % 3, c = document.createElement('canvas'); c.width = 320; c.height = 460; const p = c.getContext('2d');
        p.fillStyle = base; p.fillRect(0, 0, 320, 460); p.fillStyle = band; if (kind === 0) p.fillRect(0, 340, 320, 120); if (kind === 1) p.fillRect(40, 130, 240, 200);
        if (kind === 2) { const g = p.createLinearGradient(0, 0, 120, 460); g.addColorStop(0, base); g.addColorStop(1, band); p.fillStyle = g; p.fillRect(0, 0, 320, 460); }
        p.fillStyle = ink; p.font = '700 38px serif'; p.textAlign = 'center'; p.fillText('架空の表紙', 160, 90); return c.toDataURL('image/jpeg', .9).split(',')[1]; }); }""", count)]

@scene
def spines(tab):
    """届いた表紙の色が、その場で背表紙になる。拾えない本は、もとの装丁のまま"""
    page = tab.page
    shots = many_covers(page, 48)
    tab.cover = lambda code: None if code[-1] == '9' else b'\xff\xd8\xff' + b'\0' * 4000 if code.endswith('5') else shots[int(code[-4:])]
    words = ['夜明けの郵便局', '数式で読む街', '静かな革命の作り方', '猫と暮らす経済学', '海図のない旅', *LONG, 'はじめての統計と推論 第3版', '月曜日の魔法使い', '雨の日の台所', '百年後の地図帳']
    shops = ['Mystery, Thriller & Suspense', 'Business & Economics', '料理・グルメ', 'Comics & Graphic Novels']  # 図書館の分類を聞かずに棚が決まる売り場
    shelf = [(f'{words[n % 11]} {n}', shops[n % 4]) for n in range(48)]
    shelf[47] = ('日本語の題名' * 80, shops[3], '架空 太郎と仲間たち・' * 30)  # 480 字の書名と 330 字の著者名
    raw, _ = kindle_zip(range(48), shelf=shelf)
    tab.drop([('Kindle.zip', raw)]); tab.toast('新着 48 冊を追加')
    page.locator('.study [data-id^=B0TEST]').first.wait_for()
    page.evaluate("window.first = [...document.querySelectorAll('.study .spine')]")
    looks = lambda: tab.store(['kindle-shelf-mine', 'looks'])
    for _ in range(300):
        if len(looks()) >= 38 and not page.locator('.cover-chip').is_visible(): break
        tab.rest(0.1)
    # 48 冊のうち、末尾 9 の 4 冊は表紙が無く、末尾 5 の 5 冊は壊れた画像
    tab.check(len(looks()) == 39, '読めた表紙の数だけ、色を控える', str(len(looks())))
    kinds = """() => { const books = [...document.querySelectorAll('.study .spine')]; const plain = books.filter((el) => /[59]$/.test(el.dataset.id)), real = books.filter((el) => !/[59]$/.test(el.dataset.id));
      return [real.length, real.filter((el) => el.classList.contains('real')).length, plain.length, plain.filter((el) => el.classList.contains('real')).length, first.every((el) => el.isConnected)]; }"""
    got = page.evaluate(kinds)
    tab.check(got[0] > 5 and got[0] == got[1] and got[2] > 0 and got[3] == 0, '表紙の届いた背だけが、表紙の色になる', str(got))
    tab.check(got[4], '棚を作り直さず、その場で色が替わる')
    legible = page.evaluate("""() => { const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
      const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
      return Math.min(...[...document.querySelectorAll('.spine.real')].flatMap((el) => { const v = (name) => el.style.getPropertyValue(name); return [ratio(v('--c'), v('--ink')), ratio(v('--top'), v('--ink')), ratio(v('--accent'), v('--foot'))]; })); }""")
    tab.check(legible >= 4.5, 'どの背の文字も、地とのコントラストが 4.5 以上', f'{legible:.2f}')
    tab.check(page.locator('.toast').count(), '知らせが出ているところで確かめる')
    seen, bad = page.evaluate(TAGS)
    tab.check(seen == 48 and not bad, '長い書名の差し札も画面に収まり、取り込みの知らせにも隠れない', f'{seen} 冊 {bad[:4]}')
    if tab.view != 'phone':
        page.evaluate("""() => [...document.querySelectorAll('.study .spine[aria-label^="架空の長い書名"]')].sort((a, b) => a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom)[0].dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))"""); tab.shot('tag-long', 0.2)
    huge = page.locator('.study [data-id=B0TEST0047]'); huge.scroll_into_view_if_needed(); huge.dispatch_event('pointerover', {'pointerType': 'mouse'}); tab.shot('tag-huge', 0.2); page.evaluate("document.querySelector('.study').scrollTop = 0")
    for theme in ('wood', 'nordic', 'night'): tab.pick('書斎のテーマ', theme); tab.shot(f'spines-{theme}', 0.6)
    # 取り出すと、背から表紙へ、色がつながる
    colour = lambda n: page.locator(f'.study [data-id=B0TEST{n:04}]').evaluate("(el) => [el.classList.contains('real'), el.style.getPropertyValue('--c')]")
    def show(n):
        page.locator('.search input').fill(f'{words[n % 11]} {n}'); page.locator(f'.study [data-id=B0TEST{n:04}]').wait_for()
    show(7)
    got = page.evaluate(FLY, 'B0TEST0007')
    tab.check(got['start'] < 1.5 and got['end'] < 1 and not got['out'], '表紙の色の本も、棚から表紙まで重なって動く', str(got))
    page.evaluate('seek(170)'); tab.shot('spines-takeout', 0.1, audit=False); page.evaluate('resume()'); tab.rest(0.15)
    # 「Kindle で読む」は、押すまで通信せず、新しいタブで開く
    link = page.locator('dialog .detail-cover a', has_text='Kindle で読む')
    tab.check([link.get_attribute(name) for name in ('href', 'target', 'rel')] == ['https://read.amazon.co.jp/?asin=B0TEST0007', '_blank', 'noopener noreferrer'], '「Kindle で読む」の行き先')
    tab.check(not page.locator('dialog').get_by_text('ターンテーブルで眺める').count() and not [url for url in tab.asked if 'read.amazon' in url], '押すまで、Kindle には通信しない')
    tab.shot('spines-kindle')
    with tab.context.expect_page() as made: link.click()
    made.value.wait_for_load_state()
    tab.check([url for url in tab.asked if 'read.amazon' in url] == ['https://read.amazon.co.jp/?asin=B0TEST0007'] and made.value.evaluate('[window.opener, document.referrer]') == [None, ''], '押すと、その本だけを新しいタブで開く')
    made.value.close()
    # 本人の画像、装丁、表紙のフォルダでも、すぐに替わる
    was = colour(7)
    page.get_by_text('書誌と表紙を直す').click()
    page.locator('dialog input[type=file]').set_input_files({'name': 'mine.png', 'mimeType': 'image/png', 'buffer': tiny_png(page)}); page.get_by_text('画像を外す').wait_for()
    tab.until(page, "(was) => { const el = document.querySelector('.study [data-id=B0TEST0007]'); return el.classList.contains('real') && el.style.getPropertyValue('--c') !== was; }", arg=was[1])
    page.locator('dialog .designs button').nth(3).click()
    tab.until(page, "!document.querySelector('.study [data-id=B0TEST0007]').classList.contains('real')")
    tab.close(); show(9)
    tab.check(colour(9)[0] is False, '表紙の無い本は、もとの装丁')
    # 並びの変わらない記録（評価）を付けた本にも、あとから届いた表紙の色が付く
    show(29); page.locator('.study [data-id=B0TEST0029]').click(); page.locator('dialog .stars button').nth(3).click(); tab.rest(0.3); tab.close()
    had, tab.cover = tab.cover, lambda code: shots[1] if code.endswith('9') else had(code)
    page.locator('.top .data').click(); page.get_by_text('未取得の表紙を再取得').click(); tab.close()
    tab.until(page, "document.querySelector('.study [data-id=B0TEST0029]').classList.contains('real')")
    tab.shot('spines-late', 0.2); show(9)
    tab.drop([('B0TEST0009.jpg', shots[6]), ('B0TEST0019.jpg', shots[1])]); tab.toast('2 冊に表紙を反映')
    tab.until(page, "document.querySelector('.study [data-id=B0TEST0009]').classList.contains('real')")
    clear(tab)
    # 開き直すと、画像を読まずに、はじめから同じ色で並ぶ
    show(8); was = colour(8); clear(tab); tab.asked.clear(); tab.cut = True
    tab.context.add_init_script("window.reads = 0; const open = window.createImageBitmap; window.createImageBitmap = (...all) => { if (all[1]?.resizeWidth === 24) reads++; return open(...all); };")
    tab.reload(); page.wait_for_selector('.study .spine')
    now = page.evaluate("[...document.querySelectorAll('.study .spine')].filter((el) => !/[579]$/.test(el.dataset.id) && !el.classList.contains('real')).length")
    show(8); tab.rest(0.5)
    tab.check(now == 0 and colour(8) == was and not tab.asked, '開き直した最初の 1 枚から、同じ色で並ぶ', f'{now} {colour(8)} {was} {tab.asked[:3]}')
    tab.check(page.evaluate('reads') <= 5, '控えのある本の画像は、もう読まない', str(page.evaluate('reads')))
    clear(tab); tab.cut = False
    # 3D のライナーノーツの金色のボタンも、のせている本を新しいタブで開く。盤を替えると、行き先も替わる
    page.locator('.search input').fill('数式で読む街'); tab.go('record'); page.locator(FLOW + '.set').click(); page.locator('.liner').wait_for(); tab.rest(2.5); tab.asked.clear()
    gold = page.locator('.liner .primary')
    onto = lambda: [gold.get_attribute(name) for name in ('href', 'target', 'rel')] == [f"https://read.amazon.co.jp/?asin=B0TEST{int(page.locator('.liner h2').text_content().split()[-1]):04}", '_blank', 'noopener noreferrer']
    first = gold.get_attribute('href')
    tab.check(gold.text_content() == 'Kindle で読む' and onto(), 'ライナーノーツの「Kindle で読む」の行き先', str(first)); tab.shot('turntable-kindle')
    page.locator('.keys').get_by_text('次の盤').click()
    tab.check(onto() and gold.get_attribute('href') != first, '盤を替えると、行き先も替わる', gold.get_attribute('href'))
    tab.check(not [url for url in tab.asked if 'read.amazon' in url], 'ライナーノーツでも、押すまで Kindle には通信しない')
    with tab.context.expect_page() as made: gold.click()
    made.value.wait_for_load_state()
    tab.check([url for url in tab.asked if 'read.amazon' in url] == [gold.get_attribute('href')] and made.value.evaluate('[window.opener, document.referrer]') == [None, ''], 'ライナーノーツからも、その本だけを新しいタブで開く', str(tab.asked))
    made.value.close(); page.bring_to_front()
    # 押したあとのキーは、ボタンではなく盤に届く。中ボタンで開いたあとも同じ
    for how in ('left', 'middle'):
        if how == 'middle':
            with tab.context.expect_page() as made: gold.click(button=how)
            made.value.close(); page.bring_to_front()
        for want in ('再生', '一時停止'):
            page.keyboard.press('Space'); tab.check(page.locator('.play').text_content() == want, f'「Kindle で読む」を押した（{how}）あとの Space で、盤が「{want}」に替わる', page.locator('.play').text_content())
    page.keyboard.press('ArrowLeft'); tab.check(gold.get_attribute('href') == first and onto(), '押したあとも、矢印キーで盤を替えられる')
    gold.focus(); page.keyboard.press('ArrowRight'); tab.check(gold.get_attribute('href') != first and page.evaluate("document.activeElement.matches('.liner .primary')"), 'キーボードで選んだまま盤を替えても、選んだ場所は残る')
    page.locator('.liner .more').click(); tab.check(page.locator('dialog .book-title').text_content() == page.locator('.liner h2').text_content(), '自分の本でも、詳細へ進める'); tab.close()
    page.locator('.eject').click(); tab.go('study'); clear(tab)
    # 消して取り込み直しても、また色が付く
    page.locator('.top .data').click(); page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    tab.check(not looks() and page.locator('.spine.real').count() == 0, '消すと、色の控えも消える')
    tab.drop([('Kindle.zip', raw)]); tab.toast('新着 48 冊を追加')
    tab.until(page, "document.querySelectorAll('.spine.real').length > 5")
    page.locator('.top .data').click(); page.get_by_text('自分の本棚をすべて消す').click(); page.get_by_text('すべて消す', exact=True).click()
    tab.until(page, "document.querySelector('.count').textContent.includes('112')")
    tab.rest(0.5); tab.cover = None


def main():
    words = sys.argv[1:]
    views = [word for word in words if word in VIEWS] or list(VIEWS)
    scenes = [word for word in words if word in SCENES] or list(SCENES)
    site = ROOT / 'work' / f'site-{os.getpid()}'  # 検証のあいだに作り直したり、2 本目を始めたりしても混ざらないよう、自分だけの写しを配る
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
                    if name not in OWN and tab.asked: tab.problems.append(f'デモの本棚なのに外部へ通信した: {tab.asked[:3]}')
                    tab.asked.clear()
                    found = tab.problems[before:]
                    print(f"{'NG' if found else 'ok'}  {view} {name} {time.time() - start:.1f}s", *found, sep='\n    ' if found else ' ', flush=True)
                bad += len(tab.problems)
                print(f'{view}: 確認 {tab.checks} 件、問題 {len(tab.problems)} 件', flush=True)
            finally:
                tab.browser.close()
    server.shutdown()
    shutil.rmtree(site, ignore_errors=True)
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
