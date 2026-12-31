# G106 確認記録

- 開始main：8a5dfa7b5687917971f2a77e6936c5c5fb678550
- SOURCE_SHA：0784faa0c6c1056db9a17296939feec304f0f27d
- 公式ページの確認：2026年12月31日 16:15〜16:18（JST）

## 出典対応

主張ごとの根拠見出し・適用期間・例外は `articles/referral-comparison/sources.md` に記載。

| 項目 | 友達紹介（1784） | 従業員紹介（2162） |
|---|---|---|
| 乗り換え | 13,000（5,000＋4,000＋4,000） | 14,000（5,000＋5,000＋4,000） |
| 新規 | 12,000（4,000×3） | 13,000（5,000＋4,000＋4,000） |
| 再契約・2回線目 | 対象外 | 対象（1人5回線まで） |
| 申込後のログイン | 対象外 | 申込日を含め7日以内なら対象の場合あり |

内訳の合計と、早見図・比較表・契約状況別の一致は `scripts/test-referral-comparison.mjs` で検算。

## 契約例ごとの突合

| 契約例 | 早見図 | 案内先と結論 |
|---|---|---|
| 初めて・乗り換え | 14,000／13,000 | #case-mnp：未ログインなら従業員紹介。差1,000 |
| 初めて・新規 | 13,000／12,000 | #case-new：未ログインなら従業員紹介。差1,000 |
| 再契約 | 14,000・13,000／対象外 | #case-again：従業員紹介だけ |
| 2回線目 | 14,000・13,000／対象外 | #case-second：従業員紹介だけ |
| 友達リンクで先にログイン | 先に確認が必要 | #both-links：公式に記載なし。申込前に窓口へ |
| 最強U-NEXTが初めて | 先に確認が必要 | #unext：5,000ptとの併用で有利な方が変わる。申込前に窓口へ |

## 計測の対象

| data-cta-id | 行き先 | クリック時のイベント |
|---|---|---|
| referral-comparison-case-recontract | /articles/rakuten-recontract/ | journey_click |
| referral-comparison-case-second-line | /articles/second-line/ | journey_click |
| referral-comparison-next-campaign-guide | /articles/campaign-guide/ | journey_click |
| referral-comparison-next-referral | 既存の紹介URL（r10.to） | referral_cta_click |
| campaign-guide-conditions-referral-comparison（紹介ガイド側） | /articles/referral-comparison/ | journey_click |

393px・1200pxで、cta_viewは1回（画面外に出て戻っても増えない）、クリックは1回、別種は0回。ローカルで捕捉し、外部への送信は遮断した。

計測しないリンク（新記事の本文内18件。クリックしてもイベント0件）：パンくず2件、ページ内リンク10件、公式ページ5件（両制度の公式ルール、友達紹介の公式ページ、問い合わせ窓口2件）、併用の説明にある紹介ガイド内FAQへのリンク1件。ヘッダー・フッターのリンクと記事一覧のカードも、既存の隣接項目と同じく対象外。

## 検索エンジン向けの設定

canonical（自己参照）、noindexなし、robots.txtのSitemap行、サイトマップに1回、記事一覧と紹介ガイドからの内部リンク、構造化データ（Article・BreadcrumbList・FAQPage、FAQは表示文と一致）、OGP（1200×630）を確認。登録できる状態までの確認で、Googleへの登録申請・登録確認はしていない。

## 未確認

- WebKit（iPhoneのSafari相当）での表示。作業環境にChromiumしかない
- 友達紹介で先にログインした後の、従業員紹介への変更可否と優先順位
- 従業員紹介と最強U-NEXT 5,000pt（3293）の併用可否
- 紹介者の画面に氏名・電話番号などが表示されるか
- データタイプの従業員紹介の特典額（規約に個別の記載なし。新規受付は停止中）
- コード3452の規約本文
- 紹介URL（r10.to）は公式ドメインへの転送だけ確認。ログイン後の画面は未確認

## 公開日に行うこと

- 両規約の金額・対象者・期限・併用一覧、データタイプの受付、終了告知を再照合
- datePublished・dateModified・サイトマップのlastmodは公開目標日の2027-01-03で仮置き。公開日が変わる場合は合わせる
