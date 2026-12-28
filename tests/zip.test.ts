import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCredential, openZip, TailNeeded } from '../src/core/zip.ts';
import { LoadError } from '../src/core/types.ts';
import { CREDENTIALS, kindleSources, makeZip, SECRET, WatchedBlob, type Made, type MakeOptions } from './zip-maker.ts';

const sources = kindleSources(6);
const text = (buffer: ArrayBuffer) => new TextDecoder('utf-8', { ignoreBOM: true }).decode(buffer);

/** 開いて、許された中身を全部読む。読めなければ LoadError だけを許す */
async function readAll(bytes: Buffer, body: [number, number], options = {}) {
  const blob = new WatchedBlob(bytes);
  let files: Record<string, string> | null = null;
  let error: unknown;
  try {
    const list = await openZip(blob, options);
    files = Object.fromEntries(await Promise.all(list.map(async (file) => [file.name, text(await file.bytes())])));
  } catch (caught) {
    error = caught;
    assert.ok(caught instanceof LoadError, `LoadError でない例外: ${caught}`);
  }
  return { files, error, touched: blob.touched(body) };
}
const wanted = Object.fromEntries(sources.filter(({ name }) => name !== CREDENTIALS).map(({ name, data }) => [name, String(data)]));

/** Info-ZIP が付ける、更新日時と持ち主の番号の欄 */
const extra = Buffer.from('5554090003000000000000000075780b000104000000000400000000', 'hex');
const FORMS: [string, MakeOptions][] = [
  ['ふつう', {}],
  ['ZIP64', { zip64: true }],
  ['追加欄付き', { extra }],
  ['ZIP64 で追加欄付き', { zip64: true, extra }],
  ['コメント付き', { comment: 'x'.repeat(500) }],
  ['長さが見出しと後書きの両方にある', { both: true, descriptor: 16 }],
  ['ZIP64 で長さが両方にある', { both: true, descriptor: 24, zip64: true }],
];

for (const [name, options] of FORMS) {
  test(`${name}の ZIP を全部読み、認証情報には 1 バイトも触れない`, async () => {
    const made = makeZip(sources, options);
    const { files, touched, error } = await readAll(made.bytes, made.body[CREDENTIALS]!);
    assert.equal(error, undefined);
    assert.deepEqual(files, wanted);
    assert.equal(touched, 0);
  });

  test(`${name}の ZIP がどこで切れていても、認証情報に 1 バイトも触れずに断る`, async () => {
    const made = makeZip(sources, options);
    // 認証情報の前後は 1 バイトずつ、ほかは飛ばしながら、最後まで
    const [from, to] = made.body[CREDENTIALS]!;
    const cuts = new Set<number>();
    for (let at = 0; at < made.bytes.length; at += 37) cuts.add(at);
    for (let at = from - 40; at < to + 40; at++) cuts.add(at);
    for (let at = made.bytes.length - 60; at < made.bytes.length; at++) cuts.add(at);
    for (const at of cuts) {
      const { files, touched } = await readAll(made.bytes.subarray(0, at), [from, Math.min(to, at)]);
      assert.equal(touched, 0, `${at} バイトで切れた ZIP`);
      if (!options.comment) assert.equal(files, null, `${at} バイトで切れた ZIP を読めたことにした`);
    }
  });
}

test('認証情報が先頭・末尾・複数あっても触れない', async () => {
  const [secret, ...rest] = [sources.find(({ name }) => name === CREDENTIALS)!, ...sources.filter(({ name }) => name !== CREDENTIALS)];
  const second = { ...secret, name: 'Kindle/WiFi Credentials.csv' };
  for (const order of [[secret, ...rest], [...rest, secret], [secret, ...rest, second], [secret, second, ...rest]]) {
    const made = makeZip(order);
    for (const bytes of [made.bytes, made.bytes.subarray(0, -30), made.bytes.subarray(0, made.body[secret.name]![0] + 9), made.bytes.subarray(0, (made.body[second.name] ?? [0, 90])[1] - 5)]) {
      const blob = new WatchedBlob(bytes);
      await openZip(blob).then((list) => Promise.all(list.map((file) => file.bytes()))).catch((error) => assert.ok(error instanceof LoadError));
      for (const name of [secret.name, second.name]) if (made.body[name]) assert.equal(blob.touched(made.body[name]!), 0);
    }
  }
});

/** 目次の、名前に合う行の始まり */
const rowOf = (made: Made, name: string) => made.bytes.indexOf(Buffer.from(name), made.directory) - 46;

test('目次をどう書き換えても、認証情報を読まされない', async () => {
  const made = makeZip(sources);
  const body = made.body[CREDENTIALS]!;
  const target = sources[0]!.name;
  const change = (edit: (bytes: Buffer) => Buffer | void) => {
    const bytes = Buffer.from(made.bytes);
    return edit(bytes) ?? bytes;
  };
  const cases: Record<string, Buffer> = {
    目次の位置を認証情報に向ける: change((bytes) => void bytes.writeUInt32LE(body[0], rowOf(made, target) + 42)),
    目次の長さを認証情報まで広げる: change((bytes) => void bytes.writeUInt32LE(body[1] - made.body[target]![0], rowOf(made, target) + 20)),
    目次から認証情報の行を消す: change((bytes) => {
      const at = rowOf(made, CREDENTIALS);
      const cut = Buffer.concat([bytes.subarray(0, at), bytes.subarray(at + 46 + CREDENTIALS.length)]);
      const end = cut.length - 22;
      cut.writeUInt16LE(cut.readUInt16LE(end + 10) - 1, end + 10);
      cut.writeUInt32LE(cut.readUInt32LE(end + 12) - 46 - CREDENTIALS.length, end + 12);
      return cut;
    }),
    目次で認証情報を別の名前にする: change((bytes) => void bytes.write('Digital.Content.Ownership.json', rowOf(made, CREDENTIALS) + 46)),
    終端の印に書いた目次の位置を認証情報に向ける: change((bytes) => void bytes.writeUInt32LE(body[0], bytes.length - 6)),
    終端の印を壊す: change((bytes) => void bytes.fill(0, bytes.length - 22)),
    目次を丸ごと消す: made.bytes.subarray(0, made.directory),
  };
  for (const [name, bytes] of Object.entries(cases)) {
    const { files, touched } = await readAll(bytes, body);
    assert.equal(touched, 0, name);
    if (name !== '終端の印に書いた目次の位置を認証情報に向ける') assert.equal(files, null, name);
  }
});

test('認証情報の見出しの印を書き換えても、別の ZIP が後ろにつながっていても、認証情報を読まされない', async () => {
  for (const options of [{}, { zip64: true }]) {
    const made = makeZip(sources, options);
    const [from, to] = made.body[CREDENTIALS]!;
    const size = made.bytes.length;
    for (const name of [CREDENTIALS, sources[1]!.name, sources[0]!.name]) {
      for (const mark of [0x02014b50, 0x06054b50, 0x06064b50]) {
        const bytes = Buffer.from(made.bytes);
        bytes.writeUInt32LE(mark, made.header[name]!);
        const { files, touched } = await readAll(bytes, [from, to]);
        assert.deepEqual([files, touched], [null, 0], `${name} ${mark.toString(16)}`);
      }
    }
    // 1 つ目が目次の途中や終わりまで届いたところに、2 つ目が頭からつながった
    const joints = [size, made.directory, ...Array.from({ length: 40 }, (_, i) => made.directory + i * 29)].filter((at) => at <= size);
    for (const at of joints) {
      const bytes = Buffer.concat([made.bytes.subarray(0, at), made.bytes.subarray(0, to - 50)]);
      const blob = new WatchedBlob(bytes);
      const names = await openZip(blob).then((list) => list.map(({ name }) => name), (error) => (assert.ok(error instanceof LoadError), null));
      assert.equal(blob.touched([from, to]) + blob.touched([at + from, at + to]), 0, `${at} バイト目でつながった ZIP`);
      assert.deepEqual(names, at === size ? Object.keys(wanted) : null);
    }
  }
});

test('見出しか目次の 1 ビットが壊れていたら、黙って減らさず断る。展開した中身にも認証情報は出ない', async () => {
  const made = makeZip(sources);
  const heads = Object.values(made.header).flatMap((at) => [6, 8, 14, 18, 22, 26, 30].map((offset) => at + offset));
  const rows = Array.from({ length: 60 }, (_, i) => made.directory + i * 13).filter((at) => at < made.bytes.length - 22);
  for (const at of [...heads, ...rows]) {
    for (const bit of [0, 3, 7]) {
      const bytes = Buffer.from(made.bytes);
      bytes[at]! ^= 1 << bit;
      const { files } = await readAll(bytes, made.body[CREDENTIALS]!);
      if (files) assert.deepEqual(files, wanted, `${at} バイト目の ${bit} ビット`);
      assert.ok(!JSON.stringify(files ?? '').includes('never-read-this-line'));
    }
  }
});

/** 認証情報の CSV が先頭にある ZIP と、本のファイルのすぐ後ろにある ZIP。どちらも、そのまま入れたときと圧縮したとき */
const PLACES = [true, false].flatMap((store) => {
  const secret = { name: CREDENTIALS, data: SECRET, store };
  const rest = sources.filter(({ name }) => name !== CREDENTIALS);
  return [[secret, ...rest.slice(0, 3)], [...rest.slice(0, 2), secret, ...rest.slice(2, 4)], [...rest.slice(0, 1).map((one) => ({ ...one, store: true })), secret]];
});

test('名前の長さの欄がどんな値に書き換えられていても、認証情報に 1 バイトも触れずに断る', async () => {
  for (const [form, options] of FORMS) {
    for (const order of PLACES) {
      const made = makeZip(order, options);
      const body = made.body[CREDENTIALS]!;
      const place = order.findIndex(({ name }) => name === CREDENTIALS);
      for (const { name } of order.slice(Math.max(0, place - 1), place + 1)) {
        const at = made.header[name]!;
        const size = Buffer.from(name).length;
        const lengths = new Set([
          49, 52, 73, 0xffff,
          ...Array.from({ length: 45 }, (_, i) => i * 3),
          ...Array.from({ length: 24 }, (_, i) => size - 12 + i),
          ...Array.from({ length: 16 }, (_, bit) => size ^ (1 << bit)),
          // 認証情報の中身の途中まで、終わりまで、後ろに続くファイルの分だけちょうど長い
          body[0] + 9 - at - 30, body[1] - at - 30,
          ...[...Object.values(made.header), made.directory].filter((next) => next > at).map((next) => size + next - at),
        ]);
        lengths.delete(size);
        for (const wrong of lengths) {
          const bytes = Buffer.from(made.bytes);
          bytes.writeUInt16LE(wrong, at + 26);
          const { files, touched } = await readAll(bytes, body);
          assert.deepEqual([files, touched], [null, 0], `${form}、${place} 番目、${name} の長さ ${size} を ${wrong} にした ZIP`);
        }
      }
    }
  }
});

test('短い名前や、記号の入った名前の認証情報でも、名前の長さの書き換えで 1 バイトも触れない', async () => {
  // 1 行目が長い CSV。名前の長さが伸びると、本文がそのまま名前の続きに見える
  const book = { name: 'Kindle.Devices.csv', data: 'ASIN,Product Name,Author Name,Genre,Purchase Date,Validity Start,Validity End,Marketplace\nB0TEST0001\n', store: true };
  for (const name of ['wifi.csv', 'wi-fi.csv', 'a/WiFi.CSV', '認証情報.txt', 'Kindle: Credentials.csv', '"home" Wi-Fi.csv', 'a|b?/Passwords.json']) {
    for (const options of [{}, { zip64: true }]) {
      const made = makeZip([book, { name, data: SECRET, store: true }], options);
      for (const target of [book.name, name]) {
        const at = made.header[target]! + 26;
        for (let size = 0; size < 160; size++) {
          if (size === made.bytes.readUInt16LE(at)) continue;
          const bytes = Buffer.from(made.bytes);
          bytes.writeUInt16LE(size, at);
          const { files, touched } = await readAll(bytes, made.body[name]!);
          assert.deepEqual([files, touched], [null, 0], `${name} の ZIP で、${target} の長さを ${size} にした`);
        }
      }
    }
  }
});

test('名前の長さが書き換えられ、しかも途中で切れている ZIP でも、認証情報に 1 バイトも触れない', async () => {
  for (const [, options] of FORMS) {
    const made = makeZip(PLACES[0]!, options);
    const body = made.body[CREDENTIALS]!;
    for (const wrong of [0, 20, 49, 52, 54, 73, 200]) {
      const bytes = Buffer.from(made.bytes);
      bytes.writeUInt16LE(wrong, made.header[CREDENTIALS]! + 26);
      for (let at = 0; at < bytes.length; at += 11) assert.equal((await readAll(bytes.subarray(0, at), [body[0], Math.min(body[1], at)])).touched, 0, `${wrong} を ${at} で切った`);
    }
  }
});

test('変わった名前のファイルやフォルダがあっても、ふつうの ZIP は全部読む', async () => {
  const plain = [
    { name: 'README', data: 'plain words without any mark '.repeat(9), store: true },
    { name: 'a', data: 'x' },
    { name: 'Kindle.Devices.csv', data: 'WiFi,password,credential.csv\n', store: true },
    { name: '本の一覧/2020: 旧 "控え".csv', data: '書名\n架空の本\n', store: true },
    { name: `${'長い名前'.repeat(20)}.json`, data: '{}' },
    { name: 'Kindle.zip/Kindle.Devices.ReadingSession/Kindle.Devices.ReadingSession.csv', data: 'ASIN,start\n' },
  ];
  const secrets = ['Kindle.zip/Kindle.Credentials/Credentials.csv', '本/パスワード.CSV', '認証情報.txt', 'wi-fi.json', 'a/Passwd.csv'].map((name) => ({ name, data: SECRET, store: true }));
  for (const [form, options] of FORMS) {
    // 中身のないフォルダ。長さの欄が 0 のとき
    const folder = options.zip64 || options.both ? [] : [{ name: 'Kindle.Credentials/', data: '', store: true }];
    const made = makeZip([...plain, ...folder, ...secrets, ...plain.map((one) => ({ ...one, name: `2/${one.name}` }))], options);
    const blob = new WatchedBlob(made.bytes);
    const list = await openZip(blob);
    const names = plain.map(({ name }) => name);
    assert.deepEqual(list.map(({ name }) => name), [...names, ...names.map((name) => `2/${name}`)], form);
    for (const file of list) await file.bytes();
    for (const { name } of secrets) assert.equal(blob.touched(made.body[name]!), 0, `${form} ${name}`);
  }
});

test('追加欄は、どのファイルの見出しでも目次でも 1,024 バイトまで。超えたら触れずに ZIP ごと断る', async () => {
  const names = [sources[0]!.name, CREDENTIALS];
  for (const [options, tail] of [[{}, false], [{ zip64: true }, false], [{ descriptor: 16 }, true]] as const) {
    for (const [place, zip64Size] of [['extra', 20], ['rowExtra', 28]] as const) {
      for (const name of names) {
        for (const total of [1024, 1025]) {
          // 中身のない印を付けた、形の正しい欄。ZIP64 の欄と合わせて total バイト
          const extra = Buffer.alloc(total - ('zip64' in options ? zip64Size : 0));
          extra.writeUInt16LE(0x5555, 0);
          extra.writeUInt16LE(extra.length - 4, 2);
          const made = makeZip(sources.map((one) => (one.name === name ? { ...one, [place]: extra } : one)), options);
          const { files, touched } = await readAll(made.bytes, made.body[CREDENTIALS]!, { tail });
          assert.deepEqual([files, touched], [total > 1024 ? null : wanted, 0], `${JSON.stringify(options)} ${name} の ${place} が ${total} バイト`);
        }
      }
    }
  }
});

test('終わりの分からない名前の認証情報があれば、触れずに断る。名前の長さがどれだけ短く書き換えられていても同じ', async () => {
  for (const name of ['Kindle/WiFi Credentials', 'wifi', 'Kindle/wifi.db', 'Kindle/Credentials.csv.bak', 'Kindle.Credentials/']) {
    const made = makeZip([sources[0]!, { name, data: SECRET, store: true }, sources[1]!]);
    // 「….csv」で一度終わりに見える名前は、本来の長さのときだけ
    for (let size = name.includes('.csv') ? name.length : 0; size <= name.length; size++) {
      const bytes = Buffer.from(made.bytes);
      bytes.writeUInt16LE(size, made.header[name]! + 26);
      const { files, touched } = await readAll(bytes, made.body[name]!);
      assert.deepEqual([files, touched], [null, 0], `${name} ${size}`);
    }
  }
});

test('圧縮後の長さが書き換えられた ZIP では、見比べる 4 バイトで止まり、中身としては読まない', async () => {
  for (const store of [true, false]) {
    const made = makeZip([sources[0]!, { name: CREDENTIALS, data: SECRET, store }, sources[1]!]);
    const at = made.header[CREDENTIALS]!;
    const [from, to] = made.body[CREDENTIALS]!;
    for (const less of [1, 7, 40]) {
      const bytes = Buffer.from(made.bytes);
      bytes.writeUInt32LE(to - from - less, at + 18);
      // 無圧縮なら、展開後の長さと食い違うので、何も読まずに止まる
      const one = await readAll(bytes, [from, to]);
      assert.deepEqual([one.files, one.touched <= (store ? 0 : 4)], [null, true], `${one.touched} バイト`);
      if (store) bytes.writeUInt32LE(to - from - less, at + 22);
      const both = await readAll(bytes, [from, to]);
      assert.deepEqual([both.files, both.touched <= 4], [null, true], `${both.touched} バイト`);
    }
  }
});

test('見出しの長さの欄が 1 ビット壊れていても、認証情報を名前や追加欄として読まない', async () => {
  for (const [options, tail] of [[{}, false], [{ zip64: true }, false], [{ both: true, descriptor: 16 }, false], [{ descriptor: 16 }, true], [{ descriptor: 24, zip64: true }, true]] as const) {
    const made = makeZip(sources, options);
    const names = sources.map(({ name }) => name);
    const before = names[names.indexOf(CREDENTIALS) - 1]!;
    for (const name of [before, CREDENTIALS]) {
      for (const offset of [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]) {
        for (let bit = 0; bit < 8; bit++) {
          const bytes = Buffer.from(made.bytes);
          bytes[made.header[name]! + offset]! ^= 1 << bit;
          const { touched } = await readAll(bytes, made.body[CREDENTIALS]!, { tail });
          // 圧縮したファイルの「圧縮後の長さ」だけは、飛んだ先の 4 バイトを見るまで分からない
          const limit = !tail && name === before && offset < 22 ? 4 : 0;
          assert.ok(touched <= limit, `${JSON.stringify(options)} ${name} の ${offset} バイト目の ${bit} ビットで ${touched} バイト`);
        }
      }
      // 後ろに続くファイル 1 つ分、2 つ分だけ、ちょうど長くなっている
      const starts = [...Object.values(made.header), made.directory];
      const next = starts.indexOf(made.header[name]!) + 1;
      for (const offset of [26, 28]) {
        for (const more of [starts[next + 1]! - starts[next]!, starts[next + 2]! - starts[next]!]) {
          const bytes = Buffer.from(made.bytes);
          const at = made.header[name]! + offset;
          bytes.writeUInt16LE(bytes.readUInt16LE(at) + more, at);
          const { files, touched } = await readAll(bytes, made.body[CREDENTIALS]!, { tail });
          assert.deepEqual([files, touched], [null, 0], `${JSON.stringify(options)} ${name} の ${offset} バイト目に ${more} を足すと ${touched} バイト`);
        }
      }
    }
  }
});

for (const [name, options] of [12, 16, 20, 24].flatMap((descriptor): [string, MakeOptions][] => [[`${descriptor} バイト`, { descriptor }], [`${descriptor} バイト・ZIP64`, { descriptor, zip64: true }]])) {
  test(`長さが後書き（${name}）の ZIP は、確かめるまで止まり、確かめたら全部読む`, async () => {
    const made = makeZip(sources, options);
    const body = made.body[CREDENTIALS]!;
    const before = await readAll(made.bytes, body);
    assert.ok(before.error instanceof TailNeeded);
    assert.equal(before.touched, 0);
    const after = await readAll(made.bytes, body, { tail: true });
    assert.deepEqual(after.files, wanted);
    assert.equal(after.touched, 0);
    // 確かめたあとで切れていると分かった ZIP。末尾の 22 バイトより多くは読まない
    for (let at = 30; at < made.bytes.length; at += 61) {
      const { files, touched } = await readAll(made.bytes.subarray(0, at), [body[0], Math.min(body[1], at)], { tail: true });
      assert.equal(files, null);
      assert.ok(touched <= 22);
      const strict = await readAll(made.bytes.subarray(0, at), [body[0], Math.min(body[1], at)]);
      assert.equal(strict.touched, 0);
    }
  });
}

test('中身の壊れ・ZIP でないもの・空・暗号化は、分かる言葉で断る', async () => {
  const made = makeZip(sources);
  const bad = Buffer.from(made.bytes);
  bad[made.body[sources[0]!.name]![0] + 3]! ^= 0xff;
  const locked = Buffer.from(made.bytes);
  for (const at of [made.header[sources[0]!.name]! + 6, rowOf(made, sources[0]!.name) + 8]) locked[at]! |= 1;
  for (const [bytes, message] of [[bad, /壊れて/], [Buffer.from('これは ZIP ではない'), /ZIP ファイルではない/], [Buffer.alloc(0), /途中で切れて/], [locked, /パスワード付き/]] as const) {
    const { error } = await readAll(bytes, [0, 0]);
    assert.match((error as Error).message, message);
  }
});

test('書いてある長さより大きく膨らむファイルは、そこで止める', async () => {
  const made = makeZip([{ name: 'a.json', data: 'x'.repeat(100000) }]);
  for (const at of [made.header['a.json']! + 22, rowOf(made, 'a.json') + 24]) made.bytes.writeUInt32LE(10, at);
  const { error } = await readAll(made.bytes, [0, 0]);
  assert.match((error as Error).message, /壊れて/);
});

test('認証情報らしい名前を見分け、本のデータは通す', () => {
  for (const name of [CREDENTIALS, 'wifi credentials.CSV', 'a/Passwords.csv', 'WiFiNetworks.csv', 'Wi-Fi.csv']) assert.ok(isCredential(name), name);
  for (const { name } of sources) if (name !== CREDENTIALS) assert.ok(!isCredential(name), name);
});
