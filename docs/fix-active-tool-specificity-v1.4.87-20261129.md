# 現場調査メモパッド Ver.1.4.87-dev 修正記録
更新日: 2026-11-29
基準: Ver.1.4.84 -> Ver.1.4.86-dev（Ver.1.4.85は意図不一致のため基準にしない）
開発ブランチ: develop/fix-all-tool-active-contrast-v1.4.87-20261129
GitHub: https://github.com/stsnwi-AI/field-survey-memopad

## ユーザーの実機報告
- iPadでVer.1.4.86の「文字メモ」は表示された（実機確認済み）。
- 「四角形（□）」を押しても選択中の背景が変化しない。**調査番号ボタンだけ**色が変わる（実機報告）。
- ユーザー意図は「Ver.1.4.84の通常時デザインそのまま、各描画ボタンを押した時だけボタン背景を濃くし、アイコンの線を白くして視認性向上」。文字メモの表示も維持。

## ソースに基づく原因
- app.jsは各描画ボタンの選択を`[data-tool]`の`.active`で切替えているため、選択状態のJavaScript自体は既存仕様どおり。
- 既存`ui-refinement.css`に`#surveyToolDock #tools button[data-tool].active`の強いCSS指定があり、Ver.1.4.86で追加した`#surveyToolDock #tools button:is(.active,[aria-pressed="true"])`より優先され得る。
- 調査番号にはVer.1.4.86で専用の強い指定があり、実機で色変更が確認された。この差を解消する必要がある。
- ブラウザのCSS計算値は未取得。上述は**ソース確認に基づく原因**で、実機で再度確認する。

## 修正
- 最新の`selected-tool-contrast-v1.4.86.css`の末尾に、`#surveyToolDock #tools button[data-tool].active`と同等以上の詳細なセレクタを追加。選択中の背景のみカテゴリ色を暗く、白文字と明確な橙枠。
- 選択中の`svg.ui-icon`の淡色背景だけ透明化し、線（path/line/polyline/rect/circle/ellipse/polygon）を白色に指定。未選択時の各ボタンの元の色、並び、サイズ、メニューは変更しない。
- Ver.1.4.86ですでに表示が確認された文字メモのCSSを保持。
- `app-version.js`をVer.1.4.87-devに更新。`index.html`、`workspace.html`の画面版、`index.html`のCSS読み込みクエリを1.4.87へ。SWは共有`app-version.js`からキャッシュIDを導出するため追加変更なし。

## 検証と保護
- GitHubファイルを再取得し、バージョンと新CSS参照を確認。GitHubへのコミット済み。
- **未検証**: PC・iPad・Androidで四角・円・矢印・手書き・マーカー選択時の濃色と白線、通常時の見た目維持、オフラインPWA更新、PDF保存再開封。
- `app.js`、PDF再編集データ、写真、調査番号、文字メモ選択・回転、投げ縄、図面保存などの処理は修正しない。
- GitHub Pages公開設定、main、旧版、ユーザーデータを無断で変更・削除しない。
- ユーザー承認・実機合格前の開発版。ソースZIPと完全引継ぎ書のLibrary/Projectソースへの新規登録は未実施。
