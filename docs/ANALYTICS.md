# Google Analytics 計測ドキュメント

## 概要

Vision Focus では Google Analytics 4 (GA4) の Measurement Protocol を使用して、匿名の使用統計を収集しています。
**すべての計測はオプトイン方式**であり、ユーザーが明示的に同意した場合のみ送信されます。

### プライバシー方針

- 個人を特定できる情報は一切収集しない
- ブロックしたドメイン名は収集しない（ハッシュなど、ドメインから計算した値も送らない）
- 目標テキスト等の個人設定は収集しない
- 閲覧履歴は収集しない

### 技術的な仕組み

- **送信方式**: GA4 Measurement Protocol（`/mp/collect` エンドポイント）
- **クライアントID**: `crypto.randomUUID()` で生成した匿名ID（`chrome.storage.local` に保存）
- **セッション管理**: 30分の非アクティブでセッションリセット
- **`daily_active` を送った日**: 端末のローカル日付を `ga_daily_active_date` に保存する（`chrome.storage.local`）
- **実装ファイル**: `src/lib/analytics.ts`
- **失敗時の扱い**: 計測の可否を読む設定ストレージへのアクセスも含め、計測中の失敗はすべて握りつぶす。記録できないことと機能が使えないことは別であり、利用者の操作を妨げない
- **設定**: `WXT_GA_MEASUREMENT_ID` / `WXT_GA_API_SECRET` を `.env` に定義する（`import.meta.env` 経由で参照。詳細は [README](../README.md) の「環境変数」）

---

## 計測イベント一覧

### 1. `daily_active` — デイリーアクティブユーザー

| 項目         | 内容                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| **用途**     | DAU / WAU / MAU の算出                                                                                       |
| **トリガー** | `daily-cleanup` アラーム発火時。端末のローカル日付で 1 日 1 回まで（送信に失敗した日は、次の発火で送り直す） |
| **送信元**   | `src/background/listeners/alarmHandlers.ts` → `sendDailyActive()`                                            |

| パラメータ | 型     | 説明                                 |
| ---------- | ------ | ------------------------------------ |
| `version`  | string | 拡張機能のバージョン（例: `1.2.0`）  |
| `language` | string | ブラウザの UI 言語（例: `ja`, `en`） |

---

### 2. `use_feature` — 機能使用トラッキング

| 項目         | 内容                               |
| ------------ | ---------------------------------- |
| **用途**     | 各機能の使用率を把握する           |
| **トリガー** | ユーザーが特定の機能を使用したとき |
| **送信元**   | `trackFeatureUse(feature)`         |

| パラメータ | 型     | 説明               |
| ---------- | ------ | ------------------ |
| `feature`  | string | 機能名（下表参照） |

#### `feature` パラメータの値一覧

| feature値            | 説明                                  | 送信元ファイル                                                                         |
| -------------------- | ------------------------------------- | -------------------------------------------------------------------------------------- |
| `block_add`          | ブロックリストにドメインを追加        | `src/hooks/useBlocklist.ts`                                                            |
| `block_remove`       | ブロックリストからドメインを削除      | `src/hooks/useBlocklist.ts`                                                            |
| `schedule_create`    | スケジュールを新規作成                | `src/hooks/useSchedules.ts`                                                            |
| `schedule_toggle`    | スケジュールの有効/無効を切替         | `src/hooks/useSchedules.ts`                                                            |
| `preset_switch`      | プリセットを切替                      | `src/hooks/usePresets.ts`                                                              |
| `preset_create`      | プリセットを新規作成                  | `src/hooks/usePresets.ts`                                                              |
| `csv_export`         | 分析データをCSVエクスポート           | `src/components/options/analytics/AnalyticsExportBar.tsx`                              |
| `image_upload`       | 背景画像をアップロード                | `src/components/features/ImageUploader/ImageUploader.tsx`                              |
| `wallpaper_download` | 壁紙をダウンロード                    | `src/components/features/DownloadButton/DownloadButton.tsx`                            |
| `support_open`       | 支援ページ（Buy Me a Coffee）を開いた | `src/components/features/Support/SupportSection.tsx` / `src/hooks/useSupportPrompt.ts` |

---

### 3. `error` — エラートラッキング

| 項目         | 内容                 |
| ------------ | -------------------- |
| **用途**     | エラー発生率の監視   |
| **トリガー** | エラーが発生したとき |
| **送信元**   | `trackError(type)`   |

| パラメータ | 型     | 説明                   |
| ---------- | ------ | ---------------------- |
| `type`     | string | エラー種別（下表参照） |

#### `type` パラメータの値一覧

| type値                | 説明                                                               | 送信元ファイル                                            |
| --------------------- | ------------------------------------------------------------------ | --------------------------------------------------------- |
| `image_upload_failed` | 選んだ画像の圧縮の失敗（形式やサイズの検査で断ったときは送らない） | `src/components/features/ImageUploader/ImageUploader.tsx` |

---

## 共通パラメータ

すべてのイベントには以下のパラメータが自動付与されます：

| パラメータ             | 説明                                                 |
| ---------------------- | ---------------------------------------------------- |
| `client_id`            | 匿名のクライアントID（`crypto.randomUUID()` で生成） |
| `session_id`           | セッションID（30分非アクティブでリセット）           |
| `engagement_time_msec` | エンゲージメント時間（固定値 `100`）                 |

---

## GA4 ダッシュボードで確認可能なレポート

### 標準レポート

| レポート     | 確認可能な指標             |
| ------------ | -------------------------- |
| リアルタイム | 現在アクティブなユーザー数 |
| ユーザー属性 | 地域、言語、デバイス       |
| テクノロジー | ブラウザ、OS               |

### カスタム分析（Explorations）

| 分析項目               | 使用イベント                | 説明                       |
| ---------------------- | --------------------------- | -------------------------- |
| DAU / WAU / MAU        | `daily_active`              | アクティブユーザー数の推移 |
| バージョン別ユーザー数 | `daily_active` → `version`  | 各バージョンの普及率       |
| 言語別ユーザー数       | `daily_active` → `language` | 多言語対応の優先度判断     |
| 機能別使用率           | `use_feature` → `feature`   | 各機能の利用頻度           |
| エラー発生率           | `error` → `type`            | 品質監視・改善の優先度     |

---

## オプトイン管理

- **同意UI**: `src/components/options/modals/AnalyticsOptInModal.tsx`
- **設定保存先**: `chrome.storage.local` → `settings.analyticsOptIn.enabled`
- **チェック関数**: `isAnalyticsEnabled()`（`src/lib/analytics.ts`）
- 未同意 or 環境変数未設定の場合、すべてのイベント送信がスキップされ、クライアントID・セッション・送った日の保存もしない
- 同意を取り消すと、計測用に端末へ保存した値（クライアントID・セッション・送った日）をすべて消す。もう一度同意すると新しいクライアントIDになり、取り消す前の統計とはつながらない。送信済みの統計は GA4 に残る
  - 消すのは `src/lib/settingsService.ts` の設定の書き込み口（`mutate`）。同意を変える経路（同意UI・設定のスイッチ）はすべてここを通る。設定の取り込みは同意を変えないので、値も消さない
  - 消すキーの一覧は `src/lib/analytics.ts` の `STORAGE_KEYS`。計測用のキーはここにだけ足す
  - イベントは画面と background の両方から送るので、値の読み書きと消去は Web Locks（`navigator.locks`）で 1 つずつ行い、同意はロックの中で確かめる（送信中に取り消されても、消した後に作り直さない）

---

## 今後追加を検討する計測項目

| 項目                                  | 目的                                 | 備考                       |
| ------------------------------------- | ------------------------------------ | -------------------------- |
| `preset_delete`                       | プリセット削除の頻度                 | UX改善の参考               |
| `schedule_delete`                     | スケジュール削除の頻度               | UX改善の参考               |
| `settings_export` / `settings_import` | 設定エクスポート・インポートの使用率 | 機能の需要把握             |
| `password_set` / `password_remove`    | パスワード機能の使用率               | セキュリティ機能の需要把握 |
| `time_limit_set`                      | 時間制限の設定頻度                   | 機能の需要把握             |
| `youtube_block_toggle`                | YouTube機能制限の使用率              | 機能の需要把握             |
