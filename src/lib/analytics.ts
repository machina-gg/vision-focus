// 計測に個人データ（ドメイン・目標・閲覧履歴）を含めない

import { getSettings } from '~/lib/storage';
import { getUILanguage } from '~/lib/i18n';
import { isExtensionContextValid } from '~/lib/chromeApi';
import { toDateKey } from '~/lib/time';
import type { AppSettings } from '~/types/storage';

// WXT は WXT_ / VITE_ 接頭辞の環境変数だけをビルド時に埋め込む（.env.example 参照）
const GA_MEASUREMENT_ID = import.meta.env.WXT_GA_MEASUREMENT_ID ?? '';
const GA_API_SECRET = import.meta.env.WXT_GA_API_SECRET ?? '';
const MP_ENDPOINT = `https://www.google-analytics.com/mp/collect?measurement_id=${GA_MEASUREMENT_ID}&api_secret=${GA_API_SECRET}`;
// 計測用に端末へ保存するキーの全部。clearAnalyticsData はここにある物を消すので、キーはここにだけ足す
const STORAGE_KEYS = {
  clientId: 'ga_client_id',
  sessionId: 'ga_session_id',
  sessionStart: 'ga_session_start',
  dailyActiveDate: 'ga_daily_active_date'
} as const;
const STORAGE_LOCK = 'analytics-storage';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

interface EventParams {
  [key: string]: string | number | boolean;
}

interface Identity {
  clientId: string;
  sessionId: string;
}

// イベントは画面からも送り、消すのは background なので、モジュール内の待ち行列では順番を守れない
async function withStorageLock<T>(task: () => Promise<T>): Promise<T> {
  return await navigator.locks.request(STORAGE_LOCK, task);
}

async function getClientId(): Promise<string> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.clientId);
  if (result[STORAGE_KEYS.clientId]) {
    return result[STORAGE_KEYS.clientId] as string;
  }
  const clientId = crypto.randomUUID();
  await chrome.storage.local.set({ [STORAGE_KEYS.clientId]: clientId });
  return clientId;
}

async function getSessionId(): Promise<string> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.sessionId,
    STORAGE_KEYS.sessionStart
  ]);
  const now = Date.now();
  const lastActivity = (result[STORAGE_KEYS.sessionStart] as number) ?? 0;

  if (
    result[STORAGE_KEYS.sessionId] &&
    now - lastActivity < SESSION_TIMEOUT_MS
  ) {
    await chrome.storage.local.set({ [STORAGE_KEYS.sessionStart]: now });
    return result[STORAGE_KEYS.sessionId] as string;
  }

  const sessionId = String(Date.now());
  await chrome.storage.local.set({
    [STORAGE_KEYS.sessionId]: sessionId,
    [STORAGE_KEYS.sessionStart]: now
  });
  return sessionId;
}

// 計測の可否を読むストレージアクセスもこの中で行う（外に出すと、結果を捨てる呼び出し側で未処理の rejection になる）
async function runSilently(task: () => Promise<void>): Promise<void> {
  try {
    await task();
  } catch {
    // 記録できないことは利用者に見せない（機能が使えないこととは別）
  }
}

/**
 * 設定の中で、利用者が計測に同意しているか（未決定は同意していない扱い）
 * @param settings アプリの設定
 * @returns 同意しているなら true
 */
export function hasAnalyticsConsent(settings: AppSettings): boolean {
  return settings.analyticsOptIn?.enabled === true;
}

/**
 * 計測 ID がビルドに埋め込まれていて、利用者が計測に同意しているか
 * @returns 計測してよいなら true
 */
export async function isAnalyticsEnabled(): Promise<boolean> {
  if (!GA_MEASUREMENT_ID || !GA_API_SECRET) return false;
  return hasAnalyticsConsent(await getSettings());
}

/**
 * 計測用に端末へ保存した値をすべて消す。同意の取り消しを保存した後に呼ぶ（先に呼ぶと、送信中のイベントが ID を作り直す）
 */
export async function clearAnalyticsData(): Promise<void> {
  await withStorageLock(() =>
    chrome.storage.local.remove(Object.values(STORAGE_KEYS))
  );
}

// 計測してよければ ID を返す（無ければ作って保存する）。同意はロックの中で読む（外で読むと、取り消して消した後に ID を作り直す）
async function getIdentity(): Promise<Identity | null> {
  return withStorageLock(async () => {
    if (!(await isAnalyticsEnabled())) return null;
    return { clientId: await getClientId(), sessionId: await getSessionId() };
  });
}

async function saveDailyActiveDate(
  date: string,
  sentClientId: string
): Promise<void> {
  await withStorageLock(async () => {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.clientId);
    // 送信中に取り消されていたら、消した後に残さない
    if (stored[STORAGE_KEYS.clientId] !== sentClientId) return;
    await chrome.storage.local.set({ [STORAGE_KEYS.dailyActiveDate]: date });
  });
}

// 失敗すると投げる
async function postEvent(
  { clientId, sessionId }: Identity,
  name: string,
  params: EventParams
): Promise<void> {
  const body = {
    client_id: clientId,
    events: [
      {
        name,
        params: {
          session_id: sessionId,
          engagement_time_msec: '100',
          ...params
        }
      }
    ]
  };

  await fetch(MP_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(body)
  });
}

/**
 * GA4 にイベントを送る（同意が無ければ送らず、失敗しても投げない）
 * @param name GA4 のイベント名
 * @param params イベントに付けるパラメータ（個人データを入れない）
 */
export async function trackEvent(
  name: string,
  params: EventParams = {}
): Promise<void> {
  await runSilently(async () => {
    const identity = await getIdentity();
    if (!identity) return;

    await postEvent(identity, name, params);
  });
}

/**
 * 機能の利用を use_feature イベントとして送る
 * @param feature 使われた機能の名前
 */
export async function trackFeatureUse(feature: string): Promise<void> {
  await runSilently(() => trackEvent('use_feature', { feature }));
}

/**
 * エラーの種類を error イベントとして送る
 * @param type エラーの種類の名前
 */
export async function trackError(type: string): Promise<void> {
  await runSilently(() => trackEvent('error', { type }));
}

/** 拡張機能の版と UI 言語を daily_active イベントとして、端末のローカル日付で 1 日に 1 回まで送る（送れなかった日は次に呼ばれたときに送り直す） */
export async function sendDailyActive(): Promise<void> {
  await runSilently(async () => {
    if (!isExtensionContextValid()) {
      return;
    }

    const today = toDateKey(new Date());
    const stored = await chrome.storage.local.get(STORAGE_KEYS.dailyActiveDate);
    if (stored[STORAGE_KEYS.dailyActiveDate] === today) return;

    const identity = await getIdentity();
    if (!identity) return;

    const version = chrome.runtime.getManifest().version;
    const language = getUILanguage();

    await postEvent(identity, 'daily_active', { version, language });
    await saveDailyActiveDate(today, identity.clientId);
  });
}
