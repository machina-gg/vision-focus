import { chromium, defineConfig } from '@playwright/test';
import path from 'path';

import { STORE_IMAGE_SIZE, type StoreOptions } from './tests/store/fixtures';
import type { ExtensionFixtures } from './tests/e2e/fixtures/extension';

const MAC_LAUNCHER = path.join(
  __dirname,
  'tests/store/chromium-with-ui-language.sh'
);

// macOS 以外は fixture が渡す --lang で切り替わる
function launchOptionsFor(uiLanguage: string) {
  if (process.platform !== 'darwin') return {};
  return {
    executablePath: MAC_LAUNCHER,
    env: {
      ...process.env,
      STORE_CHROMIUM_PATH: chromium.executablePath(),
      STORE_UI_LANGUAGE: uiLanguage
    }
  };
}

export default defineConfig<
  StoreOptions & Pick<ExtensionFixtures, 'browserLanguage'>
>({
  testDir: './tests/store',

  // .spec を付けると vitest の既定の対象に入り、単体テストとして実行されて落ちる
  testMatch: 'screenshots.ts',

  timeout: 60 * 1000,

  expect: {
    timeout: 15 * 1000
  },

  workers: 1,

  reporter: 'list',

  use: {
    headless: true,
    viewport: STORE_IMAGE_SIZE,
    deviceScaleFactor: 1,
    contextOptions: { reducedMotion: 'reduce' }
  },

  projects: [
    {
      name: 'ja',
      use: {
        language: 'ja',
        browserLanguage: 'ja',
        locale: 'ja-JP',
        launchOptions: launchOptionsFor('ja')
      }
    },
    {
      name: 'en',
      use: {
        language: 'en',
        browserLanguage: 'en-US',
        locale: 'en-US',
        launchOptions: launchOptionsFor('en-US')
      }
    }
  ]
});
