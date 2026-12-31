# vi/ 出典記録

対象：ベトナム語版LP「Chuyển sang Rakuten Mobile, giữ nguyên số điện thoại」（G099）
確認日：2026年12月31日（日本時間。下表の公式ページを同日に取得し、日本語の原文と照合）
翻訳：公式の日本語原文、日本語トップ、`articles/campaign-guide/`、`easy-ja/` から直接作成。英語版からの重訳はしていない。母語話者の確認は受けていない。

## 本文の記載と根拠

| 記載 | 公式の内容（要旨） | URL |
|---|---|---|
| 料金3段階（1,078円／2,178円／3,278円、税込） | 3GBまで／3GB超過後20GBまで／20GB超過後。混雑時などは速度制御の場合あり。U-NEXTのプランは別料金 | https://network.mobile.rakuten.co.jp/fee/saikyo-plan/ |
| 在留カードの確認4点、店は原本のみ、受け取り時の自宅確認は外国籍の人は不可、18歳未満は別の書類 | 顔写真・有効期限・住所の記載、氏名・住所・生年月日の一致、漢字とローマ字の併記はローマ字で入力。未成年は別の案内ページ | https://network.mobile.rakuten.co.jp/guide/verify/ |
| ICチップの住所がちがう場合 | 交付時に住所が未登録だった方／交付後、2026年6月14日以降に住所変更をされていない方。「スマホでかんたん本人確認」は利用不可、ショップで申し込み、またはICチップ情報を更新 | https://network.mobile.rakuten.co.jp/guide/verify/nfc-kyc/ |
| 支払い方法、1年以内の解約の手数料 | 口座振替・日本のデビットカード・クレジットカード。1年以内の解約は解約事務手数料 | https://network.mobile.rakuten.co.jp/guide/payment/foreign-residents/ |
| 使えないデビットカードがある、カード会社へ確認 | 他社発行のデビットカードは一部。利用可否はカード発行会社の判断 | https://network.mobile.rakuten.co.jp/guide/payment/ |
| 口座振替の手数料110円 | 毎月の引き落とし時に110円 | https://network.mobile.rakuten.co.jp/guide/payment/autopay/ |
| 名義の一致、予約番号の要否、Webは7日以上・店は有効期間内、申込画面の選択肢 | 名義が異なる場合は今の会社で変更。変更できない場合は転入後に譲渡（ショップでは同時に手続き可） | https://network.mobile.rakuten.co.jp/guide/mnp/ |
| 紹介の4条件・期限・特典額・時期・有効期限・対象外 | キャンペーンコード2162の規約（詳細は `articles/campaign-guide/sources.md` のR1） | https://network.mobile.rakuten.co.jp/campaign/referral-application-employee/ |
| データタイプの新規受付停止、既存の利用者は継続可 | 2026年3月5日から新規申し込みの受付を一時停止。再開は改めて案内。お知らせ一覧（全16ページ）に再開の案内なし | https://network.mobile.rakuten.co.jp/information/news/service/3652/ |
| データタイプの紹介：対象、通話条件は不要、特典額と進呈時期は公式の紹介ページで確認 | 規約2162で特典付与の対象、通話条件は不要。特典額・進呈時期の欄は「Rakuten最強プラン」「Rakuten最強U-NEXT」の申し込み分だけを記載し、データタイプ分の記載はない。「適用されない」とも書かれていないため、断定せず確認を案内 | https://network.mobile.rakuten.co.jp/campaign/referral-application-employee/ |
| 支払期限を過ぎた未払いがある場合、進呈前に退会した場合は対象外 | 料金を支払期限までに払わず、未納・未払いが発生した場合／ポイント進呈までに楽天会員から退会している場合 | https://network.mobile.rakuten.co.jp/campaign/referral-application-employee/ |
| 公式サイトの「Language」でベトナム語を選べる、日本語が優先 | 言語の選択肢にTiếng Việt。翻訳と日本語に差がある場合は日本語版が優先。一部の機能や案内は選んだ言語で使えないことがある | https://network.mobile.rakuten.co.jp/en/guide/procedure/ |
| 英語の電話相談 | 0800-805-0805、9:00〜17:00、年中無休、通訳を入れた三者通話の場合あり（通訳無料） | https://network.mobile.rakuten.co.jp/en/campaign/referral/ |
| 店の英語の対応 | 重要事項説明・申込書などを英語で用意 | https://network.mobile.rakuten.co.jp/en/shop/ |

## 確認できなかった事項（本文では断定していない）

- ベトナム語の電話窓口の有無。
- 海外発行カードでの新規契約、通称名での契約の可否。
- 在留資格ごとの契約条件。
- データタイプの紹介特典のポイント数・進呈時期。

## 表記

- 数字の「.」は千の区切り（1.078 yên＝1,078円）。
- 日本語の申込画面・公式ページ名は、操作に必要な箇所だけ日本語で併記。

## 料金・条件が変わったときに直す箇所

- `vi/index.html`：料金表、手数料、特典額・時期、期限の例（2027年1月）、データタイプの受付状況、確認日。質問は本文と構造化データの両方。
- `vi/ogp.png`：`python scripts/generate-ogp-vi.py` で再生成。
- 図解と区画の見た目は `easy-ja/easy-ja.css` を共用。変更すると両方のページに影響する。
- 同じ情報を持つページ：トップ、`en/`、`easy-ja/`、`articles/campaign-guide/`、`articles/how-to-switch/`。
- 検査：`node scripts/test-vi-lp.mjs`、`node scripts/test-easy-ja-lp.mjs`、`node scripts/test-en-lp.mjs`、`node scripts/validate-content.mjs`。

## 改訂履歴

- 2026年12月31日（PR #58レビュー対応）：規約2162・お知らせ3652・データタイプのページを再取得し、原文に変更がないことを確認。データタイプの特典額・進呈時期を「適用されない」とした文を、公式の紹介ページで確認する案内に変更。料金の支払いに関する対象外の文を「未払いの料金が残っている」に変更。
- 2026年12月31日（PR #58再レビュー対応）：規約2162を再取得し、原文に変更がないことを確認。未払いの文を「支払期限を過ぎた未払いの料金が残っている」に変更。
