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
const REFERRAL_URL = 'https://r10.to/h5zkrv';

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
      'home-header-en': ['/en/', 'home', 'en', 'journey_click', 'internal'],
      'home-header-easy-ja': ['/easy-ja/', 'home', 'easy-ja', 'journey_click', 'internal'],
      'home-header-vi': ['/vi/', 'home', 'vi', 'journey_click', 'internal'],
      'en-header-ja': ['/', 'en', 'home', 'journey_click', 'internal'],
      'en-header-easy-ja': ['/easy-ja/', 'en', 'easy-ja', 'journey_click', 'internal'],
      'en-header-vi': ['/vi/', 'en', 'vi', 'journey_click', 'internal'],
      'en-referral-login': [REFERRAL_URL, 'en', 'employee_referral', 'referral_cta_click', 'referral'],
      'en-referral-campaign-guide': ['/articles/campaign-guide/', 'en', 'campaign-guide', 'journey_click', 'internal'],
      'en-steps-how-to-switch': ['/articles/how-to-switch/', 'en', 'how-to-switch', 'journey_click', 'internal'],
    };
    for (const [id, [href, pageType, destination, event, kind]] of Object.entries(expected)) {
      const found = links(en + ja).filter((t) => attr(t, 'data-cta-id') === id);
      assert.equal(found.length, 1, id);
      const tag = found[0];
      const click = attr(tag, 'onclick');
      const sent = Object.fromEntries([...click.matchAll(/'?(\w+)'?:\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
      assert.deepEqual([...click.matchAll(/trackCta\('(\w+)'/g)].map((m) => m[1]), [event], id);
      assert.equal(attr(tag, 'href'), href);
      assert.equal(attr(tag, 'data-cta-kind'), kind);
      assert.equal(attr(tag, 'data-cta-page-type'), pageType);
      assert.equal(attr(tag, 'data-cta-destination'), destination);
      assert.deepEqual(
        [sent.cta_id, sent.cta_kind, sent.page_type, sent.cta_position, sent.destination],
        [id, kind, pageType, attr(tag, 'data-cta-position'), destination]
      );
    }
    const enIds = links(en).map((t) => attr(t, 'data-cta-id')).filter(Boolean);
    assert.deepEqual(enIds.sort(), ['en-header-easy-ja', 'en-header-ja', 'en-header-vi', 'en-referral-campaign-guide', 'en-referral-login', 'en-steps-how-to-switch']);
    const jaIds = links(ja).map((t) => attr(t, 'data-cta-id')).filter(Boolean);
    assert.equal(new Set(jaIds).size, jaIds.length);
  },
  '紹介ログインは正規URLの主ボタン1つだけで、条件ガイドと同じURLを使う'() {
    const guide = links(read('articles/campaign-guide/index.html')).find(
      (tag) => attr(tag, 'data-cta-id') === 'campaign-guide-referral-after-points'
    );
    assert.equal(attr(guide, 'href'), REFERRAL_URL);
    assert.equal(en.split('r10.to').length - 1, 1);
    assert.equal(en.split('referral_cta_click').length - 1, 1);
    const tag = links(en).find((l) => attr(l, 'data-cta-id') === 'en-referral-login');
    assert.equal(attr(tag, 'target'), '_blank');
    assert.equal(attr(tag, 'rel'), 'noopener noreferrer');
    const click = attr(tag, 'onclick');
    assert.match(click, /'offer_type': 'employee_referral'/);
    assert.match(click, /'reader_stage': 'apply'/);
    const offer = en.match(/<div class="referral-offer" id="referral-login">[\s\S]*?<\/div>/)[0];
    assert.deepEqual(links(offer).filter((l) => /btn-primary/.test(attr(l, 'class'))), [tag]);
    assert.match(offer, /Log in with a Rakuten ID<span class="en-sr"> \(opens in a new tab\)/);
    assert.match(offer, /before you apply/);
    assert.match(offer, /same Rakuten ID/);
    assert.match(offer, /does not guarantee points/);
  },
  '広告と利益関係の開示がある'() {
    assert.match(en, /<aside class="disclosure-banner"[\s\S]*?<strong>Ad<\/strong> \| A Rakuten Group employee's personal site<\/div>/);
    assert.match(en, /<p class="referral-offer__note">Ad \|[^<]*not an official Rakuten Mobile website[^<]*I may receive a reward[^<]*<\/p>\s*<a class="btn-primary/);
    assert.match(en, /<footer[\s\S]*?Ad \|[\s\S]*?may both receive a reward/);
  },
  '英語版のリンクにUTMを付けない'() {
    assert.doesNotMatch(en, /utm_/);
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
  'リンクごとの言語表記が遷移先と合っている'() {
    // 件数は掲載箇所の数。true は英語への切り替えがない日本語ページ（確認の記録は en/sources.md）
    const RM = 'https://network.mobile.rakuten.co.jp';
    const expected = {
      '/articles/campaign-guide/': [1, true],
      '/articles/how-to-switch/': [1, true],
      [`${RM}/information/news/service/3526/`]: [1, false],
      [`${RM}/guide/mnp/`]: [2, false],
      [`${RM}/area/`]: [1, false],
      [`${RM}/guide/verify/nfc-kyc/`]: [1, false],
      [`${RM}/guide/payment/foreign-residents/`]: [1, false],
    };
    const all = [...en.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)].map((m) => [attr(m[1], 'href'), text(m[2])]);
    for (const [href, [count, jaOnly]] of Object.entries(expected)) {
      const found = all.filter(([h]) => h === href);
      assert.equal(found.length, count, href);
      for (const [, label] of found) assert.equal(/Japanese only/.test(label), jaOnly, `${href}: ${label}`);
    }
    for (const [href, label] of all) if (/Japanese only/i.test(label)) assert.ok(expected[href]?.[1], `${href}: ${label}`);
    for (const [href] of all) if (href.startsWith('/articles/')) assert.ok(expected[href], href);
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
