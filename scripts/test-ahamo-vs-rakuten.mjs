#!/usr/bin/env node
/**
 * ahamoとの比較記事（/articles/ahamo-vs-rakuten/）の静的テスト。
 * 使い方: node scripts/test-ahamo-vs-rakuten.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'articles/ahamo-vs-rakuten');
const page = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const body = page.slice(page.indexOf('<body'));
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const yen = (n) => `${n.toLocaleString('en-US')}円`;

// 公式料金（税込の基本料、2027-01-01確認）
const rakuten = (gb) => (gb <= 3 ? 1078 : gb <= 20 ? 2178 : 3278);
// limit: 上限設定（GB）。高速通信を続けられるかも返す
const ahamo = (gb, limit = 120) => {
  const used = Math.min(gb, limit);
  return { fee: used <= 40 ? 3135 : used <= 60 ? 4125 : 5115, fast: gb <= limit };
};
const part = (from, to) => text(body.slice(body.indexOf(from), body.indexOf(to, body.indexOf(from))));

const tests = {
  'URL・title・description・OGPが変わっていない'() {
    assert.ok(page.includes('<title>楽天モバイルとahamoを比較｜社員が正直に選ぶならどっち？</title>'));
    assert.ok(page.includes('<link rel="canonical" href="https://yu-gin-19.github.io/articles/ahamo-vs-rakuten/" />'));
    assert.ok(page.includes('content="楽天モバイルとahamoをどっちにするか迷っている方へ。料金・通信品質・ポイント・通話を徹底比較。'));
    assert.ok(page.includes('ogp.png?v=20260816-2'));
  },
  '料金の境目（3／20／40GBちょうどと超過、上限設定の有無）が正しい'() {
    const at = (gb, limit) => [rakuten(gb), ahamo(gb, limit).fee, ahamo(gb, limit).fast];
    assert.deepEqual(at(3), [1078, 3135, true]);
    assert.deepEqual(at(3.01), [2178, 3135, true]);
    assert.deepEqual(at(20), [2178, 3135, true]);
    assert.deepEqual(at(20.01), [3278, 3135, true]);
    assert.deepEqual(at(40), [3278, 3135, true]);
    assert.deepEqual(at(40.01), [3278, 4125, true]);
    assert.deepEqual(at(40.01, 40), [3278, 3135, false]);
    assert.deepEqual(at(60.01, 60), [3278, 4125, false]);
    assert.deepEqual(at(120.01), [3278, 5115, false]);
  },
  '早見表の金額と差額が計算と一致する'() {
    const rows = body.match(/<table class="av-quick">[\s\S]*?<\/table>/)[0].split('<tr').slice(2).map(text);
    const has = (row, ...parts) => parts.forEach((p) => assert.ok(row.includes(p), `${row} に ${p} がない`));
    has(rows[0], '3GB以下', yen(rakuten(3)), `${yen(ahamo(3).fee - rakuten(3))}安い`);
    has(rows[1], '3GB超〜20GB以下', yen(rakuten(20)), `${yen(ahamo(20).fee - rakuten(20))}安い`);
    has(rows[2], '20GB超〜40GB以下', yen(rakuten(40)), yen(ahamo(40).fee), `${yen(rakuten(40) - ahamo(40).fee)}安い`);
    has(rows[4], '高速のまま', '40GB超〜120GB以下', yen(ahamo(60).fee), yen(ahamo(120).fee), `${yen(ahamo(60).fee - rakuten(60))}以上安い`);
    has(rows[5], '上限設定', yen(ahamo(50, 40).fee), '最大1Mbps');
    assert.doesNotMatch(rows[5], /安い/); // 速度が違うため優劣を示さない
  },
  '料金グラフの範囲・条件・金額が、図と一覧のどちらでも正しい'() {
    const fig = body.match(/<figure class="av-steps">[\s\S]*?<\/figure>/)[0];
    const caption = text(fig.match(/<figcaption>[\s\S]*?<\/figcaption>/)[0]);
    ['ahamoの上限を設定せず、高速のまま使う場合', '20GBを超えた月'].forEach((w) => assert.ok(caption.includes(w), w));
    const bars = [...fig.matchAll(/<div class="av-steps__bar">([\s\S]*?)<\/div>/g)].map((m) => text(m[1]));
    const items = [...fig.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
    assert.deepEqual(bars, [40, 60, 120].map((gb) => yen(ahamo(gb).fee)));
    assert.deepEqual(items, [[20, 40], [40, 60], [60, 120]].map(([over, max]) => {
      const [r, a] = [rakuten(max), ahamo(max).fee];
      assert.deepEqual([rakuten(over + 0.01), ahamo(over + 0.01).fee], [r, a]); // 範囲内で料金が変わらない
      return `${over}GB超〜${max}GB以下ahamo${yen(a)}楽天モバイル${yen(r)}${a < r ? 'ahamo' : '楽天'}が${yen(Math.abs(a - r))}安い`;
    }));
    // 文字の拡大で一覧に切り替わっても、条件の説明は隠さず、両社の金額を出す
    const css = fs.readFileSync(path.join(DIR, 'article.css'), 'utf8');
    assert.doesNotMatch(css, /figcaption[^{}]*\{[^}]*display:\s*none/);
    assert.match(css, /@container[^{]*\{[^@]*\.av-steps__fee \{ display: block; \}/);
  },
  '家族割の比較と、下限のない料金範囲の表記がない'() {
    const family = part('<section id="family">', '</section>');
    assert.equal(rakuten(40) - 110 - ahamo(40).fee, 33);
    assert.ok(family.includes('20GB超〜40GB以下なら、ahamoの方が33円安くなります'));
    const all = text(body) + JSON.stringify(ld);
    assert.doesNotMatch(all, /(?<!超〜)40GB以下なら|(?:40|60|120)GBまで(?:ahamoが|楽天が)/);
  },
  '平均21GBの2例の合計と差額が計算と一致する'() {
    const cases = body.split('<figure class="av-case">').slice(1).map((c) => text(c.split('</figure>')[0]));
    [[21, 21, 21], [19, 21, 23]].forEach((gbs, i) => {
      const r = gbs.reduce((s, g) => s + rakuten(g), 0);
      const a = gbs.reduce((s, g) => s + ahamo(g).fee, 0);
      assert.equal(gbs.reduce((s, g) => s + g, 0) / 3, 21);
      assert.ok(cases[i].includes(`楽天の3か月合計${yen(r)}`));
      assert.ok(cases[i].includes(`ahamoの3か月合計${yen(a)}`));
      assert.ok(cases[i].includes(`${yen(r < a ? r : a)}${yen(Math.abs(r - a))}安い`));
    });
  },
  '紹介先と計測の引数が変わっていない'() {
    const calls = [...body.matchAll(/<a href="([^"]+)"[^>]*?onclick="(trackCta\([^"]*\))"/g)].map((m) => `${m[1]} ${m[2]}`);
    const j = (pos, dest) => `/articles/${dest}/ trackCta('journey_click', {'page_type': 'ahamo-vs-rakuten', 'cta_position': '${pos}', 'reader_stage': 'consider', 'destination': '${dest}'})`;
    assert.deepEqual(calls, [
      j('mid', 'savings-calc'),
      j('mid-note', 'campaign-guide'),
      "https://r10.to/h5zkrv trackCta('referral_cta_click', {'page_type': 'ahamo-vs-rakuten', 'cta_position': 'mid-referral', 'offer_type': 'employee_referral', 'reader_stage': 'consider'})",
      j('bottom', 'savings-calc'),
      j('bottom-note', 'campaign-guide'),
    ]);
    assert.equal(body.split('trackCta(').length - 1, 5);
    assert.doesNotMatch(body, /utm_/);
  },
  '広告表示・運営者の利益・条件の説明がある'() {
    assert.ok(body.indexOf('disclosure-banner') < body.indexOf('<h1'));
    assert.ok(text(body).includes('運営者にも特典が発生します'));
    const points = part('<section id="points">', '</section>');
    ['エントリー', '2,000pt', '期間限定ポイント', '7,315円'].forEach((w) => assert.ok(points.includes(w), w));
    const call = part('<section id="call">', '</section>');
    ['30秒22円', '5分以内は無料', '1回15分まで無料', '0570', '188'].forEach((w) => assert.ok(call.includes(w), w));
  },
  'idの重複がなく、以前の見出しへのリンクも使える'() {
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ['section-1', 'section-2', 'section-3', 'section-4', 'section-5', 'section-6', 'section-7', 'conclusion', 'price', 'network', 'points', 'call', 'for-who', 'honest-summary', 'faq']) {
      assert.ok(ids.includes(id), id);
    }
  },
  'ページ内・サイト内リンクの行き先があり、外部リンクは安全属性を持つ'() {
    for (const [tag, href] of body.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>/g)) {
      if (/^https?:/.test(href)) {
        assert.match(tag, /target="_blank"/);
        assert.match(tag, /rel="noopener noreferrer"/);
        continue;
      }
      const [p, hash] = href.split('#');
      const file = p ? path.join(ROOT, p, 'index.html') : path.join(DIR, 'index.html');
      assert.ok(fs.existsSync(file), href);
      if (hash) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${hash}"`), href);
    }
  },
  'FAQの表示と構造化データが一致する'() {
    const qa = ld.find((x) => x['@type'] === 'FAQPage').mainEntity;
    const shown = body.split('<div class="faq-item">').slice(1).map((item) => {
      const [, q, short] = item.match(/<span class="faq-question__text">([\s\S]*?)<span class="av-faq-short">([\s\S]*?)<\/span><\/span>/);
      const [, answer] = item.match(/<div class="faq-answer__body">([\s\S]*?)<\/div>/);
      return [text(q), text(short + answer)];
    });
    assert.equal(shown.length, 5);
    assert.deepEqual(shown, qa.map((x) => [text(x.name), text(x.acceptedAnswer.text)]));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (e) {
    failed++;
    console.error(`NG - ${name}\n${e.message}`);
  }
}
console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} 件成功`);
process.exit(failed ? 1 : 0);
