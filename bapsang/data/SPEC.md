# Recipe data spec (오늘 뭐 먹지)

The app is for a couple where the wife is just starting to cook, to save on food costs. Every recipe is for
**exactly 2 servings**, uses ordinary Korean supermarket ingredients, and must work when followed literally by a
beginner. The app also keeps a stock of ingredients and subtracts what a recipe uses, so amounts must be numbers.

Read `data/recipes/00-samples.json` first: it shows the expected quality, tone and level of detail.

## File format

A JSON array of recipe objects, UTF-8, two-space or one-space indentation as in the samples. One object per dish.

| key | meaning |
|---|---|
| `id` | unique, lowercase romanised words joined by `-` (`dubu-jorim`) |
| `name` | the dish name as given in your list (you may make it slightly more specific, not longer than 14 characters) |
| `cat` | A main dish, by what people feel like eating: `찌개·탕` `돼지고기` `소고기` `닭·오리` `생선·해물` `두부 요리` `밥·덮밥` `면·파스타`. Something to go with it: `국·스프` `나물·무침` `볶음·구이` `조림·찜` `전·부침` `달걀·두부` `김치·절임` `샐러드·곁들이`. Not dinner by itself (a snack, a light bite, drinks): `분식·간식` `브런치` `빵·버거·피자` `샐러드` `죽·간단밥` `술안주`. Ask: "if this is all there is with rice tonight, is it dinner?" If not, it is not a main. |
| `cu` | the cuisine people look for it under: `한식` `중식` (Korean-Chinese too) `일식` `양식` `아시안` (Thai, Vietnamese, Indian, Indonesian …). 돈까스, 카레라이스, 우동 are 일식; 오므라이스, 함박스테이크, 샌드위치 are 양식; kimchi or gochujang versions are 한식. |
| `role` | `main` (a meal by itself or with rice), `soup` (every `국·스프`, and the stews of `찌개·탕`), `side` (every other 반찬). Snacks and light bites are `main`. |
| `desc` | one appetising line, 8–44 characters, no full stop |
| `time` | total minutes including waiting (marinating, simmering); 180 means "the day before" and is shown as 전날 준비 |
| `level` | 1 = 왕초보 (cut, then boil or stir-fry), 2 = 쉬움 (some timing or shaping), 3 = 조금 손이 가요 |
| `cost` | rough cost in won of the counted ingredients **actually used** for 2 servings (not whole packs, no pantry items), a multiple of 500. Use typical 2026 Korean supermarket prices. |
| `spicy` | 0 안 매움, 1 살짝, 2 매콤, 3 많이 매움 |
| `tools` | from `냄비` `프라이팬` `전자레인지` `에어프라이어` `밥솥`. A 뚝배기 counts as 냄비. `[]` for a dish that needs no heat. |
| `tags` | 1–4 from: 국물 매콤 안매운 든든 가벼운 밥도둑 술안주 도시락 아침 야식 아이입맛 다이어트 손님상 한그릇 냉장고털이 초간단 밑반찬 브런치 해장 건강 |
| `ing` | main ingredients, see below |
| `sauce` | seasonings and pantry items, see below |
| `steps` | 3–9 steps, see below |
| `tip` | one or two sentences, 10–160 characters: a substitution, how to use leftovers, or the most common beginner mistake |
| `keep` | optional. How long it keeps (`냉장 3일`). Leave it out for food eaten right away. |
| `yt` | YouTube search words that find a video of this dish, usually just the dish name. Never a URL, never a channel name. |
| `look` | how the app draws the dish, see below |

## Ingredients

Each item is `{"n": name, "q": text shown to the cook, "amt": number, "opt": true}`.

- `n` must be a name from `data/ingredients.json`. That file gives each ingredient a unit `u`.
- If the unit is not null the ingredient is **counted**: `amt` is required and is the amount in that unit
  (양파 `u` is 개, so half an onion is `"amt": 0.5`; 김치 is g, so `"amt": 300`). `q` says the same thing for a person,
  with a handy measure where it helps: `"300g (종이컵 2컵)"`, `"1/2모"`, `"1봉 (300g)"`.
- If the unit is null it is a **pantry** item (seasonings, flour, 밥, 물): no `amt`, only `q`.
- Counted ingredients normally go in `ing`, pantry items in `sauce`. 밥 and 물 go in `ing` when the dish needs them
  (give 물 in ml with a paper-cup measure).
- `"opt": true` marks something that can be left out. Use it sparingly.
- Do not list the same name twice in one recipe. If a seasoning is used in two places, add the amounts and say so in
  the step, or note the use in `q` like the samples do with `(양념장)`.
- Need an ingredient the dictionary lacks? Prefer the closest dictionary item. If the dish truly needs it, add it to
  your `.new.json` file (see the task message) as `{"이름": {"c": group, "u": unit or null, "p": usual pack, "d": fridge days or null}}`
  with `c` one of 채소 고기 해산물 달걀·유제품 두부·콩 가공식품 면·떡 양념. Keep new ingredients to a minimum.
- For anchovy stock use `코인육수` (pantry). Say in the tip when 멸치·다시마 육수 would also do.
- Garlic in seasoning amounts is `다진 마늘` (pantry). `마늘` (counted, in 쪽) is only for whole or sliced cloves.

## Measures (write these consistently)

- 1큰술 = 밥숟가락 하나 가득, 1작은술 = 티스푼 하나(밥숟가락 1/3), 1컵 = 종이컵 (180ml), 약간/한 꼬집.
- Weights in g for meat, fish, kimchi, noodles, rice cakes. Counts for vegetables (`1/2개`, `1/4통`).
- Quantities must be right for 2 adults: about 200–300g of meat for a main dish, 180–200g dry noodles,
  450–600ml water for a stew, 2공기 of rice for rice dishes. Season so it is right, not bland and not salty:
  check each seasoning total against how the dish is normally made.

## Steps

Each step is `{"t": text, "timer": seconds, "tip": text}` (`timer` and `tip` optional).

- Polite 해요체, short sentences, 12–170 characters per step. One stage of work per step.
- Say the heat (센불 / 중불 / 중약불 / 약불), the time, and how to tell it is done ("양파가 투명해지면", "젓가락이 쑥 들어가면").
- Put prep first (washing, cutting, mixing the sauce). Name every ingredient where it is used, so that nothing in the
  lists is left unused and nothing appears in a step that is not in the lists (물, 밥 included).
- `timer`: add it when the cook waits or keeps going for a fixed time of 1 minute or more (simmer, boil noodles,
  marinate, rest). It is the wait in seconds and must match the time written in the text.
- `tip`: only when it prevents a real mistake. 6–110 characters.
- Food safety: pork and chicken cooked through, with a visible test. Tell the cook to soak clams if needed
  (30 minutes only for clams sold as 해감, otherwise 2–3 hours). Heat off before wiping fat from a pan. Cut what is
  eaten raw before raw meat. Time seafood from when the liquid boils again.
- The app itself adds "wash the vegetables" and "wash hands, knife and board after raw meat" above the steps of every
  dish that needs it (`prep` in `src/app.js`); still say `씻어` for vegetables that are eaten raw.
- No brand names beyond the dictionary names. Nothing that needs special equipment (no deep-frying in a pot of oil:
  shallow-fry, or use an 에어프라이어 and list it in `tools`).

## look

The app draws every dish from above, in its vessel, from `look`:

- `vessel`: `ttukbaegi` (black earthenware pot: 찌개, 계란찜), `pot` (steel pot: 국, 탕, 전골, 조림 served in the pot),
  `pan` (frying pan: dishes served in the pan), `bowl` (rice bowl / noodle bowl / soup bowl), `plate` (mains, 전, 구이),
  `dish` (small side-dish bowl: 반찬), `board` (wooden board: toast, sandwiches).
- `base`: `#RRGGBB`, the main colour of the food surface (broth, sauce, rice, noodles). Real food colours:
  kimchi stew `#C9482B`, doenjang `#B98A4E`, clear soup `#E9DFC0`, seaweed soup `#6F7B4A`, soy-braised `#7A4A2B`,
  curry `#D9A23B`, cream `#F3E7C9`, white rice `#F6F1E6`, tomato `#D2452F`, greens `#5E8F3F`.
- `tops`: 1–4 things visible on top, most important first, from:
  scallion sesame flake(고춧가루) chili-red chili-green tofu egg(풀어 익힌 달걀/지단) egg-fried egg-half(삶은 달걀 반쪽) egg-roll
  kimchi meat(돼지·소고기) chicken ham(햄·스팸·베이컨·소시지) mushroom zucchini carrot onion potato cabbage greens(잎채소·나물)
  sprout(콩나물·숙주) cucumber radish tomato corn noodle rice tteok fishcake shrimp squid clam fish(whole grilled fish) salmon(slices) seaweed(김) miyeok cheese butter
  dumpling gimbap toast jeon(부침개) cutlet(돈까스) steak wrap(또띠아롤·월남쌈) mussel(홍합)
  riceball(주먹밥·무스비) skewer(꼬치) pancake(핫케이크) avocado broccoli pineapple sauce-red sauce-white sauce-brown

## Sources: data/sources.json

The recipes were written by an AI for two servings and then compared with published recipes of the same dish. Every recipe needs an
entry, which the app shows under "레시피 출처":
`"<id>": {"cmp": "...", "refs": [{"url", "title", "by", "rate", "rev", "near"?}]}`

- `refs`: 1–3 pages of www.10000recipe.com, wtable.co.kr or semie.cooking that somebody opened and read; `title`, `by` (author), `rate`
  and `rev` (rating, number of reviews; 0 when the site has none) are copied from the page. Never a link from memory.
  `near`: only when the page is not exactly the same dish, in Korean what it is.
- `cmp`: one sentence in 해요체 on what is the same and what differs from ours, with numbers.
- When the amounts or steps of a recipe change, compare again and correct `cmp`.

## Photos: data/photos.json

`near` says which dish the photo really shows when it is not this one ("아귀찜" on 콩나물 해물찜); the app writes it on the photo.
Look at the picture and at its original title before leaving `near` out.

## Check your work

Run `python3 tools/check.py <your file>` from the project root and fix every error. Then read each recipe once more
as a beginner would: are the amounts right for two people, is every ingredient used, does each timer match its text,
would the seasoning taste right?
