# 現場調査メモパッド Ver.1.4.93-dev 差分記録
更新日: 2026-11-29
ベース: Ver.1.4.92-dev / develop/unify-pc-ipad-toolbar-v1.4.92-20261129
開発ブランチ: develop/clean-header-readable-tabs-v1.4.93-20261129
リポジトリ: https://github.com/stsnwi-AI/field-survey-memopad
公開版: GitHub Pagesの公開元設定を今回変更していない。Ver.1.4.93は未確定・実機未検証。
GitHub最新コミット: この記録のコミットはGitHubで参照する。

## ユーザー実機の問題報告
- 上部タスクバー下に、ファイル名や編集情報が表示されるようになったが不要。非表示にしてほしい。
- iPadで開いたPDFのタブができ、閉じる「×」が動くようになったが、文字が靄がかかったようにぼけている。
- 上部タスクバーの「開く」は「＋別PDF」と重複するため不要。

## ソースで確認した事項
- Ver.1.4.92のpc-ipad-unified-toolbar-v1.4.92.cssで、元々隠れていた.workspace .file-captionをdisplay:block!importantで表示し直していた。
- ワークスペースのPDFタブはworkspace.htmlにあり、直近のCSSで高さ25px・小さな文字（標準10pxのものを含む）に圧縮されていた。
- CSSの透過・フィルタ適用が実際のぼやけを起こしたかは実機描画未確認につき未断定。可読性を優先して濃い文字・無フィルタ・表示サイズ改善を実施。
- 上部「開く」の<label class="open">内部の#fileを、既存page-navigation.jsの「＋別PDF」（#workspaceAddPDF）がPDF初回選択に利用するため、DOMからは削除せず表示のみ非表示とする。
- 既存PDF編集中の「＋別PDF」はindex.htmlの別タブ（workspaceでは親addFiles）を使う。従来のクリック処理維持。

## 実装内容
- 新CSS clean-editor-toolbar-v1.4.93.cssをindex.htmlの最後に追加。PC/iPadでファイル名行・状態表示行を非表示に戻す。DOM自体は保存名や編集状態で利用するため保持。
- 上部の重複<label.open>をCSSで非表示。input#fileはDOMのまま、追加PDFボタン経由の既存動作を保持。
- workspace.htmlのPDFタブ見た目を30px高・13px濃文字にし、背景色と選択枠を明確化。タブの「×」も濃赤で視認しやすくする。タブ切替・閉じるハンドラは変更しない。
- app-version.js/index.html/workspace.htmlをVer.1.4.93-devへ統一。sw.jsのプリキャッシュに新CSSを追加してオフライン配信を維持。
- 既存PDF保存・iPad共有メニュー・文字メモ・投げ縄・指示スタンプ・調査番号・写真・複数PDF・UNDO/REDO・スナップ・オフライン機能は変更していない。

## 検証
- 開発ブランチにGitHubコミット済み。主要ファイルを再取得しバージョン一致、index.html CSS参照、sw.js事前キャッシュを確認。page-navigation.jsのJavaScript構文チェックPASS。
- 未検証: iPadの実画面でファイル名/編集内容行が消えること、タブ文字のぼやけ解消、PDFの開閉・複数PDF追加・新規PDF初回オープン、PC/Android画面回帰、iPad保存→共有、オフライン起動。
- Ver.1.4.93は未確定。最新ソースZIP/完全引継ぎ書をLibraryとProject「ファイル（ソース）」へ新規保存する作業は未実施。旧版は削除・上書きしていない。
