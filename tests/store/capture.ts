import { expect, type Locator, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

import { STORE_IMAGE_SIZE } from './fixtures';

import type { SupportedLanguage } from '~/types/storage';

const OUTPUT_DIR = path.join(
  __dirname,
  '../../assets/images/store/screenshots'
);

const STABLE_CHECK_INTERVAL_MS = 500;

// PNG の先頭（IHDR）にある幅と高さの位置
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

/**
 * 要素からページの末尾までが 1 枚に収まるように縮め、末尾までスクロールする
 * @param top 画像の上端に置く要素
 * @param headroom 要素の上に残す余白（縮める前の px。見出しを入れるときに広げる）
 */
export async function fitToPageEnd(
  top: Locator,
  headroom: number
): Promise<void> {
  await top.evaluate((element, headroom) => {
    const root = document.documentElement;
    const pageHeight = root.scrollHeight;
    const start = element.getBoundingClientRect().top + window.scrollY;
    const needed = pageHeight - start + headroom;
    root.style.zoom = String(Math.min(1, window.innerHeight / needed));
    window.scrollTo(0, pageHeight);
  }, headroom);
}

// フォント・背景画像・グラフの描画の終わりはまとめて待てる合図が無いので、続けて 2 回同じ画になるのを待つ
async function screenshotWhenStable(page: Page): Promise<Buffer> {
  let latest: Buffer = Buffer.alloc(0);
  await expect(async () => {
    const previous = latest;
    latest = await page.screenshot({ animations: 'disabled' });
    expect(latest.equals(previous), '画面がまだ変わっている').toBe(true);
  }).toPass({ intervals: [STABLE_CHECK_INTERVAL_MS], timeout: 20 * 1000 });
  return latest;
}

/**
 * 表示言語と画像の大きさを確かめてから、ストアの画像として保存する（合わなければ保存せずに失敗する）
 * @param page 撮るページ（拡張機能のページ）
 * @param language 撮る言語
 * @param name 拡張子を除いたファイル名
 */
export async function captureStoreImage(
  page: Page,
  language: SupportedLanguage,
  name: string
): Promise<void> {
  const uiLanguage = await page.evaluate(() => chrome.i18n.getUILanguage());
  expect(uiLanguage.split('-')[0], '拡張機能の表示言語').toBe(language);

  await page.mouse.move(0, 0);
  const image = await screenshotWhenStable(page);
  expect({
    width: image.readUInt32BE(PNG_WIDTH_OFFSET),
    height: image.readUInt32BE(PNG_HEIGHT_OFFSET)
  }).toEqual(STORE_IMAGE_SIZE);

  const directory = path.join(OUTPUT_DIR, language);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${name}.png`), image);
}
