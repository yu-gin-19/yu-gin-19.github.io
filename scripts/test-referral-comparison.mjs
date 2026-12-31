#!/usr/bin/env node
/**
 * 友達紹介と従業員紹介の比較記事（/articles/referral-comparison/）の静的テスト。
 * 使い方: node scripts/test-referral-comparison.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const page = read('articles/referral-comparison/index.html');
const recontract = read('articles/rakuten-recontract/index.html');
const guide = read('articles/campaign-guide/index.html');
const URL_ = 'https://yu-gin-19.github.io/articles/referral-comparison/';
const TITLE = '楽天モバイルの友達紹介と従業員紹介の違いは？どっちがお得か社員が徹底比較';
const REFERRAL_URL = 'https://r10.to/h5zkrv';
const attr = (tag, name) => (tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`)) || [])[1];
const links = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const count = (s, part) => s.split(part).length - 1;
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const section = (id) => {
  const start = page.indexOf(`id="${id}"`);
  return page.slice(start, page.indexOf('</section>', start));
};
const caseBox = (id) => section('cases').split('<div class="rc-case"').find((s) => s.includes(`id="${id}"`));

const tests = {
  'title・H1・canonical・OGP・サイトマップが正しい'() {
    assert.ok(page.includes(`<title>${TITLE}</title>`));
    assert.equal(text(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), TITLE);
    assert.ok(page.includes(`<link rel="canonical" href="${URL_}" />`));
    assert.ok(page.includes(`<meta property="og:url" content="${URL_}" />`));
    assert.doesNotMatch(page, /noindex/);
    const png = fs.readFileSync(path.join(ROOT, 'articles/referral-comparison/ogp.png'));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    assert.equal(count(read('sitemap.xml'), `<loc>${URL_}</loc>`), 1);
    assert.match(read('robots.txt'), /Sitemap:/);
  },
  '公開日・更新日・サイトマップの日付がそろっている'() {
    const lastmod = read('sitemap.xml').split(`<loc>${URL_}</loc>`)[1].match(/<lastmod>(.*?)</)[1];
    assert.equal(ld[0].dateModified, lastmod);
    assert.ok(ld[0].datePublished <= ld[0].dateModified);
  },
  'ポイント数が早見図・比較表・契約状況別で一致し、内訳の合計も合う'() {
    const points = (html) => (text(html).match(/\d+,\d{3}(?=pt)/g) || []).map((s) => Number(s.replace(',', '')));
    assert.deepEqual(points(section('conclusion').match(/<div class="rc-map">[\s\S]*?<\/ul>/)[0]), [14000, 13000, 13000, 12000, 14000, 13000]);
    const rows = [...section('compare').matchAll(/<tr role="row"[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    assert.deepEqual(points(rows.find((r) => r.includes('（MNP）'))), [14000, 13000]);
    assert.deepEqual(points(rows.find((r) => r.includes('>新規<small'))), [13000, 12000]);
    const sums = [...rows.find((r) => r.includes('ポイントの分け方')).matchAll(/<span class="rc-split">([\s\S]*?)<\/span><\/span>/g)]
      .map((m) => text(m[1]).match(/\d,\d{3}/g).reduce((a, n) => a + Number(n.replace(',', '')), 0));
    assert.deepEqual(sums, [14000, 13000, 13000, 12000]);
    assert.deepEqual(points(caseBox('case-mnp')), [1000, 14000, 13000]);
    assert.deepEqual(points(caseBox('case-new')), [1000, 13000, 12000]);
    for (const id of ['case-again', 'case-second']) {
      assert.deepEqual(points(caseBox(id)), [14000, 13000]);
      assert.match(caseBox(id), /友達紹介は対象外/);
      assert.match(caseBox(id), /条件を満たせば、従業員紹介のみ対象/);
      assert.match(caseBox(id), /対象外になる場合/);
    }
  },
  '冒頭・早見図・比較表が、比較範囲と再契約の例外を示す'() {
    const top = text(section('conclusion'));
    assert.ok(top.includes('初めての契約なら、紹介特典だけを比べると、従業員紹介が1,000pt多くなります。申し込む本人が受け取るポイントの比較です。'));
    assert.ok(top.includes('再契約と2回線目は、従業員紹介のみ対象になる場合があります。'));
    assert.ok(top.includes('従業員紹介も対象外になる場合があります。'));
    assert.match(text(section('compare')), /条件を満たせば対象.*過去に使ったキャンペーンなどによって、対象外になる場合があります/);
    assert.doesNotMatch(text(section('conclusion') + section('cases')), /従業員紹介だけが対象/);
  },
  '未払いは、支払期限を過ぎた場合に限って書く'() {
    for (const m of text(page).matchAll(/未払い|支払っていない/g)) {
      assert.ok(text(page).slice(m.index - 25, m.index).includes('支払期限を過ぎても'));
    }
  },
  '再契約記事の金額・FAQ・日付が新記事とそろっている'() {
    const body = text(recontract.slice(recontract.indexOf('<main')));
    assert.doesNotMatch(body, /金額をこの記事では確認できていません|金額の対応関係が未確認|そのまま適用されるかどうかは、この記事の執筆時点/);
    const cta = text(recontract.match(/<p class="article-cta__sub">([\s\S]*?)<\/p>/)[1]);
    assert.match(cta, /乗り換え（MNP）は14,000ポイント、新しい電話番号での契約は13,000ポイント/);
    assert.match(cta, /対象外になる場合がある/);
    const rld = JSON.parse(recontract.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const shown = [...recontract.matchAll(/faq-question__text">([\s\S]*?)<\/span>[\s\S]*?faq-answer__body">([\s\S]*?)<\/div>/g)].map((m) => [text(m[1]), text(m[2])]);
    assert.equal(shown.length, 8);
    assert.deepEqual(rld.find((d) => d['@type'] === 'FAQPage').mainEntity.map((f) => [f.name, f.acceptedAnswer.text]), shown);
    const lastmod = read('sitemap.xml').split('/articles/rakuten-recontract/</loc>')[1].match(/<lastmod>(.*?)</)[1];
    assert.equal(rld[0].dateModified, lastmod);
    assert.equal(rld[0].datePublished, '2026-09-30');
  },
  '従業員紹介の額と期限が紹介ガイドと一致する'() {
    for (const s of ['14,000', '13,000', '翌々月末日', '7日以内', '10秒以上', '最大5回線']) {
      assert.ok(text(page).includes(s), s);
      assert.ok(text(guide).includes(s), s);
    }
  },
  '計測リンクの属性とクリック送信値が一致し、IDが重複しない'() {
    const expected = {
      'referral-comparison-case-recontract': ['/articles/rakuten-recontract/', 'rakuten-recontract', 'journey_click', 'internal'],
      'referral-comparison-case-second-line': ['/articles/second-line/', 'second-line', 'journey_click', 'internal'],
      'referral-comparison-next-campaign-guide': ['/articles/campaign-guide/', 'campaign-guide', 'journey_click', 'internal'],
      'referral-comparison-next-referral': [REFERRAL_URL, 'employee_referral', 'referral_cta_click', 'referral'],
    };
    const check = (tag, id, [href, destination, event, kind], pageType) => {
      const click = attr(tag, 'onclick');
      const sent = Object.fromEntries([...click.matchAll(/'?(\w+)'?:\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
      assert.deepEqual([...click.matchAll(/trackCta\('(\w+)'/g)].map((m) => m[1]), [event], id);
      assert.deepEqual(
        [attr(tag, 'href'), attr(tag, 'data-cta-kind'), attr(tag, 'data-cta-page-type'), attr(tag, 'data-cta-destination')],
        [href, kind, pageType, destination]
      );
      assert.deepEqual(
        [sent.cta_id, sent.cta_kind, sent.page_type, sent.cta_position, sent.destination],
        [id, kind, pageType, attr(tag, 'data-cta-position'), destination]
      );
    };
    const tracked = links(page).filter((t) => attr(t, 'data-cta-id'));
    assert.deepEqual(tracked.map((t) => attr(t, 'data-cta-id')), Object.keys(expected));
    assert.equal(count(page, 'onclick='), tracked.length);
    for (const t of tracked) check(t, attr(t, 'data-cta-id'), expected[attr(t, 'data-cta-id')], 'referral-comparison');

    const id = 'campaign-guide-conditions-referral-comparison';
    const fromGuide = links(guide).filter((t) => attr(t, 'href') === '/articles/referral-comparison/');
    assert.equal(fromGuide.length, 1);
    check(fromGuide[0], id, ['/articles/referral-comparison/', 'referral-comparison', 'journey_click', 'internal'], 'campaign');
    assert.equal(count(guide, `data-cta-id="${id}"`), 1);
    assert.equal(count(read('articles/index.html'), 'href="referral-comparison/"'), 1);
    assert.doesNotMatch(page, /utm_/);
  },
  '紹介リンクは従業員紹介を選んだ区画に1つだけある'() {
    assert.equal(count(page, 'r10.to'), 1);
    assert.ok(page.indexOf('r10.to') > page.indexOf('rc-route--emp'));
  },
  'ページ内リンク・サイト内リンクの行き先があり、外部リンクは安全属性を持つ'() {
    for (const tag of links(page)) {
      const href = attr(tag, 'href');
      if (/^https:/.test(href)) {
        assert.equal(attr(tag, 'target'), '_blank', tag);
        assert.equal(attr(tag, 'rel'), 'noopener noreferrer', tag);
        continue;
      }
      const [file, id] = href.split('#');
      const html = file ? read(path.join(file, 'index.html').replace(/^\//, '')) : page;
      if (id) assert.ok(html.includes(`id="${id}"`), tag);
    }
  },
  'FAQは4問で、表示とFAQPageが一致する'() {
    const shown = [...page.matchAll(/<div class="faq-item">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/g)].map((m) => {
      const [, q, short] = m[1].match(/faq-question__text">([\s\S]*?)<span class="rc-faq-short">([\s\S]*?)<\/span>/);
      return [text(q), text(short) + text(m[1].match(/faq-answer__body">([\s\S]*)$/)[1])];
    });
    assert.equal(shown.length, 4);
    const faq = ld.find((d) => d['@type'] === 'FAQPage').mainEntity;
    assert.deepEqual(faq.map((f) => [f.name, f.acceptedAnswer.text]), shown);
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
