import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readBackup } from '../src/core/backup.ts';
import { demoLibrary } from '../src/core/demo.ts';
import { judge, judgeBook, ndcGenre, pickGenre } from '../src/core/genres.ts';
import { readKindle } from '../src/core/kindle.ts';
import { readCinii, seriesTitle } from '../src/core/lookup.ts';
import { toItem } from '../src/core/query.ts';
import type { Book, GenreId } from '../src/core/types.ts';

// 書名はすべて架空。レーベルと売り場の名前だけが、広く使われている公開のもの
type Row = [names: string[], title: string, genre: GenreId];
const check = (rows: Row[]) => { for (const [names, title, genre] of rows) assert.equal(pickGenre(names, title), genre, `${names.join('／')}「${title}」`); };
const SF = 'SF・ファンタジー', CRIME = '犯罪・ミステリー・スリラー', FICTION = '文学・フィクション', SOCIAL = '政治・哲学・社会科学', COMIC = 'マンガ・ラノベ';

test('同点の売り場は、書名とレーベルで決める。手がかりが無くても、SF の棚を空にしない', () => {
  for (const names of [[SF, CRIME], [CRIME, SF], [CRIME, SF, FICTION]]) check([
    [names, '架空オーヴァドライヴ (ハヤカワブンコエスエフ)', 'sf'],
    [names, '架空オーヴァドライヴ（ハヤカワ文庫SF）', 'sf'],
    [names, '架空の星図 (創元SF文庫)', 'sf'],
    [names, '架空の星図 (ハヤカワ文庫 SF ア 1-1)', 'sf'],
    [names, '架空館の遺言 (創元推理文庫)', 'mystery'],
    [names, '架空館の遺言 (ハヤカワ・ミステリ文庫)', 'mystery'],
    [names, '架空館の殺人', 'mystery'],
    [names, '架空の夜', 'sf'],
  ]);
  check([
    [[CRIME, CRIME, SF], '架空の夜 (ハヤカワ文庫SF)', 'sf'],
    [[SF], '架空の竜 (創元推理文庫)', 'sf'],
    [[FICTION, FICTION, SF], '架空の夜', 'sf'],
    [['ビジネス・経済', '科学・数学'], '架空の統計学', 'science'],
    [['ビジネス・経済', '科学・数学'], '架空の営業', 'business'],
  ]);
});

test('「マンガ・ラノベ」は混ざった売り場。教える本は専門の棚へ、ラノベは SF・ファンタジーへ、漫画だけをマンガへ', () => {
  check([
    [[COMIC], '図解 架空の病理学の話', 'science'], [[COMIC], '架空の病理学の話', 'science'], [[COMIC], 'マンガでわかる架空の統計学', 'science'],
    [[COMIC], 'マンガでやさしくわかる架空の会計', 'business'], [[COMIC], '図解 架空の世界史', 'society'], [[COMIC], 'まんがで読む架空の哲学', 'mind'], [[COMIC], 'マンガで学ぶ Python', 'tech'], [[COMIC], 'イラストでわかる架空の作り置き', 'life'],
    [[COMIC], '架空物語 3 (電撃文庫)', 'sf'], [[COMIC], '架空物語 3 (デンゲキブンコ)', 'sf'], [[COMIC], '架空の勇者 (GAノベル)', 'sf'], [['ライトノベル'], '架空物語', 'sf'], [[COMIC, FICTION], '架空の夏', 'novel'],
    [[COMIC], '架空物語 3', 'comic'], [[COMIC], '名探偵カクウ 12', 'comic'], [[COMIC], '数学少年カクウ (1)', 'comic'], [[COMIC], '宇宙の架空きょうだい（4）', 'comic'], [[COMIC], '架空金融道 2 (カクウコミックス)', 'comic'], [[COMIC], '架空の細胞 1', 'comic'],
    [['青年マンガ'], '架空の哲学', 'comic'], [['少年マンガ'], '架空', 'comic'], [['少女マンガ', FICTION, FICTION], '架空', 'comic'], [['コミック'], '架空', 'comic'], [['Comics & Graphic Novels'], '架空', 'comic'],
  ]);
});

test('「文学・フィクション」だけの本を、書名とレーベルから分ける。小説の題に混ざる言葉では動かさない', () => {
  check([
    [[FICTION], '架空の海 (ハヤカワ文庫SF)', 'sf'], [[FICTION], '架空の海 (ハヤカワブンコエスエフ)', 'sf'], [[FICTION], '架空の海 (スニーカー文庫)', 'sf'], [[FICTION], '転生したら架空の石だった', 'sf'],
    [[FICTION], '架空荘殺人事件', 'mystery'], [[FICTION], '架空の家 (角川ホラー文庫)', 'mystery'], [[FICTION], '名探偵の架空の休日', 'mystery'],
    [[FICTION], '架空の病理学', 'science'], [[FICTION], '架空の定理 (ブルーバックス)', 'science'], [[FICTION], 'はじめての架空の株式投資', 'business'], [[FICTION], '架空の社会学入門', 'society'], [[FICTION], '架空の町を歩く (架空新書)', 'society'],
    [[FICTION], '戦争と架空 (新潮文庫)', 'novel'], [[FICTION], '架空の医者のカルテ', 'novel'], [[FICTION], '架空の会社の数字', 'novel'], [[FICTION], '料理人カクウ (角川文庫)', 'novel'], [[FICTION], '架空の夏', 'novel'],
  ]);
});

test('「政治・哲学・社会科学」だけの本を、思想・社会・ビジネス・科学などに分ける', () => {
  check([
    [[SOCIAL], '架空の日本史', 'society'], [[SOCIAL], '架空の戦後と憲法', 'society'], [[SOCIAL], '架空の法律入門', 'society'], [[SOCIAL], '哲学する架空の人', 'mind'], [[SOCIAL], '経営者のための心理学', 'mind'], [[SOCIAL], '架空の仏教', 'mind'],
    [[SOCIAL], '架空の経済学', 'business'], [[SOCIAL], '投資の架空の原則', 'business'], [[SOCIAL], '架空社長の仕事術', 'business'], [[SOCIAL], '架空の量子論', 'science'], [[SOCIAL], '架空の統計学', 'science'], [[SOCIAL], '架空の脳科学', 'science'],
    [[SOCIAL], 'はじめてのプログラミング', 'tech'], [[SOCIAL], '架空の片づけ', 'life'], [[SOCIAL], '架空の星 (ハヤカワ文庫SF)', 'sf'], [[SOCIAL], '架空荘の謎 (創元推理文庫)', 'mystery'], [[SOCIAL], '架空の声', 'mind'],
    [[SOCIAL, 'ビジネス・投資・キャリア'], '架空の声', 'business'], [[], '架空の声', 'none'],
  ]);
});

test('小説や思想の本を、題に混ざった語だけで、よその棚へ飛ばさない', () => {
  const JA = '架空の酒場 (ハヤカワ文庫JA)';
  check([
    [[CRIME], JA, 'mystery'], [[FICTION], JA, 'sf'], [[], '架空の酒場 (ハヤカワブンコジェイエイ)', 'sf'], [[FICTION], '架空の酒場殺人事件 (ハヤカワ文庫JA)', 'mystery'], [['SF・ホラー・ファンタジー'], '架空の夏', 'sf'], [['ホラー'], '架空の夏', 'mystery'], [['SF・ホラー・ファンタジー'], '架空の家 (角川ホラー文庫)', 'mystery'],
    [[FICTION], '架空のプレゼント', 'novel'], [[SOCIAL], '比較架空文化学', 'mind'], [[FICTION], '魔法学校の架空の人', 'sf'], [[FICTION], '架空竜馬伝', 'novel'], [[FICTION], '架空竜之介随筆集', 'novel'], [[FICTION], '新書太閤記 架空の巻', 'novel'], [[FICTION], '架空経済学殺人事件', 'mystery'], [[], '架空療法学概論', 'none'], [[FICTION], '銀河の架空の父', 'novel'], [[FICTION], '聖女の架空の夏', 'novel'], [[FICTION], '架空の竜と少女', 'sf'],
    [[FICTION], '日本文学全集 架空', 'novel'], [[COMIC], '架空大学 1', 'comic'], [[COMIC], '架空天文学 1', 'science'], [[FICTION], '哲学者と架空の密室', 'mystery'],
    [[SOCIAL], '架空の全体主義', 'mind'], [[SOCIAL], '架空の共同体', 'mind'], [[SOCIAL], '架空の愛着', 'mind'], [[SOCIAL], 'ジャパン・アズ・カクウ', 'mind'], [[SOCIAL], '架空の輪廻転生', 'mind'],
    [[], '架空の猫', 'none'], [[], '架空の数式', 'none'], [[], '架空の刑事', 'none'], [[], '架空荘殺人事件', 'mystery'], [[], '探偵カクウ', 'mystery'], [[], '架空の病理学', 'science'],
  ]);
  // 小説の売り場の「…のレシピ」は、中身が料理の本とは限らない。NDC を見に行き、小説と分かれば戻す
  assert.deepEqual([judge([FICTION], '架空の日のレシピ'), judge([FICTION], '架空の日のレシピ', '913.6'), judge([FICTION], '架空の日のレシピ', '596')].map(({ genre, sure }) => [genre, sure]), [['life', false], ['novel', true], ['life', true]]);
  // 「マンガ・ラノベ」と「SF・ファンタジー」の両方にある本は、漫画かラノベかを NDC で確かめる
  assert.deepEqual([judge([COMIC, SF], '架空の鳥 1'), judge([COMIC, SF], '架空の鳥 1', '726.1'), judge([COMIC, SF], '架空の鳥 1', '913.6'), judge([COMIC, SF], '架空の鳥 1 (電撃文庫)'), judge([COMIC, SF, CRIME], '架空少年の事件簿 1')].map(({ genre, sure }) => [genre, sure]), [['sf', false], ['comic', true], ['sf', true], ['sf', true], ['mystery', false]]);
  assert.deepEqual([pickGenre([FICTION], '架空の酒場 (ハヤカワ文庫JA)', '913.6'), pickGenre([SOCIAL], '架空の酒場 (ハヤカワ文庫JA)', '361')], ['sf', 'society'], 'SF も NDC では 913.6');
});

test('NDC の番号と棚。総記のように決められない番号では、棚を選ばない', () => {
  const rows: [string, GenreId | undefined][] = [
    ['007', 'tech'], ['007.64', 'tech'], ['547.48', 'tech'], ['100', 'mind'], ['146.8', 'mind'], ['159', 'mind'], ['159.4', 'business'], ['188.8', 'mind'], ['210.6', 'society'], ['289.1', 'society'], ['302.2', 'society'], ['320', 'society'], ['329', 'society'],
    ['330', 'business'], ['336.4', 'business'], ['359', 'business'], ['360', 'society'], ['391.2', 'society'], ['410', 'science'], ['421.3', 'science'], ['491.6', 'science'], ['498.3', 'life'], ['498.55', 'life'], ['498', 'science'], ['596', 'life'], ['675', 'business'],
    ['726', 'comic'], ['726.1', 'comic'], ['726.6', 'life'], ['740.2', 'life'], ['783.7', 'life'], ['801', 'mind'], ['837.8', 'mind'], ['913.6', 'novel'], ['914.6', 'novel'], ['916', 'society'], ['946', 'society'], ['933.7', 'novel'], ['9', 'novel'], ['002.7', undefined], ['049', undefined], ['', undefined], ['K', undefined],
  ];
  for (const [ndc, genre] of rows) assert.equal(ndcGenre(ndc), genre, ndc);
});

test('NDC は、粗い売り場と手がかりの無い本だけを直す。はっきりした売り場とレーベルには勝たない', () => {
  const pick = (names: string[], title: string, ndc: string) => pickGenre(names, title, ndc);
  assert.deepEqual([
    pick([FICTION], '架空の夏', '491.6'), pick([SOCIAL], '戦争と架空', '983'), pick([], '架空の夏', '726.1'), pick([COMIC], '架空の夏', '913.6'), pick([COMIC], '架空の夏', '726.1'), pick([FICTION], '架空刑事の夏', '913.6'), pick([FICTION], '架空の夏', '002.7'),
    pick(['ビジネス・経済'], '架空の夏', '913.6'), pick([FICTION], '架空の夏 (ハヤカワ文庫SF)', '933.7'), pick(['ビジネス・経済', '科学・数学'], '架空の夏', '417'), pick(['ビジネス・経済', '科学・数学'], '架空の夏', '913.6'),
  ], ['science', 'novel', 'comic', 'sf', 'comic', 'mystery', 'novel', 'business', 'sf', 'science', 'business']);
  assert.deepEqual([judge([FICTION], '架空の夏').sure, judge([FICTION], '架空の夏', '913.6').sure, judge(['ミステリー'], '架空の夏').sure, judge([FICTION], '図解 架空の病理学').sure, judge([FICTION], '架空の病理学').sure, judge([SOCIAL], '架空の病理学').sure], [false, true, true, true, false, true], '調べに行くのは、決めきれない本だけ');
});

test('本人が選んだ棚は、NDC にも新しい決まりにも負けない。デモの本は、決めた棚のまま', () => {
  const book: Book = { id: 'B0TEST0001', title: '架空の夏', authors: [], genre: 'novel', kinds: [FICTION], pages: 0, added: 0, seq: 0 };
  assert.deepEqual([toItem(book).genre, toItem(book).unsure], ['novel', true]);
  assert.deepEqual([toItem({ ...book, ndc: '410' }).genre, toItem({ ...book, ndc: '410' }).unsure], ['science', false]);
  const mine = toItem({ ...book, ndc: '410' }, { genre: 'life' });
  assert.deepEqual([mine.genre, mine.unsure, toItem(book, { genre: 'none' }).genre, toItem(book, { genre: 'none' }).unsure], ['life', false, 'none', false]);
  for (const one of demoLibrary().books) assert.deepEqual(judgeBook(one), { genre: one.genre, sure: true }, one.title);
});

test('Kindle.zip の売り場の名前を、棚の手がかりとして本に残す。バックアップでも往復し、おかしな値は通さない', async () => {
  const file = (name: string, text: string) => ({ name, bytes: async () => new TextEncoder().encode(text).buffer as ArrayBuffer });
  const { books } = await readKindle([
    file('Digital.Content.Ownership.1.json', JSON.stringify({ rights: [{ rightStatus: 'Active', origin: { originType: 'Purchase' } }], resource: { resourceType: 'KindleEBook', ASIN: 'B0TEST0001', 'Product Name': '架空オーヴァドライヴ (ハヤカワブンコエスエフ)' } })),
    file('Kindle.UnifiedLibraryIndex.CustomerGenres.csv', `Product Name,ASIN,Genre\n架空,B0TEST0001,${CRIME}\n架空,B0TEST0001,${SF}`),
  ]);
  assert.deepEqual([books[0]!.genre, books[0]!.kinds], ['sf', [CRIME, SF]]);
  const back = (more: object) => readBackup({ version: 1, books: [{ ...books[0], ...more }] }).books[0]!;
  assert.deepEqual([back({ ndc: '913.6' }).kinds, back({ ndc: '913.6' }).ndc, back({ ndc: '' }).ndc], [[CRIME, SF], '913.6', '']);
  assert.deepEqual([back({ ndc: '<b>' }).ndc, back({ ndc: 5 }).ndc, 'kinds' in back({ kinds: 'SF' })], [undefined, undefined, false]);
});

test('CiNii Books の書誌から NDC を読む。調べる書名からは、副題と巻数を落とす', () => {
  const ndc = (subject: unknown) => readCinii({ '@graph': [{ 'dc:title': '架空', 'dc:subject': subject }] })[0]!.ndc;
  assert.deepEqual([ndc(['NDLC:MA211', 'NDC8:417', 'NDC9:417.1']), ndc('NDC9:913.6'), ndc(['NDLC:KH1']), ndc(undefined), ndc(['NDC9:K913'])], ['417', '913.6', '', '', '']);
  assert.deepEqual(['架空の庭――副題のある本', '架空物語 3 (電撃文庫)', '架空物語 第3巻', '架空史 上', '坂の上', '1984年の架空', '架空の庭: 副題', '架空物語 3 架空の章', '架空の庭 第2版', '架空の庭 2023年版', '図解 2時間でわかる架空', '新版 10歳からの架空'].map(seriesTitle),
    ['架空の庭', '架空物語', '架空物語', '架空史', '坂の上', '1984年の架空', '架空の庭', '架空物語', '架空の庭', '架空の庭', '図解 2時間でわかる架空', '新版 10歳からの架空']);
});
