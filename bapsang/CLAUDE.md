# 오늘 뭐 먹지 (duri-bapsang; its first name was 둘이 밥상)

A cooking app for two: recipes for 2 servings, daily picks, a week plan, a shopping list and a fridge stock that
goes down as dishes are cooked. It lives in this `bapsang/` folder of the yarn-toktok repository but is a separate app
(package `com.duribapsang.app`, its own Android project in `bapsang/android`). Nothing here is shared with the game.

Reply to the owner in Korean.

## How it is put together
- `index.html` is BUILT, never edited by hand: `python3 tools/build.py` inlines `src/dish.js`, `src/app.js` and all
  recipe data into `src/app.html` and stamps `<meta name="duri-bapsang-build">`. The page must start with
  `<!DOCTYPE html>`, end with `</html>` and keep `<script id="data"`: the phone app refuses anything else.
- `data/ingredients.json` is the dictionary (unit, usual pack, fridge days). `data/recipes/*.json` are the recipes;
  `data/SPEC.md` has the rules for writing them and `python3 tools/check.py` enforces them (build.py runs it).
- `src/dish.js` draws every dish from its `look` (vessel, base colour, toppings). A new topping needs an entry there,
  in `TOPS` in `tools/check.py` and in `data/SPEC.md`.
- Every dish has a `cat` in one of three groups: `MAIN` (찌개·탕, 돼지고기, 밥·덮밥, 면·파스타, …: what decides the meal), `SIDE`
  (국·스프, 나물·무침, …: goes with it) and `LITE` (간식·브런치: 분식·간식, 브런치, 빵·버거·피자, 샐러드, 죽·간단밥, 술안주). The lists are in
  `src/app.js` and `tools/check.py`. The owner wants them kept apart: something that does not feel like a proper dinner
  never goes into MAIN. Today's pick, the week plan and the ideas on the home screen are mains only; the menu screen
  has a tab for each group; only a search or an ingredient shows all, under headings.
- Every dish has a `cu`, the cuisine: 한식, 중식, 일식, 양식 or 아시안 (Thai, Vietnamese, Indian …). Korean-Chinese dishes are 중식,
  돈까스 and ramen 일식. It is a filter above the categories and a row of photo tiles on the home screen.
- Saved data is one localStorage key, `duri-bapsang-v1`. Keep old saves loading: do not rename recipe ids or
  ingredient names (stock, plans and history refer to them).
- Fonts (`bagel.woff2`, `pretendard.woff2`) sit beside the page; the app has its own copies inside the APK.

## Dish photos
- A dish with an entry in `data/photos.json` (`{"id":{"by":author,"lic":licence,"url":source page}}`) shows a photo:
  `photo/<id>.webp` (4:3, 800x600 or 640x480) on the big screens and `photo/s/<id>.webp` (240x240) in lists.
  All others keep the drawing from `src/dish.js`, which is also the fallback when a photo does not load.
- `build.py` checks that files and credits exist and puts a hash of each photo in the page, so a changed photo is
  fetched again. The phone loads photos from raw.githubusercontent.com and keeps them for offline use.
- Only photos whose licence allows it: CC BY, CC BY-SA, CC0 or public domain, so far from Flickr (found through the open
  YFCC100M and Open Images data) and Wikimedia Commons (its categories of Korean dishes are the best source). The credit list in the app's "me" screen is a licence condition: never remove it.
- Look at every photo before adding it, with its original title: it must really be that dish or the same kind of dish.
  Prefer one that looks tasty: bright, close, a finished dish on a plate. If nothing fits, leave the drawing.
- What worked best for finding them: download a CLIP model (the open ONNX files), embed the food photos among the CC BY
  and CC BY-SA photos of YFCC100M (reachable on amazonaws.com) and rank them by a sentence that describes the dish. Then
  read the original title: it has to agree with the dish.
- Commons search is mostly refused (too busy). `list=allimages&aiprefix=Kongnamul` (names start with the romanised dish)
  and the categories find exact Korean dishes. After a refused request upload.wikimedia.org wants a 10 minute pause.
- Wikimedia Commons wants a contact in the User-Agent. The owner approved the public address of this repository for
  Wikimedia only; never an e-mail address. One request at a time, obey Retry-After, and take the 500 or 960 px
  thumbnail the API names: originals are refused.
- `near` in `data/photos.json` names the dish the photo really shows when it is a look-alike; the app writes it on the photo
  ("비슷한 음식 사진이에요 · 아귀찜"). Remove it when a right photo is found.
- Since January 2027 the Commons API hands out thumb.wikimedia.org addresses for thumbnails (the owner allowed that host).
  After some pictures in a row it asks for a 10 minute pause: one at a time, about 10 s apart, and wait as long as it says.

## Where the recipes come from
- The recipes were written by an AI for two servings, and the owner wants to judge whether they can be trusted. Each was compared with
  published recipes of the same dish; `data/sources.json` has the links and one sentence on the differences, shown under
  "레시피 출처" in the recipe screen. Never present a link as the origin of a recipe, and never add a page nobody opened.
- Sites used: www.10000recipe.com (ratings and review counts), wtable.co.kr, semie.cooking. Their robots.txt allow recipe pages;
  one request at a time. Link to them, never copy their text or photos.

## Shipping a change (no new APK)
1. Edit `src/` or `data/`, then `python3 tools/build.py`.
2. Commit and push to `main`. Phones fetch `bapsang/index.html` from raw.githubusercontent.com at launch and every
   15 minutes on resume, and take it only if its stamp is later.
   New or changed photos have to be pushed in the same commit.
3. Check `https://raw.githubusercontent.com/dbrudtn78-cyber/yarn-toktok/main/bapsang/index.html` shows the new stamp.
4. Update the preview artifact (slug `9e7b5db9-27b8-471c-9d9a-87e1fb54c396`) with the four files that
   `python3 tools/preview.py <folder>` writes.
New recipes show up in the app under "새로 들어온 메뉴" for two weeks.

## Two phones, one household
- Optional. One phone makes a code, the other types it in ("둘이 같이 보기" in the me screen). The code is the name of one
  Firestore document (`homes/<24 letters>`, project id in `FB` in `src/app.js`) and the only key to it: never log it, never
  commit it. Shared: today's dish, stock, pantry, shopping, plan, favourites, cooked and the
  tastes (spice, tools, avoid).
- Today's dish: a main dish in today's plan is the decision ("오늘은 이걸로 정하기" puts it there, `st.dec` says which phone did);
  before that both phones show the same proposal (`st.hero`). Once decided, "다른 메뉴" only looks around on that phone.
- `flat()`/`unflat()` turn the state into flat entries and back; `merge3()` merges them against `st.home.base`, the state
  both phones last agreed on; writes carry the version they were based on, so none is lost. A new kind of shared entry needs
  a letter in `mine()`, `flat()` and `unflat()`. Older pages carry unknown entries along untouched, and `adopt()` takes them
  over once an update understands them.
- It polls every 6 s while on screen (free quota: 50,000 reads a day) and writes only when something changed.
- The rules the owner pasted into the Firebase console are in `firestore.rules`. Change them there by asking the owner.
- Test against the official emulator with two browser contexts and `window.__fb={project,host}` set before the page loads.
  Use the `:commit` call for writes: the emulator does not understand `currentDocument.updateTime` in an address.
- `tools/preview.py` takes the project id out, since an artifact cannot reach other sites.

## What the page can ask of the phone (`window.AndroidApp`, see `MainActivity.Bridge`)
`level()`, `vibrate(ms)`, `keepAwake(bool)`, `share(text)`, `openUrl(url)`, `setTimer(seconds,label)` (clock app),
`alarm(seconds,label)` / `cancelAlarm()` / `notifyAllowed()` (the cooking timer rings by notification when the app is
not on screen). The page also defines `window.__back()`, `window.__save()` and `window.__newVersion()` for the app.
Requests to other https sites are allowed, so a later page can embed a video without a new APK. Anything that needs
a new bridge method needs a new APK, which the owner wants to avoid: check `AndroidApp.level()` before relying on one.

## Building the APK
- `python3 tools/build.py && cd android && python3 tools/build_assets.py && gradle assembleRelease`
  (AGP 8.13, compileSdk 36, JDK 17+). Signed with the same key as the game: `android/keystore/` (never commit).
- Bump `versionCode`/`versionName` in `android/app/build.gradle.kts`.
- Copy the APK to `get/duri-bapsang.apk` and push: the install link is
  `https://raw.githubusercontent.com/dbrudtn78-cyber/yarn-toktok/main/bapsang/get/duri-bapsang.apk`.
- `android/gradle.properties` lists two update addresses. The first is a repository of its own
  (`dbrudtn78-cyber/duri-bapsang`) that does not exist yet; if the owner creates it, publish `index.html` at its root
  and phones move over by themselves.
- Icon sources are `android/icon/*.svg`; re-render with `android/tools/render_icon.js` and convert to WebP.
