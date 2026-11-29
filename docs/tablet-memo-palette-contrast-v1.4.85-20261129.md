# 現場調査メモパッド Ver.1.4.85-dev — iPad文字メモ表示とパレット高コントラスト調整
更新日: 2026-11-29
基準: Ver.1.4.84-dev / develop/unified-build-version-v1.4.84-20261128
開発ブランチ: develop/fix-ipad-memo-palette-contrast-v1.4.85-20261129
リポジトリ: https://github.com/stsnwi-AI/field-survey-memopad
公開: main/Pagesの設定変更なし。この版は未確定、未実機検証。

## ユーザー報告と確認事実
- iPadでホーム画面のVer.1.4.84アプリが機内モードでも起動し、端末保存のテストPDFを開けた。
- 同じ利用者から、iPadだけ「文字メモ」がパレットに見当たらない、PCとAndroidスマホにはあると報告。
- パレット選択時のオレンジ枠と白い中身の視認性が悪いので、文字メモ同様に濃色背景と白い中身を希望。
- ソース上で文字メモボタンはapp.jsのinstallMemoTool()で動的に作られている。iPad専用の左レールは幅約110px・高さ制限・内部スクロール。iPadで非表示になる直接原因は端末ログ未取得のため未確定（スクロール位置、古いPWAキャッシュ、CSS優先順位の可能性）。
- workspace.htmlにapple-touch-iconがないことを確認。index.htmlとmanifestにはアイコン指定がある。

## 実装 (旧機能/データ形式は変更せず)
- 新CSS tablet-palette-contrast-v1.4.85.cssをindex.htmlの最後のスタイル参照として追加。既存CSSは残し、文字メモボタンを視認可能な上位グリッド位置に固定(order:-10)。iPadを含む小画面で文字ラベルを明瞭化する。
- パレット各ボタンの背景色をツールごとの濃色、文字とSVGを白に統一。選択中はさらに濃くしオレンジの縁取りで識別、従来の調査番号選択時の淡色スタイルも上書き。機能イベントは変更しない。
- index.htmlのapp.js読み込みクエリを1.4.85に更新し、オンライン更新時に旧JSを再利用しないようにする。
- workspace.htmlへapple-touch-iconを追加。既存icons/icon-192.pngを再利用し画像ファイルは変更しない。
- app-version.jsで1.4.85、2026-11-29に版を更新。index.htmlとworkspace.htmlの画面内フォールバック表示、SWキャッシュも1.4.85で統一。
- sw.jsのAPP_FILESへ新CSSを追加し、PWAのオフラインキャッシュへ含める。

## 保護事項
- app.jsの編集機能、文字メモのgroup ID、オブジェクト選択/移動/回転、PDF保存、調査番号、写真、コメント、Excel、写真ZIP、投げ縄、直線化、端点吸着、複数PDFタブは変更しない。
- main、旧ブランチ、GitHub Pagesの公開設定、ユーザーの元PDFや写真、端末に保存済みデータを削除・上書きしない。
- 端末の古いPWAの削除・再インストールは保存データ保護のため案内しない。

## 検証
- GitHubに差分コミットし、index.html/workspace.html/app-version.js/sw.jsで新版表示と追加CSS参照が存在することを再取得・確認した。
- 未検証: iPadで文字メモがパレット最上部に表示されること、文字メモ開始・終了、選択色の視認性、PC/AndroidのCSS回帰、オフライン再起動とSW更新、PDF保存→再読込、ホーム画面アイコン再追加。
- iPadの機内モードでは最新版を取得できないため、Wi-Fiに戻して新版を配信した後に確認すること。ただし本番Pagesの切替はユーザー承認が必要。
- LibraryとProjectファイル（ソース）への本開発版ZIP・引継ぎ保存は未実施。Ver.1.4.85はユーザー確認前の開発版。
