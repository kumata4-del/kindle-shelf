import { bare, searchTitle, toIsbn10, toIsbn13 } from './text.ts';

/*
 * 詳細画面の「書誌を再検索」を押したときだけ、その 1 冊を公開の書誌で調べる。ほかの場所からは呼ばない。
 * 送るのは、欄に入っている書名か ISBN と、表紙を探すための番号だけ。
 *   openBD       ISBN から書名・著者・ページ数
 *   CiNii Books  書名か ISBN から書名・著者・ページ数
 *   Amazon の画像 番号から表紙（openBD の表紙は、端末への保存をブラウザに許していないので使えない）
 */
const OPENBD = 'https://api.openbd.jp/v1/get';
const CINII = 'https://ci.nii.ac.jp';
const COVERS = 'https://images-na.ssl-images-amazon.com/images/P';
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
}

export interface Found {
  candidates: Candidate[];
  covers: Blob[];
}

/** 画面に出す理由。failed は通信できなかった先があるという印 */
export type LookupResult = { state: 'offline' | 'failed' | 'none' } | ({ state: 'found' } & Found);

async function get(url: string, signal: AbortSignal): Promise<Response | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)]), credentials: 'omit', referrerPolicy: 'no-referrer' });
    return response.ok ? response : null;
  } catch {
    return null;
  }
}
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
  }];
}

async function searchCinii(query: string, signal: AbortSignal): Promise<Candidate[] | null> {
  const list = await getJson(`${CINII}/books/opensearch/search?${query}&count=5&format=json`, signal);
  if (!list) return null;
  const items: any[] = list['@graph']?.[0]?.items ?? [];
  const records = await Promise.all(items.slice(0, 5).map((item) => {
    const id = String(item?.['@id'] ?? '').match(/\/ncid\/([A-Z0-9]+)$/)?.[1];
    return id ? getJson(`${CINII}/ncid/${id}.json`, signal) : null;
  }));
  return records.flatMap(readCinii);
}

/** 表紙が無い番号には、1×1 の空の画像が返ってくる */
async function fetchCover(code: string, signal: AbortSignal): Promise<Blob | null> {
  const blob = await (await get(`${COVERS}/${code}.09.LZZZZZZZ.jpg`, signal))?.blob().catch(() => null);
  return blob && blob.type.startsWith('image/') && blob.size > 1000 ? blob : null;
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
  const codes = [/^B[A-Z0-9]{9}$/.test(id) ? id : toIsbn10(id), toIsbn10(isbn), ...candidates.filter(near).map((item) => toIsbn10(item.isbn))];
  const covers = await Promise.all([...new Set(codes.filter(Boolean))].slice(0, 3).map((code) => fetchCover(code, signal)));
  const images = covers.filter((blob) => blob !== null);
  if (candidates.length || images.length) return { state: 'found', candidates: candidates.slice(0, 5), covers: images };
  return { state: answers.every((list) => list === null) ? 'failed' : 'none' };
}
