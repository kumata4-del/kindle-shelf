import { crc32, deflateRawSync } from 'node:zlib';

export interface Source {
  name: string;
  data: string | Buffer;
  store?: boolean;
  /** このファイルだけに足す追加欄。見出しと、目次の行 */
  extra?: Buffer;
  rowExtra?: Buffer;
}
export interface MakeOptions {
  /** 長さを中身の後ろに書く。数字は控えの長さ（12・16・20・24） */
  descriptor?: number;
  /** 見出しに長さがあるのに、控えも付ける */
  both?: boolean;
  zip64?: boolean;
  /** 見出しの追加欄に足すもの（更新日時など） */
  extra?: Buffer;
  comment?: string;
}
export interface Made {
  bytes: Buffer;
  /** 名前ごとの、中身の範囲 [始まり, 終わり) */
  body: Record<string, [number, number]>;
  /** 名前ごとの、見出しの位置 */
  header: Record<string, number>;
  /** 目次の始まり */
  directory: number;
}

const FULL = 0xffffffff;
function pack(...fields: [bytes: 2 | 4 | 8, value: number][]): Buffer {
  const out = Buffer.alloc(fields.reduce((sum, [bytes]) => sum + bytes, 0));
  let at = 0;
  for (const [bytes, value] of fields) {
    if (bytes === 8) out.writeBigUInt64LE(BigInt(value), at);
    else out.writeUIntLE(value, at, bytes);
    at += bytes;
  }
  return out;
}

/** 書き手の癖（ZIP64、長さの後書き、コメント）を選んで ZIP を組み立てる。値はすべて架空 */
export function makeZip(sources: Source[], { descriptor = 0, both = false, zip64 = false, extra: more = Buffer.alloc(0), comment = '' }: MakeOptions = {}): Made {
  const made: Made = { bytes: Buffer.alloc(0), body: {}, header: {}, directory: 0 };
  const parts: Buffer[] = [];
  const directory: Buffer[] = [];
  let at = 0;
  const put = (...chunks: Buffer[]) => {
    parts.push(...chunks);
    at += chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  };
  for (const { name, data, store, extra: own = Buffer.alloc(0), rowExtra = Buffer.alloc(0) } of sources) {
    const raw = Buffer.from(data);
    const packed = store ? raw : deflateRawSync(raw);
    const path = Buffer.from(name);
    const crc = crc32(raw);
    const flags = 0x800 | (descriptor ? 8 : 0);
    const start = at;
    const hidden = descriptor && !both;
    const extra = Buffer.concat([zip64 && !hidden ? pack([2, 1], [2, 16], [8, raw.length], [8, packed.length]) : Buffer.alloc(0), more, own]);
    const size = zip64 && !hidden ? FULL : hidden ? 0 : -1;
    put(pack([4, 0x04034b50], [2, 20], [2, flags], [2, store ? 0 : 8], [4, 0], [4, hidden ? 0 : crc], [4, size < 0 ? packed.length : size], [4, size < 0 ? raw.length : size], [2, path.length], [2, extra.length]), path, extra);
    made.header[name] = start;
    made.body[name] = [at, at + packed.length];
    put(packed);
    if (descriptor) {
      const wide = descriptor > 16 ? 8 : 4;
      put(...(descriptor % 12 === 4 || descriptor === 24 ? [pack([4, 0x08074b50])] : []), pack([4, crc], [wide, packed.length], [wide, raw.length]));
    }
    const long = Buffer.concat([zip64 ? pack([2, 1], [2, 24], [8, raw.length], [8, packed.length], [8, start]) : Buffer.alloc(0), rowExtra]);
    directory.push(pack([4, 0x02014b50], [2, 20], [2, 20], [2, flags], [2, store ? 0 : 8], [4, 0], [4, crc], [4, zip64 ? FULL : packed.length], [4, zip64 ? FULL : raw.length], [2, path.length], [2, long.length], [2, 0], [2, 0], [2, 0], [4, 0], [4, zip64 ? FULL : start]), path, long);
  }
  made.directory = at;
  const size = directory.reduce((sum, chunk) => sum + chunk.length, 0);
  put(...directory);
  if (zip64) put(pack([4, 0x06064b50], [8, 44], [2, 45], [2, 45], [4, 0], [4, 0], [8, sources.length], [8, sources.length], [8, size], [8, made.directory]), pack([4, 0x07064b50], [4, 0], [8, made.directory + size], [4, 1]));
  const note = Buffer.from(comment);
  put(pack([4, 0x06054b50], [2, 0], [2, 0], [2, zip64 ? 0xffff : sources.length], [2, zip64 ? 0xffff : sources.length], [4, zip64 ? FULL : size], [4, zip64 ? FULL : made.directory], [2, note.length]), note);
  made.bytes = Buffer.concat(parts);
  return made;
}

/** 読まれた範囲をすべて記録する Blob。切り出しの、そのまた切り出しも元の位置で数える */
export class WatchedBlob extends Blob {
  readonly reads: [number, number][] = [];
  readonly raw: Buffer;
  constructor(raw: Buffer) {
    super([raw as BlobPart]);
    this.raw = raw;
  }
  override slice(from = 0, to = this.size): Blob {
    const start = Math.min(from, this.size);
    const end = Math.min(to, this.size);
    const part = super.slice(start, end);
    const note = () => this.reads.push([start, end]);
    const { arrayBuffer, stream, text } = part;
    part.arrayBuffer = () => (note(), arrayBuffer.call(part));
    part.stream = () => (note(), stream.call(part)) as ReturnType<Blob['stream']>;
    part.text = () => (note(), text.call(part));
    return part;
  }
  override arrayBuffer() {
    this.reads.push([0, this.size]);
    return super.arrayBuffer();
  }
  override text() {
    this.reads.push([0, this.size]);
    return super.text();
  }
  override stream() {
    this.reads.push([0, this.size]);
    return super.stream();
  }
  /** 範囲 [from, to) のうち、読まれたバイト数 */
  touched([from, to]: [number, number]): number {
    const hit = new Set<number>();
    for (const [a, b] of this.reads) for (let at = Math.max(a, from); at < Math.min(b, to); at++) hit.add(at);
    return hit.size;
  }
}

/** 所有権 JSON の 1 件。項目名は実物の書き出しと同じで、値は架空 */
export const owned = (asin: string, title: string, date: string, { type = 'KindleEBook', status = 'Active', origin = 'Purchase' } = {}) => ({
  rights: [{ rightType: 'Download', origin: { originType: origin }, rightStatus: status, acquiredDate: date }],
  resource: { resourceType: type, ASIN: asin, 'Product Name': title },
});

export const CREDENTIALS = 'Kindle.Devices/Frustration Free Setup Credentials.csv';
export const SECRET = 'ssid,password\nimaginary-home,never-read-this-line\n'.repeat(6);
const index = (name: string) => `Kindle.UnifiedLibraryIndex/datasets/Kindle.UnifiedLibraryIndex.${name}/Kindle.UnifiedLibraryIndex.${name}.csv`;

/** 合成の Kindle.zip の中身。count 冊のうち、4 の倍数の本に★、奇数の本に既読が付く */
export function kindleSources(count: number, from = 0): Source[] {
  const numbers = Array.from({ length: count }, (_, i) => i + from);
  const asin = (n: number) => `B0TEST${String(n).padStart(4, '0')}`;
  const title = (n: number) => `架空の本 ${n}`;
  const genres = ['Mystery, Thriller & Suspense', 'Business & Economics', '料理・グルメ', 'Science Fiction & Fantasy'];
  const sources: Source[] = numbers.map((n) => ({
    name: `Digital.Content.Ownership/Digital.Content.Ownership.${n}.json`,
    data: JSON.stringify(owned(asin(n), `${title(n)} (Japanese Edition)`, new Date(Date.UTC(2020, 0, 1 + n)).toISOString())),
  }));
  sources.splice(Math.floor(count / 2), 0, { name: CREDENTIALS, data: SECRET, store: true });
  return [
    ...sources,
    { name: 'Digital.Content.Ownership/Digital.Content.Ownership.skip.json', data: JSON.stringify([
      owned('B0SKIP0001', '読み放題の本', '2020-01-01T00:00:00Z', { origin: 'KindleUnlimited' }),
      owned('B0SKIP0002', '返品した本', '2020-01-01T00:00:00Z', { status: 'Revoked' }),
      owned('B0SKIP0003', '試し読み', '2020-01-01T00:00:00Z', { type: 'KindleEBookSample' }),
    ]) },
    { name: index('CustomerAuthorNameRelationship'), data: `\uFEFFProduct Name,ASIN,Author Name\r\n${numbers.flatMap((n) => [`"${title(n)}",${asin(n)},架空 太郎${n % 7}`, `"${title(n)}",${asin(n)},カクウ タロウ${'アイウエオカキ'[n % 7]}`]).join('\r\n')}` },
    { name: index('CustomerGenres'), data: `Product Name,ASIN,Genre\n${numbers.map((n) => `${title(n)},${asin(n)},"${genres[n % 4]}"`).join('\n')}` },
    { name: index('CustomerTags'), data: `Product Name,ASIN,Tag Name,Validity Start,Validity End\n${numbers.filter((n) => n % 4 === 0).map((n) => `,${asin(n)},5 Star,2020-01-01T00:00:00Z,2021-01-01T00:00:00Z\n,${asin(n)},4 Star,2021-01-01T00:00:00Z,`).join('\n')}` },
    { name: 'Kindle.Devices.autoMarkAsRead/Kindle.Devices.autoMarkAsRead.csv', data: `active_ASIN,file_auto_marked_as_read\n${numbers.filter((n) => n % 2).map((n) => `${asin(n)},Yes`).join('\n')}` },
    { name: 'Kindle.Devices.ReadingSession/Kindle.Devices.ReadingSession.csv', data: 'ASIN,start\n' },
  ];
}
