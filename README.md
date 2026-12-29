# Kindle Shelf Studio

- 公開アプリ（GitHub Pages）：https://kumata4-del.github.io/kindle-shelf/

Amazon から取り寄せた `Kindle.zip` を、3D の CD・レコード棚と書斎の本棚にして眺める Web アプリです。
はじめて開くと、架空の本 112 冊のデモが並びます。

- **育つ本棚**: 2 回目からは新しい本だけを足します。お気に入り、評価、読了日、メモ、棚、手で直したページ数や表紙は変わりません。
- **本物の表紙**: `Kindle.zip` を入れると、表紙を自動で集めて付けます。表紙のフォルダを画面に落として、まとめて付けることもできます。
- **3D レコード棚**（はじめの画面）: フロー、クレート、ウォール、リングの 4 つの棚を縦に流して眺め、5 機種のプレーヤーにのせます。夜のリスニングバーと昼のギャラリー。
- **読書タイマーと BGM**: 片面を 15、25、45 分に決めると、針がその時間で内周まで進みます。ジャンルに合う BGM が流れ、読んだ時間が本ごとに貯まります。
- **書斎本棚**: 10 ジャンルの棚、ページ数に比例した背の厚さ、お気に入りの面陳、3 つのテーマ。
- **今日の 1 冊を引く**: 未読、200 ページ以下、ジャンル、カスタム棚などの条件で、1 冊か 3 冊を選びます。

## データの扱い

- ファイルはブラウザの中だけで読み、どこにも送りません。記録はそのブラウザの IndexedDB に入ります。
- `Kindle.zip` に含まれる認証情報の CSV は、中身を読まずに飛ばします（[SPEC.md](SPEC.md) に詳しく書いてあります）。
- 外部と通信するのは、次の 2 つのときだけです。デモの本棚を見ているあいだは、1 件も通信しません。
  - **自分の本棚の表紙を自動で集めるとき。** 本の番号（ASIN か ISBN）を Amazon の画像サーバーと Open Library へ、番号で見つからない本は書名と著者名を CiNii Books へ、ページ数の分からない本は ISBN を openBD へ送ります。「本棚のデータ」の「表紙」で止められます。
  - **自分の本棚の本の詳細で、「書誌を再検索」を押したとき。** 送る先は openBD、CiNii Books、Amazon の画像サーバーです。
- お気に入り、メモ、評価、読書時間は、どこにも送りません。
- このリポジトリには、架空のデモ以外の蔵書データは入っていません。

## 動かす

Node.js 24 以降が必要です。

```sh
npm ci --ignore-scripts
npm run dev      # 開発
npm test         # 単体テスト（docs/ が作り直しと一致するかも確かめる）
npm run build    # docs/ を作り直す
```

`docs/` をそのまま GitHub Pages で公開できます。実際の Chrome での通し検証は `python -X utf8 tests/browser.py` です（Windows、Playwright for Python が必要）。

名前を変えるときは [`src/brand.ts`](src/brand.ts) だけを直してください。

## 文書

[SPEC.md](SPEC.md) 仕様、[DECISIONS.md](DECISIONS.md) 決めたことと理由、[TASKS.md](TASKS.md) 作業の状態、[HANDOFF.md](HANDOFF.md) 引き継ぎ。

個人が作った非公式のアプリで、Amazon とは関係ありません。Kindle は Amazon.com, Inc. またはその関連会社の商標です。
同梱している書体とライブラリの使用許諾は [`public/licenses.txt`](public/licenses.txt) にあります。
