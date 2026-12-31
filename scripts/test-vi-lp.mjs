#!/usr/bin/env node
/**
 * ベトナム語版LP（/vi/）の静的テスト。4言語の切り替えの並びは test-easy-ja-lp.mjs で確認する。
 * 使い方: node scripts/test-vi-lp.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const page = read('vi/index.html');
const ORIGIN = 'https://yu-gin-19.github.io';
const REFERRAL_URL = 'https://r10.to/h5zkrv';
const attr = (tag, name) => (tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`)) || [])[1];
const links = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const tests = {
  '言語・canonical・OGPがページ自身を指し、hreflangのlinkを置かない'() {
    assert.match(page, /<html lang="vi">/);
    assert.ok(page.includes(`<link rel="canonical" href="${ORIGIN}/vi/" />`));
    assert.ok(page.includes(`<meta property="og:url" content="${ORIGIN}/vi/" />`));
    assert.ok(fs.existsSync(path.join(ROOT, 'vi/ogp.png')));
    assert.doesNotMatch(page, /<link[^>]*hreflang/);
    assert.equal(read('sitemap.xml').split(`<loc>${ORIGIN}/vi/</loc>`).length - 1, 1);
  },
  '計測リンクの属性とクリック送信値が一致し、IDが重複しない'() {
    const expected = {
      'vi-header-ja': ['/', 'home', 'journey_click', 'internal'],
      'vi-header-en': ['/en/', 'en', 'journey_click', 'internal'],
      'vi-header-easy-ja': ['/easy-ja/', 'easy-ja', 'journey_click', 'internal'],
      'vi-steps-how-to-switch': ['/articles/how-to-switch/', 'how-to-switch', 'journey_click', 'internal'],
      'vi-referral-login': [REFERRAL_URL, 'employee_referral', 'referral_cta_click', 'referral'],
      'vi-referral-campaign-guide': ['/articles/campaign-guide/#section-3b', 'campaign-guide', 'journey_click', 'internal'],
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
        [href, kind, 'vi', destination]
      );
      assert.deepEqual(
        [sent.cta_id, sent.cta_kind, sent.page_type, sent.cta_position, sent.destination],
        [id, kind, 'vi', attr(tag, 'data-cta-position'), destination]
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
      assert.match(m[2], /mở trong tab mới/, m[0]);
    }
  },
  'リンク先があり、日本語ページへのリンクは言語を明記する'() {
    for (const m of page.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)) {
      const [file, id] = attr(m[1], 'href').split('#');
      if (/^(https:|tel:)/.test(file)) continue;
      const html = file ? read(path.join(file, 'index.html').replace(/^\//, '')) : page;
      if (id) assert.ok(html.includes(`id="${id}"`), m[1]);
      if (file.startsWith('/articles/')) assert.match(m[2], /\(tiếng Nhật\)/, m[0]);
    }
  },
  '料金・特典・期限・例外の数字がやさしい日本語版と一致する'() {
    const body = text(page.slice(page.indexOf('<body')));
    const easy = text(read('easy-ja/index.html'));
    for (const [vi, ja] of [
      ['1.078 yên', '1,078円'], ['2.178 yên', '2,178円'], ['3.278 yên', '3,278円'],
      ['14.000 điểm', '14,000ポイント'], ['13.000 điểm', '13,000ポイント'], ['110 yên', '110円'],
      ['ít nhất 10 giây', '10秒以上'], ['23:59', '23時59分'], ['ngày 31 tháng 3 năm 2027', '3月31日'],
      ['trong vòng 7 ngày, tính cả ngày đăng ký', '申しこんだ日を入れて7日以内'], ['Từ ngày thứ 8', '8日目から'],
      ['3 đợt, bắt đầu từ tháng thứ tư', '4か月後から、3回'], ['6 tháng, tính cả ngày nhận điểm', 'もらった日を入れて、6か月'],
      ['0800-805-0805', '0800-805-0805'],
    ]) {
      assert.ok(body.includes(vi), vi);
      assert.ok(easy.includes(ja), ja);
    }
  },
  '広告と利益関係の説明が、冒頭・紹介ボタンの直前・フッターにある'() {
    assert.match(page, /<aside class="disclosure-banner"[\s\S]*?<strong>Quảng cáo<\/strong> \| Trang cá nhân của nhân viên Rakuten<\/div>/);
    const pr = /Quảng cáo \| Tôi là nhân viên của Tập đoàn Rakuten\.[^<]*không phải trang chính thức[^<]*tôi cũng có thể nhận được phần thưởng\./.source;
    assert.match(page, new RegExp(`<div class="ej-cta">\\s*<p[^>]*>${pr}</p>\\s*<a class="btn-primary"`));
    assert.match(page, new RegExp(`<footer[\\s\\S]*?${pr}`));
    assert.ok(page.indexOf('Khi nào bạn có thể không nhận được điểm?') < page.indexOf('r10.to'));
  },
  '質問の構造化データが本文と一致する'() {
    const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const shown = [...page.matchAll(/<div class="ej-qa"[^>]*>\s*<h3>([\s\S]*?)<\/h3>\s*<p class="ej-qa__a">([\s\S]*?)<\/p>/g)]
      .map((m) => [text(m[1]), text(m[2])]);
    assert.equal(shown.length, 3);
    assert.deepEqual(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), shown);
  },
  '文字は結合済み（NFC）で、日本語は言語を指定した要素の中だけにある'() {
    assert.equal(page, page.normalize('NFC'));
    const body = page.slice(page.indexOf('<body')).replace(/<!--[\s\S]*?-->/g, '');
    const rest = body.replace(/<(a|span)\b[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/g, '');
    assert.deepEqual(rest.match(/[\u3040-\u30ff\u4e00-\u9fff]+/g), null);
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
