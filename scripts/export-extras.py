"""Builds content/extras.json: old-site lists that are appended to the seeded descriptions.

Run while the old WordPress site is still online:  python scripts/export-extras.py
"""
import html, json, pathlib, re, urllib.request

BASE = "https://trendscontracting.co.zw"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "site-migration/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)

def clean(fragment):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()

def section(title, items):
    return f"<h2>{title}</h2><ul>" + "".join(f"<li>{html.escape(i, quote=False)}</li>" for i in items) + "</ul>"

team = {}
for page in get(f"{BASE}/wp-json/wp/v2/pages?per_page=100"):
    content = page["content"]["rendered"]
    if "Areas of expertise" not in content:
        continue
    out = ""
    start = content.find("Career highlights")
    if start >= 0:
        block = content[start : content.find("Areas of expertise")]
        steps = re.findall(r"text-transform:uppercase[^>]*>(.*?)</div><div[^>]*>(.*?)</div>", block, flags=re.S)
        if steps:
            out += section("Career highlights", [f"{clean(when)}: {clean(what)}" for when, what in steps])
    block = content[content.find("Areas of expertise") :]
    widget = re.search(r'data-widget_type="html.default">(.*?)</div>\s*</div>', block, flags=re.S)
    areas = [clean(x) for x in re.findall(r"<(?:span|li)[^>]*>(.*?)</(?:span|li)>", widget.group(1), flags=re.S)] if widget else []
    areas = [a for a in areas if len(a) > 2]
    if areas:
        out += section("Areas of expertise", areas)
    team[page["slug"]] = out

why = [
    "Experienced and highly skilled multidisciplinary project execution team",
    "Modern fleet of plant, machinery, and specialized equipment",
    "Proven track record across industrial and infrastructure projects",
    "Commitment to safety, quality, and operational excellence",
    "Reliable delivery with strong focus on client satisfaction",
]
extras = {
    "team": team,
    "company": {
        "trends-contracting": section("Where Trends Contracting has worked", [
            "Trabablas Interchange", "Harare–Beitbridge Road", "Tongogara–Chachacha",
            "Northgate housing development – quarry tipper hire", "Khaya – materials handling"]),
        "trends-earth-resources": section("Why work with Trends-Earth Resources", [
            "Elvington Dump processing project", "Group-owned excavators, loaders and dump trucks",
            "Mining Lead and Senior Geologist on the team", "One leadership team across the Trends Group",
            "Offices in Harare and Gaborone"]),
        "trends-construction": section("Selected projects", [
            "Ferungwe Farm – pump house and storage dam", "Khaya Cement – plant construction",
            "Chinhoyi Gandhi Mall (group track record)", "Highland Park Mall (group track record)",
            "Southland, Shenxin and Fossil (group track record)"]),
    },
    "service": {
        "construction": "<h2>Why choose our construction services?</h2>"
        "<p>Trends Contracting combines industry expertise, modern equipment, and dependable execution to deliver exceptional results across every project. As a result, clients in the industrial and infrastructure sectors rely on our construction services from site preparation through to completion.</p>"
        "<p>In addition, our commitment to quality, safety, and client satisfaction makes us a trusted contracting partner. Every project follows the safety and quality standards expected across Zimbabwe’s construction industry.</p>"
        "<ul>" + "".join(f"<li>{w}</li>" for w in why) + "</ul>",
    },
    "project": {
        "logistics": section("Clients served", [
            "Masimba Holdings", "Turnall", "Yakhak Bricks", "Fossil", "Rennon Bricks", "Zimtile", "Broadhaven", "Cement City"]),
    },
}
pathlib.Path("content/extras.json").write_text(json.dumps(extras, indent=1, ensure_ascii=False), encoding="utf-8")
for slug, value in team.items():
    print(slug, clean(value)[:230])
