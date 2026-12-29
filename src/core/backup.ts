import type { Book, Note, Shelf } from './types.ts';
import { isGenre, isStatus, LoadError } from './types.ts';
import { DESIGN_COUNT } from './query.ts';
import { isAsin, isDay } from './text.ts';
import type { Arrival, Library } from './merge.ts';

const FORMAT = 'kindle-shelf-backup';

async function toDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${blob.type};base64,${btoa(text)}`;
}

function toBlob(url: unknown): Blob | undefined {
  const found = typeof url === 'string' && url.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!found) return undefined;
  try {
    return new Blob([Uint8Array.from(atob(found[2]!), (c) => c.charCodeAt(0))], { type: found[1]! });
  } catch {
    return undefined;
  }
}

export async function makeBackup({ books, notes, shelves }: Library, covers: Map<string, Blob>, now = new Date()): Promise<string> {
  const images = await Promise.all([...covers].map(async ([id, blob]) => [id, await toDataUrl(blob)] as const));
  return JSON.stringify({
    format: FORMAT,
    version: 1,
    exportedAt: now.toISOString(),
    books,
    notes: Object.fromEntries(notes),
    shelves,
    covers: Object.fromEntries(images),
  });
}

export const isBackup = (data: any): boolean => data?.format === FORMAT;

const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.slice(0, max) : '');
const count = (value: unknown, max: number): number => (typeof value === 'number' && value >= 0 && value <= max ? Math.round(value) : 0);
const names = (value: unknown): string[] => (Array.isArray(value) ? value.map((name) => text(name, 200)).filter(Boolean).slice(0, 50) : []);

function readBook(value: any, seq: number): Book[] {
  const id = text(value?.id, 200);
  const title = text(value?.title, 500);
  if (!id || !title) return [];
  const [yomi, authorYomi, rating] = [text(value.yomi, 500), text(value.authorYomi, 500), count(value.rating, 5)];
  return [{
    id,
    title,
    authors: names(value.authors),
    genre: isGenre(value.genre) ? value.genre : 'none',
    ...(Array.isArray(value.kinds) && { kinds: names(value.kinds) }),
    ...(typeof value.ndc === 'string' && /^[\d.]{0,12}$/.test(value.ndc) && { ndc: value.ndc }),
    pages: count(value.pages, 9999),
    added: count(value.added, 4102444800000),
    seq,
    ...(typeof value.asin === 'string' && isAsin(value.asin) && { asin: value.asin }),
    ...(yomi && { yomi }),
    ...(authorYomi && { authorYomi }),
    ...(rating && { rating }),
    ...(isStatus(value.status) && { status: value.status }),
  }];
}

/** 手で書き換えられたファイルかもしれないので、型の合う項目だけを通す */
function readNote(value: any): Note {
  const note: Note = {};
  if (!value || typeof value !== 'object') return note;
  if (typeof value.fav === 'boolean') note.fav = value.fav;
  if (isStatus(value.status)) note.status = value.status;
  if (typeof value.rating === 'number') note.rating = count(value.rating, 5);
  if (typeof value.memo === 'string') note.memo = text(value.memo, 2000);
  if (value.doneOn === '' || isDay(value.doneOn)) note.doneOn = value.doneOn;
  if (isGenre(value.genre)) note.genre = value.genre;
  if (text(value.title, 500)) note.title = text(value.title, 500);
  if (Array.isArray(value.authors)) note.authors = names(value.authors);
  if (typeof value.pages === 'number') note.pages = count(value.pages, 9999);
  if (typeof value.design === 'number') note.design = count(value.design, DESIGN_COUNT - 1);
  if (text(value.image, 100)) note.image = text(value.image, 100);
  if (Array.isArray(value.shelves)) note.shelves = names(value.shelves);
  if (typeof value.minutes === 'number') note.minutes = count(value.minutes, 9999999);
  return note;
}

export function readBackup(data: any): Arrival {
  if (data.version !== 1) throw new LoadError('このバックアップは、新しい版のアプリで書き出されたものです。ページを読み込み直してから、もう一度入れてください。');
  const books = (Array.isArray(data.books) ? data.books : []).flatMap(readBook) as Book[];
  if (!books.length) throw new LoadError('バックアップの中に本がありませんでした。');
  const known = new Set(books.map(({ id }) => id));
  const entries = (value: unknown) => Object.entries(value && typeof value === 'object' ? value : {}).filter(([id]) => known.has(id));
  const shelves: Shelf[] = (Array.isArray(data.shelves) ? data.shelves : []).flatMap((shelf: any, seq: number) => {
    const [id, name] = [text(shelf?.id, 200), text(shelf?.name, 60)];
    return id && name ? [{ id, name, seq }] : [];
  });
  const notes = new Map(entries(data.notes).map(([id, note]) => [id, readNote(note)]));
  return {
    books,
    notes,
    shelves,
    covers: new Map(entries(data.covers).flatMap(([id, url]) => {
      const blob = toBlob(url);
      return blob ? [[id, blob] as const] : [];
    })),
    restore: notes,
  };
}
