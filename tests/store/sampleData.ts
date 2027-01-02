import {
  makeActivity,
  makeAppSettings,
  makePreset,
  makeSites,
  makeVision,
  type SiteSeed
} from '../e2e/helpers/storage';

import type { ActivityLog, DailySiteActivity } from '~/types/activity';
import type { FontSettings } from '~/types/font';
import type { SiteKey, TrackedSites } from '~/types/site';
import type {
  AppSettings,
  Schedule,
  SupportedLanguage,
  VisionSettings
} from '~/types/storage';

const SECONDS_PER_MINUTE = 60;
const DAYS_PER_WEEK = 7;
const HISTORY_DAYS = 6 * DAYS_PER_WEEK;

const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKEND = [0, 6];

/** ブロック画面で、ブロックされたことにするサイト */
export const BLOCKED_DOMAIN = 'reddit.com';

const ALLOWED_DOMAIN = 'business.facebook.com';
const TIME_LIMITED_DOMAIN = 'instagram.com';

interface SampleText {
  presets: { work: string; study: string; health: string };
  goals: { work: string; study: string; health: string };
  goalSubText: string;
  schedules: { morning: string; afternoon: string; evening: string };
  weekendSchedule: string;
  goalFont: FontSettings['family'];
}

const TEXT: Record<SupportedLanguage, SampleText> = {
  ja: {
    presets: { work: '仕事', study: '勉強', health: '健康' },
    goals: {
      work: 'アプリを完成させる',
      study: '英語で話せるようになる',
      health: '毎朝 5km 走る'
    },
    goalSubText: '1日1時間を、自分の夢のために使う',
    schedules: {
      morning: '午前の集中',
      afternoon: '午後の集中',
      evening: '夜の勉強'
    },
    weekendSchedule: '週末の読書',
    goalFont: 'notosansjp'
  },
  en: {
    presets: { work: 'Work', study: 'Study', health: 'Health' },
    goals: {
      work: 'Ship my own app',
      study: 'Speak Spanish',
      health: 'Run 5 km daily'
    },
    goalSubText: 'One focused hour a day, every day',
    schedules: {
      morning: 'Deep work',
      afternoon: 'Afternoon focus',
      evening: 'Evening study'
    },
    weekendSchedule: 'Weekend reading',
    goalFont: 'inter'
  }
};

function daysBefore(now: Date, days: number): Date {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date;
}

// レポートの週と同じく月曜を 0 とする
function daysSinceMonday(date: Date): number {
  return (date.getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
}

/**
 * 目標と背景のスタイルの見本（1 つめを適用中にする）
 * @param language 文言の言語
 * @param goalSize 目標文の大きさの段階
 * @returns ダッシュボードの表示設定
 */
export function sampleVision(
  language: SupportedLanguage,
  goalSize: FontSettings['size']
): VisionSettings {
  const text = TEXT[language];
  const display = {
    goalSubText: text.goalSubText,
    backgroundType: 'image' as const,
    fontSettings: {
      family: text.goalFont,
      size: goalSize,
      weight: 'bold' as const
    }
  };
  return makeVision({
    presets: [
      makePreset('work', text.presets.work, {
        ...display,
        goalText: text.goals.work,
        backgroundImage: 'default-3'
      }),
      makePreset('study', text.presets.study, {
        ...display,
        goalText: text.goals.study,
        backgroundImage: 'default-4'
      }),
      makePreset('health', text.presets.health, {
        ...display,
        goalText: text.goals.health,
        backgroundImage: 'default-5'
      })
    ],
    activePresetId: 'work'
  });
}

/**
 * アプリの設定の見本（利用状況の送信は断った状態にして、同意の確認を出さない）
 * @param schedules ブロックが効く時間帯
 * @returns アプリの設定
 */
export function sampleSettings(schedules: Schedule[] = []): AppSettings {
  return makeAppSettings({
    schedules,
    analyticsOptIn: { enabled: false, decidedAt: new Date().toISOString() }
  });
}

/**
 * スケジュールの見本（どの曜日にも予定があり、撮る日で見え方が変わらない）
 * @param language 名前の言語
 * @returns スケジュールの一覧
 */
export function sampleSchedules(language: SupportedLanguage): Schedule[] {
  const { schedules, weekendSchedule } = TEXT[language];
  return [
    {
      id: 'morning',
      name: schedules.morning,
      startTime: '09:00',
      endTime: '12:00',
      days: WEEKDAYS,
      enabled: true,
      presetId: 'work'
    },
    {
      id: 'afternoon',
      name: schedules.afternoon,
      startTime: '13:00',
      endTime: '17:30',
      days: WEEKDAYS,
      enabled: true,
      presetId: 'work'
    },
    {
      id: 'evening',
      name: schedules.evening,
      startTime: '20:00',
      endTime: '22:30',
      days: [1, 3, 5],
      enabled: true,
      presetId: 'study'
    },
    {
      id: 'weekend',
      name: weekendSchedule,
      startTime: '10:00',
      endTime: '13:00',
      days: WEEKEND,
      enabled: true,
      presetId: 'study'
    }
  ];
}

function siteSeeds(now: Date): SiteSeed[] {
  const since = (days: number) => daysBefore(now, days).toISOString();
  return [
    { domain: 'youtube.com', block: { addedAt: since(40) } },
    { domain: 'facebook.com', block: { addedAt: since(35) } },
    { domain: 'x.com', block: { addedAt: since(28) } },
    { domain: BLOCKED_DOMAIN, block: { addedAt: since(20) } },
    {
      domain: TIME_LIMITED_DOMAIN,
      block: {
        addedAt: since(12),
        timeLimit: { type: 'daily', limitSeconds: 30 * SECONDS_PER_MINUTE }
      }
    },
    { domain: ALLOWED_DOMAIN, allow: { recordTime: true } }
  ];
}

/**
 * 登録したサイトの見本
 * @param now 撮る時刻（追加した日をここから遡って決める）
 * @returns 登録したサイト
 */
export function sampleSites(now: Date): TrackedSites {
  return makeSites(siteSeeds(now));
}

/**
 * ブロックリストの画面に出すサイトの見本（時間制限と許可サイトが 1 枚に入るよう、件数を絞る）
 * @param now 撮る時刻（追加した日をここから遡って決める）
 * @returns 登録したサイト
 */
export function sampleBlocklistSites(now: Date): TrackedSites {
  const shown: SiteKey[] = [
    'facebook.com',
    TIME_LIMITED_DOMAIN,
    ALLOWED_DOMAIN
  ];
  return makeSites(
    siteSeeds(now).filter(({ domain }) => shown.includes(domain))
  );
}

// 月曜から日曜まで。週の後半ほど減らし、レポートの傾向を「改善」にする
const MINUTES_BY_WEEKDAY = [70, 62, 55, 40, 36, 30, 25];
// 1 週遡るごとに増やし、前の週との比較を「減少」にする
const INCREASE_PER_PAST_WEEK = 0.25;
const MINUTES_PER_BLOCK = 4;

const SHARE_BY_SITE: [SiteKey, number][] = [
  ['youtube.com', 0.35],
  [TIME_LIMITED_DOMAIN, 0.25],
  ['x.com', 0.2],
  [BLOCKED_DOMAIN, 0.12],
  ['facebook.com', 0.08]
];

const ALLOWED_MINUTES_PER_DAY = 18;

// 今日の分は曜日で変えない（変えると時間制限の残りが撮る日で変わる）
const TODAY: [SiteKey, Partial<DailySiteActivity>][] = [
  [TIME_LIMITED_DOMAIN, { seconds: 12 * SECONDS_PER_MINUTE }],
  ['youtube.com', { blocks: 5 }],
  ['x.com', { blocks: 4 }],
  [BLOCKED_DOMAIN, { blocks: 3 }]
];

/**
 * 利用の記録の見本（数値はすべて作り物）。過去の週はどの曜日も埋まるので、先週のレポートは撮る日によらず 7 日分になる
 * @param now 撮る時刻（記録の日付をここから遡って決める）
 * @returns 活動の事実の表
 */
export function sampleActivity(now: Date): ActivityLog {
  const entries: [SiteKey, Partial<DailySiteActivity>, number?][] = [...TODAY];

  for (let daysAgo = 1; daysAgo <= HISTORY_DAYS; daysAgo++) {
    const weeksAgo = Math.max(
      0,
      Math.ceil((daysAgo - daysSinceMonday(now)) / DAYS_PER_WEEK)
    );
    const weekday = daysSinceMonday(daysBefore(now, daysAgo));
    const dayMinutes =
      (MINUTES_BY_WEEKDAY[weekday] ?? 0) *
      (1 + INCREASE_PER_PAST_WEEK * weeksAgo);

    for (const [site, share] of SHARE_BY_SITE) {
      const minutes = Math.round(dayMinutes * share);
      entries.push([
        site,
        {
          seconds: minutes * SECONDS_PER_MINUTE,
          blocks: Math.ceil(minutes / MINUTES_PER_BLOCK)
        },
        daysAgo
      ]);
    }
    entries.push([
      ALLOWED_DOMAIN,
      { seconds: ALLOWED_MINUTES_PER_DAY * SECONDS_PER_MINUTE },
      daysAgo
    ]);
  }

  return makeActivity(entries, now);
}
