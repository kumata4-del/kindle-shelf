import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const files = (root: string) => (readdirSync(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name).slice(root.length + 1).replaceAll('\\', '/')).sort();

test('docs/ は、いまのソースから通信なしで作り直したものと 1 バイトも違わない', () => {
  const out = mkdtempSync(join(tmpdir(), 'kindle-shelf-'));
  try {
    // 通信しようとしたら必ず失敗する中継先を渡して作る
    const dead = 'http://127.0.0.1:9';
    execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--base=./', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], {
      env: { ...process.env, HTTP_PROXY: dead, HTTPS_PROXY: dead, npm_config_offline: 'true' },
    });
    assert.deepEqual(files('docs'), files(out));
    for (const name of files(out)) assert.ok(readFileSync(join('docs', name)).equals(readFileSync(join(out, name))), `${name} が違う`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('docs/ から外へ出る先は、書誌と表紙を探す先と、取り寄せ方と Kindle を開くリンクだけ', () => {
  const html = readFileSync('docs/index.html', 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//, 'index.html が外部の部品を読み込んでいる');
  const known = new Set(['api.openbd.jp', 'ci.nii.ac.jp', 'images-na.ssl-images-amazon.com', 'covers.openlibrary.org', 'archive.org', 'www.amazon.co.jp', 'read.amazon.co.jp', 'www.w3.org']);
  // three の警告文などに含まれる説明ページの URL。読み込みには使われない
  const notes = /github\.com|threejs\.org|jcgt\.org|khronos\.org|blog\.selfshadow\.com|wikipedia\.org|discourse/;
  for (const name of files('docs').filter((file) => /\.(js|css|html|svg)$/.test(file))) {
    for (const [, host] of readFileSync(join('docs', name), 'utf8').matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/g)) assert.ok(known.has(host!) || notes.test(host!), `${name}: ${host}`);
  }
});
