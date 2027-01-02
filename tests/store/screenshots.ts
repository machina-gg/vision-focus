import { expect, type BrowserContext } from '@playwright/test';

import {
  openNewTab,
  openOptions,
  openStoragePage,
  SELECTORS,
  setSessionStorageData,
  setupStorageViaSW
} from '../e2e/helpers';

import { captureStoreImage, fitToPageEnd } from './capture';
import { test } from './fixtures';
import {
  BLOCKED_DOMAIN,
  sampleActivity,
  sampleBlocklistSites,
  sampleSchedules,
  sampleSettings,
  sampleSites,
  sampleVision
} from './sampleData';

import type { StorageSchema, SupportedLanguage } from '~/types/storage';

// カードの見出しまで入る高さ
const BLOCKLIST_HEADROOM_PX = 64;
const REPORT_HEADROOM_PX = 32;

async function seed(
  context: BrowserContext,
  language: SupportedLanguage,
  overrides: Partial<StorageSchema> = {}
): Promise<void> {
  const now = new Date();
  await setupStorageViaSW(context, {
    settings: sampleSettings(),
    vision: sampleVision(language, 'md'),
    sites: sampleSites(now),
    activity: sampleActivity(now),
    ...overrides
  });
}

test('ブロック画面', async ({ context, extensionId, language }) => {
  await seed(context, language, { vision: sampleVision(language, 'lg') });
  const setupPage = await openStoragePage(context, extensionId);
  await setSessionStorageData(setupPage, 'lastBlocked', {
    domain: BLOCKED_DOMAIN,
    reason: 'always_blocked'
  });
  await setupPage.close();

  const page = await openNewTab(context, extensionId);
  await expect(page.locator(SELECTORS.newtab.blockInfo)).toBeInViewport({
    ratio: 1
  });
  await expect(page.locator(SELECTORS.newtab.goalText)).toBeInViewport({
    ratio: 1
  });

  await captureStoreImage(page, language, '1-block');
});

test('ブロックリスト', async ({ context, extensionId, language }) => {
  await seed(context, language, { sites: sampleBlocklistSites(new Date()) });

  const page = await openOptions(context, extensionId, 'blocklist');
  const firstSite = page.locator(SELECTORS.options.listItem).first();
  const timeLimit = page.locator('[data-testid="time-limit-badge"]');
  const allowedSite = page.locator(SELECTORS.options.allowedSiteItem);
  await expect(firstSite).toBeVisible();
  await expect(timeLimit).toBeVisible();
  await expect(allowedSite).toBeVisible();

  await fitToPageEnd(firstSite, BLOCKLIST_HEADROOM_PX);
  await expect(firstSite).toBeInViewport({ ratio: 1 });
  await expect(timeLimit).toBeInViewport({ ratio: 1 });
  await expect(allowedSite).toBeInViewport({ ratio: 1 });

  await captureStoreImage(page, language, '2-blocklist');
});

test('分析', async ({ context, extensionId, language }) => {
  await seed(context, language);

  const page = await openOptions(context, extensionId, 'analytics');
  await page.locator('[data-testid="support-prompt-dismiss"]').click();

  // 今週は曜日によって空の日が並ぶので、7 日分が揃う先週を撮る
  const previousWeek = await page.evaluate(() =>
    chrome.i18n.getMessage('previousWeek')
  );
  await page.getByRole('button', { name: previousWeek }).click();

  const heading = page.locator('[data-testid="analytics-reports-heading"]');
  const bars = page.locator('.recharts-bar-rectangle');
  await expect(
    page.locator(SELECTORS.analytics.reportAllowedTime)
  ).toBeVisible();
  await expect(bars).toHaveCount(7);

  await fitToPageEnd(heading, REPORT_HEADROOM_PX);
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(bars.first()).toBeInViewport({ ratio: 1 });

  await captureStoreImage(page, language, '3-analytics');
});

test('スケジュール', async ({ context, extensionId, language }) => {
  await seed(context, language, {
    settings: sampleSettings(sampleSchedules(language))
  });

  const page = await openOptions(context, extensionId, 'schedules');
  await expect(page.locator(SELECTORS.schedules.weeklyCalendar)).toBeInViewport(
    { ratio: 1 }
  );

  await captureStoreImage(page, language, '4-schedules');
});

test('スタイル', async ({ context, extensionId, language }) => {
  await seed(context, language);

  const page = await openOptions(context, extensionId, 'styles');
  await expect(page.locator(SELECTORS.styles.preview)).toBeInViewport({
    ratio: 1
  });

  await captureStoreImage(page, language, '5-styles');
});
