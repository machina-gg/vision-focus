import { getSettings } from '~/lib/storage';
import type { SiteBlockStatus } from '~/lib/blockService';
import {
  markNotified,
  pruneNotifiedSites,
  wasNotifiedOn
} from '~/lib/activityService';
import { createSerialQueue } from '~/lib/serialQueue';
import { toDateKey } from '~/lib/time';
import { getMessage } from '~/lib/i18n';
import { isExtensionContextValid } from '~/lib/chromeApi';

const SECONDS_PER_MINUTE = 60;

// 判定から記録までを 1 件ずつ通す。並んで走ると、記録の前に次の判定が通って 2 回出る
const enqueue = createSerialQueue();

// 時間制限の使用量と同じローカル日付で区切る（ずれると通知が出ない・同じ日に 2 回出る）
function getResetKey(): string {
  return toDateKey(new Date());
}

/** 今日より前に通知済みにしたサイトの記憶を消す */
export async function clearExpiredNotifications(): Promise<void> {
  await pruneNotifiedSites(getResetKey());
}

function isNotificationsApiAvailable(): boolean {
  return !!chrome?.notifications?.create;
}

const FALLBACK_NOTIFICATION_ICON_PATH = 'icon/128.png';

function getNotificationIconUrl(): string {
  const iconPath =
    chrome.runtime.getManifest?.()?.icons?.['128'] ??
    FALLBACK_NOTIFICATION_ICON_PATH;
  return chrome.runtime.getURL(iconPath);
}

async function showTimeLimitNotification(
  domain: string,
  remainingMinutes: number,
  totalMinutes: number
): Promise<void> {
  if (!isNotificationsApiAvailable()) {
    return;
  }

  if (!isExtensionContextValid()) {
    return;
  }

  const typeLabel = getMessage('perDay');

  await chrome.notifications.create(`time-limit-${domain}-${Date.now()}`, {
    type: 'basic',
    iconUrl: getNotificationIconUrl(),
    title: getMessage('notificationTimeLimitTitle'),
    message: getMessage('notificationTimeLimitMessage', [
      domain,
      remainingMinutes.toString(),
      totalMinutes.toString(),
      typeLabel
    ]),
    priority: 2
  });
}

/**
 * 時間制限の残りが設定の分数以下になったら、そのサイトについて 1 日 1 回だけ通知を出す
 * @param status サイトのブロック判定（時間制限が無い・残りを使い切ったときは何もしない）
 */
export async function checkTimeLimitNotification(
  status: SiteBlockStatus
): Promise<void> {
  const { site, rule, state } = status;
  const remainingSeconds = state.remainingSeconds;
  if (!rule.timeLimit || remainingSeconds === undefined) return;
  if (remainingSeconds <= 0) return;

  const settings = await getSettings();
  if (!settings.notifications?.timeLimitEnabled) return;

  const { timeLimitMinutes } = settings.notifications;
  const { limitSeconds } = rule.timeLimit;

  await enqueue(async () => {
    const today = getResetKey();
    if (await wasNotifiedOn(site, today)) return;

    const remainingMinutes = Math.ceil(remainingSeconds / SECONDS_PER_MINUTE);
    if (remainingMinutes > timeLimitMinutes) return;

    const totalMinutes = Math.round(limitSeconds / SECONDS_PER_MINUTE);
    await showTimeLimitNotification(site, remainingMinutes, totalMinutes);

    try {
      await markNotified(site, today);
    } catch (error) {
      // 投げると、呼び出し元が続けて行う時間切れのサイトのブロックまで止まる
      console.error('Failed to mark site as notified', error);
    }
  });
}
