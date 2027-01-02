# 設計書

## 1. 技術スタック

### 必須

| カテゴリ           | 技術              | 備考                         |
| ------------------ | ----------------- | ---------------------------- |
| 拡張機能仕様       | Manifest V3       | Chrome拡張の最新仕様         |
| フレームワーク     | WXT               | Chrome拡張開発フレームワーク |
| 言語               | TypeScript 5.x    | 型安全性                     |
| UIライブラリ       | React 18          | `@wxt-dev/module-react`      |
| スタイリング       | Tailwind CSS 4.x  | ユーティリティファースト     |
| バリデーション     | Zod               | ランタイム型検証             |
| Linter / Formatter | ESLint / Prettier | コード品質                   |
| パッケージ管理     | pnpm              | -                            |
| Node.js            | 24.x              | -                            |
| 単体テスト         | Vitest            | -                            |
| E2Eテスト          | Playwright        | -                            |

### WXTの利点

- **ファイルベースのエントリ**: `src/entrypoints/` に置くだけで自動認識
- **HMR（Hot Module Replacement）**: 開発中のリアルタイム反映
- **manifest.json 自動生成**: エントリと `wxt.config.ts` の `manifest` から生成

### Chrome拡張固有

| カテゴリ       | 技術                         | 用途                            |
| -------------- | ---------------------------- | ------------------------------- |
| データ保存     | @wxt-dev/storage             | chrome.storage の型安全ラッパー |
| 多言語対応     | chrome.i18n API              | 英語/日本語の自動切替           |
| タブ監視       | chrome.tabs API              | 滞在時間計測                    |
| サイトブロック | chrome.declarativeNetRequest | Manifest V3準拠のブロック       |
| 新規タブ       | chrome.newtab override       | ダッシュボード表示              |
| アラーム       | chrome.alarms API            | 定期処理（データ集計等）        |
| メッセージング | @webext-core/messaging       | Background↔UI間通信             |

### 分析・出力用ライブラリ

| カテゴリ         | 技術          | 備考                                                                                                                                                           |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 分析グラフ       | recharts      | React向けチャートライブラリ                                                                                                                                    |
| 壁紙生成         | html2canvas   | DOM要素をCanvas化してPNG出力                                                                                                                                   |
| 目標文のフォント | @fontsource/* | フォントを拡張に同梱する（`src/styles/fonts.css` で読む。外部から読み込まない。woff は `scripts/postcss-woff2-only.cjs` が出力から外し、woff2 だけを同梱する） |

## 2. ディレクトリ構成

WXTのファイルベース規約に従った構成。エントリの探索起点は `wxt.config.ts` の `srcDir: 'src'`。詳細は実際のソースコードを参照。

```
vision-focus/
├── src/
│   ├── entrypoints/          # WXT のエントリ
│   │   ├── popup/            # ポップアップUI（index.html + main.tsx + App.tsx）
│   │   ├── newtab/           # 新規タブ/ダッシュボード
│   │   ├── options/          # オプション画面
│   │   ├── background.ts     # Service Worker
│   │   ├── tracker.content.ts   # Content Script（滞在時間計測）
│   │   └── youtube.content.ts   # Content Script（YouTube制御）
│   ├── background/           # Service Worker の実装（init / handlers / listeners）
│   ├── components/           # 共通コンポーネント
│   ├── hooks/                # カスタムフック
│   ├── lib/                  # ユーティリティ
│   ├── constants/            # 定数定義
│   ├── types/                # 型定義
│   ├── stories/              # Storybook のストーリー
│   ├── styles/               # グローバルCSS
│   └── assets/               # バンドルに含める画像（`?inline` で import）
├── public/                   # 出力へそのままコピーされる静的ファイル
│   ├── _locales/             # 多言語リソース
│   ├── icon/                 # 拡張機能アイコン（16/32/48/64/128）
│   ├── assets/images/        # 背景画像
│   └── FONT_LICENSES.txt     # 同梱フォントの著作権表示とライセンス（OFL）
├── assets/images/store/      # Chrome Web Store 掲載用画像（ビルド対象外）
├── docs/                     # ドキュメント
├── wxt.config.ts             # WXT のビルド設定
└── package.json
```

### WXTのエントリ規約

| ファイル/ディレクトリ            | 役割                                               |
| -------------------------------- | -------------------------------------------------- |
| `entrypoints/popup/index.html`   | ポップアップ画面（`popup.html` として出力）        |
| `entrypoints/newtab/index.html`  | 新規タブオーバーライド（`newtab.html` として出力） |
| `entrypoints/options/index.html` | オプション画面（`options.html` として出力）        |
| `entrypoints/background.ts`      | Service Worker（`defineBackground`）               |
| `entrypoints/*.content.ts`       | Content Scripts（`defineContentScript`）           |
| `public/`                        | 出力へそのままコピーされる静的ファイル             |
| `src/assets/`                    | バンドルに含める静的ファイル                       |

ビルド成果物は `.output/chrome-mv3`（`pnpm build`）と `.output/chrome-mv3-dev`（`pnpm dev`）。

## 3. 状態管理

### 方針

Chrome拡張機能の特性上、複数のコンテキスト（Background, Popup, Newtab等）間でデータを共有する必要があるため、`chrome.storage.local` を Single Source of Truth として使用する。

### 状態管理戦略

| コンテキスト                | 状態管理                             | 説明                                               |
| --------------------------- | ------------------------------------ | -------------------------------------------------- |
| Background (Service Worker) | @wxt-dev/storage                     | 保存領域の書き手。画面からのメッセージを受けて書く |
| Popup / Newtab / Options    | React useState + useStorageItem hook | UI ローカルの状態と、保存値の購読（読み取りだけ）  |

書き手の規則とそれを守る lint は [DATA_MODEL.md の「考え方」](./DATA_MODEL.md#考え方)。

### データモデル

詳細は [DATA_MODEL.md](./DATA_MODEL.md) を参照。

### コンテキスト間通信

@webext-core/messaging を使用。メッセージ名ごとの引数と戻り値は
`src/lib/messaging.ts` の `ProtocolMap` で定義し、送信側（`sendMessage`）と
受信側（`onMessage`）の双方を型で縛る。background 側のハンドラは
`src/background/handlers/` に置き、name との対応は同ディレクトリの
`index.ts` が `onMessage` で登録する。
失敗は文言ではなく種類（`src/types/messages.ts` の `MessageError`）で返し、
画面が `src/lib/messageError.ts` の `messageErrorText` で i18n の文言にする
（background は利用者の言語を決めない）。

```
┌─────────────┐   @webext-core/messaging        ┌─────────────┐
│   Popup     │ <─────────────────────────────> │  Background │
└─────────────┘           sendMessage           └─────────────┘
       ↑                                               ↑
       │          @wxt-dev/storage (自動同期)           │
       ↓                                               ↓
┌─────────────┐                                 ┌─────────────┐
│   Newtab    │                                 │   Options   │
└─────────────┘                                 └─────────────┘
```

## 4. データストレージ

### 方針

**chrome.storage.local をメインに使用**

### 選定理由

- ユーザーの設定・分析データはローカルに保持
- chrome.storage.local はChrome拡張の標準的なデータ保存先
- 同期が必要な場合は chrome.storage.sync（8KB制限）も使用可能

### 実装

`@wxt-dev/storage` の `defineItem` で項目を定義する。local 領域のキーの一覧は
`src/lib/storage.ts` だけが持ち、未保存時に返す既定値（`fallback`）も同じ場所で与える。

- キーの接頭辞 `local:` は保存領域の指定で、`chrome.storage.local` 上の実キーは接頭辞を除いた名前になる
- 値は JSON 文字列ではなく生のオブジェクトのまま保存される
- 読み出しは同ファイルの公開関数（`getSettings()` など）を通す。項目ごとの書き手は [DATA_MODEL.md](./DATA_MODEL.md) の「ストレージキー一覧」を参照。
  変更の監視（`watch`）を張る background / Content Script は項目定義を直接使う

### 補足

- chrome.storage.local: 既定の上限（10 MB）を `unlimitedStorage` 権限で外している（スタイルごとの画像と記録を合わせると上限を超えうるため）
- 使用統計: GA4（オプトイン、匿名データのみ）

## 5. データ通信方針

### 方針

**必要最小限の外部通信**

### 外部連携

| 機能     | API                | 備考                       |
| -------- | ------------------ | -------------------------- |
| 使用統計 | Google Analytics 4 | オプトイン、匿名データのみ |

### GA4で収集するデータ

- DAU / WAU / MAU
- 機能別使用率
- エラー発生率

### GA4で収集しないデータ

- ブロックしたドメイン名
- 目標テキスト等の個人設定
- 閲覧履歴

## 6. 主要コンポーネント

### コンポーネント設計方針

- Atomic Design を参考にした階層構造
- コンポーネントとテストの同一ディレクトリ配置
- Propsは必要最小限に

詳細は [COMPONENT.md](./COMPONENT.md) を参照。

## 7. セキュリティ考慮事項

### Content Security Policy (CSP)

Manifest V3 の CSP に準拠し、以下を遵守：

- インラインスクリプトの禁止
- eval() の禁止
- 外部スクリプトの読み込み禁止

### 権限の最小化

manifest の定義は `wxt.config.ts`（`permissions` / `host_permissions`）。

| 権限                         | 用途                                                   |
| ---------------------------- | ------------------------------------------------------ |
| storage                      | データ保存                                             |
| unlimitedStorage             | 保存領域の既定の上限を外す（スタイルの画像を保存する） |
| tabs                         | タブ情報取得                                           |
| declarativeNetRequest        | サイトブロック                                         |
| alarms                       | 定期処理                                               |
| webNavigation                | ブロック対象への遷移を記録する                         |
| notifications                | 時間制限の残り時間の通知                               |
| clipboardWrite               | 共有画像のクリップボードへのコピー                     |
| host_permissions: <all_urls> | 滞在時間計測                                           |

### データ保護

セキュリティ・プライバシー要件は [PRD.md](./PRD.md) の非機能要件を参照。

実装上の注意点：

- chrome.storage.local を使用（同期不要）
- パスワード等の機密情報は扱わない設計

### 依存の脆弱性検査

CI の `audit-high`（`pnpm audit --audit-level high`）からは、`wxt` → `linkedom` → `htmlparser2` の経路で入る `domutils` 3 系の high の脆弱性だけを、`package.json` の `pnpm.auditConfig.ignoreGhsas` で除外している。脆弱な関数は外部から受け取った HTML や RSS を渡したときに問題になるもので、この経路ではこのリポジトリの HTML を `Parser` で読むだけなので呼ばれない。`linkedom` が修正版の `domutils` を受け取る版を出したら除外を消す（https://github.com/machina-gg/vision-focus/issues/702 ）。

## 8. パフォーマンス最適化

目標値は [PRD.md](./PRD.md) の非機能要件を参照。

### 最適化戦略

1. **Service Worker の軽量化**
   - 初期化処理の最小化
   - 遅延ロードの活用

2. **ストレージアクセスの効率化**
   - バッチ処理による書き込み回数削減
   - キャッシュの活用

3. **UI のパフォーマンス**
   - React.memo / useMemo の適切な使用
   - 仮想スクロール（大量データ表示時）

## 9. 多言語対応

対応言語・要件は [PRD.md](./PRD.md) の非機能要件を参照。

### 実装方式

- chrome.i18n API を使用
- ブラウザ言語設定による自動切替（拡張機能側に言語切替 UI は持たない）
- メッセージファイル: `public/_locales/{lang}/messages.json`
- manifest の `name` / `description` は `__MSG_*__` で辞書から引く（`default_locale` は `en`）
- 辞書 JSON は JavaScript から import しない（出力に辞書が二重で入るため）

## 10. マネタイズ

### 方針

**全機能を無料で提供する。** 機能制限による課金は行わない。

| 手段                     | 実装                                               |
| ------------------------ | -------------------------------------------------- |
| 投げ銭                   | Buy Me a Coffee へのリンク（`chrome.tabs.create`） |
| 書籍のアフィリエイト推薦 | 同梱した書影・説明文・リンクを表示するダイアログ   |

### 実装上の制約

- **リモートコードの実行は禁止**（Manifest V3）。広告 SDK やウィジェット JS は使えないため、素のリンクと同梱画像で実装する
- リモート**データ**の取得は許可されているため、将来的に推薦データを外部から取得する形へ拡張できる
- 追跡は行わない。`docs/PRD.md` の「閲覧履歴・ドメイン名は外部送信しない」を維持する

### 投げ銭の実装

| 要素           | 実装                                                                    |
| -------------- | ----------------------------------------------------------------------- |
| URL・猶予期間  | `src/constants/support.ts`                                              |
| 表示状態の管理 | `src/lib/supportPrompt.ts`（`chrome.storage.local` の `supportPrompt`） |
| 表示制御フック | `src/hooks/useSupportPrompt.ts`                                         |
| UI             | `src/components/features/Support/`                                      |

- ボタンは Buy Me a Coffee の公式ウィジェット JS も外部ホストの画像も使わず、ブランドカラーとアイコンで自前に構成する。外部画像の読み込みもネットワークアクセスになるため
- 保存するのは「閉じた時刻」と「支援ページを開いたか」のみ。外部送信はしない
- レポート下の誘導は 30 日に 1 回まで。支援ページを開いた場合は以降表示しない

### 参考

- 詳細な方針: [PRD.md](./PRD.md) のマネタイズセクション
