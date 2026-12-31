# G099 逆翻訳表

- 方法：画面に表示されるベトナム語だけを抜き出し、上から順に日本語へ戻した後、日本語の原文と照合した。
- **担当：原稿の翻訳と逆翻訳は、同じClaude Codeが行った。別の人による独立した確認ではない。**
- **ベトナム語の母語話者による確認は受けていない。**
- 確認日：下表の公式ページはすべて2026年12月31日に取得。
- 公式URLの略記：`RM` = https://network.mobile.rakuten.co.jp

## 1. 必須の照合項目

| 項目 | 日本語原文（公式の要旨） | ベトナム語 | 逆翻訳 | 公式URL | 差異・判断 |
|---|---|---|---|---|---|
| 3GBの境界 | 3GBまで 税込1,078円 | Đến 3 GB｜1.078 yên | 3GBまで｜1078円 | RM/fee/saikyo-plan/ | 一致。「.」は千の区切り |
| 3GB超〜20GB | 3GB超過後20GBまで 税込2,178円 | Trên 3 GB đến 20 GB｜2.178 yên | 3GBを超えて20GBまで｜2178円 | 同上 | 一致 |
| 20GB超 | 20GB超過後 税込3,278円 | Trên 20 GB｜3.278 yên | 20GBを超えた場合｜3278円 | 同上 | 一致 |
| 料金の前提 | 税込、通常価格。混雑時など速度制御の場合あり | Giá đã bao gồm thuế, chưa áp dụng giảm giá. … Tốc độ có thể giảm khi mạng đông người dùng. | 価格は税込、割引の適用前。利用者が多く混んでいるときは速度が下がることがある | 同上 | 一致 |
| 対象プラン | 特典額は「Rakuten最強プラン」または「Rakuten最強U-NEXT」の申し込み分 | Nếu đáp ứng đủ điều kiện của chương trình dành cho gói Rakuten最強プラン hoặc Rakuten最強U-NEXT, bạn có thể nhận: | Rakuten最強プランまたはRakuten最強U-NEXT向けの条件をすべて満たせば、次を受け取れる可能性がある | RM/campaign/referral-application-employee/ | 一致。「có thể」で確約を避けている |
| U-NEXTの料金 | 料金体系が別 | Cước hằng tháng của gói Rakuten最強U-NEXT khác với bảng giá ở đầu trang này. | U-NEXTの月額は、このページ冒頭の料金表と異なる | RM/fee/saikyo-plan/ | 一致 |
| 特典額（乗り換え） | 他社からの乗り換え（MNP）14,000ポイント | Chuyển từ nhà mạng khác và giữ số｜14.000 điểm | 他社から番号を保って移る｜14000ポイント | RM/campaign/referral-application-employee/ | 一致 |
| 特典額（新規） | 新規お申し込み 13,000ポイント | Đăng ký số mới｜13.000 điểm | 新しい番号で申し込む｜13000ポイント | 同上 | 一致 |
| ログインが先 | 紹介URLからログインせずに申し込んだ場合は対象外 | Hãy đăng nhập từ liên kết giới thiệu trước khi đăng ký. Chỉ đăng nhập thôi thì chưa đủ để nhận điểm. | 申し込む前に紹介リンクからログインしてください。ログインだけではポイントを受け取るのに足りない | 同上 | 一致 |
| 同一ID | 紹介ログインの楽天IDと楽天モバイルに登録の楽天IDが同一 | Dùng cùng Rakuten ID đó để đăng ký gói cước đủ điều kiện. | その同じ楽天IDを使い、条件に合うプランに申し込む | 同上 | 一致 |
| 開通 | プランの利用開始 | Kích hoạt thuê bao vừa đăng ký. | 申し込んだばかりの回線を有効化する | 同上 | 一致 |
| 10秒以上 | 申し込んだ回線でRakuten Linkを用いた発信で10秒以上の通話 | Dùng ứng dụng Rakuten Link trên thuê bao đó để gọi đi và nói chuyện ít nhất 10 giây. | その回線でRakuten Linkアプリを使い、こちらから発信して10秒以上話す | 同上 | 一致。発信と通話の両方を残した |
| 対象外の通話 | （0570）などの他社接続サービス、188、♯ダイヤル、プレフィックス番号 | Cuộc gọi bằng ứng dụng điện thoại có sẵn trên máy không được tính. Cuộc gọi đến số bắt đầu bằng 0570, số 188, số bắt đầu bằng # và cuộc gọi có thêm mã số phía trước số điện thoại cũng không được tính. | 端末に最初からある電話アプリの通話は数えない。0570で始まる番号、188、#で始まる番号、番号の前に別の番号を付けた通話も数えない | 同上 | 一致。「0570など」は代表例として記載。188は既存の出典記録（紹介ガイドR1）と同じ扱い |
| 達成期限 | 紹介ログインした日の翌々月末日23:59まで | Hãy hoàn tất các bước 2–4 chậm nhất vào 23:59 (giờ Nhật Bản) ngày cuối cùng của tháng thứ hai sau tháng đăng nhập. | 手順2〜4を、ログインした月の後の2番目の月の最終日23:59（日本時間）までに、遅くとも終える | 同上 | 一致。1月→3月で例と一致 |
| すぐ始められる | （期限前に開始の制限なし） | Bạn có thể bắt đầu ngay sau khi đăng nhập. | ログイン後すぐに始められる | 同上 | 一致。2月まで待つ意味はない |
| 期限の例 | 1月ログイン→3月31日23:59 | Dù đăng nhập ngày 1 hay ngày 31 tháng 1, hạn cuối vẫn là 23:59 ngày 31 tháng 3 năm 2027. | 1月1日にログインしても31日でも、期限は同じ2027年3月31日23:59 | 同上 | 一致 |
| 期限の図 | 同上 | Đăng nhập trong tháng 1 / Có thể bắt đầu ngay・Làm các bước 2–4 trong thời gian này / Hoàn tất các bước 2–4 chậm nhất 23:59 ngày 31/3 | 1月中にログイン／すぐ始められる・この期間に2〜4をする／2〜4を遅くとも3月31日23:59までに終える | 同上 | 一致。31/3は「日/月」の順で、ベトナム語の通常の書き方 |
| 7日目・8日目 | ログイン忘れは申し込み日を含めて7日以内のログイン。8日以上経過は対象外。証跡の確認の場合あり | Nếu quên đăng nhập trước khi đăng ký, hãy đăng nhập qua liên kết giới thiệu trong vòng 7 ngày, tính cả ngày đăng ký là ngày đầu tiên. Nếu đáp ứng các điều kiện khác, bạn vẫn có thể được nhận điểm. Rakuten Mobile có thể yêu cầu bằng chứng … Từ ngày thứ 8, bạn không được nhận điểm dù có đăng nhập. | 申し込み前のログインを忘れたら、申し込み日を1日目として7日以内に紹介リンクからログインする。ほかの条件を満たせば、まだ受け取れる可能性がある。忘れたことの証拠を求められることがある。8日目からは、ログインしても受け取れない | 同上 | 一致。原稿案の「この条件の対象ではない」は、何の条件か分かりにくいため書き換えた |
| 進呈時期 | ログイン月の4カ月後から3カ月間、各月末日ごろ | Điểm được cộng thành 3 đợt, bắt đầu từ tháng thứ tư sau tháng đăng nhập. … bạn sẽ nhận điểm vào khoảng cuối tháng 5, tháng 6 và tháng 7. | 3回に分け、ログイン月の後の4番目の月から加算。1月なら5・6・7月の末ごろ | 同上 | 一致。公式の「ごろ」に合わせ「khoảng」を追加 |
| 有効期限 | ポイント進呈日を含めて6カ月（期間限定ポイント） | Mỗi đợt điểm dùng được trong 6 tháng, tính cả ngày nhận điểm. | 各回のポイントは、受け取った日を含めて6か月使える | 同上 | 一致 |
| PRの主体と可能性 | 楽天グループ社員、個人、非公式、紹介者にも特典の可能性 | Quảng cáo \| Tôi là nhân viên của Tập đoàn Rakuten. Đây là trang cá nhân của tôi, không phải trang chính thức của Rakuten Mobile. Nếu bạn đăng ký qua liên kết giới thiệu của tôi, tôi cũng có thể nhận được phần thưởng. | 広告。私は楽天グループの社員。これは私の個人ページで、楽天モバイルの公式ページではない。私の紹介リンクから申し込むと、私も報酬を受け取る可能性がある | （運営者情報） | 一致 |

## 2. ポイントがもらえない場合・データタイプ

| 日本語原文（公式の要旨） | ベトナム語 | 逆翻訳 | 差異・判断 |
|---|---|---|---|
| 紹介URLからログインせずに申し込み | Đăng ký mà không đăng nhập từ liên kết giới thiệu | 紹介リンクからログインせずに申し込んだ | 一致 |
| 楽天IDが同一でない | Rakuten ID dùng để đăng nhập khác với Rakuten ID dùng để đăng ký | ログインの楽天IDと申し込みの楽天IDが違う | 一致 |
| 期限までに利用開始・Rakuten Link利用なし、製品到着の遅延 | Không hoàn tất việc kích hoạt và gọi điện trước hạn cuối／Kể cả khi trễ hạn vì điện thoại hoặc sản phẩm khác được giao muộn. | 期限までに開通と電話を終えない／電話機やほかの製品の到着が遅れて期限を過ぎた場合も含む | 一致。逆翻訳で「SIM」と限定していたのを、公式の「iPhone等の製品」に合わせて修正 |
| 記載のキャンペーン以外は併用不可 | Dùng chương trình khuyến mãi không được kết hợp với chương trình giới thiệu này／Chỉ một số ít chương trình được kết hợp. | この紹介と併用できないキャンペーンを使った／併用できるのは少数だけ | 一致。原稿の「一緒に適用できない別の…」は分かりにくく書き換えた。併用できる5件の名前は日本語の紹介ガイドで案内 |
| 最強プラン申し込みと同時にWi-Fiルーター購入 | Mua bộ phát Wi-Fi (Wi-Fiルーター) cùng lúc với đăng ký gói Rakuten最強プラン | Rakuten最強プランの申し込みと同時にWi-Fiルーターを買った | 一致 |
| ショップ・オンライン・公式楽天市場店以外で契約 | Ký hợp đồng ở nơi không phải cửa hàng Rakuten Mobile, trang web chính thức của Rakuten Mobile hoặc gian hàng chính thức của Rakuten Mobile trên Rakuten Ichiba | 店・公式サイト・楽天市場の公式店ではない所で契約した | 一致 |
| 料金を支払期限までに払わず、未納・未払いが発生した場合。ポイント進呈までに楽天会員から退会している場合 | Vẫn còn khoản cước đã quá hạn thanh toán, hoặc đã hủy tài khoản thành viên Rakuten trước khi nhận điểm. | 支払期限を過ぎた料金がまだ残っている、またはポイントを受け取る前に楽天の会員をやめた。 | 一致。「未払いの料金が残っている」だけでは期限前の料金も含むように読めるため、再レビュー指示で「支払期限を過ぎた」を明記 |
| 被紹介者が楽天従業員 | Người đăng ký là nhân viên Rakuten | 申し込む人が楽天の従業員 | 一致 |
| データタイプ：2026年3月5日から新規受付を一時停止、利用中の人は継続可（RM/information/news/service/3652/） | Từ ngày 5 tháng 3 năm 2026, gói này tạm dừng nhận đăng ký mới. Người đang dùng vẫn có thể tiếp tục sử dụng. | 2026年3月5日から、新しい申し込みの受付を一時的に止めている。使っている人は続けて使える | 一致。終了とは書いていない |
| データタイプ：特典の対象、通話条件は不要。特典額・進呈時期は規約に個別の記載なし | Với chương trình giới thiệu, gói này cần hoàn tất các bước 1–3, không cần gọi điện ở bước 4. Vui lòng kiểm tra số điểm và thời gian nhận điểm của gói này trên trang giới thiệu chính thức của Rakuten Mobile. | 紹介では、このプランは手順1〜3を終える必要があり、4の電話は不要。このプランのポイント数と受け取り時期は、楽天モバイル公式の紹介ページで確認してください | 一致。前回の「上のポイント数と時期は当てはまらない」は公式に根拠がない断定だったため、レビュー指示で変更 |

## 3. 準備・手順・相談

| 日本語原文（公式の要旨） | ベトナム語 | 逆翻訳 | 公式URL | 差異・判断 |
|---|---|---|---|---|
| 顔写真、有効期限、住所、氏名・生年月日の一致。漢字とローマ字の併記はローマ字で入力 | Thẻ có ảnh của bạn không?／Thẻ còn hạn không?／Địa chỉ trên thẻ có phải là địa chỉ hiện tại không?／Họ tên và ngày sinh có giống… hãy điền bằng chữ La-tinh. | 写真があるか／期限内か／カードの住所は今の住所か／名前と生年月日は入力内容と同じか。漢字とローマ字の両方ならローマ字で入力 | RM/guide/verify/ | 一致 |
| （審査あり） | Có thẻ cư trú không có nghĩa là chắc chắn ký được hợp đồng. Rakuten Mobile sẽ xét duyệt đơn đăng ký. | 在留カードがあっても必ず契約できるとは限らない。楽天モバイルが審査する | 同上 | 一致 |
| 受け取り時の自宅確認は外国籍の方は利用不可。店は原本のみ | Người có quốc tịch nước ngoài không dùng được cách xác minh tại nhà khi nhận hàng.／Mang theo bản gốc của giấy tờ. Bản sao không được chấp nhận. | 外国籍の人は、荷物の受け取り時に自宅で確認する方法を使えない／書類の原本を持参。コピーは不可 | 同上 | 一致。Webの方法は、日本語版と同じく代表的なICチップの読み取りだけを記載 |
| ICチップの住所：交付時に未登録、または交付後2026年6月14日以降に住所変更をしていない | Địa chỉ trong chip IC có thể không đúng nếu bạn chưa đăng ký địa chỉ khi nhận thẻ, hoặc nếu bạn có thẻ rồi nhưng chưa làm thủ tục đổi địa chỉ kể từ ngày 14 tháng 6 năm 2026. | カード受け取り時に住所を登録していない、または受け取った後2026年6月14日から住所変更の手続きをしていないなら、ICチップの住所が違うことがある | RM/guide/verify/nfc-kyc/ | 一致 |
| 口座振替は引き落とし時に110円 | mất phí 110 yên mỗi tháng khi trừ tiền tự động | 自動引き落としの際、毎月110円の手数料 | RM/guide/payment/autopay/ | 一致 |
| 1年以内の解約は解約事務手数料 | Nếu hủy hợp đồng trong vòng 1 năm kể từ khi bắt đầu sử dụng, bạn phải trả phí thủ tục hủy hợp đồng. | 使い始めてから1年以内に解約すると、解約手続きの手数料を払う | RM/guide/payment/foreign-residents/ | 一致。逆翻訳で起点が抜けていたため追加 |
| 名義が異なる場合は今の会社で変更。できない場合は楽天の店で同時に手続き可 | hãy liên hệ nhà mạng hiện tại trước khi đăng ký để đổi tên chủ hợp đồng. Nếu nhà mạng hiện tại không đổi được, hãy hỏi tại cửa hàng Rakuten Mobile. | 申し込む前に今の会社へ連絡し、名義を変える。今の会社で変えられなければ楽天モバイルの店で聞く | RM/guide/mnp/ | 一致 |
| 予約番号：ワンストップ対象は不要。店・一覧外・取得済みは予約番号で手続き。Webは7日以上、店は有効期間内 | Khi đăng ký online, mã phải còn hạn ít nhất 7 ngày. Khi đăng ký tại cửa hàng, mã chỉ cần còn hạn. | オンラインは期限まで7日以上必要。店では期限内であればよい | 同上 | 一致 |
| 公式サイトはベトナム語を選べる。日本語版が優先 | Trang web chính thức có thể chuyển sang tiếng Việt ở mục “Language”.／…bản tiếng Nhật được ưu tiên áp dụng. | 公式サイトは「Language」でベトナム語に切り替えられる／日本語版が優先される | RM/en/guide/procedure/ | 一致。選択肢があることは確認。切り替え後の表示は未確認 |
| 英語の電話相談 0800-805-0805、9:00〜17:00、年中無休、通訳無料 | Rakuten Mobile có tổng đài tiếng Anh: 0800-805-0805, từ 9:00 đến 17:00 hằng ngày.… không mất phí phiên dịch. Tôi chưa tìm thấy thông tin chính thức về tổng đài tiếng Việt. | 英語の電話窓口、毎日9:00〜17:00、通訳料なし。ベトナム語の電話窓口の公式情報は見つかっていない | RM/en/campaign/referral/ | 一致 |

## 4. 原稿案から変えた表現

| 箇所 | 原稿案 | 変更後 | 理由 |
|---|---|---|---|
| 期限の図 | trước hoặc đúng 23:59 ngày 31/3 | chậm nhất 23:59 ngày 31/3 | 「以前またはちょうど」は不自然。本文の「遅くとも」にそろえた |
| 8日目 | bạn không còn đủ điều kiện này | bạn không được nhận điểm dù có đăng nhập | 「この条件」が何か分からない |
| 進呈時期 | vào cuối tháng 5… | vào khoảng cuối tháng 5… | 公式は「末日ごろ」 |
| 7日以内 | （可能性の記載なし） | bạn vẫn có thể được nhận điểm＋証拠を求められる場合 | 7日以内なら必ずもらえる印象を避ける |
| プラン名 | Rakuten最強 U-NEXT | Rakuten最強U-NEXT | 公式表記に合わせた |

### レビュー後の変更（PR #58）

| 箇所 | 変更前 | 変更後 |
|---|---|---|
| 未払い・退会 | Không trả cước đúng hạn, hoặc hủy tài khoản thành viên Rakuten trước khi nhận điểm | Vẫn còn khoản cước chưa thanh toán, hoặc đã hủy tài khoản thành viên Rakuten trước khi nhận điểm |
| 未払い・退会（再レビュー） | Vẫn còn khoản cước chưa thanh toán, hoặc đã hủy tài khoản thành viên Rakuten trước khi nhận điểm | Vẫn còn khoản cước đã quá hạn thanh toán, hoặc đã hủy tài khoản thành viên Rakuten trước khi nhận điểm. |
| データタイプの特典額・時期 | Số điểm và thời gian nhận điểm ghi ở trên không áp dụng cho gói này. | Vui lòng kiểm tra số điểm và thời gian nhận điểm của gói này trên trang giới thiệu chính thức của Rakuten Mobile. |

やさしい日本語版（翻訳ではないため逆翻訳の対象外）も、同じ内容にそろえた。

| 箇所 | 変更前 | 変更後 |
|---|---|---|
| データタイプの特典額・時期 | 上のポイントの数ともらえる時期は、データタイプのものではありません。 | データタイプでもらえるポイントの数と、もらえる時期は、楽天モバイルの公式の紹介ページで確認してください。 |

## 5. 結果

- 必須の照合項目で、意味の食い違いは残っていない。
- 声調記号の欠け・重なり、分解文字は、機械検査と画面で見つからなかった。
- 自然さは母語話者が未確認。特に「mã MNP」（MNP予約番号）、「tên thông dụng tại Nhật」（通称名）、「thẻ cư trú」（在留カード）は定訳が1つではないため、日本語を併記した。
