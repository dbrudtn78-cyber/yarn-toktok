# 털실 톡톡 – notes for Claude

- Always answer the user in Korean (한국어로만 답하기).
- Original art and names only: same gameplay genre as yarn-sort puzzles, but never copy another game's name, art, levels or look.

## Layout
- `index.html`: the whole game (single file). Levels are generated from the level number (seeded), so every device gets the same level N.
- `jua.woff2`: full Jua font (OFL), used by the page in the browser and in the app.
- `android/`: plain Java WebView app (no AndroidX). Serves the page from `https://appassets.androidplatform.net/` so localStorage stays put.
- `android/.../Updater.java`: downloads a newer `index.html` from `raw.githubusercontent.com/<updateRepo>/main/index.html` (then GitHub Pages) and accepts it only if its build stamp is later.

## Shipping a game change (no new APK)
1. Edit `index.html`.
2. `python3 tools/stamp.py` (mandatory: the app ignores pages whose stamp is not later).
3. Commit and push to `main`.

The page must keep: `<!DOCTYPE html>` first, `<meta name="yarn-toktok-build" content="YYYYMMDDHHMMSS">`, `<script id="gen">`, the closing `</html>`, and no external URLs (the app blocks other hosts).
Hooks the app calls: `window.__save`, `window.__back`, `window.__newVersion`; the page calls `window.AndroidApp.vibrate(ms)`.

## Building the APK
- `cd android && python3 tools/build_assets.py && gradle assembleRelease bundleRelease` (AGP 8.13, compileSdk 36, JDK 17+).
- Bump `versionCode`/`versionName` in `android/app/build.gradle.kts`.
- Copy the signed APK to `get/yarn-toktok.apk` and push: friends download it from `https://raw.githubusercontent.com/dbrudtn78-cyber/yarn-toktok/main/get/yarn-toktok.apk` (KakaoTalk cannot send APK files).
- Launcher icon: `android/icon/*.svg` are the sources (adaptive layers on a 108dp canvas, the 72dp middle is the visible part; `store.svg` is the 512px Play icon). Re-render with `android/tools/render_icon.js` (Playwright; usage in its first line), then convert the layers to WebP in `res/mipmap-*/ic_launcher_{fg,bg}.webp`.
- App name: `values/strings.xml` (English, "Yarn Toktok") and `values-ko/strings.xml` ("털실 톡톡").
- The signing key is not in the repo. Ask the user to upload their `signing-key-KEEP-SAFE.zip` and unzip it into `android/keystore/`. A different key means the app cannot be updated in place.

- Unfolded foldables and tablets (at least 640x600 and nearly square or wider) use a two-panel layout: picture and slots left, spools right. The CSS media query and the `WIDE` query in the script must stay identical. Check both 411x930 and 750x832 after layout changes.

## The other app in this repository
`bapsang/` is a separate app (오늘 뭐 먹지, formerly 둘이 밥상, a cooking app; package `com.duribapsang.app`) that only shares this repository and the signing key. Its own notes are in `bapsang/CLAUDE.md`. The game's scripts and checks do not touch it, and nothing in it is loaded by the game.
