#!/usr/bin/env node
/**
 * やさしい日本語版LP（/easy-ja/）の静的テスト。
 * 使い方: node scripts/test-easy-ja-lp.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const page = read('easy-ja/index.html');
const ORIGIN = 'https://yu-gin-19.github.io';
const REFERRAL_URL = 'https://r10.to/h5zkrv';

const attr = (tag, name) => (tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`)) || [])[1];
const links = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const text = (html) => html.replace(/<[^>]+>/g, '').trim();

const tests = {
  '言語・canonical・OGPがページ自身を指し、hreflangのlinkを置かない'() {
    assert.match(page, /<html lang="ja">/);
    assert.ok(page.includes(`<link rel="canonical" href="${ORIGIN}/easy-ja/" />`));
    assert.ok(page.includes(`<meta property="og:url" content="${ORIGIN}/easy-ja/" />`));
    assert.ok(fs.existsSync(path.join(ROOT, 'easy-ja/ogp.png')));
    assert.doesNotMatch(page, /<link[^>]*hreflang/);
    assert.equal(read('sitemap.xml').split(`<loc>${ORIGIN}/easy-ja/</loc>`).length - 1, 1);
  },
  '4ページの言語切り替えが同じ並びで、現在の言語だけリンクではない'() {
    const langs = [['/', '日本語'], ['/en/', 'English'], ['/easy-ja/', 'やさしい日本語'], ['/vi/', 'Tiếng Việt']];
    for (const [file, self] of [['index.html', '/'], ['en/index.html', '/en/'], ['easy-ja/index.html', '/easy-ja/'], ['vi/index.html', '/vi/']]) {
      const group = read(file).match(/<details class="lang-switch"[\s\S]*?<\/details>/)[0];
      assert.match(read(file), /class="site-logo"[^>]*><img class="site-logo__face" src="\/?images\/header-avatar\.webp" alt=""/, file);
      const items = [...group.matchAll(/<(a|span) (class="lang-switch__item"[^>]*)>([^<]*)<\/\1>/g)];
      assert.deepEqual(items.map((m) => m[3]), langs.map((l) => l[1]), file);
      const label = text(group.match(/<\/span>(<span>[\s\S]*?<\/span>)<svg class="lang-switch__arrow"/)[1]);
      assert.equal(label, langs.find((l) => l[0] === self)[1], file);
      items.forEach((m, i) => {
        const current = langs[i][0] === self;
        assert.equal(m[1], current ? 'span' : 'a', file);
        assert.equal(attr(' ' + m[2], 'aria-current'), current ? 'true' : undefined, file);
        if (!current) assert.equal(attr(' ' + m[2], 'href'), langs[i][0], file);
      });
    }
  },
  '計測リンクの属性とクリック送信値が一致し、IDが重複しない'() {
    const expected = {
      'easy-ja-header-ja': ['/', 'home', 'journey_click', 'internal'],
      'easy-ja-header-en': ['/en/', 'en', 'journey_click', 'internal'],
      'easy-ja-header-vi': ['/vi/', 'vi', 'journey_click', 'internal'],
      'easy-ja-steps-how-to-switch': ['/articles/how-to-switch/', 'how-to-switch', 'journey_click', 'internal'],
      'easy-ja-referral-login': [REFERRAL_URL, 'employee_referral', 'referral_cta_click', 'referral'],
      'easy-ja-referral-campaign-guide': ['/articles/campaign-guide/#section-3b', 'campaign-guide', 'journey_click', 'internal'],
    };
    const tracked = links(page).filter((t) => attr(t, 'data-cta-id'));
    assert.deepEqual(tracked.map((t) => attr(t, 'data-cta-id')), Object.keys(expected));
    assert.equal(page.split('onclick=').length - 1, tracked.length);
    for (const tag of tracked) {
      const id = attr(tag, 'data-cta-id');
      const [href, destination, event, kind] = expected[id];
      const click = attr(tag, 'onclick');
      const sent = Object.fromEntries([...click.matchAll(/'?(\w+)'?:\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
      assert.deepEqual([...click.matchAll(/trackCta\('(\w+)'/g)].map((m) => m[1]), [event], id);
      assert.deepEqual(
        [attr(tag, 'href'), attr(tag, 'data-cta-kind'), attr(tag, 'data-cta-page-type'), attr(tag, 'data-cta-destination')],
        [href, kind, 'easy-ja', destination]
      );
      assert.deepEqual(
        [sent.cta_id, sent.cta_kind, sent.page_type, sent.cta_position, sent.destination],
        [id, kind, 'easy-ja', attr(tag, 'data-cta-position'), destination]
      );
    }
    assert.doesNotMatch(page, /utm_/);
  },
  '紹介リンクは1つだけで、外部リンクは安全属性と新しいタブの案内を持つ'() {
    assert.equal(page.split('r10.to').length - 1, 1);
    for (const m of page.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)) {
      if (!/^https:/.test(attr(m[1], 'href'))) continue;
      assert.equal(attr(m[1], 'target'), '_blank', m[0]);
      assert.equal(attr(m[1], 'rel'), 'noopener noreferrer', m[0]);
      assert.match(m[2], /新しいタブで開きます/, m[0]);
    }
  },
  'ページ内と自サイトのリンク先がある'() {
    for (const tag of links(page)) {
      const [file, id] = attr(tag, 'href').split('#');
      if (/^(https:|tel:)/.test(file)) continue;
      const html = file ? read(path.join(file, 'index.html').replace(/^\//, '')) : page;
      if (id) assert.ok(html.includes(`id="${id}"`), tag);
    }
  },
  '料金・特典額・期限・広告表示が日本語版と同じ数字である'() {
    const body = text(page.slice(page.indexOf('<body')));
    for (const s of ['1,078円', '2,178円', '3,278円', '14,000ポイント', '13,000ポイント', '23時59分', '10秒以上', '4か月後', '7日以内']) {
      assert.ok(body.includes(s), s);
    }
    const banner = /<aside class="disclosure-banner"[\s\S]*?<\/aside>/;
    assert.equal(text(page.match(banner)[0]), text(read('index.html').match(banner)[0]));
    assert.match(page, /<div class="ej-cta">\s*<p[^>]*>PR｜[^<]*公式サイトではありません[^<]*私にも特典が入ることがあります/);
    assert.match(page, /<footer[\s\S]*?PR｜[\s\S]*?両方に特典/);
  },
  '質問の構造化データが本文と一致する'() {
    const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const shown = [...page.matchAll(/<div class="ej-qa"[^>]*>\s*<h3>([\s\S]*?)<\/h3>\s*<p class="ej-qa__a">([\s\S]*?)<\/p>/g)]
      .map((m) => [text(m[1]), text(m[2])]);
    assert.equal(shown.length, 3);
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
