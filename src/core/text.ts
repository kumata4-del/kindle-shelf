/** 検索と照合に使う形。全角半角・大文字小文字・カタカナとひらがなの違いを消す */
export const fold = (text: string): string => text.normalize('NFKC').toLowerCase()
  .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** 同じ本かどうかを見比べる形。空白と記号も消す。C と C++ と C# は別の本なので、+ と # は残す */
export const bare = (text: string): string => fold(text).replace(/[^\p{L}\p{N}+#]/gu, '');

/** FNV-1a。見た目のばらつきや、番号の無い本の id に使う */
export function hash(text: string, seed = 0): number {
  let h = 0x811c9dc5 ^ seed;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}

/** hash を種にした、呼ぶたびに進む 0〜1 の乱数 */
export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EDITION = /\s*[(（【[]\s*(?:(?:japanese|english) edition|kindle ?版|電子書籍版?|電子版)\s*[)）】\]]/gi;
export const cleanTitle = (text: string): string => text.replace(EDITION, '').replace(/\s+/g, ' ').trim();

/** 書名の後ろの「(文庫名)」や巻の説明を落とす。図書館の書誌に当てるときと、同じシリーズかを見るときに使う */
export const searchTitle = (title: string): string => title.normalize('NFKC').replace(/[([【].*?[)\]】]/g, ' ').replace(/\s+/g, ' ').trim() || title;
/** 同じシリーズの巻をまとめるための、巻数を落とした書名 */
export const seriesKey = (title: string): string => bare(searchTitle(title)).replace(/(?:第?\d+[巻話]?|[上中下]巻?)$/, '');

const LABEL = /文庫|新書|選書|叢書|携書|メチエ|ライブラリー|クラシックス|ブックス|バックス|ノンフィクション|コミックス|books?\b|出版|書房|書店|単行本/i;
/** 「書名 (◯◯文庫) (上)」を、書名とレーベル（文庫・新書の名前）に分ける。レーベルが無ければ空文字 */
export function splitLabel(full: string): { title: string; label: string } {
  let label = '';
  const title = full.replace(/\s*[(（]([^()（）]+)[)）](?=(?:\s*[(（][^()（）]+[)）])*\s*$)/g, (part, name: string, at: number) => {
    if (label || !at || !LABEL.test(name)) return part;
    label = name;
    return '';
  });
  return { title, label };
}

/** 日付らしい文字列をミリ秒にする。読めなければ 0 */
export function parseDate(value: unknown): number {
  const text = String(value ?? '').normalize('NFKC').trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return Date.parse(text.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')) || 0;
  if (/^\d{12,13}$/.test(text)) return Number(text);
  const found = text.match(/^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*(?:[-/.月]\s*(\d{1,2}))?/);
  if (!found) return 0;
  const [y, m, d] = [Number(found[1]), Number(found[2]), Number(found[3] ?? 1)];
  const time = Date.UTC(y, m - 1, d);
  return y >= 1990 && y < 2100 && new Date(time).getUTCMonth() === m - 1 ? time : 0;
}

/** YYYY-MM-DD として実在する日付か */
export function isDay(text: unknown): text is string {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

/** 端末の暦での今日 */
export function today(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** ISBN-10 を 13 桁に直し、検査数字も確かめる。ISBN でなければ空文字 */
export function toIsbn13(value: string): string {
  const text = value.normalize('NFKC').replace(/[^\dXx]/g, '').toUpperCase();
  const check13 = (body: string) => (10 - ([...body].reduce((sum, c, i) => sum + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10;
  if (/^97[89]\d{10}$/.test(text)) return check13(text.slice(0, 12)) === Number(text[12]) ? text : '';
  if (!/^\d{9}[\dX]$/.test(text)) return '';
  const sum = [...text].reduce((total, c, i) => total + (c === 'X' ? 10 : Number(c)) * (10 - i), 0);
  if (sum % 11) return '';
  const body = `978${text.slice(0, 9)}`;
  return body + check13(body);
}

export function toIsbn10(isbn13: string): string {
  if (!/^978\d{10}$/.test(isbn13)) return '';
  const body = isbn13.slice(3, 12);
  const rest = (11 - ([...body].reduce((sum, c, i) => sum + Number(c) * (10 - i), 0) % 11)) % 11;
  return body + (rest === 10 ? 'X' : rest);
}

/** 電子書籍の番号（ASIN）か。ISBN と、書名から作った番号は違う */
export const isAsin = (id: string): boolean => /^B[A-Z0-9]{9}$/.test(id);
/** ブラウザの Kindle でその本を開く先。ASIN でなければ空文字 */
export const kindleUrl = (id: string): string => (isAsin(id) ? `https://read.amazon.co.jp/?asin=${encodeURIComponent(id)}` : '');

/** 読書時間。85 → 「1 時間 25 分」 */
export const timeText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  return [hours && `${hours} 時間`, (rest || !hours) && `${rest} 分`].filter(Boolean).join(' ');
};
