# 現場調査メモパッド Ver.1.4.91-dev 開発記録
更新日: 2026-11-29
最新開発版: Ver.1.4.91-dev（未確定）
基準: Ver.1.4.90-dev。通常時パレットデザイン基準Ver.1.4.84
開発ブランチ: develop/ipad-filename-open-labels-v1.4.91-20261129
Repository: https://github.com/stsnwi-AI/field-survey-memopad
公開版・ブランチ・コミット: GitHub Pagesの設定はこの対応では変更していない。公開実機検証は未実施。

## ユーザー指摘
- iPadのみ、PDFのファイル名が画面上部に表示されない。以前は薄くぼけた文字で表示されていた。
- 「＋追加」「開く」の意味が分かりにくい。「開く」が別タブの意味なのか知りたい。
- Ver.1.4.90までの保存・iPad共有メニューと編集画面維持、選択ボタンと文字メモは維持すること。

## ソース調査から確認できた原因と挙動
- index.htmlに元から <div class="file-caption"><span id="filename"> ... がある。
- style.css末尾に .workspace .file-caption,.workspace #status{display:none!important} とあり、元のファイル名行を完全に隠している。app.jsのload()は#filename.textContentに実ファイル名を設定する。
- page-navigation.jsの「＋追加」(#workspaceAddPDF)は、workspace iframe内なら親の#addFilesをclickして追加し、単独編集なら#fileをclickしていた。後者は編集中PDFがあるとapp.jsに拒否され、別タブ案内を出す。ユーザーの混乱の一因。
- 「開く」(#file)はPDF未読込なら今の画面で選択、PDF読込済みなら既存の#openAnotherPDFへ飛ばす。常に別タブという意味ではない。

## 差分
- 新規 tablet-file-title-actions-v1.4.91.cssを既存スタイル最後で読み込み。タブレット（幅>600px、pointer:coarse）のみ、隠れていたファイル名行を濃紺の文字・淡い背景・改行許可で表示。スマホ/PCのレイアウトは変更しない。
- 同CSSでiPadの統合ツールバーに「＋別PDF」「PDF選択」を読みやすく明示。デザインの基本配色と他ボタンは維持。
- page-navigation.jsの表示名を「＋別PDF」に変更し、スクリーンリーダーtitle/aria-labelを説明的に。単独編集で既存PDFがある場合の「＋別PDF」は新しい別タブの既存リンクを開き、無駄なファイルピッカーを介さない。複数PDFワークスペースでは既存どおり親のファイル選択を開く。
- index.htmlで「開く」のaria-label/titleを、PDF選択・編集中は新タブへ、という既存仕様に合わせる。
- app-version.js, index.html, workspace.htmlをVer.1.4.91-devで統一。index.htmlでpage-navigation.jsの読み込みクエリも更新。SWのプリキャッシュに新CSSを加えた。
- PDFデータ形式・保存/共有・写真・調査番号・文字メモ・投げ縄・スタンプ・PDFタブ・既存機能のコア処理は保持。app.jsは変更せず、旧版/mainを削除・上書きしない。

## 検証
- GitHub開発ブランチへコミットし、app.js/page-navigation.jsのJavaScript構文を確認。index.htmlの新CSS参照・新JSクエリ、sw.jsのプリキャッシュを確認。
- 未検証: iPadでファイル名が鮮明に出る、＋別PDFとPDF選択のレイアウト/操作、画面狭さによる折返し、PC/Androidの回帰、保存後の再編集、オフライン動作。
- GitHub Pages公開ブランチはユーザー承認まで切り替えない。最新版ZIPと完全引継ぎ書のライブラリ・プロジェクト「ファイル（ソース）」保存は未実施。正式な確定版ではない。
