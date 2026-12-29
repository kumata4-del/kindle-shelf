import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, SIDES } from '../src/core/prefs.ts';
import { timeText } from '../src/core/text.ts';
import { clockText, createSide } from '../src/record/timer.ts';

const MINUTE = 60_000;

for (const minutes of SIDES.filter(Boolean)) test(`${minutes} 分の片面: 針は時間のとおりに外周から内周へ進み、ちょうどの長さで終わる`, () => {
  let now = 5000;
  const side = createSide(minutes, () => now);
  assert.deepEqual([side.groove, side.done, side.running, clockText(side)], [0, false, false, `${minutes}:00`]);
  side.start();
  let credited = 0;
  for (let second = 1; second <= minutes * 60; second++) {
    now += 1000;
    assert.ok(Math.abs(side.groove - second / (minutes * 60)) < 1e-9);
    assert.equal(side.done, second === minutes * 60);
    credited += side.take();
    assert.equal(credited, Math.floor(second / 60), '1 分たつごとに 1 分ずつ足す');
  }
  assert.equal(clockText(side), '0:00');
  now += 3 * MINUTE; // 内周に着いたのに気づくまで、間が空いた
  side.stop();
  assert.deepEqual([side.groove, side.take()], [1, 0], '決めた長さより多くは足さない');
});

test('途中で針を上げると、そこで止まる。1 分に満たない分は足さず、続きから下ろせば合わせて数える', () => {
  let now = 0;
  const side = createSide(25, () => now);
  side.start(); now += 59_000; side.stop();
  assert.equal(side.take(), 0);
  now += 60 * MINUTE; // 止めている間は進まない
  assert.equal(clockText(side), '24:01');
  side.start(); side.start(); now += 2 * MINUTE; side.stop(); side.stop();
  assert.equal(side.take(), 2);
  assert.ok(Math.abs(side.groove - (2 * MINUTE + 59_000) / (25 * MINUTE)) < 1e-9);
  side.reset();
  assert.deepEqual([side.groove, side.take(), side.running], [0, 0, false], '次の盤は外周から');
});

test('画面が隠れて合図が来なくても、時刻の差で数える。時計が戻っても、減らない', () => {
  let now = 0;
  const side = createSide(15, () => now);
  side.start(); now += 40 * MINUTE;
  assert.deepEqual([side.done, side.take()], [true, 15]);
  side.reset(); side.start(); now -= 5 * MINUTE;
  assert.deepEqual([side.elapsed, side.take()], [0, 0]);
  now += 10 * MINUTE;
  assert.equal(side.take(), 5);
  now -= 4 * MINUTE;
  assert.equal(side.take(), 0, '記録に足した分は、引かない');
});

test('フリー再生は終わらず、針は内周で待つ。止め忘れても 1 回に 3 時間まで', () => {
  let now = 0;
  const side = createSide(0, () => now);
  side.start(); now += 10 * MINUTE + 5000;
  assert.deepEqual([side.groove > 0.5 && side.groove < 0.51, side.done, clockText(side)], [true, false, '10:05']);
  now += 30 * MINUTE;
  assert.deepEqual([side.groove, side.done, side.take()], [1, false, 40]);
  now += 9 * 60 * MINUTE;
  assert.equal(side.take(), 140);
  side.stop(); side.start(); now += 60 * MINUTE;
  assert.equal(side.take(), 60, '針を下ろし直せば、また数える');
});

test('読書時間の表記と、設定に無い長さや音量の直し方', () => {
  assert.deepEqual([0, 5, 60, 85, 1500].map(timeText), ['0 分', '5 分', '1 時間', '1 時間 25 分', '25 時間']);
  assert.deepEqual([check({}).side, check({ side: 0 }).side, check({ side: 7 as never }).side], [25, 0, 25]);
  assert.deepEqual([check({ volume: 0 }).volume, check({ volume: 9 }).volume, check({ crackle: 'x' as never }).crackle], [0, 0.6, 0.3]);
});
