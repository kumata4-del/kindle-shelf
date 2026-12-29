import { BRAND } from '../brand.ts';
import { LoadError, type Book, type Note, type Shelf } from './types.ts';
import { isBackup, readBackup } from './backup.ts';
import { decodeText } from './csv.ts';
import { DAMAGED, isKindleFile, readKindle } from './kindle.ts';
import { readListCsv, readListJson } from './list.ts';
import { combine, type Arrival } from './merge.ts';
import { toIsbn13 } from './text.ts';
import { isCredential, openZip, type ZipFile } from './zip.ts';

export interface LoadOptions {
  /** 長さが後書きの ZIP を、末尾から読んでよいと本人が答えた */
  tail?: boolean;
  onProgress?: (done: number, total: number) => void;
}

const SPLIT = /\.(?:z\d\d|zip\.\d+)$/i;
const EXCEL = /\.(?:xls[xmb]?|ods|numbers)$/i;

const noKindle = () => new LoadError('このフォルダには、Kindle のデータも、本の番号（ASIN か ISBN）が名前の表紙画像もありませんでした。Kindle.zip を解凍してできたフォルダか、表紙のフォルダを入れてください。');

/** フォルダの中から、読むファイルだけを選ぶ。許可した名前のほかは開かない。ZIP のまま入っていれば、それを読む */
const ZIPPED = /^kindle.*\.zip$/i;
function wanted(files: File[]): File[] {
  const loose = files.filter(({ name }) => isKindleFile(name));
  return loose.length ? loose : files.filter(({ name }) => ZIPPED.test(name));
}

const PICTURE = /\.(?:jpe?g|png|webp)$/i;
/** 番号のあとに「.01.LZZZZZZZ」のような続きが付いていてもよい */
const NUMBERED = /^(B[A-Z0-9]{9}|97[89][\d-]{10,14}|\d[\d-]{8,11}[\dX])(?![A-Z0-9]).*\.(?:jpe?g|png|webp)$/i;
/** 表紙の画像の名前から、本の番号を読む。番号でなければ空文字 */
export function coverId(name: string): string {
  const code = name.normalize('NFKC').match(NUMBERED)?.[1]!.toUpperCase().replace(/-/g, '') ?? '';
  return /^B/.test(code) ? code : toIsbn13(code);
}
/** 渡されたファイルを、表紙の画像とそれ以外に分ける。中身は開かない。pictures は画像の枚数で、番号の読めないものも含み、同じ本の画像は 1 枚と数える */
export function splitCovers(files: File[]): { covers: Map<string, File>; pictures: number; others: File[] } {
  const pictures = files.filter(({ name }) => PICTURE.test(name));
  const named = pictures.filter((file) => coverId(file.name) && !isCredential(file.webkitRelativePath || file.name));
  const covers = new Map(named.map((file) => [coverId(file.name), file]));
  const rest = files.filter(({ name }) => !PICTURE.test(name));
  // 選んだ表紙フォルダには、.DS_Store や Thumbs.db も入っている。Kindle のデータが無くても、画像があれば断らない
  const others = pictures.length ? [...rest.filter((file) => !file.webkitRelativePath), ...wanted(rest.filter((file) => file.webkitRelativePath))] : rest;
  return { covers, pictures: pictures.length - named.length + covers.size, others };
}

const isZip = async (file: File) => /\.zip$/i.test(file.name)
  || (await file.slice(0, 2).text()) === 'PK';

/** 取り込むファイルを読む。どの経路で渡されても、認証情報らしい名前のファイルは開かない */
export async function loadFiles(all: File[], { tail = false, onProgress }: LoadOptions = {}): Promise<Arrival> {
  const inside = all.filter((file) => file.webkitRelativePath);
  if (inside.length) {
    const found = wanted(inside);
    if (!found.length) throw noKindle();
    all = [...all.filter((file) => !file.webkitRelativePath), ...found];
  }
  const files = all.filter((file) => !isCredential(file.webkitRelativePath || file.name));
  if (!files.length) {
    throw new LoadError(all.length
      ? 'このファイルには Wi-Fi などの認証情報が入っているおそれがあるため、開きませんでした。Kindle.zip をそのまま入れてください。'
      : 'ファイルを受け取れませんでした。もう一度入れてください。');
  }
  const kindle: ZipFile[] = [];
  const lists: Arrival[] = [];
  // 解凍した中身をまとめて選ばれることがある。Kindle のデータが混ざっていれば、名前で中身の分かるものだけを開く
  const mixed = files.some((file) => isKindleFile(file.name));
  let skipped = 0;
  for (const file of files) {
    if (isKindleFile(file.name)) {
      // 解凍が途中で止まると、空のファイルが残る
      if (!file.size && /\.json$/i.test(file.name)) throw new LoadError(DAMAGED);
      kindle.push({ name: file.name, bytes: () => file.arrayBuffer() });
      continue;
    }
    if (mixed && !/\.zip$/i.test(file.name) && !(file.name.startsWith(`${BRAND.slug}-`) && /\.json$/i.test(file.name))) {
      skipped++; // 先頭の 2 バイトも読まない
      continue;
    }
    if (SPLIT.test(file.name)) throw new LoadError('分割された ZIP は読めません。1 つにまとめ直すか、解凍したフォルダを入れてください。');
    if (EXCEL.test(file.name)) throw new LoadError('Excel や Numbers のファイルは読めません。CSV で保存し直してから入れてください。');
    if (await isZip(file)) {
      kindle.push(...(await openZip(file, { tail })).filter(({ name }) => isKindleFile(name)));
    } else {
      if (!/\.(?:json|csv|tsv|txt)$/i.test(file.name)) throw new LoadError('この形式のファイルは読めません。Kindle.zip か、書名の入った CSV・JSON を入れてください。');
      lists.push(readList(decodeText(await file.arrayBuffer())));
    }
  }
  if (kindle.length || !lists.length) lists.unshift({ ...(await readKindle(kindle, onProgress)), shelves: [] });
  return { ...(lists.length === 1 ? lists[0]! : join(lists)), ...(skipped && { skipped }) };
}

function readList(text: string): Arrival {
  const source = text.replace(/^\uFEFF/, '');
  if (!/^\s*[[{]/.test(source)) return { ...filled(readListCsv(source)), shelves: [] };
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    throw new LoadError('JSON ファイルが壊れていて読めませんでした。書き出し直してから入れてください。');
  }
  return isBackup(data) ? readBackup(data) : { ...filled(readListJson(data)), shelves: [] };
}

function filled<T extends { books: unknown[] }>(list: T): T {
  if (!list.books.length) throw new LoadError('本の記録が 1 冊も見つかりませんでした。書名の入った行があるか確かめてください。');
  return list;
}

/**
 * 一緒に渡された複数のファイルを 1 つにする。1 つずつ順に入れたのと同じになるよう、先のファイルの空欄だけを後のファイルで埋める。
 * バックアップには本人の手直しが入っているので、渡された順によらず先に見る
 */
function join(lists: Arrival[]): Arrival {
  const books = new Map<string, Book>();
  const all = { notes: new Map<string, Note>(), shelves: [] as Shelf[], covers: new Map<string, Blob>(), restore: new Map<string, Note>() };
  for (const list of lists.sort((a, b) => Number(Boolean(b.restore)) - Number(Boolean(a.restore)))) {
    for (const book of list.books) {
      const known = books.get(book.id);
      if (known) combine(known, book);
      else books.set(book.id, { ...book, seq: books.size });
    }
    const fresh = list.shelves.filter(({ id, name }) => !all.shelves.some((shelf) => shelf.id === id || shelf.name === name)).map(({ id }) => id);
    for (const [id, note] of list.notes) {
      const known = all.notes.get(id);
      // 後のバックアップにしかない棚には、本も一緒に付いてくる
      const shelves = known?.shelves && [...known.shelves, ...fresh.filter((shelf) => note.shelves?.includes(shelf))];
      all.notes.set(id, { ...note, ...known, ...(shelves && { shelves }) });
    }
    for (const id of list.restore?.keys() ?? []) all.restore.set(id, all.notes.get(id)!);
    for (const [id, cover] of list.covers ?? []) if (!all.covers.has(id)) all.covers.set(id, cover);
    all.shelves.push(...list.shelves);
  }
  return { books: [...books.values()], ...all };
}

const readEntries = (reader: FileSystemDirectoryReader) => new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));

async function filesIn(folder: FileSystemDirectoryEntry): Promise<File[]> {
  const reader = folder.createReader();
  const files: Promise<File[]>[] = [];
  for (;;) {
    const entries = await readEntries(reader); // 一度に 100 件までしか返らない
    if (!entries.length) return (await Promise.all(files)).flat();
    for (const entry of entries) {
      if (entry.isDirectory) files.push(filesIn(entry as FileSystemDirectoryEntry));
      else if (isKindleFile(entry.name) || ZIPPED.test(entry.name) || coverId(entry.name)) files.push(new Promise((resolve, reject) => (entry as FileSystemFileEntry).file((file) => resolve([file]), reject)));
    }
  }
}

/** ドロップされたもの。フォルダは中までたどり、Kindle のデータと、番号が名前の表紙画像だけを受け取る */
export async function filesFromDrop(data: DataTransfer): Promise<File[]> {
  // 最初の await を過ぎると items は空になるので、先に全部取り出す
  const dropped = [...data.items].filter(({ kind }) => kind === 'file').map((item) => {
    const entry = item.webkitGetAsEntry?.();
    return entry?.isDirectory ? entry as FileSystemDirectoryEntry : item.getAsFile();
  });
  const files: File[] = [];
  for (const item of dropped) {
    if (item instanceof File) files.push(item);
    else if (item) {
      const inside = await filesIn(item);
      for (const file of [...wanted(inside), ...inside.filter(({ name }) => coverId(name))]) files.push(file);
    }
  }
  if (!files.length && dropped.some((item) => item && !(item instanceof File))) throw noKindle();
  return files;
}
