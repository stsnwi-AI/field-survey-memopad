# 現場調査メモパッド Ver.1.4.94-dev 修正記録
更新日：2026-11-29
基準：Ver.1.4.93-dev（確定版基準はVer.1.4.84）
開発ブランチ：develop/fix-ipad-tab-text-remove-open-v1.4.94-20261129
GitHub：https://github.com/stsnwi-AI/field-survey-memopad
今回の公開切替：未実施。main/過去のブランチ/ユーザーデータは変更・削除なし。

## 画像で確認された不具合（2026-11-29 iPad）
- PDFワークスペースの上部タブに表示したファイル名の文字がぼやけており、×は比較的明瞭。
- 上部ツールバーの「＋別PDF」の隣に削除指示済みの「開く」ボタンが残っている。
- 「現場メモ」ツールバー直下に「文字を編集（入力するとすぐ反映）」と本文の大きな入力欄があり、図面表示を圧迫している。PC・スマホではユーザー報告でタブ文字はクリア。

## ソース上の原因
- page-navigation.jsで `label.open` を#unifiedToolbarExtrasに移動していた。既存unified-toolbar-v1.4.73.cssの複数ID指定 `display:inline-flex!important` がVer.1.4.93の非表示指定に勝っていた。
- .workspace > .bar > #textComposerは既存CSSで `display:block` を指定。テキストオブジェクトの選択に伴い大きな帯が表に出る。
- workspace.htmlはPDFタブ高さ25px、文字サイズ11pxの旧指定が重なっていた。Ver.1.4.93の13px改善後もユーザー画像でぼやけている。iPadレンダリング固有の原因はまだ実機計算スタイルで確認できていないため断定しない。

## Ver.1.4.94で実装
- page-navigation.js：`label.open`を統合上部ツールバーの再配置対象から外し、元ヘッダー内でhiddenとCSSOMのinline !important display:noneを付与。元のinput#fileは削除せず、既存のPDF追加・選択処理が利用できるよう保持。
- ipad-header-cleanup-v1.4.94.css：重複「開く」非表示、元の下段.bar行を高さ0・無余白にし、既存#textComposerを選択時だけ右上の固定小窓へ（入力中の自動反映・編集ハンドラーは保持）。非選択時は厳密に非表示。
- workspace.html：PDFタブ名をネイティブボタンの直接テキストではなく、明瞭な専用span.pdf-tab-nameへ格納。フォント15px・濃紺不透明・マスク／filter／transformを解除、白背景・省略記号。tab/closeのクリック処理と各PDFの編集状態はそのまま。
- index.html：CSS読込とpage-navigation.jsキャッシュ更新。app-version.js/index.html/workspace.htmlをVer.1.4.94-devへ統一。sw.jsプリキャッシュに新CSSを追加。
- 編集データ形式・PDF保存のユーザー確認・iPad共有メニュー・写真/調査番号/文字メモ/投げ縄/指示スタンプ/Undo/Redo/別PDFタブ維持。

## 検証・残課題
- GitHubの修正ファイルを再取得。page-navigation.js JS構文PASS。統合ツールバーへの旧開くボタンの再配置解除とinline非表示・CSS参照・SWプリキャッシュ・バージョン統一を確認。workspace.htmlのtab/closeイベント保持を確認。
- 実機未検証：iPadのタブ文字が鮮明になるか、「開く」がなくなるか、テキスト編集時の固定小窓、編集後のPDF保存と再開封、複数PDFの追加・閉じる、PC/Android回帰、オフラインの挙動。
- まだ開発版、ユーザー実機合格前の確定は禁止。ライブラリ・プロジェクト「ファイル（ソース）」への新ZIPと完全引継ぎ書保存は未実施。旧版は承諾なく削除・上書きしない。
