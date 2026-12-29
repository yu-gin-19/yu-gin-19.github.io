#!/usr/bin/env node
/**
 * 英語版LP（/en/）と日英切り替えの静的テスト。
 * 使い方: node scripts/test-en-lp.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const en = read('en/index.html');
const ja = read('index.html');
const ORIGIN = 'https://yu-gin-19.github.io';

const attr = (tag, name) => (tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`)) || [])[1];
const links = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const text = (html) =>
  html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

const tests = {
  '言語とcanonicalが各ページ自身を指す'() {
    assert.match(en, /<html lang="en">/);
    assert.match(ja, /<html lang="ja">/);
    assert.ok(en.includes(`<link rel="canonical" href="${ORIGIN}/en/" />`));
    assert.ok(ja.includes(`<link rel="canonical" href="${ORIGIN}/" />`));
  },
  '相互hreflangは設定しない（内容が対応する言語版ではないため）'() {
    for (const html of [en, ja]) assert.doesNotMatch(html, /<link[^>]*hreflang/);
  },
  'サイトマップに/en/が1件だけある'() {
    assert.equal(read('sitemap.xml').split(`<loc>${ORIGIN}/en/</loc>`).length - 1, 1);
  },
  '計測リンクの属性とクリック送信値が一致し、IDが重複しない'() {
    const expected = {
      'home-header-en': ['/en/', 'home', 'en'],
      'en-header-ja': ['/', 'en', 'home'],
      'en-referral-campaign-guide': ['/articles/campaign-guide/', 'en', 'campaign-guide'],
      'en-steps-how-to-switch': ['/articles/how-to-switch/', 'en', 'how-to-switch'],
    };
    for (const [id, [href, pageType, destination]] of Object.entries(expected)) {
      const found = links(en + ja).filter((t) => attr(t, 'data-cta-id') === id);
      assert.equal(found.length, 1, id);
      const tag = found[0];
      const click = attr(tag, 'onclick');
      const sent = Object.fromEntries([...click.matchAll(/'?(\w+)'?:\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
      assert.ok(click.startsWith("trackCta('journey_click'"), id);
      assert.equal(attr(tag, 'href'), href);
      assert.equal(attr(tag, 'data-cta-page-type'), pageType);
      assert.equal(attr(tag, 'data-cta-destination'), destination);
      assert.deepEqual(
        [sent.cta_id, sent.cta_kind, sent.page_type, sent.cta_position, sent.destination],
        [id, 'internal', pageType, attr(tag, 'data-cta-position'), destination]
      );
    }
    const enIds = links(en).map((t) => attr(t, 'data-cta-id')).filter(Boolean);
    assert.equal(enIds.length, 3);
    const jaIds = links(ja).map((t) => attr(t, 'data-cta-id')).filter(Boolean);
    assert.equal(new Set(jaIds).size, jaIds.length);
  },
  '英語版に申込リンク・申込イベント・UTMがない'() {
    assert.doesNotMatch(en, /referral_cta_click|r10\.to|referral-application-employee|utm_/);
  },
  '紹介条件の具体的な達成期限を書かず、公式条件の確認を案内する'() {
    const referral = en.match(/<section[^>]*id="referral"[\s\S]*?<\/section>/)[0];
    const faq = en.match(/<section[^>]*id="faq"[\s\S]*?<\/section>/)[0];
    assert.doesNotMatch(en, /second month after|March 31|January 2027/);
    for (const html of [referral, faq]) {
      assert.doesNotMatch(html, /23:59/);
      assert.match(html, /within the set period/i);
      assert.match(html, /latest official conditions/);
    }
    assert.match(referral, /within 7 days/);
  },
  'ページ内リンクの行き先がある'() {
    for (const tag of links(en)) {
      const href = attr(tag, 'href');
      if (href.startsWith('#')) assert.ok(en.includes(`id="${href.slice(1)}"`), href);
    }
  },
  '日本語ページへのリンクに言語の案内がある'() {
    for (const m of en.matchAll(/<a\b[^>]*href="\/articles\/[^>]*>([\s\S]*?)<\/a>/g)) assert.match(m[1], /Japanese only/);
  },
  'FAQの構造化データが本文と一致する'() {
    const ld = JSON.parse(en.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const shown = [
      ...en.matchAll(/faq-question__text">([\s\S]*?)<\/span>\s*<span class="faq-question__icon[\s\S]*?faq-answer__body">([\s\S]*?)<\/p>/g),
    ].map((m) => [text(m[1]), text(m[2])]);
    assert.ok(shown.length > 0);
    assert.deepEqual(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), shown);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try {
    fn();
    console.log(`[OK] ${name}`);
  } catch (e) {
    failed++;
    console.error(`[NG] ${name}\n${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
