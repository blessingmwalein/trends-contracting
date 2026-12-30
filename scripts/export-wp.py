"""Builds content/imported.json (verbatim old-site wording) for the database seed.

Run while the old WordPress site is still online:  python scripts/export-wp.py
"""
import html, json, pathlib, re, urllib.request

BASE = "https://trendscontracting.co.zw"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "site-migration/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")

def clean(fragment):
    text = re.sub(r"<(script|style).*?</\1>", "", fragment, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", text))).strip()

def paragraphs(fragment):
    found = [clean(p) for p in re.findall(r"<p[^>]*>(.*?)</p>", fragment, flags=re.S)]
    return [p for p in found if len(p) > 40]

posts = {}
for post in json.loads(get(f"{BASE}/wp-json/wp/v2/posts?per_page=100")):
    posts[post["slug"]] = {
        "title": clean(post["title"]["rendered"]),
        "date": post["date"],
        "paragraphs": paragraphs(post["content"]["rendered"]),
    }

team = {}
for page in json.loads(get(f"{BASE}/wp-json/wp/v2/pages?per_page=100")):
    content = page["content"]["rendered"]
    start = content.find(">About ")
    if start < 0 or "Areas of expertise" not in content:
        continue
    section = content[start : content.find("Areas of expertise")]
    team[page["slug"]] = paragraphs(section)

cases = {}
for slug in ["mining", "road-stabilisation", "construction-fossil", "construction-chinhoyi-mall",
             "civil-works-trabablas-interchange", "logistics"]:
    page = get(f"{BASE}/case/{slug}/")
    cases[slug] = [p for p in paragraphs(page)
                   if re.search(r"Trends Contracting|Our |Throughout|Through |By |This |The |Each |These |Chinhoyi", p)
                   and not re.search(r"diversified African|consultancy services|Trends Group is", p)]

out = pathlib.Path("content/imported.json")
out.write_text(json.dumps({"posts": posts, "team": team, "cases": cases}, indent=1, ensure_ascii=False), encoding="utf-8")
print({k: len(v) for k, v in {"posts": posts, "team": team, "cases": cases}.items()})
