/** 表紙の長い辺。これより大きく描く場所は無い */
export const MAX_SIDE = 1000;
/** この大きさまでの画像は、作り直さずそのまま保存する。2,000 冊に付けても、1 つの JSON のバックアップ（文字列の上限は 5 億字あまり）に収まる */
const HEAVY = 190_000;

/** 選んだ画像を、保存に向く大きさに縮める。読めない画像なら null */
export async function shrinkImage(file: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#fff'; // 透けた画像の地が黒くならないように
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  } catch {
    return null;
  }
}
/** たくさんの表紙を手早くしまうため、重い画像だけを縮める */
export const fitImage = async (file: Blob): Promise<Blob | null> => (file.size > HEAVY ? shrinkImage(file) : file);

const SIGNS: [string, RegExp][] = [['image/jpeg', /^\xff\xd8\xff/], ['image/png', /^\x89PNG/], ['image/webp', /^RIFF[^]{4}WEBP/]];
/** 名前ではなく先頭の 12 バイトで、画像の形式を確かめる。表紙に使えないものは null */
export async function readPicture(file: Blob): Promise<Blob | null> {
  const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  const type = SIGNS.find(([, sign]) => sign.test(head))?.[0];
  return type ? fitImage(file.slice(0, file.size, type)) : null;
}
