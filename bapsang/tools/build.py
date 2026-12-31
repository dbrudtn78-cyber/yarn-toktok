"""Builds index.html, the one file the app downloads: src/app.html with the scripts and all recipe data inlined,
stamped with the build time (the app only takes a page whose stamp is later than the one it has).

  python3 tools/build.py            check the recipes, build, stamp
  python3 tools/build.py --only 00  build with only the recipe files whose name starts with 00 (for quick UI work)"""
import datetime, glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()

if not only and subprocess.call([sys.executable, os.path.join(ROOT, "tools/check.py")]) != 0:
    sys.exit("recipes have errors: not built")

ing = json.loads(rd("data/ingredients.json"))
ing.pop("_doc", None)
for f in sorted(glob.glob(os.path.join(ROOT, "data/recipes/*.new.json"))):
    for k, v in json.load(open(f, encoding="utf-8")).items():
        ing.setdefault(k, v)
recipes = []
for f in sorted(glob.glob(os.path.join(ROOT, "data/recipes/*.json"))):
    if f.endswith(".new.json") or (only and not os.path.basename(f).startswith(only)):
        continue
    recipes += json.load(open(f, encoding="utf-8"))
used = {i["n"] for r in recipes for i in r["ing"] + r["sauce"]}
missing = used - ing.keys()
assert not missing, f"ingredients not in the dictionary: {missing}"

data = json.dumps({"ing": ing, "recipes": recipes}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
html = rd("src/app.html")
for name in ("dish.js", "app.js"):
    mark = f"/*JS:{name}*/"
    assert html.count(mark) == 1, mark
    html = html.replace(mark, rd("src/" + name).replace("</script", "<\\/script"))
assert html.count("/*DATA*/") == 1
html = html.replace("/*DATA*/", data)
now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
html, n = re.subn(r'(<meta name="duri-bapsang-build" content=")\d{14}(">)', r"\g<1>" + now + r"\g<2>", html)
assert n == 1, "build stamp not found"
assert html.startswith("<!DOCTYPE html>") and html.rstrip().endswith("</html>")
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(html)
print(f"build {now}: {len(recipes)} recipes, {len(ing)} ingredients, {len(html) // 1024} KB")
