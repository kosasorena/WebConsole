# WebConsole

ブラウザ上で動くターミナル／コマンドコンソールを、**FormatOrder** 互換の `.wcc`（WebConsoleCommand File）で定義・実行できるライブラリ＆デモテンプレートです。

## 特徴

- **`.wcc` コマンド定義**: `/command/hello.wcc` のようにコマンド単位でファイルを分離。
- **FormatOrder 準拠**: `https://github.com/kosasorena/FormatOrder.git` の構造・文法思想をベースにしたパーサ／ローダ／型定義。
- **独自アプリへの組み込み**: ESM (`src/index.js`) から `createWebConsole()` を呼ぶだけで既存アプリへ導入可能。
- **ゼロビルドのデモ**: `/index.html`（PR＆デモ導線）と `/demo/console.html`（インタラクティブ端末）を同梱。

## ディレクトリ構成

```text
WebConsole/
├── .github/workflows/ci.yml
├── docs/spec.md
├── command/
│   ├── hello.wcc
│   ├── help.wcc
│   └── clear.wcc
├── demo/
│   └── console.html
├── src/
│   ├── index.js
│   ├── loader.js
│   ├── parser.js
│   ├── runtime.js
│   └── types.js
├── tests/
│   ├── parser.test.js
│   └── runtime.test.js
├── index.html
└── package.json
```

## 使い方（ローカル確認）

```bash
npx serve .
# または
python3 -m http.server 8080
```

- Landing / PR: `http://localhost:8080/index.html`
- Demo Console: `http://localhost:8080/demo/console.html`

## 独自アプリへの組み込み例

```js
import { createWebConsole } from "./src/index.js";

const consoleApp = createWebConsole({
  target: document.getElementById("terminal"),
  commandsDir: "/command",
  commands: ["hello", "help", "clear"],
  context: {
    appName: "MyApp",
    notify: (msg) => alert(msg),
  },
});

await consoleApp.init();
```

## テスト

```bash
npm test
```

## リンク

[FormatOrder](https://github.com/kosasorena/formatoder.git)
