import type { GenreId } from './types.ts';
import { fold } from './text.ts';

/*
 * Amazon のジャンル名（日本語と英語が混ざる）を 10 の棚に分ける。上から順に見て、先に当たった棚に入れる。
 * どの語も fold() を通した形（ひらがな・小文字）で書く。
 */
const SHOP: [GenreId, RegExp][] = [
  ['comic', /こみっく|まんが|漫画|graphic novel|comics?\b|manga/],
  ['mystery', /みすてり|推理|さすぺんす|探偵|ほらー|mystery|thriller|suspense|crime|horror/],
  ['sf', /\bsf\b|ふぁんたじ|らのべ|science fiction|fantasy|らいとのべる|異世界/],
  ['tech', /こんぴゅ|ぷろぐらみんぐ|そふとうぇあ|いんたーねっと|computer|programming|software|technology|web開発|でーたべーす|人工知能|\bit\b/],
  ['business', /びじねす|経済|経営|投資|金融|株|会計|まーけてぃんぐ|仕事術|自己啓発|business|econom|money|finance|invest|career|management/],
  ['science', /(?<!社会|人文)科学|数学|物理|化学|生物|宇宙|天文|医学|自然|工学|(?<!social )science|math|physic|nature|medical|engineering/],
  ['mind', /哲学|思想|宗教|心理|倫理|言語|語学|教育|philosoph|religio|psycholog|self-help|spiritual|language|education/],
  ['society', /歴史|社会|政治|法律|地理|軍事|のんふぃくしょん|伝記|histor|politic|social|\blaw\b|biograph|memoir|nonfiction|military/],
  ['life', /暮らし|料理|ぐるめ|れしぴ|健康|美容|ふぁっしょん|旅行|趣味|すぽーつ|あーと|美術|写真|音楽|でざいん|建築|ぺっと|園芸|子育|実用|楽器|cook|food|health|craft|hobb|home|travel|sport|\barts?\b|えんたーてい|entertain|photo|music|design|garden|parent/],
  ['novel', /小説|文学|文芸|詩|えっせい|随筆|古典|戯曲|れんあい|ろまんす|literature|fiction|poetry|drama|romance|essay|novel/],
];

/** 書名から言い切れるときだけ使う、はっきりした語 */
const TITLE: [GenreId, RegExp][] = [
  ['comic', /こみっくす|\(まんが|漫画/],
  ['mystery', /殺人|事件簿|探偵|密室|名推理/],
  ['tech', /ぷろぐらみんぐ|python|javascript|typescript|linux|aws|あるごりずむ|機械学習|でぃーぷらーにんぐ|そふとうぇあ|えんじにあ|sql|ねっとわーく入門/],
  ['business', /投資|経営|まーけてぃんぐ|仕事術|起業|会計|経済学|ふぁいなんす|営業|りーだーしっぷ/],
  ['science', /数学|物理|量子|宇宙|相対性|化学|生物学|進化論|統計学/],
  ['mind', /哲学|心理学|思想|仏教|禅|瞑想|倫理/],
  ['society', /の歴史|日本史|世界史|戦争|政治|社会学|幕末|昭和史/],
  ['life', /れしぴ|料理|収納|片づけ|片付け|旅行|がーでん|写真術|筋とれ|よが/],
];

/** 「本」「Kindle本」のような、棚を選ぶ手がかりにならない売り場の名前 */
const VAGUE = /^(?:本|kindle ?(?:本|すとあ|store|ebooks?)|洋書|和書|books?|電子書籍|foreign.*|その他|other)$/;

export function pickGenre(names: string[], title = ''): GenreId {
  const folded = names.map((name) => fold(name).trim()).filter((name) => name && !VAGUE.test(name));
  // Amazon のジャンルは 1 冊に何個も付く。棚ごとに票を数え、同数なら細かい棚（上のほう）を選ぶ
  const votes = new Map<GenreId, number>();
  for (const name of folded) {
    const hit = SHOP.find(([, words]) => words.test(name))?.[0];
    if (hit) votes.set(hit, (votes.get(hit) ?? 0) + 1);
  }
  const best = SHOP.map(([id]) => id).sort((a, b) => (votes.get(b) ?? 0) - (votes.get(a) ?? 0))[0]!;
  if (votes.get(best)) return best;
  const text = fold(title);
  return TITLE.find(([, words]) => words.test(text))?.[0] ?? 'none';
}
