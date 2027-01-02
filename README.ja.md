# PDF Pipeline Builder

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-pdf-pipeline-builder/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-pdf-pipeline-builder/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

[English README](README.md)

PDFのページを抜き出し、順番を変えたり、別のPDFと結合したりできます。よく使う手順は保存して、別のPDFにも使えます。

## 🚀 デモ

### [GitHub PagesでPDF Pipeline Builderを開く](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

PDFはブラウザー内で処理します。ファイルはアップロードしません。

[![PDFの3ページ目と1ページ目を選び、90°回転した結果](assets/screenshot.png)](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

[スマートフォンの画面](assets/screenshot-mobile.png)

## 主な機能

- ページの抽出、並べ替え、削除、複製、回転、逆順、空白ページの挿入
- ページを2組に分けて別々に加工し、指定順に結合（2〜6入力）
- ページ番号、透かし、スタンプの追加
- 処理ごとのプレビューと一時スキップ。スキップ中も設定と接続は残ります。
- 同じブラウザーではRecipe、別の端末ではPipeline JSONで手順を再利用

## すぐに使う

[デモ](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)を開くか、[単一HTML](pdf-pipeline-builder.html)をGitHubからダウンロードしてブラウザーで開いてください。ダウンロード後はオフラインでも使えます。

### ページ指定

ページ指定は all（全て）、odd（奇数）、even（偶数）、last（最後）、範囲、カンマ区切りを使えます。2-last は2ページ目から最後、last-1 は最後から1ページ目への逆順です。各ノードへの入力列を1から数え、Recipeでも新しいPDFに合わせて解決します。選択・並べ替えと分岐の選択側は指定順と重複を維持し、削除・複製は重複指定を1回と扱います。分岐の残りと削除後の列は元の順番です。1ページ入力の even は空になり、最終出力が空なら実行できません。

## 使い方

1. **PDF Input** を選び、PDFを開きます。
2. **ページ選択・並べ替え** で残すページを指定します。たとえば `3,1` なら3ページ目、1ページ目の順です。
3. 初期設定では **回転** で全ページを90°回転します。回転が不要なら **この処理をスキップ** を選びます。
4. **PDF Output** でファイル名を確認して **Pipelineを実行** を押します。**結果を見る** で各ページの元ファイルとページ番号を確認し、**PDFを保存** を押します。

スマホではノードをタップすると設定が開きます。**完了** で閉じて **実行** → **結果を見る** → **PDFを保存** を選びます。手順の追加は **追加**、保存や読み込みは **その他** にあります。

### 手順を編集する

- **つなぐ**　ノードの右の丸、次のノードの左の丸の順にタップします。丸から丸へドラッグしてもつながります。途中で取り消すには、最初の丸をもう一度タップするか、Escキーを押します。
- **間に工程を足す**　接続線を選び、**工程を挿入** で処理を選んで **挿入** を押します。前後が自動でつながり、**元に戻す** 1回で元の接続に戻ります。入出力・分岐・結合は個別に追加します。
- **同じPDFを使う**　読み込み済みの **PDF Input** を選んで **複製** を押します。片方のPDFを変更しても、もう片方には影響しません。削除したノードは、編集履歴が残っている間なら **元に戻す** でPDFごと復元できます。
- **途中で保存する**　接続途中でもPipeline JSONやRecipeに保存し、後から編集できます。開き直したらPDFを選び直してください。分岐を使う場合は、実行前に **選択** と **残り** の少なくとも一方を次の工程につなぎます。

並べ替え・複製・結合後も、元のページ番号が分かります。追加した空白ページには元ファイルを表示しません。これらの表示は保存するPDFには入りません。読み込みに失敗したら画面の案内を確認してください。選び直しに失敗しただけなら、前のPDFは残ります。

### Quick Recipe

保存したRecipeはノードエディタの上に表示され、初期状態では折りたたまれています。

- Recipeを開き、必要なPDF InputごとにPDFを選択またはドロップします。
- **Canvasに反映**：確認ダイアログを表示した後、現在のCanvasをRecipeへ置き換え、選択済みPDFも引き継いで編集できます。
- **このRecipeを使う**：現在のCanvasを変更せずRecipeを別Graphとして実行し、ローカルの**出力プレビュー**を開きます。Preview内の**PDFを保存**を押した時だけダウンロードします。
- Recipeへ保存するのは処理手順と設定です。元PDF bytes、生成PDF bytes、Quick Recipeで一時選択したファイル、元PDFのファイル名・ページ数は保存しません。

### Pipeline JSON

**Pipeline保存** で手順、配置、出力ファイル名をJSONに書き出します。PDF本体は含まれませんが、元のファイル名やページ数が残るので、共有前に内容を確認してください。

**Pipelineを開く** で読み込んだ後はPDFを選び直します。未保存の編集がある場合は、確認画面でキャンセルすると編集中の手順とファイルが残ります。

## 処理Node

| グループ | Node |
| --- | --- |
| Input / Output | PDF Input、PDF Output |
| ページ操作 | ページ選択・並べ替え、ページ削除、ページ複製、空白ページ挿入、Rotate、Reverse Pages |
| 分岐 / 結合 | Split Pages、Merge Pages（2〜6入力） |
| 文書加工 | Page Numbers、Watermark、Text Stamp |

`all`、`1-3,5`、`3,1,2` などのページ指定は、**そのNodeへ到達した時点のページ列**を基準にします。そのためNodeの順番には意味があります。たとえば `並べ替え → ページ番号` なら並べ替え後の順番で採番し、`ページ番号 → 並べ替え` なら番号が付いたページごと移動します。

## Previewと出力

途中結果Previewは、選択したNodeに必要な上流だけを評価します。別BranchのPDFが未選択でも、関係ないBranchのPreviewを妨げません。

- 1回に最大6ページを表示し、前後ボタンで続きへ移動
- Splitでは`選択 / 残り`を切り替え
- 各Previewページを拡大表示可能
- PDF Outputだけは「途中結果」ではなく**「結果」**として表示
- Preview / 出力表示は内包したPDF.jsでCanvasへ描画し、外部URLからPDFデータを読み込みません

ブラウザー内蔵PDFビューアに依存しないため、Androidで単一HTMLを`content://`から開いた場合もPreviewを表示できます。

## GitHub Pagesで公開する

このリポジトリには、単一HTMLをビルド・検証し、`dist/`をGitHub Pagesへ自動公開するワークフローが含まれています。

1. リポジトリ名を `htmlapps-pdf-pipeline-builder` としてGitHubへプッシュします。
2. **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
3. `main`へプッシュするか、Actions画面から **Deploy standalone app to GitHub Pages** を手動実行します。
4. 成功後、`https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/` で公開されます。

検証ワークフローは、ルート直下に生成した `pdf-pipeline-builder.html` と生成ManifestをBuild Artifactとして保存します。

### GitHub Release

`main` へのマージ後、同じコミットの単一HTML検証とPages配信が成功すると、リリース対象のバージョンにタグとGitHub Releaseを作成します。Pagesが未設定で配信をスキップした場合も、単一HTMLの検証が通れば対象です。新しい版を出すときは `app.config.json` と `package.json` の版番号を揃え、`release-notes/vX.Y.Z.md` を追加します。配布物は通常版・自己展開版のHTML、ZIP、SHA-256です。公開済みの版は上書きしません。同じコミットでジョブを再実行すれば、この処理で作った下書きを引き継げます。

## 開発とビルド

```text
.
├─ src/index.template.html          # アプリ本体テンプレート
├─ src/vendor/node-editor-core.mjs # Node Editor Core 1.0.0
├─ app.config.json                  # アプリ情報 / ビルド方針
├─ dependencies.json                # 依存定義
├─ dependencies.lock.json           # 固定バージョン / ハッシュ
├─ build.mjs                        # 単一HTML / Self Extract生成
├─ build-standalone.bat             # Windows用ビルド入口
├─ pdf-pipeline-builder.html         # dist/index.htmlと同一内容の生成単一HTML
├─ tests/                           # 回帰テスト
├─ assets/                          # favicon / screenshot
└─ dist/                            # 生成物
```

正式ビルド（Windows）:

```bat
build-standalone.bat
```

`npm run build` はCIと同じPowerShellビルダーを使い、ロックと照合した単一HTMLを生成します。macOS・Linuxでは先にPowerShell 7（`pwsh`）とtarをインストールしてください。次のテストは生成したHTMLを使用します。

テスト:

```bash
npm test
```

GitHub Actionsと同等のリポジトリ検証は、Windows / PowerShellで次を実行します。

```powershell
.\scripts\check-repository.ps1
```

正式版の確認項目は [VERIFY_OFFLINE.ja.md](VERIFY_OFFLINE.ja.md) を参照してください。

## プライバシーと外部通信

生成したHTMLは、読み込み後のPDF処理を完全ローカルで行う設計です。

- Content Security Policyに `connect-src 'none'` を設定
- アプリ実行時に `fetch`、`XMLHttpRequest`、`WebSocket` を使用しない
- 途中結果 / 結果Previewは内包したPDF.jsでCanvasへローカル描画
- 読み込んだPDF Input情報はテキストとして表示。不正なページ数情報は未確認とし、PDF選択後は実際のページ数を使用
- 元PDF bytesはメモリ上だけに保持し、Pipeline JSONやRecipeへ書き込まない
- Recipeはこのブラウザーの`localStorage`へ保存。永続保存を利用できない場合はセッション内メモリへフォールバックし、画面に警告を表示
- GitHub Pages版では最初のHTML配信は発生しますが、選択したPDF内容をアプリから送信しません

完全にネットワークを切って使う場合は、生成済みの `pdf-pipeline-builder.html` または `dist/index.html` をローカルで開いてください。

## 制限事項

- Watermarkのカスタム文字はASCII文字に限定しています。現在は日本語フォントなどのカスタムフォント埋め込みは行いません。
- 電子署名付きPDFを加工すると署名は無効になる場合があります。
- ページの抽出は墨消しではありません。フォームや非表示レイヤーの見え方も変わることがあるので、共有前に出力を確認してください。
- 出力PDFはページを再構成するため、しおり、添付ファイル、フォーム、署名、Outlineなどの文書レベル情報を引き継げない場合があります。
- 大容量PDFや複雑な分岐を持つPipelineでは、完全ローカル処理のため端末メモリを多く使用します。
- Recipeはブラウザー内保存です。バックアップ、別端末への移動、Git管理にはPipeline JSONを使ってください。
- 元PDF bytesを保存しないため、Pipeline JSONを開き直した場合やRecipeをCanvasへ読み込んだ場合はPDF Inputの再選択が必要です。

## 使用ライブラリ

| ライブラリ | バージョン | ライセンス | 用途 |
| --- | ---: | --- | --- |
| @cantoo/pdf-lib | 2.11.1 | MIT | PDF読み込み、ページ複製・変換、文書加工、PDF生成 |
| PDF.js | 6.5.438 | Apache-2.0 | 途中結果 / 出力PDFのCanvasプレビュー描画 |
| Node Editor Core | 1.0.0 | Project source | Graph編集、Port / Edge、選択、Viewport、Undo / Redo、MiniMap、保存形式 |

実行時CDNから依存ライブラリを読み込みません。詳細は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。

## コントリビューション

バグ報告や機能提案はGitHub Issuesからお願いします。開発への参加方法は [CONTRIBUTING.md](CONTRIBUTING.md) を参照してください。

## ライセンス

Copyright © 2026 ttomohisa

このプロジェクトは [MIT License](LICENSE) で公開されています。

## バージョンとライセンス

ヘルプの「アプリ情報」で、このファイルの版、生成日時（UTC）、本体のライセンス全文とソースコードの入手先を確認できます。画面幅が820px以下のときも同じ場所から開けます。「バージョン情報をコピー」に含まれるのは公開ビルド情報だけです。入力内容やファイル名は含みません。同梱ソフトウェア・素材の利用条件は、各項目の原文と帰属表示をご確認ください。

## v1.1.7

結合ノードの入力端子をA～Fで区別し、間隔を確保。接続線の選択状態と接続・設定の読み上げを画面の言語に合わせました。

ビルド後、Playwright を利用できる環境で `node scripts/verify-ux.cjs` を実行すると、PC 幅とスマホ幅で操作を再検証できます。

## v1.1.8

接続途中の手順もJSONやレシピから開き直せます。縦長のスマホでは3ファイル結合サンプルを縦に配置し、縮小時も接続ボタンを押し分けやすくしました。読み込んだ手順の配置は変えません。各ノードと設定パネルの名前も整えました。

ビルド後、Playwright を利用できる環境で `node scripts/verify-ux.cjs` を実行すると、PC 幅とスマホ幅で操作を再検証できます。

## v1.1.9

左右のパネルに挟まれた編集領域が狭い場合も、初期の手順と3ファイル結合サンプルを縦に配置して接続ボタンの間隔を確保します。読み込んだ手順の位置は変わりません。狭い編集領域ではミニマップを閉じた状態で開始します。ツールバーから表示を切り替えられます。

## v1.1.10

接続する丸をタップすると、その丸にフォーカスが移ります。接続を取り消すには、同じ丸をもう一度タップするか、Escキーを押します。
