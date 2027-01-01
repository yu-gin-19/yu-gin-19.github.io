#!/usr/bin/env node
/**
 * 向き・不向き診断（/articles/fit-check/）の静的テスト。
 * 判定関数そのものの境界は test-fit-check-diagnosis.mjs、ここでは全512通りとページ側の結び付きを確かめる。
 * 使い方: node scripts/test-fit-check-page.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Diagnosis from '../components/fit-check-diagnosis.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'articles/fit-check');
const page = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const body = page.slice(page.indexOf('<body'));
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

const C = 'journey_click';
// [cta_id, リンク先, kind, position, destination, result, event, reader_stage]
const CTAS = [
  ['fit-check-nav-campaign-guide', '/articles/campaign-guide/', 'internal', 'nav', 'campaign-guide', '', C, 'explore'],
  ['fit-check-result-fit-referral', 'https://r10.to/h5zkrv', 'referral', 'result-fit', 'employee_referral', 'fit', 'referral_cta_click', 'apply'],
  ['fit-check-result-fit-condition-link', '/articles/campaign-guide/', 'internal', 'result-fit-sub', 'campaign-guide', 'fit', C, 'apply'],
  ['fit-check-result-maybe-area-link', '/articles/coverage-area/', 'internal', 'result-maybe', 'coverage-area', 'maybe', C, 'consider'],
  ['fit-check-result-maybe-condition-link', '/articles/campaign-guide/', 'internal', 'result-maybe-sub', 'campaign-guide', 'maybe', C, 'consider'],
  ['fit-check-result-unfit-detail-link', '#section-detail-unfit', 'internal', 'result-unfit', 'fit-check-detail-unfit', 'unfit', C, 'consider'],
  ['fit-check-bottom-campaign-guide', '/articles/campaign-guide/', 'internal', 'bottom', 'campaign-guide', '', C, 'consider'],
];
const tags = [...body.matchAll(/<a\b[^>]*data-cta-id="([^"]+)"[^>]*>/g)];

const tests = {
  'URL・title・description・OGPが変わっていない'() {
    assert.ok(page.includes('<title>楽天モバイルに向いてる人・向いてない人｜元担当者の1分診断</title>'));
    assert.ok(page.includes('<link rel="canonical" href="https://yu-gin-19.github.io/articles/fit-check/" />'));
    assert.ok(page.includes('content="楽天モバイルが自分に向いているかを1分で確認。生活圏・データ量・通話・サポートの必要度をチェックし、'));
    assert.ok(page.includes('OGP_fit-check.png?v=20260816-2'));
  },
  '9項目のID・ラベル・補足・判定用クラスがそろっている'() {
    const inputs = [...body.matchAll(/<input id="([^"]+)" class="([^"]+)" type="checkbox" aria-describedby="([^"]+)"/g)];
    assert.deepEqual(inputs.map((m) => m[1]).sort(), ['fit-check-1', 'fit-check-2', 'fit-check-3', 'fit-check-4', 'fit-check-5', 'unfit-check-1', 'unfit-check-2', 'unfit-check-3', 'unfit-check-4']);
    for (const [, id, cls, desc] of inputs) {
      assert.ok(body.includes(`<label for="${id}">`), id);
      assert.equal(desc, `${id}-desc`);
      assert.ok(body.includes(`<p id="${desc}">`), desc);
      const want = ['diagnosis-input', `diagnosis-input--${id.split('-')[0]}`];
      if (id === 'fit-check-1') want.push('diagnosis-input--coverage-ok');
      if (id === 'unfit-check-1') want.push('diagnosis-input--coverage-stop');
      assert.deepEqual(cls.split(' '), want);
    }
    assert.doesNotMatch(body, /<details/);
  },
  '全512通りで、停止条件→エリア未確認→数の順に判定される'() {
    const count = { initial: 0, fit: 0, maybe: 0, unfit: 0 };
    for (let bits = 0; bits < 512; bits++) {
      const on = [...Array(9)].map((_, i) => (bits >> i) & 1);
      const fit = on.slice(0, 5).reduce((a, b) => a + b);
      const unfit = on.slice(5).reduce((a, b) => a + b);
      const want = !bits ? 'initial' : on[5] ? 'unfit' : !on[0] ? 'maybe'
        : fit >= 3 && unfit <= 1 ? 'fit' : fit <= 2 && unfit >= 2 ? 'unfit' : 'maybe';
      const got = Diagnosis.diagnoseFitCheck({ fit, unfit, coverageOk: !!on[0], coverageStop: !!on[5] });
      assert.equal(got.resultKey, want, `bits=${bits}`);
      count[got.resultKey]++;
    }
    assert.deepEqual(count, { initial: 1, fit: 44, maybe: 191, unfit: 276 });
  },
  '計測リンク7個の行き先・属性・クリック時の引数が変わっていない'() {
    assert.deepEqual(tags.map((m) => m[1]), CTAS.map((c) => c[0]));
    tags.forEach(([tag], i) => {
      const [id, href, kind, pos, dest, result, event, stage] = CTAS[i];
      assert.ok(tag.includes(`href="${href}"`), id);
      const attr = (n) => (tag.match(new RegExp(`data-cta-${n}="([^"]*)"`)) || [])[1];
      assert.equal(attr('kind'), kind);
      if (pos !== 'nav') assert.deepEqual([attr('page-type'), attr('position'), attr('destination'), attr('result') || ''], ['fit-check', pos, dest, result]);
      const calls = [];
      new Function('trackCta', tag.match(/onclick="([^"]+)"/)[1])((...a) => calls.push(a));
      const want = { page_type: 'fit-check', cta_position: pos, reader_stage: stage, destination: dest, cta_id: id, cta_kind: kind };
      if (kind === 'referral') want.offer_type = 'employee_referral';
      if (result) want.diagnosis_result = result;
      assert.deepEqual(calls, [[event, want]]);
    });
    assert.equal(body.match(/onclick=/g).length, 7);
    assert.doesNotMatch(body, /utm_/);
  },
  '結果ごとの案内は最初は隠れ、紹介ボタンは「向いている」結果の中だけにある'() {
    for (const key of ['fit', 'maybe', 'unfit']) assert.match(body, new RegExp(`id="result-cta-${key}" hidden`));
    assert.equal(body.split('https://r10.to/').length, 2);
    const at = body.indexOf('https://r10.to/');
    assert.ok(body.indexOf('id="result-cta-fit"') < at && at < body.indexOf('id="result-cta-maybe"'));
    assert.equal(body.split('id="diagnosis-live"').length, 2);
  },
  '「判断が分かれる」の補足は、どの回答でも矛盾しない（理由は動的メッセージだけが説明する）'() {
    const block = body.slice(body.indexOf('id="result-cta-maybe"'), body.indexOf('id="result-cta-unfit"'));
    const note = text(block.match(/<p class="referral-offer__note">([\s\S]*?)<\/p>/)[1]);
    assert.equal(note, '乗り換える前に、よく使う場所の電波状況と、キャンペーンの適用条件を確認しましょう。');
    assert.doesNotMatch(note, /済んでいない|未確認|注意条件|多め/);
    // 同じ補足が出る回答ごとに、理由が正しく分かれている
    const reason = (fit, unfit, coverageOk) => {
      const r = Diagnosis.diagnoseFitCheck({ fit, unfit, coverageOk, coverageStop: false });
      assert.equal(r.resultKey, 'maybe');
      return r.message;
    };
    for (const fit of [1, 2]) assert.match(reason(fit, 0, true), /^向き不向きが分かれる結果です/);
    assert.match(reason(1, 0, false), /^生活圏を確認できるまでは判断を保留/);
    assert.match(reason(3, 2, true), /^注意条件が多めです/);
  },
  '特典額・広告表示・停止条件の説明がある'() {
    assert.ok(body.indexOf('disclosure-banner') < body.indexOf('<h1'));
    ['乗り換え14,000pt', '乗り換え以外13,000pt', '運営者にも特典が発生します', 'エリア外か通信不足で、予備の回線も用意できない', '屋内や地下ではつながりにくい場合がある'].forEach((w) => assert.ok(text(body).includes(w), w));
  },
  'idの重複がなく、以前の見出しへのリンクも使える'() {
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ['section-premise', 'section-fit', 'section-unfit', 'section-result', 'section-result-detail', 'section-detail-fit', 'fit-detail-1', 'fit-detail-2', 'fit-detail-3', 'section-detail-unfit', 'unfit-detail-1', 'unfit-detail-2', 'unfit-detail-3', 'unfit-detail-4', 'section-summary', 'section-faq', 'section-related', 'faq-btn-1', 'faq-btn-2', 'faq-btn-3', 'faq-btn-4']) {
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
      const [, q, short] = item.match(/<span class="faq-question__text">([\s\S]*?)<span class="fc-faq-short">([\s\S]*?)<\/span>\s*<span class="faq-question__icon"/);
      const [, answer] = item.match(/<div class="faq-answer__body">([\s\S]*?)<\/div>/);
      return [text(q), text(short + answer.replace(/<p class="fc-faq-link">[\s\S]*?<\/p>/, ''))];
    });
    assert.equal(shown.length, 4);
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
