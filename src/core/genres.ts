import type { Book, GenreId } from './types.ts';
import { DEMO } from './demo.ts';
import { fold } from './text.ts';

/*
 * 本を 10 の棚に分ける。Amazon のジャンルはとても粗く、「文学・フィクション」だけの本が半分ほどを占めるので、手がかりを強い順に見る。
 *   1 レーベル     「ハヤカワ文庫SF」「電撃文庫」のように、それだけで棚が決まる名前
 *   2 細かい売り場  「ビジネス・経済」など。いちばん票の多い棚。同数なら、書名と NDC が指すほう
 *   3 NDC          図書館の分類。CiNii Books で分かった本だけ
 *   4 書名の語      「病理学」「入門」など
 *   5 粗い売り場    「文学・フィクション」など。ほかに手がかりが無いとき
 * 保存するのは手がかり（Book.kinds と Book.ndc）で、棚は表示のたびに求める。決まりを直すと、取り込み済みの本にもすぐ効く。
 */

/** 書いたままの語を、書名と同じ形（ひらがな・小文字）にしてから正規表現にする */
const words = (source: string, flags = ''): RegExp => new RegExp(fold(source), flags);

/** Amazon のジャンル名（日本語と英語が混ざる）と棚。上から順に見て、先に当たった棚に入れる */
const SHOP: [GenreId, RegExp][] = ([
  ['comic', 'コミック|マンガ|漫画|graphic novel|comics?\\b|manga'],
  ['sf', '(?<![a-z])sf・ホラー'],
  ['mystery', 'ミステリ|推理|サスペンス|探偵|ホラー|mystery|thriller|suspense|crime|horror'],
  ['sf', '(?<![a-z])sf(?![a-z])|ファンタジ|ラノベ|science fiction|fantasy|ライトノベル|異世界'],
  ['novel', '(?:時代|歴史)小説|historical fiction'],
  ['tech', 'コンピュ|プログラミング|ソフトウェア|インターネット|computer|programming|software|technology|web開発|データベース|人工知能|\\bit\\b'],
  ['business', 'ビジネス|経済|経営|投資|金融|株|会計|マーケティング|仕事術|自己啓発|資格|就職|business|econom|money|finance|invest|career|management'],
  ['science', '(?<!社会|人文)科学|数学|物理|化学|生物|宇宙|天文|医学|自然|工学|(?<!social )science|math|physic|nature|medical|engineering'],
  ['mind', '哲学|思想|宗教|心理|倫理|言語|語学|philosoph|religio|psycholog|self-help|spiritual|language'],
  ['society', '歴史|社会|政治|法律|地理|軍事|教育|ノンフィクション|伝記|histor|politic|social|\\blaw\\b|biograph|memoir|nonfiction|military|education'],
  ['life', '暮らし|料理|グルメ|レシピ|健康|美容|ファッション|旅行|趣味|スポーツ|アート|美術|写真|音楽|デザイン|建築|ペット|園芸|子育|実用|楽器|ゲーム|cook|food|health|craft|hobb|home|travel|sport|\\barts?\\b|エンターテイ|entertain|photo|music|design|garden|parent'],
  ['novel', '小説|文学|文芸|詩|エッセイ|随筆|古典|戯曲|恋愛|ロマンス|フィクション|児童|絵本|literature|fiction|poetry|drama|romance|essay|novel|child|young adult'],
] as [GenreId, string][]).map(([id, source]) => [id, words(source)]);

/** 「本」「Kindle本」のような、棚を選ぶ手がかりにならない売り場の名前 */
const VAGUE = /^(?:本|kindle ?(?:本|すとあ|store|ebooks?)|洋書|和書|books?|電子書籍|foreign.*|その他|other)$/;
/** いろいろな棚の本が混ざる、粗い売り場。ほかの手がかりがあれば、そちらに従う */
const ROUGH = words('^(?:(?:文学|文芸|小説|評論|フィクション|literature|fiction|and)[・&、, ]*)+$|社会科学|social science|人文|ノンフィクション|nonfiction|児童|絵本|child|young adult|マンガ・ラノベ|ラノベ・マンガ');

/** それだけで棚が決まるレーベル */
const LABELS: [GenreId, RegExp][] = ([
  ['comic', 'コミックス|[(【][^)】]*(?:コミック|comi(?:cs?|x)|(?<![a-z])kc|(?:マンガ|漫画)文庫|単話|分冊版)'],
  ['sf', '[(【][^)】]*(?:(?<![a-z])sf(?![a-z])|エスエフ)|(?:ハヤカワ|早川)文庫 ?ft|ハヤカワブンコエフティ|(?:ハヤカワ|創元) ?sf'
    + '|(?:電撃|デンゲキ|ファンタジア|ファミ通|スニーカー|ダッシュエックス|ガガ|ビーンズ|ビーズログ|コバルト|ヒーロー|モンスター|オーバーラップ|(?<![a-z])(?:mf|ga|hj)) ?(?:文庫|ブンコ)|電撃の新文芸|ライトノベル|ラノベ|カドカワbooks|mfブックス|toブックス|ツギクルブックス|サーガフォレスト|(?:オーバーラップ|hj|ga|gc|sq[a-z]*|アース・?スター)[ ・]?ノベル'],
  ['mystery', '創元推理|ソウゲンスイリ|(?:ハヤカワ|ポケット)・?ミステリ|創元クライム|論創海外ミステリ|クリスティー文庫|ホラー(?:文庫|ブンコ)|怪談文庫|このミス'],
  ['science', 'ブルーバックス|bluebacks|サイエンス・?アイ新書|岩波科学ライブラリー|ニュートン(?:別冊|ムック|プレス|式)'],
  ['tech', 'オライリー|o\'?reilly|web\\+db press|software design|impress top gear'],
] as [GenreId, string][]).map(([id, source]) => [id, words(source)]);

/** ミステリーのレーベルのうち、SF やファンタジーもあるもの。売り場がそう言えば従う */
const MIXED = words('創元推理|ソウゲンスイリ');
/** 日本の作家のレーベル。SF が多いが、ミステリーもあるので、細かい売り場があればそちらに従う */
const JAPANESE = words('(?:ハヤカワ|早川)文庫 ?ja|ハヤカワブンコジェイ');

/** 書名の語。hard は、小説や漫画の書名にはまず出てこない語。soft は、教養書と分かっているときだけ使う語 */
const SUBJECTS: { id: GenreId; hard: RegExp; soft: RegExp }[] = ([
  ['tech', 'プログラミング|tcp/?ip|python|javascript|typescript|(?<![a-z])(?:java|linux|aws|sql|html|css|php|vba|chatgpt|llm|docker|kubernetes|github|excel)(?![a-z])|アルゴリズム|機械学習|ディープラーニング|深層学習|ソフトウェア|データベース|データサイエン|生成ai|(?:情報|サイバー)セキュリティ|リファクタリング|アジャイル|オブジェクト指向|コンピュータ|webデザイン|webサービス|ネットワーク入門',
    'エンジニア|人工知能|(?<![a-z])(?:ai|it|iot|dx|web|gpt)(?![a-z])|インターネット|パソコン|エクセル|クラウド|システム|コード|データ|暗号|プログラマ'],
  ['business', '投資|資産(?:運用|形成)|(?<![a-z])(?:nisa|ideco|mba|fx)(?![a-z])|マーケティング|仕事術|起業|会計|簿記|決算書|経済学|ファイナンス|リーダーシップ|マネジメント|マネージャー|ビジネス|転職|副業|プレゼン(?!ト)|節税|確定申告|スタートアップ|イノベーション|生産性|時間術|ドラッカー|(?:七|7)つの習慣|経営(?:学|戦略|者|の)|貯金|不動産',
    '経営|経済|金融|金利|お金|金持ち|株|年収|稼|営業|仕事|働き方|会社|企業|社長|上司|部下|会議|戦略|交渉|思考法|問題解決|成功|習慣|資本論|市場|税金|商売|ブランド|キャリア|就活|マネー|カンパニー|儲|富豪|売る|売れ|買う|知的生産|伝え方|伝える|話し方'],
  ['science', '病理|解剖学|生理学|免疫学|薬理学|医学|脳科学|神経科学|量子(?:力学|論|コンピュ)|統計学|相対性理論|相対論|素粒子|微分積分|線形代数|幾何学|確率論|物理学|熱力学|流体力学|電磁気|(?<!文)化学|生物学|分子生物|生命科学|遺伝子|進化論|天文学|宇宙論|地球科学|地質学|周期表|数学|自然科学|生態学|気象学|古生物',
    '量子|統計|確率|物理|宇宙|相対性|(?<!社会|人文|認知|行動)科学|サイエンス|生物|進化|細胞|ウイルス|細菌|ブラックホール|恐竜|元素|素数|定理|人体|脳|病気|がん|薬|医|動物|植物|昆虫|微生物|地震|気象|海洋|工学|遺伝|数式|数字|生き物|いきもの|天気|自然|神経'],
  ['mind', '哲学|倫理学|心理学|精神分析|精神医学|宗教学|言語学|論理学|現象学|構造主義|仏教|般若心経|聖書|論語|マインドフルネス|英文法|英単語|英会話|アドラー|ニーチェ|ソクラテス|ハイデガー|ウィトゲンシュタイン|フロイト|認知科学',
    '思想|倫理|心理|禅|瞑想|宗教|キリスト|イスラム|神道|老子|カント|ヘーゲル|プラトン|ユング|言語|日本語|英語|ことば|言葉|認知|自己肯定|幸福|幸せ|人生|生き方|生きる|悩み|不安|勇気|感情|孤独|(?<!歴史)思考|意識|こころ|心|死|神|愛'],
  ['society', '日本史|世界史|全史|通史|昭和史|社会学|政治学|(?<![魔療])法学|憲法|民俗学|人類学|考古学|地政学|民主主義|資本主義|ジェンダー|フェミニズム|ルポ|ジャーナリズム|安全保障|少子化|高齢化|評伝|回顧録|近現代史|の歴史|歴史学',
    '歴史|史|戦争|戦後|政治|社会|幕末|明治|江戸|戦国|中世|古代|近代|天皇|皇室|法律|裁判|国家|国際|外交|軍|格差|貧困|差別|女性|人口|移民|難民|教育|学校|事件|報道|原発|沖縄|中国|韓国|朝鮮|ロシア|アメリカ|中東|ヨーロッパ|帝国|革命|ナチ|自伝|日本|世界|民族|文明|都市|地図|犯罪|警察'],
  ['life', 'レシピ|作り(?:置|お)き|献立|おかず|収納|片づけ|片付け|断捨離|家庭菜園|ガーデニング|筋トレ|ストレッチ|ダイエット|ヨガ|編み物|手芸|デッサン|写真術|撮影|育児|子育て|地球の歩き方|るるぶ|キャンプ|インテリア|(?:スキン|ヘア|ボディ)ケア',
    '料理|ごはん|弁当|菓子|コーヒー|紅茶|ワイン|日本酒|掃除|家事|暮らし|旅|ガイド|園芸|写真|カメラ|健康|睡眠|食事|食べ|栄養|美容|メイク|ファッション|イラスト|絵|美術|アート|デザイン|建築|音楽|ピアノ|ギター|クラシック|ジャズ|映画|登山|釣り|ランニング|マラソン|ゴルフ|野球|サッカー|将棋|囲碁|猫|犬|赤ちゃん|腸|疲れ'],
] as [GenreId, string, string][]).map(([id, hard, soft]) => ({ id, hard: words(hard, 'g'), soft: words(`${hard}|${soft}`, 'g') }));

/** 物語の書名の語。教養書と分かっている本には使わない */
const STORIES: { id: GenreId; hard: RegExp; soft: RegExp }[] = ([
  ['mystery', '殺人|事件簿|探偵|密室|名推理|推理小説|ミステリー', '事件|推理|刑事|捜査|警視庁|警部|検事|誘拐|犯人|死体|ホームズ|ポアロ|怪談|ホラー|呪い|スパイ'],
  ['sf', 'ファンタジー|異世界|転生|悪役令嬢|魔王|(?<![a-z])sf(?![a-z])', 'アンドロイド|サイバーパンク|勇者|魔法|魔術|竜(?!馬|之介)|ドラゴン|ロボット|タイム・?(?:トラベル|マシン|リープ)|異星|超能力|ダンジョン|スライム'],
] as [GenreId, string, string][]).map(([id, hard, soft]) => ({ id, hard: words(hard, 'g'), soft: words(`${hard}|${soft}`, 'g') }));

/** 教える本の言い回し。これがあれば、漫画や小説の売り場にあっても中身は教養書とみて、soft の語も使う */
const LESSON = words('図解|入門|(?:マンガ|まんが|漫画|イラスト|図|ゼロから|よく|すぐ|早)[^ ]{0,4}(?:わか|分か|学|読)|わかる|分かる|教科書|講義|授業|しくみ|仕組み|基礎|基本|大全|事典|辞典|図鑑|ハンドブック|完全ガイド|教養|とは何か|(?:する|なる|ための|人の)技術|(?:する|ための)方法|超訳');
/** 「病理学」「統計学」のような学問の名前。「数学」は漫画の題にもなるので、漢字 3 字から。「日本文学全集」や「大学」は違う */
const FIELD = /\p{sc=Han}{2,}(?<!(?<![天人])文|大)学(?![園校院生年部者級])/u;
/** 教養書のレーベル。小説の売り場にあっても、小説ではない */
const FACTUAL = words('新書(?!太閤記)|選書|叢書|学術文庫|学芸文庫|ビジネス人文庫|ハヤカワ文庫 ?nf|ハヤカワブンコエヌエフ|ノンフィクション(?:文庫|ブンコ)|メチエ');

/** 書名の中で、いちばん後ろに出てくる語の棚。日本語は「経営者のための心理学」のように、後ろの語が中身を表す。副題は、本題に手がかりが無いときだけ見る */
function hint(lists: typeof SUBJECTS, strength: 'hard' | 'soft', title: string): GenreId | undefined {
  const whole = title.replace(/[([【〈].*?[)\]】〉]/g, ' '); // 括弧の中はレーベルか巻数。「(中公クラシックス)」は音楽の本ではない
  for (const text of [whole.split(/[:―—~|]| - /)[0]!, whole]) {
    let [best, end, size]: [GenreId | undefined, number, number] = [undefined, 0, 0];
    for (const list of lists) for (const { index, 0: { length } } of text.matchAll(list[strength])) {
      if (index + length > end || (index + length === end && length > size)) [best, end, size] = [list.id, index + length, length];
    }
    if (best) return best;
  }
  return undefined;
}

/** 図書館の分類（NDC）の番号と棚。総記（0 類）のように、棚を決められない番号は undefined */
export function ndcGenre(ndc: string): GenreId | undefined {
  const n = Number(ndc.match(/^\d{1,3}/)?.[0].padEnd(3, '0') ?? NaN), at = (from: number, to = from) => n >= from && n <= to;
  if (at(7) || at(547, 548)) return 'tech';
  if (at(726)) return /^726\.[5-9]/.test(ndc) ? 'life' : 'comic'; // 726.5 より後ろは、挿絵と絵本
  if (at(330, 359) || at(670, 679) || /^159\.4/.test(ndc)) return 'business'; // 159.4 は、経営訓とビジネス訓
  if (at(100, 199) || at(800, 899)) return 'mind';
  if (at(200, 329) || at(360, 399) || at(70, 79)) return 'society';
  if (/^498\.[35]/.test(ndc)) return 'life'; // 健康法と栄養
  if (at(520, 529) || at(590, 599) || at(620, 629) || at(645) || at(700, 799)) return 'life';
  if (at(400, 589)) return 'science';
  if (at(600, 699)) return 'business';
  if (/^9[1-9]6/.test(ndc)) return 'society'; // 文学の 6 は、記録・手記・ルポルタージュ
  return at(900, 999) ? 'novel' : undefined;
}

/** 棚と、もう調べ直さなくてよいか（sure）。sure でない本だけ、NDC を探しに行く */
export function judge(names: string[], title: string, ndc = ''): { genre: GenreId; sure: boolean } {
  const text = fold(title);
  const votes = new Map<GenreId, number>();
  const rough = new Set<GenreId>();
  for (const name of names.map((one) => fold(one).trim())) {
    const id = !VAGUE.test(name) && SHOP.find(([, test]) => test.test(name))?.[0];
    if (!id) continue;
    if (ROUGH.test(name)) rough.add(id);
    else votes.set(id, (votes.get(id) ?? 0) + 1);
  }
  const label = LABELS.find(([, test]) => test.test(text))?.[0];
  if (label && !(MIXED.test(text) && votes.has('sf') && !votes.has('mystery'))) return { genre: label, sure: true };
  const official = ndcGenre(ndc);
  if (votes.has('comic') || (official === 'comic' && rough.has('comic'))) return { genre: 'comic', sure: true };

  const story = hint(STORIES, 'soft', text), taught = LESSON.test(text) || FACTUAL.test(text), lesson = taught || FIELD.test(text);
  const checked = !rough.has('comic') || lesson || Boolean(official); // 「マンガ・ラノベ」も付いていれば漫画かもしれないので、NDC で確かめる
  if (votes.size) {
    const most = Math.max(...votes.values()), tied = [...votes.keys()].filter((id) => votes.get(id) === most);
    if (tied.length === 1) return { genre: tied[0]!, sure: checked };
    const clue = [official, story, hint(SUBJECTS, 'soft', text)].find((id) => id && tied.includes(id));
    // 手がかりが無ければ、めったに付かないほうの売り場を信じる
    return { genre: clue ?? (tied.includes('sf') ? 'sf' : SHOP.find(([id]) => tied.includes(id))![0]), sure: Boolean(clue) && checked };
  }

  if (JAPANESE.test(text) && (!official || official === 'novel')) return { genre: story ?? 'sf', sure: true };
  if (official === 'novel') return { genre: story ?? (rough.has('comic') ? 'sf' : 'novel'), sure: true }; // 漫画とラノベの売り場にある小説は、ラノベ
  if (official) return { genre: official, sure: true };

  const factual = lesson || rough.has('mind') || rough.has('society');
  if (lesson || !rough.has('comic')) { // 漫画の題には、どんな言葉も出てくる
    const firm = taught || (factual && !rough.has('novel')); // 小説の売り場では、「…のレシピ」や「…学」も小説の題かもしれない
    const fixed = (firm ? undefined : hint(STORIES, 'hard', text)) ?? hint(SUBJECTS, 'hard', text);
    if (fixed) return { genre: fixed, sure: firm };
    const guess = factual ? hint(SUBJECTS, 'soft', text) : rough.size ? story : undefined;
    if (guess) return { genre: guess, sure: false };
  }
  if (rough.has('novel') && rough.size === 1 && FACTUAL.test(text)) return { genre: 'society', sure: false };
  const shelf = rough.has('comic') && rough.has('novel') ? 'novel' : SHOP.find(([id]) => rough.has(id))?.[0];
  return { genre: shelf ?? 'none', sure: false };
}

export const pickGenre = (names: string[], title = '', ndc = ''): GenreId => judge(names, title, ndc).genre;

/** 売り場の名前を保存していなかった版の本。前の版が選んだ棚を、その棚になりえた売り場に読み替える */
const FORMER: Record<GenreId, string[]> = {
  novel: ['文学・フィクション'], mind: ['政治・哲学・社会科学'], society: ['ノンフィクション'], comic: ['マンガ・ラノベ'],
  mystery: ['ミステリー'], sf: ['SF・ファンタジー'], business: ['ビジネス'], science: ['科学'], tech: ['コンピュータ'], life: ['暮らし'], none: [],
};
/** 取り込んだ本の、いまの決まりでの棚。架空のデモの本は、決めてある棚のまま */
export const judgeBook = ({ id, title, genre, kinds, ndc }: Book): { genre: GenreId; sure: boolean } =>
  (id.startsWith(DEMO) ? { genre, sure: true } : judge(kinds ?? FORMER[genre], title, ndc));
