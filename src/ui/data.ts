import { BRAND } from '../brand.ts';
import { readPicture } from '../cover/image.ts';
import { filesFromDrop, loadFiles, splitCovers } from '../core/load.ts';
import { store } from '../core/store.ts';
import { today } from '../core/text.ts';
import { LoadError } from '../core/types.ts';
import { TailNeeded } from '../core/zip.ts';
import { coverSection } from './covers.ts';
import { h } from './dom.ts';
import { attempt, closeAll, openSheet, toast } from './sheet.ts';

let busy = false;

/** 取り込みの進み具合。長くかかる ZIP のあいだだけ出る */
const progress = h('div', { class: 'progress', role: 'status', hidden: true });

/** 名前の番号が合う本に、画像を表紙として付ける */
async function hangCovers(covers: Map<string, File>, pictures: number): Promise<string> {
  if (!covers.size) throw new LoadError('画像のファイル名から、本の番号を読めませんでした。「B0XXXXXXXX.jpg」のように、ASIN か ISBN を名前にしてください。');
  if (store.library !== 'mine') {
    if (!(await store.hasMine())) throw new LoadError('表紙を付ける自分の本棚がまだありません。先に Kindle.zip を入れてください。');
    await store.open('mine');
  }
  const known = [...covers].filter(([id]) => store.get(id));
  const images = new Map<string, Blob>();
  for (let i = 0; i < known.length; i += 8) { // 大きな画像を一度に開くと、メモリが足りなくなる
    await Promise.all(known.slice(i, i + 8).map(async ([id, file]) => {
      const blob = await readPicture(file);
      if (blob) images.set(id, blob);
    }));
    if (known.length > 40) progress.textContent = `表紙を付けています… ${Math.min(known.length, i + 8).toLocaleString()} / ${known.length.toLocaleString()}`;
  }
  const done = images.size ? await store.setCovers(images) : 0;
  const [strange, broken] = [pictures - known.length, known.length - done];
  if (!done && !broken) throw new LoadError(`${pictures.toLocaleString()} 枚の画像に、番号の合う本がありませんでした。ファイル名を、本棚にある本の ASIN か ISBN にしてください。`);
  return `${done.toLocaleString()} 冊に表紙を反映しました。${strange ? `合う本の無い画像は ${strange.toLocaleString()} 枚です。` : ''}${broken ? `読めない画像が ${broken.toLocaleString()} 枚ありました。` : ''}`;
}

/** ファイルを読み、増えた本だけを足す。表紙の画像は、本を足したあとに付ける */
export async function importFiles(files: File[], tail = false): Promise<void> {
  if (busy) return;
  busy = true;
  progress.textContent = 'ファイルを読んでいます…';
  const dialog = document.querySelector('dialog[open]');
  (dialog ?? document.body).append(progress); // 小窓が開いていると、本体側に置いても隠れる
  dialog?.addEventListener('close', () => document.body.append(progress), { once: true });
  progress.hidden = false;
  try {
    const { covers, pictures, others } = splitCovers(files);
    if (pictures && !others.length) {
      progress.textContent = '表紙を付けています…';
      const message = await hangCovers(covers, pictures);
      closeAll();
      return toast(message);
    }
    const arrival = await loadFiles(others, { tail, onProgress: (done, total) => { progress.textContent = `ファイルを読んでいます… ${done.toLocaleString()} / ${total.toLocaleString()}`; } });
    const plan = await store.import(arrival);
    const hung = pictures ? await hangCovers(covers, pictures).catch((error: Error) => error.message) : '';
    closeAll();
    const restored = plan.restored ? `バックアップから ${plan.restored.toLocaleString()} 冊の記録を補いました。` : '';
    const skipped = arrival.skipped ? `Kindle の蔵書データではない ${arrival.skipped.toLocaleString()} 個のファイルは開いていません。` : '';
    toast(`新着 ${plan.added.length.toLocaleString()} 冊を追加、既存 ${plan.kept.toLocaleString()} 冊の記録を保持しました。${restored}${skipped}${hung}`);
  } catch (error) {
    if (error instanceof TailNeeded) askTail(files);
    else toast(error instanceof Error && error.name === 'LoadError' ? error.message : 'ファイルを読み取れませんでした。ほかのアプリで開いていれば閉じて、もう一度入れてください。', true);
  } finally {
    busy = false;
    progress.hidden = true;
  }
}

/** 長さが後書きの ZIP。安全な入れ方をすすめ、末尾を読んでよいかは本人に決めてもらう */
function askTail(files: File[]): void {
  openSheet({
    title: 'この ZIP の読み方を選んでください',
    kind: 'narrow',
    body: h('div', { class: 'data-sheet' },
      h('p', {}, 'Kindle.zip には、Wi-Fi のパスワードなどが入ったファイルが含まれていることがあります。このアプリはその中身に触れずに読みますが、この ZIP は中のファイルの長さが後ろに書かれているため、先頭からだけでは読み進められません。'),
      h('h3', {}, 'ZIP を解凍して、フォルダごと入れる（おすすめ）'),
      h('p', {}, '本の一覧だけを名前で選んで開きます。認証情報のファイルは開きません。'),
      folderButton('解凍したフォルダを選ぶ'),
      h('h3', {}, 'このまま読む'),
      h('p', {}, 'ZIP の末尾 22 バイトを読み、目次の場所を確かめてから進みます。ダウンロードが途中で切れていた場合だけ、その 22 バイトが認証情報の一部に当たることがあります。表示も保存もしません。'),
      h('button', { type: 'button', onclick: () => { closeAll(); void importFiles(files, true); } }, '末尾を確かめて読む')),
  });
}

function chooser(label: string, folder: boolean, primary = false): HTMLElement {
  const input = h('input', {
    type: 'file', hidden: true, multiple: true, ...(folder ? { webkitdirectory: true } : { accept: '.zip,.csv,.tsv,.txt,.json' }),
    onchange: () => {
      const files = [...input.files!];
      input.value = '';
      if (files.length) void importFiles(files);
    },
  });
  return h('span', {}, h('button', { type: 'button', class: primary ? 'primary' : '', onclick: () => input.click() }, label), input);
}
const folderButton = (label: string) => chooser(label, true);

async function saveBackup(): Promise<void> {
  const text = await store.backup().catch((error) => {
    if (!(error instanceof RangeError)) throw error;
    // 画像が多すぎて、1 つの文字列に入らない。記録だけは必ず残せるようにする
    toast('表紙の画像が多すぎるため、画像を除いて書き出しました。記録はすべて入っています。', true);
    return store.backup(false);
  });
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  h('a', { href: url, download: `${BRAND.slug}-${today()}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** 取り返しのつかない操作の前に、同じ場所で確かめる */
function confirmButton(label: string, question: string, yes: string, run: () => Promise<unknown>): HTMLElement {
  const box = h('div', { class: 'confirm' });
  const idle = () => box.replaceChildren(h('button', { type: 'button', onclick: ask }, label));
  const ask = () => {
    const no = h('button', { type: 'button', onclick: idle }, 'やめる');
    box.replaceChildren(h('p', {}, question), no, h('button', { type: 'button', class: 'danger', onclick: () => void run() }, yes));
    no.focus();
  };
  idle();
  return box;
}

export async function openData(): Promise<void> {
  const demo = store.library === 'demo';
  const hasMine = await store.hasMine();
  const size = store.items.length.toLocaleString();
  const covers = coverSection(folderButton('表紙フォルダを選ぶ'));
  covers.listen();
  openSheet({
    title: '本棚のデータ',
    kind: 'narrow',
    onleave: covers.leave,
    onreturn: covers.listen,
    body: h('div', { class: 'data-sheet' },
      h('section', {},
        h('h3', {}, demo ? '自分の本棚をつくる' : '本を増やす'),
        h('p', {}, demo ? 'Amazon から届いた Kindle.zip を、そのまま画面に落とすか選んでください。' : '新しい Kindle.zip を入れると、増えた本だけを足します。お気に入りやメモは変わりません。'),
        h('div', { class: 'row' }, chooser('Kindle.zip・CSV・JSON を選ぶ', false, true), folderButton('解凍したフォルダを選ぶ')),
        h('p', { class: 'hint' }, 'ファイルはこのブラウザの中だけで読み、どこにも送りません。表紙を探すために送るものは、下の「表紙」にあります。'),
        h('details', {}, h('summary', {}, 'Kindle.zip の取り寄せ方'), h('ol', {},
          h('li', {}, 'Amazon の「', h('a', { href: 'https://www.amazon.co.jp/hz/privacy-central/data-requests/preview.html', target: '_blank', rel: 'noopener noreferrer' }, 'データをリクエスト'), '」を開き、「Kindle」を選んで送信します。'),
          h('li', {}, '確認メールのリンクを押します。数時間から数日で、用意ができたと知らせるメールが届きます。'),
          h('li', {}, 'Kindle.zip をダウンロードし、解凍せずにここへ入れます。')))),
      covers.el,
      h('section', {},
        h('h3', {}, 'バックアップ'),
        h('p', {}, `${size} 冊の書誌と、お気に入り・メモ・評価・棚・読書時間・自分で選んだ表紙を 1 つの JSON に書き出します。戻すときは、上の「選ぶ」からその JSON を入れてください。`),
        h('button', { type: 'button', onclick: () => void attempt(saveBackup()) }, 'バックアップを書き出す')),
      h('section', {},
        h('h3', {}, 'デモの本棚'),
        demo && hasMine && h('button', { type: 'button', onclick: () => void attempt(store.open('mine').then(closeAll)) }, '自分の本棚へ戻る'),
        demo
          ? confirmButton('デモを最初の状態に戻す', 'デモの本に付けたお気に入りやメモが消えます。自分の本棚は変わりません。', '最初の状態に戻す', () => attempt(store.resetDemo().then(closeAll)))
          : confirmButton('デモの本棚へ戻す', '架空の 112 冊の本棚に切り替えます。自分の本と記録は残り、いつでも戻れます。', 'デモに切り替える', () => attempt(store.open('demo').then(closeAll)))),
      // デモを見ているときに出すと、書き出しはデモ、消去は自分の本棚という食い違いになる
      !demo && hasMine && h('section', {},
        h('h3', {}, 'データの消去'),
        confirmButton('自分の本棚をすべて消す', '取り込んだ本、お気に入り、メモ、評価、棚、読書時間、表紙を、このブラウザからすべて消します。元に戻せないので、必要なら先にバックアップを書き出してください。', 'すべて消す', () => attempt(store.erase().then(() => {
          closeAll();
          toast('自分の本棚を消しました。デモの本棚を表示しています。');
        })))),
      h('p', { class: 'hint' }, `${BRAND.name} は個人が作った非公式のアプリで、Amazon とは関係ありません。`, h('a', { href: 'licenses.txt', target: '_blank' }, '使っている書体とライブラリ'))),
  });
}

/** 画面のどこに落としても受け取る */
export function acceptDrops(): void {
  const veil = h('div', { class: 'drop-veil', hidden: true }, h('p', {}, 'ここに落とすと、本棚に取り込みます'));
  document.body.append(veil);
  let depth = 0;
  const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files');
  const leave = () => {
    depth = 0;
    veil.hidden = true;
  };
  addEventListener('dragenter', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth++;
    veil.hidden = false;
  });
  addEventListener('dragover', (event) => {
    if (hasFiles(event)) event.preventDefault();
  });
  addEventListener('dragleave', () => {
    if (--depth <= 0) leave();
  });
  addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    leave();
    void filesFromDrop(event.dataTransfer!).then(importFiles, (error: unknown) => attempt(Promise.reject(error)));
  });
}
