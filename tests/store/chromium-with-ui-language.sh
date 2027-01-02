#!/bin/sh
# macOS の Chromium は表示言語を --lang ではなく AppleLanguages から決める。
# Playwright の args は「-」で始まらない値を受け付けず "(ja)" を渡せないので、起動の側で足す
set -eu
exec "$STORE_CHROMIUM_PATH" -AppleLanguages "($STORE_UI_LANGUAGE)" "$@"
