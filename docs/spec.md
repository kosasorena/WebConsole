# WebConsole & `.wcc` Specification (FormatOrder Compatible)

## 1. 概要

`.wcc` (WebConsoleCommand File) は、WebConsole 上で実行されるコマンドを宣言的に記述するテキストフォーマットです。
`FormatOrder` (`https://github.com/kosasorena/FormatOrder.git`) の設計を踏襲し、メタデータヘッダ・型付き引数・本体ブロック（`exec` / `order`）で構成します。

## 2. 文法

- コメント: `#` で始まる行はコメントとして無視されます。
- ディレクティブ（`key: value`）:
  - `name`: コマンド名（例: `hello`）
  - `summary`: 説明文
  - `usage`: 使用例
  - `args`: カンマ区切りの型付き引数定義（例: `target:string=world, count:number=1`）
  - `format`: 出力フォーマット（`text` | `json` | `ansi`）
- 実行ブロック:
  - `---` 以降をコマンド本体として扱います。
  - `echo <text>` / `warn <text>` / `error <text>` / `clear` / `emit <eventName> <payload>` などの組み込みステップをサポートします。
  - `{{argName}}` および `{{ctx.key}}` による補間に対応します。

## 3. ロード規約

`console.html`（またはホストアプリ）は `commands: ["hello", "help", "clear"]` を指定し、`/command/<name>.wcc` を `fetch()` で読み込みます。
