# 現場調査メモパッド Ver.1.4.96-dev — 線種設定の統合

- 更新日: 2026-11-30
- リポジトリ: https://github.com/stsnwi-AI/field-survey-memopad
- ブランチ: develop/line-style-in-line-settings-v1.4.96-20261130
- 基準: Ver.1.4.95-dev（最終確定版はVer.1.4.84）
- 開発版: Ver.1.4.96-dev（iPad実機未検証・未確定）
- 公開状態: GitHub Pagesの公開元設定はこの作業では変更していない

## ユーザーからの要望
線の線種変更機能が見つからないため、「線の設定」内に線種選択を追加する。既存の色・線幅・保存・再編集・ツール操作を保護する。

## 既存実装の確認
- stamps-lines.jsには以前から、lineStyleフィールドを使った実線(solid)／破線(dashed)／点線(dotted)の変更、線・背景・透明度ダイアログ、およびinlineLinePropertiesが存在する。
- app.jsのpaint()はlineStyleをc.setLineDashに反映、保存JSONの検証もsolid/dashed/dottedを許可している。
- index.htmlの#editLineRowは太さ変更のみで、線種の操作欄がなかった。
- app.jsのeditSelectedWhereは既存のsnapshotによるUndo、選択オブジェクト適用、再描画を提供する。

## Ver.1.4.96変更
- index.html: 線の太さの横に選択欄#selectedLineStyleを追加。「混在」「実線 ─」「破線 ┄」「点線 ⋯」を表示。元の線幅ボタン、選択メニューやインライン線編集は残す。
- app.js: syncEditor()で選択線・四角・円・矢印の線種を#selectedLineStyleに同期。複数選択時に線種が異なる場合は「混在」。変更時に選択対象にlineStyleプロパティを反映、既存のeditSelectedWhere/snapshot/draw/Undoを利用。
- line-style-settings-v1.4.96.css: 新規スタイル。既存編集設定欄の線種ドロップダウンの視認性を確保。PC/iPad/スマホの既存レイアウトやコア処理を維持。
- index.htmlで新CSSを参照、app.jsスクリプトキャッシュ更新。app-version.js、index.html、workspace.htmlをVer.1.4.96-devに統一。sw.jsプリキャッシュにCSS追加。
- 既存PDF編集保存形式、写真、調査番号、文字メモ、投げ縄、指示スタンプ、500%ズーム（Ver.1.4.95）、PDFタブ、iPad共有保存、Undo/Redoの既存処理は削除せず。

## 検証状態と未解決
- GitHubソースを再取得し、選択欄／イベントハンドラー／新CSS／SW事前キャッシュ／バージョン統一を確認。app.jsのJavaScript構文PASS。
- 未検証：iPadの編集設定欄で線種選択欄が実際に見えるか、実線→破線→点線→実線の切り替え、複数選択、Undo、PDF保存・再読込、PC/Android回帰、オフライン。
- 前版からの未検証課題：iPadでPDFタブの文字がぼやける、重複「開く」ボタン、余分な編集帯が解消したかの実機確認。
- バージョンの確定、ZIPと完全引継ぎ書のライブラリ・Project「ファイル（ソース）」追加は未実施。承認なしで旧版を削除・上書きしない。

## 次の検証
iPadでGitHub Pagesの公開元をVer.1.4.96ブランチに切り替え、PDF内の線を選択→「線の設定」で線種変更→反映を確認する。
