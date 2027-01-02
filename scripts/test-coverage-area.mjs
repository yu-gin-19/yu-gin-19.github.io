#!/usr/bin/env node
/**
 * 通信エリア記事（/articles/coverage-area/）の静的テスト。計測の変化と、古い情報の復活を防ぐ。
 * 使い方: node scripts/test-coverage-area.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'articles/coverage-area');
const page = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const body = page.slice(page.indexOf('<body'));
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const section = (id) => body.slice(body.indexOf(`id="${id}"`)).split('\n        </section>')[0];
const P = 'coverage-area';
const MAP = 'https://network.mobile.rakuten.co.jp/area/';

// [cta_id, リンク先, イベント, cta_kind, cta_position, destination, 追加の引数]
const CTAS = [
  ['intro-rakuten-map', MAP, 'coverage_map_click', 'official_map', 'intro-step1', 'coverage_map', {}],
  ['top-map-guide', '#area-check', 'journey_click', 'internal', 'top', 'area-check', {}],
  ['top-solutions', '#solutions', 'journey_click', 'internal', 'top', 'solutions', {}],
  ['steps-official-map', MAP, 'coverage_map_click', 'official_map', 'steps-1', 'coverage_map', {}],
  ['mid-fit-check', '/articles/fit-check/', 'journey_click', 'internal', 'mid', 'fit-check', { reader_stage: 'explore' }],
  ['fit-check-link', '/articles/fit-check/', 'journey_click', 'internal', 'area-check-next-b', 'fit-check', {}],
  ['povo-link', '/articles/povo-rakuten-dual-sim/', 'journey_click', 'internal', 'area-check-next-b-povo', 'povo-rakuten-dual-sim', {}],
  ['map-recheck', MAP, 'coverage_map_click', 'official_map', 'area-check-next-b-map', 'coverage_map', {}],
  ['second-line-link', '/articles/second-line/', 'journey_click', 'internal', 'area-check-next-d', 'second-line', {}],
  ['solutions-link', '#solutions', 'journey_click', 'internal', 'area-check-next-c', 'solutions', {}],
  ['referral-a', 'https://r10.to/h5zkrv', 'referral_cta_click', 'referral', 'area-check-next-a', 'employee_referral', { offer_type: 'employee_referral', reader_stage: 'apply' }],
  ['condition-link', '/articles/campaign-guide/', 'journey_click', 'internal', 'area-check-next-a-sub', 'campaign-guide', {}],
  ['bottom-campaign-guide', '/articles/campaign-guide/', 'journey_click', 'internal', 'bottom', 'campaign-guide', { reader_stage: 'consider' }],
  ['bottom-fit-check', '/articles/fit-check/', 'journey_click', 'internal', 'bottom-note', 'fit-check', { reader_stage: 'explore' }],
  ['bottom-savings-calc', '/articles/savings-calc/', 'journey_click', 'internal', 'bottom-note', 'savings-calc', { reader_stage: 'explore' }],
];

const tests = {
  'URL・title・公開日・OGP画像が変わっていない'() {
    assert.ok(page.includes('<title>楽天モバイルが繋がらない？エリア確認と対処法を元担当者が解説</title>'));
    assert.ok(page.includes(`<link rel="canonical" href="https://yu-gin-19.github.io/articles/${P}/" />`));
    assert.ok(page.includes('ogp.png?v=20260816-2'));
    assert.equal(ld[0].datePublished, '2026-05-20');
    const descs = [...page.matchAll(/(?:name|property)="(?:og:)?description" content="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual([...descs, ld[0].description], Array(3).fill(descs[0]));
  },
  '計測リンクの行き先・引数・表示計測の属性が決めた値と一致する'() {
    const got = [...body.matchAll(/<a\b[^>]*onclick="[^"]*"[^>]*>/g)].map(([tag]) => {
      const calls = [];
      new Function('trackCta', tag.match(/onclick="([^"]+)"/)[1])((...a) => calls.push(a));
      const d = (n) => tag.match(new RegExp(`data-cta-${n}="([^"]+)"`))[1];
      return [tag.match(/href="([^"]+)"/)[1], calls, [d('id'), d('kind'), d('page-type'), d('position'), d('destination')]];
    });
    assert.deepEqual(got, CTAS.map(([id, href, ev, kind, pos, dest, extra]) => [
      href,
      [[ev, { cta_id: `${P}-${id}`, cta_kind: kind, page_type: P, cta_position: pos, destination: dest, ...extra }]],
      [`${P}-${id}`, kind, P, pos, dest],
    ]));
    assert.equal(CTAS.length, 15);
    assert.equal(body.match(/onclick=/g).length, CTAS.length);
    assert.equal(body.match(/data-cta-id=/g).length, CTAS.length);
    assert.equal(body.match(/r10\.to/g).length, 1);
    assert.doesNotMatch(body, /utm_/);
  },
  '最初の画面に結論・公式マップ・2つの近道があり、対処への近道は紹介案内より前にある'() {
    const top = body.slice(body.indexOf('<h1'), body.indexOf('id="area-check"'));
    const t = text(top);
    ['自宅通勤・通学路職場・学校', 'まずは、よく使う3か所を確認しましょう。エリア内でも、地下や建物の中ではつながりにくいことがあります。', '楽天モバイル公式のエリアマップを開く', '地図の見方', '今つながらない方へ'].forEach((w) => assert.ok(t.includes(w), w));
    assert.ok(body.indexOf('href="#solutions"') < body.indexOf('r10.to'));
    assert.doesNotMatch(section('solutions'), /r10\.to|campaign-guide/);
  },
  '古い数値・確認できない断定・廃止された地図へのリンクがない'() {
    const all = text(body) + JSON.stringify(ld) + page.slice(0, page.indexOf('</head>'));
    assert.doesNotMatch(all, /99\.9|人口カバー|2026年7月|77市区町村|自動的に|1Mbps|23:00|3分で|最新情報も/);
    assert.doesNotMatch(body, /map_partner/);
  },
  '地図の限界・個人の体験・広告と利益関係の表示がある'() {
    assert.ok(body.indexOf('disclosure-banner') < body.indexOf('<h1'));
    const t = text(body);
    ['PR｜楽天グループ社員が個人で運営', '非公式の紹介ページ', '運営者にも特典が発生します', 'スマホが今どの回線につながっているかは分かりません', '私の場合、地下鉄やビルの高層階でつながりにくいことがありました。筆者個人の体験', '急いで乗り換える必要はありません', '適用には条件があります'].forEach((w) => assert.ok(t.includes(w), w));
  },
  'idの重複がなく、以前のアンカーも使える'() {
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    const keep = ['main-content', 'weak-areas', 'area-check', 'area-check-next', 'solutions', 'improvement-2026'];
    for (const i of [1, 2, 3, 4, 5, 6]) keep.push(`section-${i}`);
    for (const i of [1, 2, 3, 4]) keep.push(`faq-btn-${i}`, `faq-panel-${i}`);
    for (const id of keep) assert.ok(ids.includes(id), id);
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
    const shown = body.split('<div class="faq-item">').slice(1).map((item) => {
      const [, q, short] = item.match(/<span class="faq-question__text">([\s\S]*?)<span class="ca-faq-short">([\s\S]*?)<\/span>\s*<\/span>/);
      const [, answer] = item.match(/<div class="faq-answer__body">([\s\S]*?)<\/div>/);
      assert.match(item, /aria-expanded="false"/);
      return [text(q), text(short + answer)];
    });
    assert.equal(shown.length, 6);
    assert.deepEqual(shown, ld.find((x) => x['@type'] === 'FAQPage').mainEntity.map((x) => [text(x.name), text(x.acceptedAnswer.text)]));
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
