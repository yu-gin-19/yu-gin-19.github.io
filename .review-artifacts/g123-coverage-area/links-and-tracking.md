# リンク・計測の前後表（G123）

既存の計測ID 13件のうち11件は、ID・イベント名・引数・行き先を変えずに維持。2件は行き先のページが廃止されたため削除。新規4件（冒頭の近道2件、本文のサイト内リンク2件）を追加し、合計15件。

| cta_id（先頭の coverage-area- を省略） | イベント | cta_position | 行き先 | 前 | 後 |
|---|---|---|---|---|---|
| intro-rakuten-map | coverage_map_click | intro-step1 | 公式 /area/ | 結論の手順1の文中 | 冒頭の主ボタン |
| intro-partner-map | coverage_map_click | intro-step1 | 公式 /area/map_partner.html | 結論の手順1の文中 | **削除**（行き先が /area/ へ自動転送され、主ボタンと重複） |
| top-map-guide | journey_click | top | #area-check | なし | **新規**（冒頭「地図の見方」） |
| top-solutions | journey_click | top | #solutions | なし | **新規**（冒頭「今つながらない方へ」） |
| steps-official-map | coverage_map_click | steps-1 | 公式 /area/ | 手順1 | 手順1 |
| steps-partner-map | coverage_map_click | steps-2 | 公式 /area/map_partner.html | 手順2 | **削除**（同上） |
| mid-fit-check | journey_click | mid | /articles/fit-check/ | 手順の後 | 場所の一覧の後 |
| fit-check-link | journey_click | area-check-next-b | /articles/fit-check/ | 分岐B | 「不安が残る」 |
| povo-link | journey_click | area-check-next-b-povo | /articles/povo-rakuten-dual-sim/ | なし | **新規**（「不安が残る」の併用記事） |
| map-recheck | coverage_map_click | area-check-next-b-map | 公式 /area/ | 分岐B | 「不安が残る」 |
| second-line-link | journey_click | area-check-next-d | /articles/second-line/ | なし | **新規**（「仕事や安全に関わる連絡に使う」） |
| solutions-link | journey_click | area-check-next-c | #solutions | 紹介枠の後 | 「契約中で、つながりにくい」（紹介枠の前） |
| referral-a | referral_cta_click | area-check-next-a | https://r10.to/h5zkrv | 紹介枠 | 紹介枠 |
| condition-link | journey_click | area-check-next-a-sub | /articles/campaign-guide/ | 紹介枠 | 紹介枠 |
| bottom-campaign-guide | journey_click | bottom | /articles/campaign-guide/ | 末尾 | 末尾 |
| bottom-fit-check | journey_click | bottom-note | /articles/fit-check/ | 末尾 | 末尾 |
| bottom-savings-calc | journey_click | bottom-note | /articles/savings-calc/ | 末尾 | 末尾 |

冒頭の新規2件を付けた理由：乗り換え前の人と契約中の人のどちらが来ているかを、冒頭で区別するため。イベント名と引数は既存の solutions-link と同じ形。

povo-link と second-line-link は、PR #63 のレビューを受けて追加。イベントは journey_click、cta_kind は internal、page_type は coverage-area。

## アンカーの移行

| 以前のID | 今の位置 |
|---|---|
| section-1 | 冒頭の結論 |
| section-2 / weak-areas | 地図に加えて確かめたい場所 |
| section-3 / area-check | 地図の見方 |
| section-4 / solutions | 今つながらないとき（指示書の #trouble の役割。既存IDを優先） |
| section-5 / improvement-2026 | 基地局と地図の日付 |
| section-6 | 場所の一覧（末尾のまとめを統合） |
| area-check-next | 調べたあと、次にすること |
| faq-btn-1〜4 | 同じ話題の質問（地方／地下鉄／他社比較／パートナー回線）。5・6は新規 |

## 計測を付けていない新規リンク

公式の障害情報・メンテナンス工事・電波改善フォーム・圏外時の手順・お問い合わせ・デュアルSIM。以前からの地下鉄・基地局のリンクも計測なしのまま。

公式照合表は articles/coverage-area/sources.md 。
