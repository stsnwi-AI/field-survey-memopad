# 現場調査メモパッド Ver.1.4.92-dev 開発記録
更新日：2026-11-29
開発中：Ver.1.4.92-dev
基準：Ver.1.4.91-dev（通常パレット外観の保護基準はVer.1.4.84）
リポジトリ：https://github.com/stsnwi-AI/field-survey-memopad
開発ブランチ：develop/unify-pc-ipad-toolbar-v1.4.92-20261129
公開状況：GitHub Pagesのブランチ設定・mainは変更していない。実機未検証。

## ユーザーの問題提起
iPadだけPCと上部ツールバー、ファイル名表示、PDF選択・別PDF追加の見た目や仕様が違う。個別のCSS変更では差異が解消されない。PCとタブレットを基本的に同一仕様にすること。

## ソースから判明した違い
- ultra-compact-header-v1.4.74.cssはPC向けの36px一行ヘッダーを定義している。
- auto-rail-responsive.cssが `@media(max-width:800px),(pointer:coarse)` でタッチ端末に92pxの2段ヘッダーを強制していた。幅の広いiPadもpointer:coarseで対象となる。
- survey-layout.cssはmax-width:1180pxでトップボタンをアイコン化し文字を隠す。
- viewport-compact.cssには `@media(max-width:1024px),(pointer:coarse)` の別ルールも存在する。
- style.cssは `.workspace .file-caption` をdisplay:none!importantで非表示にしている。
- 追加ボタンworkspaceAddPDFはpage-navigation.jsで複数PDF iframe内なら親のPDF追加、それ以外なら既存PDF編集中は新規タブへ遷移するよう前回修正済み。「開く」は初回はその画面、PDF編集中は別タブへ進む。

## Ver.1.4.92の変更
- 新規CSS pc-ipad-unified-toolbar-v1.4.92.css を最終CSSとして読み込む。旧v1.4.91タブレット固有のCSSを参照から外すが旧ファイル自体は保持。
- 幅601px以上のタッチ端末だけPCと同じ36px一行の上部バー、同じツール群を採用。狭ければ一行を横スクロール。上部のメニュー開閉は共通DOM/イベントのまま。
- PCとiPadに、同一のファイル名欄（濃紺文字・小さな背景行）を表示するCSSを適用。スマホは変更しない。
- ボタンの機能イベント/ファイル操作/保存方式/文字メモ/投げ縄/スタンプ/写真/調査メモには手を加えない。
- バージョンはapp-version.js, index.html, workspace.html, SWキャッシュIDでVer.1.4.92-devに統一。SW事前キャッシュに新CSSを登録。
- main・旧ブランチ・PDF・端末データの削除や上書きなし。

## 検証済みと未検証
- GitHubへのソース追加とHTML参照・キャッシュ・版文字列の整合は確認予定。
- iPad/PCの実機による見た目完全一致は未検証。既存の複数CSSの詳細な計算スタイル比較や全解像度での回帰も未実施。
- iPadの保存→共有→アプリ画面維持、PC/Android保存、オフライン、複数PDFタブ、編集内容保持は再検証要。
- まだ確定版ではない。LibraryとProject「ファイル（ソース）」への最新版ZIP・完全引継ぎ書の保存は未実施。
