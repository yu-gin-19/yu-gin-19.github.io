#!/usr/bin/env node
/**
 * デメリット記事（/articles/demerits/）の静的テスト。対象外番号の誤案内と計測の変化を防ぐ。
 * 使い方: node scripts/test-demerits.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'articles/demerits');
const page = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const body = page.slice(page.indexOf('<body'));
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const section = (id) => body.slice(body.indexOf(`id="${id}"`)).split('</section>')[0];
const faqText = JSON.stringify(ld.find((x) => x['@type'] === 'FAQPage'));

// [cta_position, リンク先, reader_stage, destination]
const CTAS = [
  ['top', '/articles/fit-check/', 'explore', 'fit-check'],
  ['mid', '/articles/fit-check/', 'explore', 'fit-check'],
  ['bottom-fit', '/articles/fit-check/', 'consider', 'fit-check'],
  ['bottom-campaign', '/articles/campaign-guide/', 'consider', 'campaign-guide'],
  ['bottom-note', '/articles/savings-calc/', 'explore', 'savings-calc'],
];

const tests = {
  'URL・title・description・OGPが変わっていない'() {
    assert.ok(page.includes('<title>楽天モバイルのデメリット4つ｜おすすめしない人と対策を元担当者が解説</title>'));
    assert.ok(page.includes('<link rel="canonical" href="https://yu-gin-19.github.io/articles/demerits/" />'));
    assert.ok(page.includes('<meta name="description" content="楽天モバイルの主なデメリット4つを元担当者が解説。電波、Rakuten Link、店舗・オンラインサポート、1年以内の解約手数料について、影響を受けやすい人と契約前の確認方法をまとめます。" />'));
    assert.ok(page.includes('ogp.png?v=20260816-2'));
  },
  '計測リンク5件の行き先・引数・順序が変わっていない'() {
    const got = [...body.matchAll(/<a\b[^>]*onclick="[^"]*"[^>]*>/g)].map(([tag]) => {
      const calls = [];
      new Function('trackCta', tag.match(/onclick="([^"]+)"/)[1])((...a) => calls.push(a));
      return [tag.match(/href="([^"]+)"/)[1], calls];
    });
    assert.deepEqual(got, CTAS.map(([pos, href, stage, dest]) => [href, [['journey_click', { page_type: 'demerits', cta_position: pos, reader_stage: stage, destination: dest }]]]));
    assert.equal(body.match(/onclick=/g).length, 5);
    assert.doesNotMatch(body, /utm_|r10\.to|data-cta-id/);
  },
  '0570・188などの対象外番号に、15分かけ放題を勧めていない'() {
    const call = text(section('demerit2'));
    assert.ok(call.includes('0570や188などは、RakutenLinkでも15分（標準）通話かけ放題でも無料通話の対象外です。よく電話する窓口に一般の電話番号があるか、公式サイトで確認しましょう。'));
    // 1つの文・項目の中で、対象外番号とオプションの追加・検討・有利を結び付けない
    for (const html of [body, faqText]) {
      for (const s of html.split(/。|<\/(?:li|p|dt|dd|h\d|a)>/).map(text)) {
        if (/対象外|0570|188/.test(s) && /かけ放題/.test(s)) assert.doesNotMatch(s, /検討|追加する|付ける|付けた|おすすめ/, s);
      }
    }
    // 表の「0570・188など」の列は、3つのかけ方すべてで対象外
    const cells = [...section('demerit2').matchAll(/<td([^>]*)data-l="0570・188など">([\s\S]*?)<\/td>/g)];
    assert.equal(cells.length, 3);
    cells.forEach((c) => assert.equal(text(c[2]), '対象外'));
    assert.match(call, /標準の電話アプリで一般の番号によくかけるなら、15分（標準）通話かけ放題を付ける/);
  },
  'iPhoneとAndroidの着信・SMSの違いを分けている'() {
    const [, iphone, android] = section('call-os').match(/<dt>iPhone<\/dt>([\s\S]*?)<dt>Android<\/dt>([\s\S]*?)<\/dl>/);
    assert.match(text(iphone), /標準の電話アプリに着信.*標準のメッセージアプリで送ります.*3\.3円から/);
    assert.ok(text(iphone).includes('国内は全角70文字まで3.3円からです。15分（標準）通話かけ放題に加入している場合は、国内SMSも追加料金なしで送信できます。1日の送信上限があります。'));
    assert.match(text(android), /RakutenLinkで受けられます.*RakutenLinkから送れば、国内は無料/);
  },
  '解約手数料は対象・上限・例外をそろえて示し、一律請求と書かない'() {
    const t = text(section('demerit4'));
    assert.ok(t.includes('1年以内の解約最強プランは最大1,078円。かからない場合もある'), '見出しはプラン名を示す');
    ['2025年4月1日以降に申し込んで使い始め、1年以内に解約した回線', '最大1,078円', '1年を過ぎて解約0円', '初期契約解除や、譲渡・承継', '1,100円'].forEach((w) => assert.ok(t.includes(w), w));
    assert.doesNotMatch(text(body) + text(faqText), /必ず手数料|一律1,078円|必ず1,078円/);
    // 解約と無関係な文脈も含め、1,078円には必ず「最大」が付く
    assert.doesNotMatch(text(body) + text(faqText), /(?<!最大)1,078円/);
  },
  '4項目とも「困りやすい人→契約前の確認→対策」の順で、上の一覧から移動できる'() {
    for (const i of [1, 2, 3, 4]) {
      const s = section(`demerit${i}`);
      assert.deepEqual([...s.matchAll(/<div class="dm-steps__\w+"><dt>([^<]+)</g)].map((m) => m[1]), ['困りやすい人', '契約前の確認', '対策']);
    }
    const pick = body.match(/<nav class="dm-pick"[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...pick.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ['#demerit1', '#demerit2', '#demerit3', '#demerit4']);
    assert.ok(text(pick).startsWith('乗り換える前に、どこが気になりますか？'));
  },
  '広告表示・個人の体験・屋内の注意・現状維持の案内がある'() {
    assert.ok(body.indexOf('disclosure-banner') < body.indexOf('<h1'));
    const t = text(body);
    ['PR｜楽天グループ社員が個人で運営', '地下鉄やビルの高層階では、つながりにくいと感じることがあります。筆者個人の体験', '地図どおりにつながらない場合があります', '今の会社のままにする', '運営者にも特典が発生します'].forEach((w) => assert.ok(t.includes(w), w));
  },
  'idの重複がなく、以前のアンカーも使える'() {
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    const keep = ['main-content', 'demerit1', 'demerit2', 'demerit3', 'demerit4', 'section-fit', 'section-check', 'section-related'];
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
      const [, q, short] = item.match(/<span class="faq-question__text">([\s\S]*?)<span class="dm-faq-short">([\s\S]*?)<\/span>\s*<span class="faq-question__icon"/);
      const [, answer] = item.match(/<div class="faq-answer__body">([\s\S]*?)<\/div>/);
      assert.match(item, /aria-expanded="false"/);
      return [text(q), text(short + answer)];
    });
    assert.equal(shown.length, 4);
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
