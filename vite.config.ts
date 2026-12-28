import { defineConfig } from 'vite';
import { BRAND } from './src/brand.ts';

/**
 * 公開版は、決めた 3 つの書誌サイトのほかへの通信をブラウザに禁じる。3 つへも、詳細画面のボタンを押したときしか通信しない。
 * 開発中は Vite の更新通知が要るので外す
 */
const csp = [
  "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' blob: data:",
  "connect-src 'self' https://api.openbd.jp https://ci.nii.ac.jp https://images-na.ssl-images-amazon.com", "base-uri 'none'", "form-action 'none'",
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
