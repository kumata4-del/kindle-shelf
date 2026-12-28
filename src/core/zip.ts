import { LoadError } from './types.ts';

/*
 * Kindle.zip には、Wi-Fi の名前とパスワードが入った CSV（Frustration Free Setup Credentials.csv など）が混ざっている。
 * その中身を 1 バイトも読まずに、ほかのファイルだけを取り出す。
 *
 * ふつうの ZIP 展開は末尾の目次から読むが、ダウンロードが途中で切れた ZIP では、末尾が認証情報の中身のことがある。
 * そこで末尾は読まず、先頭の見出し（ローカルヘッダー）を 1 つずつ順にたどる。見出しに書いてある長さで中身を飛び越し、
 * 目次には、たどり着いてから照合のために触れる。目次の位置や行が書き換えられていても、飛ぶ先は変わらない。
 */

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const END = 0x06054b50;
const END64 = 0x06064b50;
const LOCATOR64 = 0x07064b50;
const DESCRIPTOR = 0x08074b50;
const FULL = 0xffffffff; // 32 ビットに収まらず、ZIP64 の欄に書いてあるという印
const STREAMED = 8; // 長さを中身の後ろに書いた、という印（フラグの 3 ビット目）
const MAX_SIZE = 1024 ** 3; // 展開後の上限。壊れた長さや、極端に膨らむ ZIP でタブを落とさない

const again = 'Amazon からもう一度ダウンロードして、そのまま入れてください。';
const broken = () => new LoadError(`ZIP ファイルが壊れていて読み取れませんでした。${again}`);
const cut = () => new LoadError(`ZIP ファイルが途中で切れています。ダウンロードが最後まで終わっていないようです。${again}`);

/** 長さが後書きの ZIP。続けるには末尾を読む必要があるので、本人に確かめてから tail 付きで呼び直す */
export class TailNeeded extends LoadError {
  override name = 'TailNeeded';
}

/** 認証情報のファイル。ZIP の中でも、単独で渡されても、フォルダの中でも、開かない */
export const isCredential = (name: string): boolean => /credential|password|passwd|wi-?fi|パスワード|認証情報/i.test(name);

interface Entry {
  name: string;
  path: Uint8Array;
  /** 見出しの位置 */
  at: number;
  /** 中身の位置 */
  start: number;
  packed: number;
  size: number;
  crc: number;
  method: number;
  flags: number;
}

export interface ZipFile {
  name: string;
  bytes: () => Promise<ArrayBuffer>;
}

type Reader = (at: number, size: number) => Promise<DataView>;

const readerOf = (blob: Blob): Reader => async (at, size) => {
  if (at + size > blob.size) throw cut();
  return new DataView(await blob.slice(at, at + size).arrayBuffer());
};

const bytesOf = (view: DataView, at: number, size: number) => new Uint8Array(view.buffer, view.byteOffset + at, size);
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, i) => byte === b[i]);
const u64 = (view: DataView, at: number) => Number(view.getBigUint64(at, true));

/** 上限値になっている長さと位置を、追加欄の ZIP64 の値で置き換える。欄の長さが壊れていても余分に読まないよう、4 バイトの小見出しをたどって探す */
async function widen(read: Reader, entry: { size: number; packed: number; at?: number }, from: number, length: number): Promise<void> {
  // 欄には、上限値になっている項目だけが、展開後・圧縮後・位置の順で並ぶ
  const missing = (['size', 'packed', 'at'] as const).filter((key) => entry[key] === FULL);
  if (!missing.length) return;
  for (let at = from; at + 4 <= from + length;) {
    const head = await read(at, 4);
    const size = head.getUint16(2, true);
    at += 4 + size;
    if (at > from + length) break;
    if (head.getUint16(0, true) !== 1) continue;
    if (size < missing.length * 8) break;
    const values = await read(at - size, missing.length * 8);
    missing.forEach((key, i) => { entry[key] = u64(values, i * 8); });
    return;
  }
  throw broken();
}

type Head = Omit<Entry, 'name' | 'path'> & { nameSize: number };

/**
 * 見出しのうち、長さの決まっている部分を読む。4 バイトの印は確かめ終わっている。
 * 名前の長さが壊れていると、名前のつもりで認証情報まで読んでしまう。名前は、呼んだ側が長さを確かめてから読む
 */
async function readHead(read: Reader, at: number): Promise<Head> {
  const view = await read(at + 4, 26);
  const [nameSize, extraSize] = [view.getUint16(22, true), view.getUint16(24, true)];
  const head = {
    at,
    nameSize,
    start: at + 30 + nameSize + extraSize,
    flags: view.getUint16(2, true),
    method: view.getUint16(4, true),
    crc: view.getUint32(10, true),
    packed: view.getUint32(14, true),
    size: view.getUint32(18, true),
  };
  await widen(read, head, at + 30 + nameSize, extraSize);
  return head;
}

async function named(read: Reader, { nameSize, ...head }: Head): Promise<Entry> {
  const path = bytesOf(await read(head.at + 30, nameSize), 0, nameSize);
  return { ...head, path, name: new TextDecoder().decode(path) };
}

const markAt = async (read: Reader, at: number) => (await read(at, 4)).getUint32(0, true);

/** 中身の後ろに付いている控えの長さ。長さが見出しにも書いてある ZIP でだけ使う */
async function trailerSize(read: Reader, end: number, head: Head): Promise<number> {
  const view = await read(end + 4, 12);
  if (view.getUint32(0, true) !== head.crc || view.getUint32(4, true) !== head.packed % 2 ** 32) throw broken();
  return view.getUint32(8, true) === head.size ? 16 : 24;
}

type Row = Omit<Entry, 'start'>;

/**
 * 目次を count 行だけ読む。まとめて読むと、つなぎ間違えた ZIP や印を書き換えた ZIP では、認証情報まで読んでしまう。
 * 行ごとに、中身には決して届かない最初の 30 バイトを見て、known に合うときだけ続きを読む
 */
async function readDirectory(read: Reader, from: number, count: number, known: (crc: number, nameSize: number) => boolean): Promise<{ rows: Row[]; end: number }> {
  const rows: Row[] = [];
  let at = from;
  while (rows.length < count) {
    const head = await read(at, 30);
    const nameSize = head.getUint16(28, true);
    const crc = head.getUint32(16, true);
    if (head.getUint32(0, true) !== CENTRAL || !known(crc, nameSize)) throw broken();
    const rest = await read(at + 30, 16 + nameSize);
    const extraSize = rest.getUint16(0, true);
    const path = bytesOf(rest, 16, nameSize);
    const row = {
      name: new TextDecoder().decode(path),
      path,
      crc,
      flags: head.getUint16(8, true),
      method: head.getUint16(10, true),
      packed: head.getUint32(20, true),
      size: head.getUint32(24, true),
      at: rest.getUint32(12, true),
    };
    at += 46 + nameSize;
    await widen(read, row, at, extraSize);
    rows.push(row);
    at += extraSize + rest.getUint16(2, true);
  }
  return { rows, end: at };
}

/** 目次の後ろにある終端の印と件数を確かめる。その先に何があっても読まない */
async function checkEnd(read: Reader, at: number, count: number): Promise<void> {
  const wide = (await markAt(read, at)) === END64;
  if (wide) {
    const view = await read(at, 76);
    if (u64(view, 4) !== 44 || u64(view, 32) !== count || view.getUint32(56, true) !== LOCATOR64) throw broken();
    at += 76;
  }
  const view = await read(at, 22);
  if (view.getUint32(0, true) !== END || (!wide && view.getUint16(10, true) !== count)) throw broken();
}

/** 先頭から見出しを順にたどる。末尾には触れない */
async function walk(read: Reader, total: number): Promise<Entry[]> {
  const heads: Head[] = [];
  let at = 0;
  let mark = await markAt(read, 0);
  if (mark !== LOCAL) throw new LoadError('ZIP ファイルではないか、先頭が壊れています。Amazon から届いた Kindle.zip をそのまま入れてください。');
  while (mark === LOCAL) {
    const head = await readHead(read, at);
    if (head.flags & STREAMED && !head.packed) throw new TailNeeded('この ZIP は、中のファイルの長さが後書きになっています。');
    if (!head.method && head.packed !== head.size) throw broken();
    let end = head.start + head.packed;
    if (end > total) throw cut();
    mark = await markAt(read, end);
    if (mark === DESCRIPTOR && head.flags & STREAMED) {
      end += await trailerSize(read, end, head);
      mark = await markAt(read, end);
    }
    if (mark !== LOCAL && mark !== CENTRAL) throw broken();
    heads.push(head);
    at = end;
  }

  // たどり着いた目次と、1 件ずつ突き合わせる。1 字でも違えば、本が黙って減らないよう、ここで止める
  const known = new Set(heads.map(({ crc, nameSize }) => `${crc} ${nameSize}`));
  const { rows, end } = await readDirectory(read, at, heads.length, (crc, nameSize) => known.has(`${crc} ${nameSize}`));
  await checkEnd(read, end, heads.length);
  const listed = new Map(rows.map((row) => [row.at, row]));
  const entries: Entry[] = [];
  for (const head of heads) {
    const row = listed.get(head.at);
    // 名前の長さが、ちょうど次のファイルの分だけ増えていることもある。目次と合うまで、名前は読まない
    if (row?.path.length !== head.nameSize) throw broken();
    const entry = await named(read, head);
    if (!agrees(entry, row)) throw broken();
    entries.push(entry);
  }
  return entries;
}

const agrees = (a: Row, b: Row) => same(a.path, b.path) && a.method === b.method
  && a.crc === b.crc && a.packed === b.packed && a.size === b.size;

/**
 * 長さが後書きの ZIP を、末尾の目次から読む。本人が確かめたときだけ通る。
 * 飛ぶ先は必ず、目次に書いてある位置と、1 つ前のファイルの終わりの両方が合ってから読む
 */
async function walkFromTail(read: Reader, total: number): Promise<Entry[]> {
  if (total < 22) throw cut();
  let end = total - 22;
  const last = await read(end, 22);
  if (last.getUint32(0, true) !== END || last.getUint16(20, true)) throw cut();
  let [count, size, from] = [last.getUint16(10, true), last.getUint32(12, true), last.getUint32(16, true)];
  if (count === 0xffff || size === FULL || from === FULL) {
    if (end < 76) throw broken();
    end -= 76;
    const wide = await read(end, 76);
    if (wide.getUint32(0, true) !== END64 || wide.getUint32(56, true) !== LOCATOR64) throw broken();
    [count, size, from] = [u64(wide, 32), u64(wide, 40), u64(wide, 48)];
  }
  if (from + size !== end || (count && (await markAt(read, from)) !== CENTRAL)) throw broken();
  const { rows: listed, end: rowsEnd } = await readDirectory(read, from, count, () => true);
  if (rowsEnd !== end) throw broken();
  listed.sort((a, b) => a.at - b.at);

  const entries: Entry[] = [];
  let at = 0;
  for (const [i, item] of listed.entries()) {
    const next = listed[i + 1]?.at ?? from;
    if (item.at !== at || (await markAt(read, at)) !== LOCAL) throw broken();
    const head = await readHead(read, at);
    const streamed = head.flags & STREAMED;
    const trailer = next - head.start - item.packed;
    if (head.nameSize !== item.path.length || !(streamed ? [12, 16, 20, 24] : [0]).includes(trailer)) throw broken();
    const local = await named(read, head);
    if (!same(local.path, item.path) || local.method !== item.method || streamed !== (item.flags & STREAMED)) throw broken();
    if (!streamed && !agrees(local, item)) throw broken();
    const entry = { ...item, start: local.start };
    if (streamed) await checkTrailer(read, next, trailer, entry);
    entries.push(entry);
    at = next;
  }
  if (at !== from) throw broken();
  return entries;
}

/** 控えは、印の有無と、長さが 4 バイトか 8 バイトかで 4 通り。どの形でも必ず控えの中にある最後の 12 バイトから確かめる */
async function checkTrailer(read: Reader, end: number, length: number, { name, crc, packed, size }: Entry): Promise<void> {
  const last = await read(end - 12, 12);
  const [a, b, c] = [0, 4, 8].map((at) => last.getUint32(at, true));
  if (length <= 16) {
    if (a !== crc || b !== packed || c !== size) throw broken();
    return;
  }
  if (a !== Math.floor(packed / 2 ** 32) || u64(last, 4) !== size) throw broken();
  if (isCredential(name)) return;
  const first = await read(end - 20, 8);
  if (first.getUint32(0, true) !== crc || first.getUint32(4, true) !== packed % 2 ** 32) throw broken();
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let value = n;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});

export function crc32(buffer: ArrayBuffer): number {
  let crc = -1;
  for (const byte of new Uint8Array(buffer)) crc = (crc >>> 8) ^ CRC[(crc ^ byte) & 0xff]!;
  return ~crc >>> 0;
}

async function unpack(blob: Blob, entry: Entry): Promise<ArrayBuffer> {
  if (entry.flags & 1) throw new LoadError('パスワード付きの ZIP は読めません。Amazon から届いた Kindle.zip をそのまま入れてください。');
  if (![0, 8].includes(entry.method)) throw new LoadError('この ZIP の圧縮方式には対応していません。Amazon から届いた Kindle.zip をそのまま入れてください。');
  if (entry.size > MAX_SIZE) throw new LoadError('ZIP の中のファイルが大きすぎて読めません。');
  if (!entry.size && !entry.crc) return new ArrayBuffer(0);
  const packed = blob.slice(entry.start, entry.start + entry.packed);
  let bytes: ArrayBuffer;
  try {
    bytes = entry.method ? await inflate(packed, entry.size) : await packed.arrayBuffer();
  } catch {
    throw broken();
  }
  if (bytes.byteLength !== entry.size || crc32(bytes) !== entry.crc) throw broken();
  return bytes;
}

/** 書いてある長さを超えて膨らんだら、そこで止める */
async function inflate(packed: Blob, size: number): Promise<ArrayBuffer> {
  const out = new Uint8Array(size);
  let at = 0;
  const reader = packed.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > size) {
      void reader.cancel().catch(() => {});
      throw broken();
    }
    out.set(value, at);
    at += value.length;
  }
  if (at !== size) throw broken();
  return out.buffer;
}

/** 認証情報とフォルダを除いた、中のファイルの一覧。中身は bytes() を呼ぶまで読まない */
export async function openZip(blob: Blob, { tail = false } = {}): Promise<ZipFile[]> {
  const read = readerOf(blob);
  const entries = await (tail ? walkFromTail : walk)(read, blob.size);
  return entries.filter(({ name }) => !isCredential(name) && !/[\\/]$/.test(name))
    .map((entry) => ({ name: entry.name, bytes: () => unpack(blob, entry) }));
}
