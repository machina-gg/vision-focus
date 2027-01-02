import { test as base } from '../e2e/fixtures/extension';

import type { SupportedLanguage } from '~/types/storage';

/** ストアの画像の大きさ（px） */
export const STORE_IMAGE_SIZE = { width: 1280, height: 800 };

/** ストアの画像の撮影で足す Playwright の設定項目 */
export type StoreOptions = {
  /** 撮る言語（見本のデータの文言と出力先のフォルダを決める） */
  language: SupportedLanguage;
};

/** 拡張機能を読み込んだコンテキストに、撮る言語を足した test */
export const test = base.extend<StoreOptions>({
  language: ['en', { option: true }]
});
