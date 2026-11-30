# 現場調査メモパッド Ver.1.4.95-dev 開発記録

- 更新日：2026-11-30
- プロジェクト：現場調査メモパッド開発
- 基準：Ver.1.4.94-dev／最終確定版として過去の記録で示されるVer.1.4.84
- 開発中：Ver.1.4.95-dev
- GitHub：https://github.com/stsnwi-AI/field-survey-memopad
- ブランチ：develop/zoom-500-percent-v1.4.95-20261130
- 公開版：この作業ではGitHub Pages公開元を変更していない
- 主な変更：PDF表示拡大の上限を300%から500%へ変更
- 未解決課題：Ver.1.4.94のiPadタブ文字のぼやけ・「開く」除去・文字編集欄表示のiPad検証は別途必要

## 根拠のある実装箇所
- `page-navigation.js`：上部の+25%ボタンのdisabled判定を300%から500%へ、倍率のclamp上限を5に。
- `mobile.js`：`window.setPDFZoom`の上限を3から5に。ピンチは既存の`requestTouchZoom`から同関数を使う。
- `app.js`：保存済みプロジェクトのズーム復元で`project.zoom<=3`を`<=5`へ変更。PDF生成・保存・再編集データ形式は不変。
- `app-version.js`：Ver.1.4.95-dev、2026-11-30に更新。
- `index.html`：app.js、mobile.js、page-navigation.jsの読み込みクエリ更新。共通バージョン表示変更。
- `workspace.html`：共通バージョン表示更新。既存PDFタブ構造・閉じる処理は維持。
- `sw.js`：共通app-version.jsに基づく既存キャッシュID更新を利用。直接変更なし。

## 検証
- 上記のGitHubファイルを読み直し、上限5／復元条件／参照クエリを確認済み。
- `app.js`、`mobile.js`、`page-navigation.js`、`app-version.js`のJavaScript構文解析に合格。
- 未検証：iPad/PC/スマホで実際に500%表示できるか、ズーム位置が意図通りか、大型PDFにおける描画性能、500%表示での注釈位置・写真・編集保存・再開封、オフライン更新。
- 注意：高倍率ではPDFの画素数／メモリが大きくなり、ページサイズや端末によっては表示に時間がかかる可能性がある。今回上限引上げ以外の描画方法は変更していない。

## 保護
- GitHub Pages公開元、main、既存の旧ブランチ、旧版ファイルは変更・削除なし。
- PDF、写真、調査番号、文字メモ、指示スタンプ、投げ縄、既存保存情報の形式は変更なし。
- 実機合格・ユーザー承認までは未確定版。ZIPと完全引継ぎ書のライブラリ及びプロジェクト「ファイル（ソース）」への保存は未実施。
