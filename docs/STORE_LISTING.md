# ストアの掲載文と申告

Chrome ウェブストアの管理画面（Chrome Developer Dashboard）に入力する文と、その根拠。

- 権限・保存するデータ・送信するデータ・機能を変えたら、この文書とプライバシーポリシーも合わせて変える。三つが食い違うと、ストアの[掲載情報の要件](https://developer.chrome.com/docs/webstore/program-policies/listing-requirements)に反する
- コードブロックの中が、そのまま貼り付ける文。英語が既定の言語（manifest の `default_locale`）
- 公式ページに書かれておらず、管理画面を見て確かめるものは「未確認」と書く

## 掲載文（Store listing）

### 名前と概要

どちらも管理画面では入力せず、zip の中の manifest から入る想定（未確認）。変えるときは `public/_locales/<言語>/messages.json` を直す。

| 項目 | キー                   | 英語                                                             | 日本語                                                             |
| ---- | ---------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| 名前 | `extensionName`        | `VisionFocus`                                                    | `VisionFocus`                                                      |
| 概要 | `extensionDescription` | `Block distractions, track time, and stay focused on your goals` | `気が散るサイトをブロックし、時間を追跡して、目標に集中しましょう` |

概要は [132 文字以内](https://developer.chrome.com/docs/extensions/reference/manifest/description)。次のコマンドで言語ごとの文字数が出る。

```bash
node -p "['en','ja'].map(l => l + ' ' + [...require('./public/_locales/' + l + '/messages.json').extensionDescription.message].length).join('\n')"
```

### 詳細説明

書いてよいのは、[PRD.md](./PRD.md) の機能一覧と実装の両方で確かめられた機能だけ。同じ語の不自然なくり返し（公式の目安は 5 回を超えるもの）・キーワードやサイト名の羅列・利用者の推薦文・他社との優劣は書かない。文字数の上限は未確認。

#### 英語

```text
VisionFocus blocks the websites that distract you and shows your own goal in their place.

KEEP DISTRACTIONS OUT
- Add as many sites as you like, including wildcards such as *.example.com
- Keep one subdomain open while the rest of its site stays closed
- Pause a single site without removing it from your list
- Choose the days and hours when your list applies
- Give a site a daily time limit and get a notification before it runs out
- Ask for a password before a site is unblocked or removed

MAKE YOUTUBE CALMER
- Hide Shorts, recommendations, comments, or the home feed

SEE YOUR GOAL IN EVERY NEW TAB
VisionFocus replaces the new tab page with your goal.
- Write a goal and a supporting message
- Use a built-in picture, a solid color, or your own image as the background
- Save several styles and switch between them, by hand or on a schedule
- Download the screen as a wallpaper

UNDERSTAND YOUR TIME
- See how long you spend on the sites you choose to track, in charts and in weekly and monthly reports
- See how often you tried to open a blocked site
- Export your data as CSV, save a chart as an image, or share it to X

YOUR DATA
- Your settings, goals, and activity records are stored on your device
- Anonymous usage statistics are sent only if you agree. They never include the sites you visit or block, or your goals. You can change your choice in Settings at any time
- Export your settings to a file and import them again

Every feature is free. If VisionFocus helps you, you can support its development through Buy Me a Coffee.

Available in English and Japanese, following your browser language.
```

#### 日本語

```text
VisionFocus は、気が散るサイトをブロックし、代わりに自分の目標を表示する拡張機能です。

■ 誘惑を遠ざける
・いくつでも登録できます。*.example.com のようなワイルドカードも使えます
・登録したドメインのうち、特定のサブドメインだけを開けるようにできます
・リストから消さずに、1 件だけを一時的に無効にできます
・リストを有効にする曜日と時間帯を決められます
・1 日に使える時間をサイトごとに決め、残りが少なくなると通知で知らせます
・ブロックの解除や削除の前に、パスワードを求めるようにできます

■ YouTube を落ち着いて使う
・ショート、おすすめ、コメント、ホームのフィードを選んで隠せます

■ 新しいタブを開くたびに思い出す
新しいタブのページが、目標を表示する画面に置き換わります。
・目標と、それを支えるメッセージを書けます
・背景は、用意された画像、単色、自分の画像から選べます
・見た目を複数のスタイルとして保存し、手動でも時間帯でも切り替えられます
・画面を壁紙として保存できます

■ 時間の使い方を知る
・自分で選んだ追跡中のサイトで過ごした時間を、グラフと週次・月次のレポートで見られます
・ブロック中のサイトを開こうとした回数がわかります
・データの CSV への書き出し、グラフの画像保存、X への共有ができます

■ データの扱い
・設定、目標、利用の記録は、お使いの端末の中に保存します
・匿名の使用統計は、同意したときだけ送ります。見たサイト、ブロックリスト、目標は含みません。選択は設定画面でいつでも変えられます
・設定はファイルに書き出し、読み込めます

すべての機能を無料で使えます。役に立ったら、Buy Me a Coffee から開発を支援できます。

日本語と英語に対応し、ブラウザの言語に合わせて切り替わります。
```

### そのほかの項目

| 項目                                    | 値                                                                                                                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| カテゴリ（primary category）            | Workflow & Planning（時間の記録や計画の道具が入る[分類](https://developer.chrome.com/docs/webstore/best-practices)）                                                                                    |
| 言語（language）                        | English。日本語の説明とスクリーンショットは、言語を日本語に切り替えて別に登録する                                                                                                                       |
| ホームページ（Homepage URL）            | 英語: `https://machina-gg.github.io/vision-products/en/vision-focus/`<br>日本語: `https://machina-gg.github.io/vision-products/vision-focus/`<br>言語ごとに分けて登録できるかは未確認。1 つだけなら英語 |
| サポート（Support URL）                 | `https://github.com/machina-gg/vision-focus/issues`                                                                                                                                                     |
| 公式サイト（Official URL）              | 所有の確認を済ませたサイトだけが選べる。済ませていなければ選ばない                                                                                                                                      |
| 成人向けコンテンツ（Mature content）    | 無効                                                                                                                                                                                                    |
| ストアのアイコン（store icon、128x128） | `public/icon/128.png`                                                                                                                                                                                   |
| スクリーンショット（screenshot）        | 1280x800 か 640x400。1 枚以上 5 枚まで。言語ごとに登録する                                                                                                                                              |
| 小さい宣伝用画像（small promo tile）    | 任意。440x280。言語ごとには登録できない                                                                                                                                                                 |
| 大きい宣伝用画像（marquee promo tile）  | 任意。1400x560。言語ごとには登録できない                                                                                                                                                                |

項目名と画像の寸法の出典: [Complete your listing information](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)

## プライバシー（Privacy）

項目名の出典: [Fill out the privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)。入力欄の文字数の上限は未確認。

### 単一用途の説明（Single purpose description）

```text
VisionFocus helps users spend their browser time on their own goals. It blocks the distracting websites the user chooses, shows the user's goal on the blocked page and the new tab page, and shows how much time the user spent on the sites they track.
```

日本語の意味: 利用者が自分の目標のためにブラウザの時間を使えるようにする。利用者が選んだ気が散るサイトをブロックし、ブロック時の画面と新しいタブに目標を表示し、追跡中のサイトで過ごした時間を見せる。

### 権限ごとの理由（Permissions justification）

`wxt.config.ts` の `permissions` と `host_permissions` の 1 つずつに書く。

#### `storage`

```text
Saves the user's block list, schedules, goals, styles, and activity records on the device with chrome.storage.local, and keeps the last blocked site with chrome.storage.session so that the blocked page can show it.
```

- 理由: ブロックリスト・スケジュール・目標・スタイル・利用の記録を端末内に保存する。最後にブロックしたサイトを、ブロック時の画面に出すために一時的に残す
- 実装: `src/lib/storage.ts`

#### `unlimitedStorage`

```text
Users can save several styles, each with their own background image, and activity records are kept over a long period. Together these can exceed the default chrome.storage.local quota. All of this data stays on the device.
```

- 理由: スタイルごとの背景画像と長期間の利用の記録を合わせると、`chrome.storage.local` の既定の容量を超えうる
- 実装: `src/lib/settingsService.ts`（画像の保存）、`src/constants/limits.ts`（画像の大きさとスタイルの数の上限）、`src/lib/activityService.ts`（記録の保存）

#### `tabs`

```text
Reads the URL of open tabs for two purposes: to move tabs that are already open to the blocked page when a site becomes blocked, and to show the current site in the popup so that the user can block it with one click.
```

- 理由: ブロックが始まったときに、既に開いているタブをブロック時の画面へ移す。ポップアップに今のサイトを出し、その場でブロックできるようにする
- 実装: `src/background/blocker.ts`（`blockExistingTabs`）、`src/lib/chromeApi.ts`（`getActiveTab`）、`src/hooks/useCurrentDomain.ts`

#### `declarativeNetRequest`

```text
Redirects page loads of the websites the user chose to block to the extension's own page, and lets through the subdomains the user chose to allow. The rules are created only from the user's own list.
```

- 理由: 利用者が登録したサイトの読み込みを拡張内の画面へ転送し、許可したサブドメインは通す
- 実装: `src/background/blocker.ts`（`updateBlockRules`）

#### `alarms`

```text
Runs periodic checks in the background: applying the user's schedules when their hours start or end, deleting old activity records, and sending anonymous usage statistics if the user agreed to share them.
```

- 理由: スケジュールの開始と終了を反映する。古い利用の記録を消す。同意があるときに使用統計を送る
- 実装: `src/background/listeners/alarmHandlers.ts`

#### `webNavigation`

```text
Detects when the user tries to open a site that is blocked, so that the extension can count blocked attempts and show which site was blocked. Navigation to sites that are not blocked is not recorded.
```

- 理由: ブロック中のサイトを開こうとしたことを検知し、回数を数え、どのサイトかを画面に出す。ブロック中でないサイトへの移動は、この処理では記録しない
- 実装: `src/background/listeners/navigationTracking.ts`、`src/lib/blockRecordService.ts`

#### `notifications`

```text
Tells the user when the daily time limit they set for a site is about to run out. The user can turn these notifications off.
```

- 理由: 利用者が決めた 1 日の時間制限の残りが少ないことを知らせる。設定で止められる
- 実装: `src/background/notifications.ts`

#### `clipboardWrite`

```text
Copies the image of the user's own chart to the clipboard when the user clicks "Share to X", so that the user can paste it into the post. The extension never reads the clipboard.
```

- 理由: 「X でシェア」を押したときに、グラフの画像をクリップボードへ写す。クリップボードは読まない
- 実装: `src/lib/share.ts`（`copyImageToClipboard`）、`src/components/options/analytics/AnalyticsExportBar.tsx`

#### `host_permissions`: `<all_urls>`

```text
Users can block or track any website, so the extension cannot know the list of hosts in advance. Host access is needed to redirect the sites the user blocks and to measure how long a tracked site is visible. Time is recorded only for sites the user added. The extension does not collect page content, and it does not send the sites the user visits to any server.
```

- 理由: 利用者はどのサイトでも登録できるので、対象を先に決められない。サイトの転送と、追跡中のサイトの表示時間の計測に使う。時間を記録するのは利用者が登録したサイトだけ
- 実装: `src/background/blocker.ts`（転送）、`src/entrypoints/tracker.content.ts`（表示中かどうかの通知）、`src/background/handlers/tracker-heartbeat.ts` と `src/lib/activityService.ts`（登録したサイトだけを記録）
- YouTube の表示を隠す `src/entrypoints/youtube.content.ts` は `*.youtube.com` だけで動く

### リモートコード（remote code）

「使わない」と申告する。この質問は公式の説明ページに載っておらず、設問の文は未確認。

```text
No. All scripts, styles, fonts, and images are included in the package. The only request the extension sends by itself is anonymous usage statistics, sent only with the user's consent, and the response is not read or executed.
```

根拠:

- 各画面の HTML（`src/entrypoints/*/index.html`）が読むのは、パッケージ内のスクリプトだけ
- フォントは `@fontsource/*` を、背景画像は `public/assets/` を同梱している
- `src` にある外部への通信は `src/lib/analytics.ts` の `fetch` だけで、応答の中身を使わない
- リモートコードの定義: [Deal with remote hosted code violations](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)

### データの使い方（Data usage）

公式の [User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) は、**端末の中だけで扱い、外へ送らないデータも開示が要る**としている。そのため、端末内だけで扱う種別も「集める」と申告する。

#### 端末内だけで扱うデータ

保存先は `chrome.storage.local` と `chrome.storage.session`。全項目は [DATA_MODEL.md](./DATA_MODEL.md)「ストレージキー一覧」。

- ブロック・許可・追跡するサイトのドメインと、その設定
- 追跡中のサイトごと・日ごとの、表示していた秒数、ブロックした回数、解除した回数
- 時間制限の残りの通知を出したサイトのドメインと、その日付
- 目標の文、スタイル、利用者が選んだ背景画像
- スケジュール、通知の設定、パスワードのハッシュ

#### 同意したときだけ送るデータ

送り先は Google Analytics 4。同意は最初に尋ね、設定画面でいつでも変えられる。項目は [ANALYTICS.md](./ANALYTICS.md) と `src/lib/analytics.ts` が正。

- 拡張のバージョン、ブラウザの表示言語
- 使った機能の名前、エラーの種類の名前
- ランダムに作った ID、セッションの ID

サイトのドメイン・URL・目標の文・利用の記録は送らない。

#### 利用者がボタンを押したときだけ開く外部のページ

拡張が自分から開くことはない。

- X の投稿画面: 合計のブロック回数と浪費時間、最も多くブロックしたサイトの名前を、投稿欄に入れた状態で開く（`src/lib/share.ts`）
- Buy Me a Coffee の支援ページと、問い合わせフォーム: 利用者のデータは渡さない

#### 種別ごとの申告

種別の名前は User Data FAQ のもの。管理画面のチェック欄の名前と説明は公式ページに載っておらず、未確認。**入力のときは、管理画面の説明文を読んで、下の根拠と合うほうを選ぶ。**

| 種別                                                        | 申告     | 端末の外へ       | 根拠                                                                                                                                        |
| ----------------------------------------------------------- | -------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 個人を特定できる情報（Personally identifiable information） | 集めない | -                | 氏名・住所・メールアドレス・アカウントを尋ねる所が無い。送る ID はランダムに作ったもので、個人と結び付ける情報を持たない                    |
| 金融・支払い（Financial and payment information）           | 集めない | -                | 決済の機能が無い。支援は外部のページで行われる                                                                                              |
| 健康（Health information）                                  | 集めない | -                | 扱う所が無い                                                                                                                                |
| 認証（Authentication information）                          | 集める   | 送らない         | ブロックの解除を守るために利用者が決めたパスワードを、ハッシュにして保存する（`src/lib/password.ts`）。ほかのサイトのログイン情報は扱わない |
| ウェブサイトの内容（Website content and resources）         | 集めない | -                | ページの本文や画像を読み取って保存しない。YouTube では要素を隠すだけ（`src/entrypoints/youtube.content.ts`）                                |
| フォームの入力（Form data）                                 | 集めない | -                | ウェブページのフォームを読まない                                                                                                            |
| 閲覧の履歴（Web browsing activity）                         | 集める   | 送らない         | 登録したサイトのドメインと表示時間・ブロック回数を記録する（`src/lib/activityService.ts`）                                                  |
| 個人的なやり取り（Personal communications）                 | 集めない | -                | メールやメッセージを読まない                                                                                                                |
| 利用者が作った内容（User-generated content）                | 集める   | 送らない         | 目標の文と背景画像を保存する（`src/types/vision.ts`）                                                                                       |
| 利用者の操作（User activity）※                              | 集める   | 同意したときだけ | 使った機能の名前を送る（`src/lib/analytics.ts` の `trackFeatureUse`）。ウェブページ上のクリック・スクロール・キー入力は記録しない           |
| 位置（Location）※                                           | 集めない | -                | 位置を取得せず、送る項目にも無い。ただし通信に伴って IP アドレスは Google に届く。管理画面の説明が IP アドレスを含むなら「集める」を選ぶ    |

※ User Data FAQ に載っていない種別。管理画面に無ければ入力しない。

#### 使い方の証明

「Data usage」の 2 つ目のチェック欄のまとまりで、方針を守ることを証明する。各項目の文は公式の説明ページに載っておらず、未確認。[Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use) の要件に対する根拠は次のとおり。

| 要件                                             | 根拠                                                                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 利用者のデータを単一用途の提供か改善にだけ使う   | 端末内のデータは画面の表示とブロックの判定に使う。使用統計は機能の改善に使う（[ANALYTICS.md](./ANALYTICS.md)） |
| 第三者への移転は、単一用途に必要なときなどに限る | 拡張が送る先は Google Analytics 4 だけで、同意したときに限る。売却はしない                                     |
| 個別化した広告・与信の判断・融資に使わない       | 広告を出す所も、そうした目的でデータを渡す所も無い                                                             |
| 人がデータを読まない（同意や集計済みなどを除く） | 閲覧の履歴・目標は端末の外へ出ないので、開発者は読めない                                                       |

### プライバシーポリシーの URL（Privacy policy）

| 言語   | URL                                                              |
| ------ | ---------------------------------------------------------------- |
| 英語   | `https://machina-gg.github.io/vision-products/en/legal/privacy/` |
| 日本語 | `https://machina-gg.github.io/vision-products/legal/privacy/`    |

言語ごとに分けて登録できるかは未確認。1 つだけなら英語を入れる。

## 提出の手順

手順と項目名の出典: [Publish in the Chrome Web Store](https://developer.chrome.com/docs/webstore/publish)

### 1. 利用者（アカウントの持ち主）にしかできない準備

- [開発者の登録](https://developer.chrome.com/docs/webstore/register): 規約への同意と、1 回だけの登録料の支払い。登録後にメールアドレスは変えられない
- [アカウントの設定](https://developer.chrome.com/docs/webstore/set-up-account): 公開者の名前（ストアに表示される）と、連絡先のメールアドレスの確認
- 使用統計を使うときの環境変数の用意（[README](../README.md)「環境変数」）。値が無いビルドでは、利用者が同意しても何も送られない

### 2. 提出の前に確かめる

- [ ] 公開中のプライバシーポリシー（日本語・英語）が、上の「データの使い方」と同じことを述べている
- [ ] 公開中のホームページに、実装に無い機能や古い料金が載っていない
- [ ] `wxt.config.ts` の権限と、上の「権限ごとの理由」が 1 対 1 で対応している
- [ ] `package.json` の `version` が、前に提出した版より大きい

### 3. zip を作る

```bash
pnpm install --frozen-lockfile
pnpm package
```

`.output/vision-focus-<version>-chrome.zip` ができる。

### 4. 管理画面で入力する

1. 「Add new item」から zip を選び、「Upload」を押す
2. Package: 名前・概要・バージョン・権限を見る
3. Store listing: 英語の詳細説明、カテゴリ、言語、アイコン、スクリーンショット、URL を入れる。言語を日本語に切り替え、日本語の詳細説明とスクリーンショットを入れる
4. Privacy: 単一用途、権限ごとの理由、リモートコード、データの使い方、プライバシーポリシーの URL の順に入れる
5. Distribution: [公開の範囲と地域](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution)を選ぶ（Public・All regions なら、すべての地域で誰でも見つけられる）
6. Test instructions: ログインが要らないので空でよい

### 5. 提出する

「Submit for Review」を押し、確認の画面で承認する。審査の後に自分の時機で公開したいときは、その画面で自動公開のチェックを外す。外した場合は、審査を通ってから 30 日以内に公開しないと下書きに戻る。
