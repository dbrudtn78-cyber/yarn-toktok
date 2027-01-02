"""Checks recipe files against data/SPEC.md.

  python3 tools/check.py                  every file in data/recipes
  python3 tools/check.py data/recipes/10-soup.json   one file (ids and names are still checked against all files)

A group file NN-name.json may come with NN-name.new.json: ingredients it needs that the dictionary lacks,
as {"이름": {"c": group, "u": unit or null, "p": usual amount bought, "d": fridge days or null}}.
Exit code 0 when there are no errors."""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN = ["찌개·탕", "돼지고기", "소고기", "닭·오리", "생선·해물", "두부 요리", "밥·덮밥", "면·파스타"]  # decides the meal
SIDE = ["국·스프", "나물·무침", "볶음·구이", "조림·찜", "전·부침", "달걀·두부", "김치·절임", "샐러드·곁들이"]  # goes with it
LITE = ["분식·간식", "브런치", "빵·버거·피자", "샐러드", "죽·간단밥", "술안주"]  # a snack or a light bite, not dinner by itself
CATS = MAIN + SIDE + LITE
CUISINES = ["한식", "중식", "일식", "양식", "아시안"]
ROLES = ["main", "soup", "side"]
TOOLS = ["냄비", "프라이팬", "전자레인지", "에어프라이어", "밥솥"]
TAGS = ["국물", "매콤", "안매운", "든든", "가벼운", "밥도둑", "술안주", "도시락", "아침", "야식", "아이입맛", "다이어트",
        "손님상", "한그릇", "냉장고털이", "초간단", "밑반찬", "브런치", "해장", "건강"]
VESSELS = ["ttukbaegi", "pot", "pan", "bowl", "plate", "dish", "board"]
TOPS = ["salmon", "scallion", "sesame", "flake", "chili-red", "chili-green", "tofu", "egg", "egg-fried", "egg-half", "egg-roll",
        "kimchi", "meat", "chicken", "ham", "mushroom", "zucchini", "carrot", "onion", "potato", "cabbage", "greens",
        "sprout", "cucumber", "radish", "tomato", "corn", "noodle", "rice", "tteok", "fishcake", "shrimp", "squid",
        "clam", "fish", "seaweed", "miyeok", "cheese", "butter", "dumpling", "gimbap", "toast", "jeon", "cutlet",
        "steak", "wrap", "mussel", "riceball", "skewer", "pancake", "avocado", "broccoli", "pineapple",
        "sauce-red", "sauce-white", "sauce-brown"]
GROUPS = ["채소", "고기", "해산물", "달걀·유제품", "두부·콩", "가공식품", "면·떡", "양념"]
KEYS = {"id", "name", "cat", "cu", "role", "desc", "time", "level", "cost", "spicy", "tools", "tags", "ing", "sauce", "steps",
        "tip", "keep", "yt", "look"}
REQ = KEYS - {"keep"}


def load_dict(extra=None):
    d = json.load(open(os.path.join(ROOT, "data/ingredients.json"), encoding="utf-8"))
    d.pop("_doc", None)
    for f in ([extra] if extra else sorted(glob.glob(os.path.join(ROOT, "data/recipes/*.new.json")))):
        if f and os.path.exists(f):
            for k, v in json.load(open(f, encoding="utf-8")).items():
                d.setdefault(k, v)
    return d


def check_new(path, errs):
    if not os.path.exists(path):
        return
    try:
        new = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        errs.append(f"{os.path.basename(path)}: not valid JSON ({e})")
        return
    for k, v in new.items():
        w = f"{os.path.basename(path)} {k}"
        if not isinstance(v, dict) or v.get("c") not in GROUPS:
            errs.append(f"{w}: c must be one of {GROUPS}")
            continue
        if v.get("u") is None:
            if v["c"] != "양념":
                errs.append(f"{w}: only 양념 items may have u null")
        elif not isinstance(v.get("p"), (int, float)) or v["p"] <= 0 or "d" not in v:
            errs.append(f"{w}: counted items need p (number) and d (days or null)")


def check_file(path, ING, seen_id, seen_name):
    errs = []
    base = os.path.basename(path)
    try:
        data = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        return [f"{base}: not valid JSON ({e})"], 0
    if not isinstance(data, list):
        return [f"{base}: top level must be a list"], 0
    for i, r in enumerate(data):
        w = f"{base} #{i + 1} {r.get('name', '?') if isinstance(r, dict) else '?'}"
        E = lambda m: errs.append(f"{w}: {m}")
        if not isinstance(r, dict):
            E("not an object"); continue
        miss, extra = REQ - r.keys(), r.keys() - KEYS
        if miss: E(f"missing keys {sorted(miss)}")
        if extra: E(f"unknown keys {sorted(extra)}")
        if miss: continue
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(r["id"])): E("id must be lowercase words joined by '-'")
        if r["id"] in seen_id: E(f"id already used in {seen_id[r['id']]}")
        seen_id[r["id"]] = base
        if r["name"] in seen_name: E(f"name already used in {seen_name[r['name']]}")
        seen_name[r["name"]] = base
        if r["cat"] not in CATS: E(f"cat must be one of {CATS}")
        if r["cu"] not in CUISINES: E(f"cu must be one of {CUISINES}")
        if r["role"] not in ROLES: E(f"role must be one of {ROLES}")
        want = ("soup",) if r["cat"] == "국·스프" else ("side",) if r["cat"] in SIDE else ("main", "soup") if r["cat"] == "찌개·탕" else ("main",)
        if r["role"] not in want: E(f"role of a {r['cat']} dish must be {' or '.join(want)}")
        if not (isinstance(r["desc"], str) and 8 <= len(r["desc"]) <= 44): E("desc: 8 to 44 characters")
        if not (isinstance(r["time"], int) and 3 <= r["time"] <= 180): E("time: minutes, 3 to 180")
        if r["level"] not in (1, 2, 3): E("level: 1, 2 or 3")
        if r["spicy"] not in (0, 1, 2, 3): E("spicy: 0 to 3")
        if not (isinstance(r["cost"], int) and 500 <= r["cost"] <= 30000 and r["cost"] % 500 == 0): E("cost: won, a multiple of 500")
        if not (isinstance(r["tools"], list) and all(t in TOOLS for t in r["tools"])): E(f"tools: from {TOOLS} (empty for a dish that needs no heat)")
        if not (isinstance(r["tags"], list) and 1 <= len(r["tags"]) <= 4 and all(t in TAGS for t in r["tags"])): E(f"tags: 1 to 4 from {TAGS}")
        if not (isinstance(r["yt"], str) and r["yt"].strip()): E("yt: search words")
        if not (isinstance(r["tip"], str) and 10 <= len(r["tip"]) <= 160): E("tip: 10 to 160 characters")
        if "keep" in r and not (isinstance(r["keep"], str) and r["keep"]): E("keep: text")
        names = []
        for key in ("ing", "sauce"):
            if not isinstance(r[key], list) or (key == "ing" and not r[key]):
                E(f"{key}: list"); continue
            for it in r[key]:
                if not isinstance(it, dict) or not isinstance(it.get("n"), str) or not isinstance(it.get("q"), str) or not it.get("q"):
                    E(f"{key}: each item needs n and q"); continue
                bad = it.keys() - {"n", "q", "amt", "opt"}
                if bad: E(f"{it['n']}: unknown keys {sorted(bad)}")
                names.append(it["n"])
                d = ING.get(it["n"])
                if d is None:
                    E(f"ingredient '{it['n']}' is not in the dictionary (use a dictionary name, or add it to the .new.json file)"); continue
                if d["u"] is None:
                    if "amt" in it: E(f"{it['n']}: pantry item, remove amt")
                else:
                    if not isinstance(it.get("amt"), (int, float)) or isinstance(it.get("amt"), bool) or it["amt"] <= 0:
                        E(f"{it['n']}: needs amt, a number in '{d['u']}'")
                    elif d["u"] in ("g", "ml") and it["amt"] < 5:
                        E(f"{it['n']}: amt {it['amt']} looks too small for {d['u']}")
                    elif d["u"] not in ("g", "ml") and it["amt"] > 40:
                        E(f"{it['n']}: amt {it['amt']} looks too large for '{d['u']}'")
                if "opt" in it and it["opt"] is not True: E(f"{it['n']}: opt can only be true")
        dup = {n for n in names if names.count(n) > 1}
        if dup: E(f"listed twice: {sorted(dup)}")
        if not (isinstance(r["steps"], list) and 3 <= len(r["steps"]) <= 9):
            E("steps: 3 to 9")
        else:
            for k, s in enumerate(r["steps"]):
                if not isinstance(s, dict) or not isinstance(s.get("t"), str) or not 12 <= len(s["t"]) <= 170:
                    E(f"step {k + 1}: t of 12 to 170 characters"); continue
                bad = s.keys() - {"t", "timer", "tip"}
                if bad: E(f"step {k + 1}: unknown keys {sorted(bad)}")
                if "timer" in s and not (isinstance(s["timer"], int) and 30 <= s["timer"] <= 7200): E(f"step {k + 1}: timer in seconds, 30 to 7200")
                if "tip" in s and not (isinstance(s["tip"], str) and 6 <= len(s["tip"]) <= 110): E(f"step {k + 1}: tip of 6 to 110 characters")
        texts = [x["q"] for k in ("ing", "sauce") for x in r[k] if isinstance(x, dict) and isinstance(x.get("q"), str)]
        texts += [s[k] for s in r["steps"] for k in ("t", "tip") if isinstance(s.get(k), str)] + [r["tip"]]
        for t in texts:
            for m in re.finditer(r"(\d+)ml\s*\([^)]*?종이컵 (\d+)?컵?( ?반 컵| ?반)?( 조금 넘게)?[,)]", t):
                cups = int(m[2] or 0) + (0.5 if m[3] else 0) + (0.15 if m[4] else 0)
                if cups and abs(int(m[1]) / 180 - cups) > 0.2: E(f"{m[0]}: 1 paper cup is 180ml, so this is {int(m[1]) / 180:.2f} cups")
        if "매콤" in r["tags"] and r["spicy"] < 2: E("tag 매콤 needs spicy 2 or 3")
        if "안매운" in r["tags"] and r["spicy"]: E("tag 안매운 needs spicy 0")
        if "아이입맛" in r["tags"] and r["spicy"] > 1: E("tag 아이입맛 on a hot dish")
        if "초간단" in r["tags"] and r["time"] > 20: E("tag 초간단 is for 20 minutes or less")
        for s in r["steps"]:
            if "키친타월" in s["t"] and re.search(r"팬[^.]{0,20}기름[^.]{0,30}닦", s["t"]) and "불을 끄" not in s["t"]:
                E("turn the heat off before wiping fat from a pan with kitchen paper")
        lk = r["look"]
        if not isinstance(lk, dict) or lk.get("vessel") not in VESSELS: E(f"look.vessel: one of {VESSELS}")
        elif not re.fullmatch(r"#[0-9A-Fa-f]{6}", str(lk.get("base", ""))): E("look.base: #RRGGBB")
        elif not (isinstance(lk.get("tops"), list) and 1 <= len(lk["tops"]) <= 4 and all(t in TOPS for t in lk["tops"])): E(f"look.tops: 1 to 4 from {TOPS}")
    return errs, len(data)


SRC_URL = re.compile(r"https://(www\.10000recipe\.com/recipe/\d+|wtable\.co\.kr/recipes/[A-Za-z0-9]+|semie\.cooking/recipe-lab/archive/[\w%.~-]+)")


def check_extra(ids, errs):
    """data/sources.json (published recipes every dish was compared with) and the labels in data/photos.json."""
    f = os.path.join(ROOT, "data/sources.json")
    src = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
    E = lambda i, m: errs.append(f"sources.json: {i}: {m}")
    for i in sorted(ids - src.keys()): E(i, "no source")
    for i, x in src.items():
        if i not in ids: E(i, "no such recipe"); continue
        if set(x) != {"cmp", "refs"} or not 1 <= len(x["refs"]) <= 3: E(i, "needs cmp and 1 to 3 refs"); continue
        if not 12 <= len(x["cmp"]) <= 120 or not x["cmp"].rstrip().endswith("요."): E(i, "cmp: one sentence of 12 to 120 characters in 해요체")
        if len({s["url"] for s in x["refs"]}) != len(x["refs"]): E(i, "same link twice")
        for s in x["refs"]:
            if not SRC_URL.fullmatch(s["url"]): E(i, f"link not allowed: {s['url']}")
            if not s["title"].strip() or len(s["title"]) > 60: E(i, "title of 1 to 60 characters")
            if "10000recipe" in s["url"] and not s["by"]: E(i, "author missing")
            if s["rev"] and not 1 <= s["rate"] <= 5: E(i, "rating from 1 to 5")
            if "near" in s and not 2 <= len(s["near"]) <= 40: E(i, "near of 2 to 40 characters")
    f = os.path.join(ROOT, "data/photos.json")
    for i, m in (json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}).items():
        if i not in ids: errs.append(f"photos.json: {i}: no such recipe")
        if "near" in m and not 2 <= len(m["near"]) <= 20: errs.append(f"photos.json: {i}: near of 2 to 20 characters")


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else None
    files = sorted(f for f in glob.glob(os.path.join(ROOT, "data/recipes/*.json")) if not f.endswith(".new.json"))
    ING = load_dict()
    errs, total, seen_id, seen_name = [], 0, {}, {}
    for f in sorted(glob.glob(os.path.join(ROOT, "data/recipes/*.new.json"))):
        check_new(f, errs)
    tgt = os.path.abspath(target) if target else None
    if tgt and tgt not in files:
        files.append(tgt)
    for f in files:
        e, n = check_file(f, ING, seen_id, seen_name)
        if not tgt or f == tgt:
            errs += e; total += n
    if not target:
        check_extra(set(seen_id), errs)
    for e in errs:
        print("ERROR", e)
    print(f"{total} recipes checked, {len(errs)} errors")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
