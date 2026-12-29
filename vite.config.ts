import { defineConfig } from 'vite';
import { BRAND } from './src/brand.ts';

/**
 * 公開版は、書誌と表紙を探す決まった先のほかへの通信をブラウザに禁じる。通信するのは、詳細画面の再検索を押したときと、
 * 自分の本棚の表紙と分類を自動で取得するとき（設定で止められる）だけで、デモの本棚を見ているあいだは一切しない。
 * archive.org は、Open Library の表紙の置き場所。開発中は Vite の更新通知が要るので外す
 */
const csp = [
  "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' blob: data:",
  "connect-src 'self' https://api.openbd.jp https://ci.nii.ac.jp https://images-na.ssl-images-amazon.com https://covers.openlibrary.org https://archive.org https://*.us.archive.org", "base-uri 'none'", "form-action 'none'",
].join('; ');

export default defineConfig({
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  plugins: [
    {
      name: 'brand',
      transformIndexHtml: (html) => html.replaceAll('%BRAND%', BRAND.name).replaceAll('%DESCRIPTION%', BRAND.description),
    },
    {
      name: 'csp',
      apply: 'build',
      transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
    },
  ],
});
