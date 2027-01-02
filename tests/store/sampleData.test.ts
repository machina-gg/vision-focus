import { generateWeeklyReport } from '~/lib/report';
import { allowedSiteKeys, wasteSiteKeys } from '~/lib/sitePopulation';

import { sampleActivity, sampleSites } from './sampleData';

// 月曜から日曜まで（月と年をまたぐ週を含む）
const CAPTURE_DATES = [
  '2026-12-28',
  '2026-12-29',
  '2026-12-30',
  '2026-12-31',
  '2027-01-01',
  '2027-01-02',
  '2027-01-03'
].map((date) => new Date(`${date}T12:00:00`));

describe('sampleActivity', () => {
  test.each(CAPTURE_DATES)(
    '%s に撮っても、先週のレポートは 7 日とも埋まり、同じ数値になる',
    (now) => {
      const reportOn = (date: Date) => {
        const sites = sampleSites(date);
        return generateWeeklyReport(
          sampleActivity(date),
          { waste: wasteSiteKeys(sites), allowed: allowedSiteKeys(sites) },
          -1,
          date
        );
      };
      const report = reportOn(now);

      expect(report?.dailyBreakdown).toHaveLength(7);
      expect(
        report?.dailyBreakdown.every((day) => day.seconds > 0 && day.blocks > 0)
      ).toBe(true);
      expect(report?.trend).toBe('improving');
      expect(report?.wasteTimeChangePercent).toBeLessThan(0);
      expect(report?.allowedSeconds).toBeGreaterThan(0);
      expect(report?.totals).toEqual(
        reportOn(new Date('2026-12-28T12:00:00'))?.totals
      );
    }
  );
});
