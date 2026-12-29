import { bare, searchTitle, toIsbn10, toIsbn13 } from './text.ts';

/*
 * アプリから外部と通信するのは、このファイルだけ。呼ぶのは次の 2 か所。
 *   詳細画面の「書誌を再検索」        押したときだけ、その 1 冊を調べる
 *   表紙と分類の自動取得（cover/real.ts）   自分の本棚で、設定が入っているあいだだけ。デモの本では呼ばない
 * 送るのは、書名・著者名・本の番号（ASIN か ISBN）だけ。
 *   openBD        ISBN から書名・著者・ページ数
 *   CiNii Books   書名か ISBN から書名・著者・ページ数・ISBN・図書館の分類（NDC）
 *   Amazon の画像、Open Library   番号から表紙（openBD・国会図書館・Google の画像は、ほかのサイトでの読み取りをブラウザに許していないので使えない）
 */
const OPENBD = 'https://api.openbd.jp/v1/get';
const CINII = 'https://ci.nii.ac.jp';
const COVERS = 'https://images-na.ssl-images-amazon.com/images/P';
const OPEN_LIBRARY = 'https://covers.openlibrary.org/b/isbn';
const TIMEOUT = 12000;

export interface Candidate {
  source: string;
  title: string;
  authors: string[];
  /** 0 は、この書誌に載っていない */
  pages: number;
  publisher: string;
  year: string;
  isbn: string;
  /** 日本十進分類法の番号。載っていなければ空文字 */
  ndc: string;
}

export interface Found {
  candidates: Candidate[];
  covers: Blob[];
  /** 調べた ISBN か、書名と著者にぴったり合う本の NDC。書名だけが同じ本は、別の本かもしれないので空文字 */
  ndc: string;
}

/** 画面に出す理由。failed は通信できなかった先があるという印 */
export type LookupResult = { state: 'offline' | 'failed' | 'none' } | ({ state: 'found' } & Found);

/** 載っていなければ null。通信できないか、混んでいて断られたときは投げる */
async function request(url: string, signal: AbortSignal): Promise<Response | null> {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)]), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (response.ok) return response;
  if (response.status >= 500 || [403, 408, 429].includes(response.status)) throw new Error(String(response.status));
  return null;
}
const get = (url: string, signal: AbortSignal): Promise<Response | null> => request(url, signal).catch(() => null);
const getJson = async (url: string, signal: AbortSignal): Promise<any> => (await get(url, signal))?.json().catch(() => null) ?? null;

const first = (value: any): string => {
  const item = Array.isArray(value) ? value[0] : value;
  return String(item?.['@value'] ?? item ?? '').trim();
};
const pagesOf = (text: string): number => {
  const found = text.match(/(\d{2,4})\s*(?:p|ページ|頁)/i);
  return found ? Number(found[1]) : 0;
};
/** 「夏目漱石著 ; 山田太郎訳」から名前だけを残す。「夢野久作」のように、役割と同じ字で終わる短い名前は削らない */
const ROLES = '原著|共?編?著|共?編|[共監編]?訳|監修|校注|原[作案]|作画|漫画';
/** 「作・絵」のように、並んでいるときだけ役割とみなす言葉も含む */
const PAIRED = `(?:${ROLES}|作|画|絵|文|写真|解説|イラスト)`;
const ROLE = new RegExp(`\\s*(?:[[(（]?ほか[\\])）]?\\s*)?[[(（]?(?:(?:${PAIRED}・)+${PAIRED}|(?:さく|ぶん)・え|${ROLES}|(?<=.{4})[作画]|ほか)[\\])）]?\\s*$`);
const people = (text: string, role: RegExp | string = ROLE): string[] => text.split(/\s*[;；,、/]\s*/)
  .map((name) => name.replace(role, '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 5);

/** openBD の著者は「架空太郎／著 仮名花子／訳」か「架空,太郎,1960-」の形で入っている */
function openBdPeople(text: string): string[] {
  const names = text.replace(/([^,\s]+),\s*([^,\s]+),\s*\d{4}-(?:\d{4})?/g, '$1$2 ;');
  return names.includes('／') ? people(names.replace(/／\S*/g, ' ;'), '') : people(names);
}

export function readOpenBd(data: any): Candidate[] {
  const record = data?.[0];
  if (!record) return [];
  const { summary = {}, onix = {} } = record;
  const extents = [onix.DescriptiveDetail?.Extent ?? []].flat();
  // 11 は本文のページ数、00 は総ページ数。単位 03 がページ
  const pages = extents.find((item: any) => ['11', '00'].includes(item?.ExtentType) && item?.ExtentUnit === '03')?.ExtentValue;
  return [{
    source: 'openBD',
    title: String(summary.title ?? ''),
    authors: openBdPeople(String(summary.author ?? '')),
    pages: Number(pages) || 0,
    publisher: String(summary.publisher ?? ''),
    year: String(summary.pubdate ?? '').slice(0, 4),
    isbn: String(summary.isbn ?? ''),
    ndc: '',
  }].filter(({ title }) => title);
}

export function readCinii(data: any): Candidate[] {
  const book = [data?.['@graph'] ?? []].flat().find((node: any) => node?.['dc:title']);
  if (!book) return [];
  const isbn = [book['dcterms:hasPart'] ?? []].flat().map((part: any) => toIsbn13(String(part?.['@id'] ?? '').replace('urn:isbn:', ''))).find(Boolean) ?? '';
  return [{
    source: 'CiNii Books',
    title: first(book['dc:title']),
    authors: people(first(book['dc:creator'])),
    pages: pagesOf(first(book['dcterms:extent'])),
    publisher: first(book['dc:publisher']),
    year: first(book['dc:date']).slice(0, 4),
    isbn,
    ndc: [book['dc:subject'] ?? []].flat().map((subject) => String(subject).match(/^NDC\d*:(\d[\d.]{0,11})/)?.[1]).find(Boolean) ?? '',
  }];
}

const NCID = /\/ncid\/([A-Z0-9]+)$/;
async function searchCinii(query: string, signal: AbortSignal): Promise<Candidate[] | null> {
  const list = await getJson(`${CINII}/books/opensearch/search?${query}&count=5&format=json`, signal);
  if (!list) return null;
  const items: any[] = list['@graph']?.[0]?.items ?? [];
  const records = await Promise.all(items.slice(0, 5).map((item) => {
    const id = String(item?.['@id'] ?? '').match(NCID)?.[1];
    return id ? getJson(`${CINII}/ncid/${id}.json`, signal) : null;
  }));
  return records.flatMap(readCinii);
}

/** 表紙が無い番号には、1×1 の空の画像が返ってくる */
async function image(url: string, signal: AbortSignal): Promise<Blob | null> {
  const blob = await (await request(url, signal))?.blob();
  return blob && blob.type.startsWith('image/') && blob.size > 1000 ? blob : null;
}

// --- 表紙の自動取得。どれも、見つからなければ空を返し、通信できなければ投げる
/** ASIN か ISBN から、Amazon の画像。大きいほうが無い本もある */
export async function coverByNumber(id: string, signal: AbortSignal): Promise<Blob | null> {
  const code = /^B[A-Z0-9]{9}$/.test(id) ? id : toIsbn10(toIsbn13(id));
  if (!code) return null;
  return await image(`${COVERS}/${code}.09._SCRM_SL720_.jpg`, signal) ?? await image(`${COVERS}/${code}.09.LZZZZZZZ.jpg`, signal);
}
export const coverByIsbn = (isbn13: string, signal: AbortSignal): Promise<Blob | null> => image(`${OPEN_LIBRARY}/${isbn13}-L.jpg`, signal);

/** 書名と著者で CiNii Books を引き、書名がぴったり同じ本の ISBN と書誌番号を返す */
export async function findIsbn(title: string, author: string, signal: AbortSignal): Promise<{ isbns: string[]; ncid: string }> {
  const name = searchTitle(title);
  const list = await (await request(`${CINII}/books/opensearch/search?title=${encodeURIComponent(name)}${author && `&author=${encodeURIComponent(author)}`}&count=20&format=json`, signal))?.json();
  const same = [list?.['@graph']?.[0]?.items ?? []].flat().filter((item: any) => bare(first(item?.title)) === bare(name));
  if (!same.length || (!author && same.length > 1)) return { isbns: [], ncid: '' }; // 著者が分からず同名の本が並んだら、どれか決められない
  const parts = same.flatMap((item: any) => [item['dcterms:hasPart'] ?? []].flat());
  return {
    isbns: [...new Set(parts.map((part: any) => toIsbn13(String(part?.['@id'] ?? '').replace('urn:isbn:', ''))).filter(Boolean))],
    ncid: String(same[0]['@id'] ?? '').match(NCID)?.[1] ?? '',
  };
}
export const recordByNcid = async (ncid: string, signal: AbortSignal): Promise<Candidate | undefined> => readCinii(await (await request(`${CINII}/ncid/${ncid}.json`, signal))?.json())[0];

/** 副題と巻数を落とした、シリーズの名前。「図解 2時間でわかる…」の数字は巻数ではない */
export const seriesTitle = (title: string): string => searchTitle(title).split(/\s*[:―—〜~|]|\s-\s/)[0]!.replace(/\s+(?:第?\d+(?:[巻話集部冊版]|年度?版)?(?:\s.*)?|[上中下]巻?)$/, '').trim() || title;
/** NDC を読む書誌番号。分類は巻や版が違っても変わらないので、著者が同じなら、書名の始まりが合えばよい。書名の近い順 */
export async function findSeries(title: string, author: string, signal: AbortSignal): Promise<string[]> {
  const name = seriesTitle(title);
  const list = await (await request(`${CINII}/books/opensearch/search?title=${encodeURIComponent(name)}${author && `&author=${encodeURIComponent(author)}`}&count=20&format=json`, signal))?.json();
  const same = [list?.['@graph']?.[0]?.items ?? []].flat().map((item: any) => ({ name: bare(first(item?.title)), ncid: String(item?.['@id'] ?? '').match(NCID)?.[1] ?? '' }))
    .filter((item) => item.ncid && (author ? item.name.startsWith(bare(name)) : item.name === bare(name))).sort((a, b) => a.name.length - b.name.length);
  return !author && same.length > 1 ? [] : same.map(({ ncid }) => ncid); // 著者が分からず同名の本が並んだら、どれか決められない
}

/** ISBN をまとめて openBD に渡し、ページ数の載っている本だけを返す */
export async function pagesByIsbn(isbns: string[], signal: AbortSignal): Promise<Map<string, number>> {
  const list = await (await request(`${OPENBD}?isbn=${isbns.join()}`, signal))?.json();
  return new Map([list ?? []].flat().flatMap((record: any) => readOpenBd([record])).filter(({ isbn, pages }) => isbn && pages).map(({ isbn, pages }) => [isbn, pages]));
}

export async function lookup(id: string, text: string, author: string, signal: AbortSignal): Promise<LookupResult> {
  if (navigator.onLine === false) return { state: 'offline' };
  const isbn = toIsbn13(text);
  const title = searchTitle(text);
  const withAuthor = author && `&author=${encodeURIComponent(author)}`;
  const answers = isbn
    ? await Promise.all([getJson(`${OPENBD}?isbn=${isbn}`, signal).then((data) => data && readOpenBd(data)), searchCinii(`isbn=${isbn}`, signal)])
    : [await searchCinii(`title=${encodeURIComponent(title)}${withAuthor}`, signal)];
  // 著者名の書き方が違うと 1 件も出ない。そのときだけ書名だけで探し直す
  if (!isbn && withAuthor && answers[0]?.length === 0) answers.push(await searchCinii(`title=${encodeURIComponent(title)}`, signal));

  const near = (item: Candidate) => Number(isbn ? item.isbn === isbn : bare(item.title) === bare(title));
  const candidates = answers.flatMap((list) => list ?? []).sort((a, b) => near(b) - near(a) || Number(b.pages > 0) - Number(a.pages > 0));
  const codes = [/^B[A-Z0-9]{9}$/.test(id) ? id : toIsbn13(id), isbn, ...candidates.filter(near).map((item) => item.isbn)];
  const covers = await Promise.all([...new Set(codes.filter(Boolean))].slice(0, 3).map((code) => coverByNumber(code, signal).catch(() => null)));
  const images = covers.filter((blob) => blob !== null);
  const ndc = isbn || (author && answers.length === 1) ? candidates.find((item) => near(item) && item.ndc)?.ndc : '';
  if (candidates.length || images.length) return { state: 'found', candidates: candidates.slice(0, 5), covers: images, ndc: ndc ?? '' };
  return { state: answers.every((list) => list === null) ? 'failed' : 'none' };
}
