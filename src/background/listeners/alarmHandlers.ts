import { sendDailyActive } from '~/lib/analytics';
import {
  ALARM_DAILY_CLEANUP_MINUTES,
  ALARM_CHECK_SCHEDULE_MINUTES,
  MAX_HISTORY_DAYS_FALLBACK
} from '~/constants/intervals';
import { getRedirectedHosts } from '../blocker';
import { updateBlockRulesAndBlockNewTargets } from '../blockNewTargets';
import { clearExpiredNotifications } from '../notifications';
import { pruneBefore } from '~/lib/activityService';
import { toDateKey } from '~/lib/time';

// 事実の表の日付はローカル日付なので、境界もローカル日付で作る
async function pruneOldActivity(): Promise<void> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - MAX_HISTORY_DAYS_FALLBACK);
  await pruneBefore(toDateKey(cutoff));
}

/** アラームを処理する（daily-cleanup で古い記録と通知済みの記憶を消して日次の利用を送り、check-schedule でブロックのルールを作り直し、時間帯の開始などで新たにブロック対象になったホストがあれば開いているタブもブロックする） */
export function setupAlarmHandlers(): void {
  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === 'daily-cleanup') {
      await pruneOldActivity();
      await clearExpiredNotifications();
      await sendDailyActive();
    }
    if (alarm.name === 'check-schedule') {
      await updateBlockRulesAndBlockNewTargets(await getRedirectedHosts());
    }
  });
}

// 同じ名前で作り直すと待ち時間が最初に戻る。background は周期より短い間隔で起動し直すので、毎回作ると発火しなくなる
async function ensureAlarm(
  name: string,
  periodInMinutes: number
): Promise<void> {
  const existing = await chrome.alarms.get(name);
  if (existing?.periodInMinutes === periodInMinutes) return;
  await chrome.alarms.create(name, { periodInMinutes });
}

/**
 * daily-cleanup と check-schedule のアラームを、無いときか周期が変わったときだけ作る（すでにある予定は動かさない）
 * @returns 両方のアラームがそろったら解決する
 */
export async function createAlarms(): Promise<void> {
  await Promise.all([
    ensureAlarm('daily-cleanup', ALARM_DAILY_CLEANUP_MINUTES),
    ensureAlarm('check-schedule', ALARM_CHECK_SCHEDULE_MINUTES)
  ]);
}
