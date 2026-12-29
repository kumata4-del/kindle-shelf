export const GENRES = [
  { id: 'novel', name: '小説・文学' },
  { id: 'mystery', name: 'ミステリー' },
  { id: 'sf', name: 'SF・ファンタジー' },
  { id: 'comic', name: 'マンガ・コミック' },
  { id: 'mind', name: '思想・心理' },
  { id: 'society', name: '歴史・社会' },
  { id: 'business', name: 'ビジネス・経済' },
  { id: 'science', name: '科学・数学' },
  { id: 'tech', name: 'IT・テクノロジー' },
  { id: 'life', name: '暮らし・アート' },
] as const;
/** none は、手がかりが無くて分類できなかった本。推測で埋めない */
export type GenreId = (typeof GENRES)[number]['id'] | 'none';

export const STATUSES = [
  { id: 'unread', name: '未読' },
  { id: 'reading', name: '読書中' },
  { id: 'done', name: '読了' },
] as const;
export type Status = (typeof STATUSES)[number]['id'];

/** 取り込んだ書誌。利用者の手直しはここに書かず、Note に重ねる */
export interface Book {
  /** ASIN か ISBN-13。どちらも無ければ書名と著者から作った番号 */
  id: string;
  /** id が書名から作った番号のとき、あとから分かった ASIN */
  asin?: string;
  title: string;
  authors: string[];
  /** 取り込んだときの棚。画面では、下の手がかりから求め直した棚（genres.ts の judgeBook）を使う */
  genre: GenreId;
  /** 棚を決める手がかり。kinds は一覧に付いていた売り場の名前、ndc は図書館の分類で、空文字は探しても無かった印。kinds が無いのは、これを保存していなかった版の本 */
  kinds?: string[];
  ndc?: string;
  /** 0 は未取得 */
  pages: number;
  /** 購入日（ミリ秒）。0 は不明 */
  added: number;
  /** 棚に入った順 */
  seq: number;
  yomi?: string;
  authorYomi?: string;
  /** Kindle.zip に入っていた★評価と既読の印。本人がこのアプリで付けた値（Note）があれば、そちらが勝つ */
  rating?: number;
  status?: Status;
}

/** 利用者の記録。項目があれば「本人が決めた値」で、取り込みでは決して上書きしない */
export interface Note {
  fav?: boolean;
  status?: Status;
  /** 1〜5。0 は消した印 */
  rating?: number;
  memo?: string;
  /** YYYY-MM-DD。空文字は消した印 */
  doneOn?: string;
  genre?: GenreId;
  title?: string;
  authors?: string[];
  /** 0 は「未取得に戻した」印 */
  pages?: number;
  /** 装丁デザインの番号 */
  design?: number;
  /** 手元の画像を表紙にしているとき、その版。画像は covers に入れる */
  image?: string;
  /** 入っているカスタム棚の id */
  shelves?: string[];
  /** 読書タイマーで積んだ、累計の読書時間（分） */
  minutes?: number;
}

/** 自動で集めた本物の表紙を使っている本の image。本人が入れた画像（Note.image）とは、保存する表も分ける */
export const WEB_COVER = 'web';

/** 表紙から拾った、背の色。どれも #rrggbb */
export interface Look {
  /** どの表紙（Item.image）から拾ったか。表紙が替われば、拾い直す */
  image: string;
  /** 地と、その上の文字。上の端の色 top は、地へ溶ける */
  base: string;
  ink: string;
  top: string;
  /** 飾りの線 */
  line: string;
  /** 帯と、その上の文字。帯の無い表紙では空文字 */
  band: string;
  bandInk: string;
}

export interface Shelf {
  id: string;
  name: string;
  seq: number;
}

/** 書誌に記録を重ねた、画面で使う 1 冊 */
export interface Item {
  id: string;
  /** Kindle で開くための番号。ASIN の分からない本では id のまま */
  asin: string;
  title: string;
  authors: string[];
  author: string;
  genre: GenreId;
  /** 棚が決めきれず、図書館の分類（NDC）もまだ調べていない */
  unsure: boolean;
  pages: number;
  /** ページ数が本人の手入力か */
  pagesByHand: boolean;
  added: number;
  seq: number;
  fav: boolean;
  status: Status;
  rating: number;
  memo: string;
  doneOn: string;
  design: number;
  image: string;
  shelves: string[];
  /** 累計の読書時間（分） */
  minutes: number;
  /** 同じシリーズの巻がそろう番号。装丁・背の高さ・地の色のもとになる。書名を直しても変わらない */
  series: number;
  /** 検索用に畳んだ文字列（書名・著者・読み・メモ・ジャンル名） */
  hay: string;
  titleKey: string;
  authorKey: string;
}

export const genreName = (id: GenreId): string => GENRES.find((genre) => genre.id === id)?.name ?? '未分類';
export const statusName = (id: Status): string => STATUSES.find((status) => status.id === id)!.name;
export const isGenre = (value: unknown): value is GenreId => value === 'none' || GENRES.some((genre) => genre.id === value);
export const isStatus = (value: unknown): value is Status => STATUSES.some((status) => status.id === value);

/** message をそのまま画面に出すエラー */
export class LoadError extends Error {
  override name = 'LoadError';
}
