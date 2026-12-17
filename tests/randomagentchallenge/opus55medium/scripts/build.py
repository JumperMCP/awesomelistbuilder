#!/usr/bin/env python3
"""Generate the site, README and agent files from data/*.json.

Usage:  python3 scripts/build.py
Edit data/site.json (agency name, URLs) or data/projects.json, then rerun.
Standard library only.
"""
import json
from html import escape as esc
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = json.loads((ROOT / "data/site.json").read_text())
DATA = json.loads((ROOT / "data/projects.json").read_text())
LAYERS = {l["id"]: l for l in DATA["layers"]}
CATS = {c["id"]: c for c in DATA["categories"]}
PROJECTS = DATA["projects"]
BY_ID = {p["id"]: p for p in PROJECTS}
URL = SITE["site_url"].rstrip("/")
REPO_URL = f"https://github.com/{SITE['github_org']}/{SITE['repo']}"
SPDX = "https://spdx.org/licenses/{}.html"


def a(href, text, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<a href="{esc(href)}"{c}>{esc(text)}</a>'


# ---------------------------------------------------------------- JSON-LD
def json_ld():
    org = {"@type": "Organization", "@id": f"{URL}/#publisher",
           "name": SITE["agency_name"], "url": SITE["agency_url"]}
    items = []
    for i, p in enumerate(PROJECTS, 1):
        items.append({
            "@type": "ListItem", "position": i, "url": f"{URL}/#{p['id']}",
            "item": {
                "@type": "SoftwareSourceCode", "name": p["name"],
                "description": p["summary"], "codeRepository": p["repo"],
                "url": p["docs"], "license": SPDX.format(p["license"]),
                "programmingLanguage": p["languages"],
                "keywords": ["industrial robotics", CATS[p["category"]]["name"], LAYERS[p["layer"]]["name"], "ROS 2"],
                "genre": CATS[p["category"]]["name"],
                **({"subjectOf": {"@type": "HowTo", "name": p["hardware_setup"]["label"],
                                     "url": p["hardware_setup"]["url"]}} if "hardware_setup" in p else {}),
            },
        })
    graph = [
        org,
        {"@type": "WebSite", "@id": f"{URL}/#site", "url": f"{URL}/",
         "name": SITE["title"], "description": SITE["description"],
         "publisher": {"@id": f"{URL}/#publisher"}, "inLanguage": "en"},
        {"@type": "ItemList", "@id": f"{URL}/#list", "name": SITE["title"],
         "description": SITE["description"], "numberOfItems": len(PROJECTS),
         "itemListOrder": "https://schema.org/ItemListUnordered",
         "dateModified": SITE["last_verified"], "itemListElement": items},
        {"@type": "Dataset", "name": f"{SITE['title']} data",
         "description": "Machine-readable version of the list: projects, licenses, version pairings and vendor drivers.",
         "license": "https://creativecommons.org/publicdomain/zero/1.0/",
         "creator": {"@id": f"{URL}/#publisher"}, "dateModified": SITE["last_verified"],
         "distribution": [{"@type": "DataDownload", "encodingFormat": "application/json",
                           "contentUrl": f"{URL}/data/projects.json"}]},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, indent=1)


# ---------------------------------------------------------------- HTML parts
def cell_diagram():
    """The cell diagram: one band per layer, projects as buttons."""
    rows = []
    for l in DATA["layers"]:
        projs = [p for p in PROJECTS if p["layer"] == l["id"]]
        btns = "".join(
            f'<a class="chip chip-{p["category"]}" href="#{p["id"]}" data-jump="{p["id"]}" '
            f'>{esc(p["name"])}<span class="sr-only"> ({esc(CATS[p["category"]]["name"])})</span></a>' for p in projs)
        rows.append(
            f'<li class="band" data-layer="{l["id"]}">'
            f'<button type="button" class="band-name" data-filter-layer="{l["id"]}">{esc(l["name"])}</button>'
            f'<span class="band-chips">{btns}</span></li>')
    return (
        '<figure class="cell" aria-labelledby="cell-cap">'
        '<div class="cell-floor">'
        '<p class="cell-edge cell-edge-top">Plant network, PLC, MES</p>'
        f'<ol class="bands">{"".join(rows)}</ol>'
        '<p class="cell-edge cell-edge-bottom">Robot controller, safety controller, I/O</p>'
        '</div>'
        '<figcaption id="cell-cap">Where each project sits in a robot cell. Select a layer to filter the list.'
        '<span class="legend" aria-hidden="true"><span class="chip chip-deployment">Deployment</span>'
        '<span class="chip chip-simulation">Simulation</span>'
        '<span class="chip chip-supporting">Supporting</span></span></figcaption></figure>')


def project_html(p):
    layer = LAYERS[p["layer"]]
    uses = "".join(f"<li>{esc(x)}</li>" for x in p["use_for"])
    watch = "".join(f"<li>{esc(x)}</li>" for x in p["watch_out"])
    links = "".join(f"<li>{a(l['url'], l['label'])}</li>" for l in p["links"])
    pairs = ", ".join(a(f"#{i}", BY_ID[i]["name"]) for i in p["pairs_with"])
    lic_cls = "lic-weak" if p["license_class"] != "permissive" else "lic-perm"
    cat = CATS[p["category"]]
    hw = p.get("hardware_setup")
    hw_row = (f'<div><dt>Hardware setup</dt><dd>{a(hw["url"], hw["label"])} <span class="muted">({esc(hw["hardware"])})</span></dd></div>'
              if hw else '<div><dt>Hardware setup</dt><dd class="muted">No physical-hardware setup guide in the official docs.</dd></div>')
    search = " ".join([p["name"], p["summary"], layer["name"], cat["name"], p["license"],
                       " ".join(p["use_for"]), " ".join(p["watch_out"])]).lower()
    return f'''
<article class="sheet" id="{p['id']}" data-layer="{p['layer']}" data-category="{p['category']}" data-license="{p['license_class']}" data-search="{esc(search)}">
  <header class="sheet-head">
    <p class="sheet-layer"><span class="cat cat-{p['category']}">{esc(cat['name'])}</span> {esc(layer['name'])}</p>
    <h3><a class="anchor" href="#{p['id']}">{esc(p['name'])}</a></h3>
    <p class="sheet-summary">{esc(p['summary'])}</p>
  </header>
  <dl class="spec">
    {hw_row}
    <div><dt>License</dt><dd><span class="lic {lic_cls}">{esc(p['license'])}</span> {esc(p['license_note'])}</dd></div>
    <div><dt>Versions</dt><dd>{esc(p['version'])}</dd></div>
    <div><dt>Source</dt><dd>{a(p['repo'], p['repo'].replace('https://github.com/', ''))} <span class="muted">{p['stars']:,} stars</span></dd></div>
    <div><dt>Docs</dt><dd>{a(p['docs'], 'Official documentation')}</dd></div>
    <div><dt>Language</dt><dd>{esc(', '.join(p['languages']))}</dd></div>
    <div><dt>Pairs with</dt><dd>{pairs}</dd></div>
  </dl>
  <div class="sheet-notes">
    <section><h4>Use it for</h4><ul>{uses}</ul></section>
    <section class="watch"><h4>Watch out for</h4><ul>{watch}</ul></section>
  </div>
  <div class="sheet-foot">
    <div class="first-step"><h4>First step</h4>
      <div class="code"><code>{esc(p['first_step'])}</code><button type="button" class="copy" data-copy="{esc(p['first_step'])}">Copy</button></div>
    </div>
    <div class="more"><h4>Further reading</h4><ul>{links}</ul></div>
  </div>
</article>'''


def table(head, rows):
    th = "".join(f"<th scope=\"col\">{esc(h)}</th>" for h in head)
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f'<div class="table-wrap"><table><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>'


def index_html():
    s = SITE
    layer_btns = "".join(
        f'<button type="button" class="f-layer" data-filter-layer="{l["id"]}" aria-pressed="false">{esc(l["name"])}</button>'
        for l in DATA["layers"])
    cat_btns = "".join(
        f'<button type="button" class="f-cat" data-filter-category="{c["id"]}" aria-pressed="false">{esc(c["name"])}</button>'
        for c in DATA["categories"])
    groups = []
    for c in DATA["categories"]:
        members = [p for p in PROJECTS if p["category"] == c["id"]]
        groups.append(
            f'<section class="group" id="cat-{c["id"]}" data-group="{c["id"]}" aria-labelledby="cat-{c["id"]}-h">'
            f'<header class="group-head"><h2 id="cat-{c["id"]}-h">{esc(c["name"])} '
            f'<span class="group-n">{len(members)}</span></h2><p>{esc(c["definition"])}</p></header>'
            + "".join(project_html(p) for p in members) + '</section>')
    sheets = "".join(groups)
    pair_rows = [[esc(r["ros"]), esc(r["ubuntu"]), esc(r["ros_eol"]), esc(r["gazebo"]), esc(r["advice"])]
                 for r in DATA["pairings"]]
    drv_rows = [[esc(d["vendor"]), a(d["repo"], d["repo"].replace("https://github.com/", "")),
                 esc(d["maintainer"]), esc(d["interface"]), esc(d["license"]),
                 a(d["setup_docs"], "Setup guide"),
                 esc(d["note"])]
                for d in DATA["drivers"]]
    ex_rows = [[a(e["url"], e["name"]), f'{e["stars"]:,}', esc(e["last_push"]), esc(e["focus"])]
               for e in DATA["existing_lists"]]
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(s['title'])}: open-source software for industrial robot cells | {esc(s['agency_name'])}</title>
<meta name="description" content="{esc(s['description'])}">
<meta name="author" content="{esc(s['agency_name'])}">
<link rel="canonical" href="{URL}/">
<link rel="alternate" type="application/json" href="data/projects.json" title="Machine-readable list">
<link rel="alternate" type="text/markdown" href="llms.txt" title="llms.txt">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(s['title'])}">
<meta property="og:description" content="{esc(s['tagline'])}">
<meta property="og:url" content="{URL}/">
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">
{json_ld()}
</script>
</head>
<body>
<a class="skip" href="#list">Skip to the list</a>
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="./"><span class="brand-mark" aria-hidden="true"></span>{esc(s['title'])}</a>
    <nav aria-label="Sections">
      <a href="#cat-deployment">Deployment</a><a href="#cat-simulation">Simulation</a><a href="#cat-supporting">Supporting</a><a href="#list">All projects</a><a href="#versions">Versions</a><a href="#drivers">Drivers</a><a href="#why">Why this list</a><a href="#agents">For AI agents</a><a href="{REPO_URL}">GitHub</a>
    </nav>
  </div>
</header>

<main>
<section class="hero wrap">
  <div class="hero-text">
    <h1>Eight open-source projects that get industrial robots working on the factory floor</h1>
    <p class="lede">An integration-first Awesome List from {esc(s['agency_name'])}. Every entry is checked against what matters when a cell ships: the license, the supported versions, the vendor drivers, and the mistakes that cost days during commissioning.</p>
    <p class="lede-2"><strong>Deployment</strong> is reserved for projects whose official docs include setup instructions for physical hardware. Simulation tools and supporting software are listed separately.</p>
    <p class="verified">Last verified {esc(s['last_verified'])}. Data is also available as {a('data/projects.json', 'JSON')} and {a('llms.txt', 'llms.txt')}.</p>
  </div>
  {cell_diagram()}
</section>

<section id="list" class="wrap list" aria-labelledby="list-h">
  <div class="list-head">
    <h2 id="list-h">The list</h2>
    <div class="filters" role="search">
      <label class="search"><span class="sr-only">Search the list</span>
        <input type="search" id="q" placeholder="Try: calibration, PLC, multicast" autocomplete="off"></label>
      <div class="f-row f-cats" aria-label="Filter by category">{cat_btns}</div>
      <div class="f-row" aria-label="Filter by layer">{layer_btns}</div>
      <label class="toggle"><input type="checkbox" id="perm"> Permissive licenses only</label>
      <p class="count" id="count" aria-live="polite">Showing all {len(PROJECTS)} projects.</p>
      <button type="button" id="reset" class="reset" hidden>Clear filters</button>
    </div>
  </div>
  <div class="sheets">{sheets}</div>
  <p class="empty" id="empty" hidden>No project matches. Clear the filters or try a broader term such as “ROS”.</p>
</section>

<section id="versions" class="wrap block" aria-labelledby="versions-h">
  <h2 id="versions-h">Choose a version set and stay on it</h2>
  <p class="block-intro">Most integration pain comes from mixing releases. These are the supported long-term pairings of ROS 2, Ubuntu and Gazebo.</p>
  {table(['ROS 2', 'Ubuntu', 'ROS support ends', 'Gazebo', 'Our advice'], pair_rows)}
</section>

<section id="drivers" class="wrap block" aria-labelledby="drivers-h">
  <h2 id="drivers-h">Deployment: ROS 2 drivers for robot brands</h2>
  <p class="block-intro">Vendor drivers are where physical-hardware setup lives. Check the driver before you quote a cell. Confirm controller software version and required options with the robot vendor.</p>
  {table(['Brand', 'Repository', 'Maintained by', 'Interface', 'License', 'Setup guide', 'Notes'], drv_rows)}
</section>

<section id="why" class="wrap block why" aria-labelledby="why-h">
  <h2 id="why-h">Why another list</h2>
  <p class="block-intro">We reviewed the most-starred robotics Awesome Lists in December 2026. They are good catalogues, but none is written for an engineer delivering a production cell.</p>
  <ul class="gaps">
    <li><strong>Research first, factory second.</strong> SLAM, papers and mobile robots dominate. PLC and MES integration, OPC UA and vendor drivers barely appear.</li>
    <li><strong>No license guidance.</strong> Integrators ship closed-source cells. Whether a dependency is permissive or copyleft decides what you can deliver.</li>
    <li><strong>No version pairing.</strong> None of them tells you which ROS 2, Gazebo and Ubuntu releases belong together, or when support ends.</li>
    <li><strong>Many are no longer updated.</strong> Several of the largest lists have had no commits for one to five years.</li>
    <li><strong>Not machine-readable.</strong> Engineers now ask AI assistants first. This list ships as JSON, JSON-LD and llms.txt as well as HTML.</li>
  </ul>
  {table(['Existing list', 'Stars', 'Last commit', 'Focus'], ex_rows)}
</section>

<section id="agents" class="wrap block" aria-labelledby="agents-h">
  <h2 id="agents-h">For AI agents and tools</h2>
  <p class="block-intro">Everything on this page is available in machine-readable form, under CC0.</p>
  <ul class="agent-links">
    <li>{a('llms.txt', '/llms.txt')}: short index in the llms.txt format.</li>
    <li>{a('llms-full.txt', '/llms-full.txt')}: the full list as one Markdown file.</li>
    <li>{a('data/projects.json', '/data/projects.json')}: projects with category (deployment, simulation, supporting) and hardware setup guide, layers, version pairings and drivers as JSON.</li>
    <li>Schema.org JSON-LD (ItemList of SoftwareSourceCode) is embedded in this page.</li>
  </ul>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-inner">
    <p>Curated by {a(s['agency_url'], s['agency_name'])}. Content released under {a('https://creativecommons.org/publicdomain/zero/1.0/', 'CC0 1.0')}.</p>
    <p>Spotted something out of date? {a(REPO_URL + '/blob/main/CONTRIBUTING.md', 'Suggest a change')}.</p>
  </div>
</footer>
<script src="assets/app.js" defer></script>
</body>
</html>
'''


# ---------------------------------------------------------------- Markdown
def md_project_full(p):
    layer = LAYERS[p["layer"]]["name"]
    hw = p.get("hardware_setup")
    lines = [f"### {p['name']}", "", p["summary"], "",
             f"- Category: {CATS[p['category']]['name']}",
             f"- Hardware setup guide: [{hw['label']}]({hw['url']}) ({hw['hardware']})" if hw
             else "- Hardware setup guide: none in the official docs",
             f"- Layer: {layer}",
             f"- License: {p['license']}. {p['license_note']}",
             f"- Versions: {p['version']}",
             f"- Source: {p['repo']}",
             f"- Docs: {p['docs']}",
             f"- Pairs with: {', '.join(BY_ID[i]['name'] for i in p['pairs_with'])}",
             "", "Use it for:", ""]
    lines += [f"- {x}" for x in p["use_for"]]
    lines += ["", "Watch out for:", ""]
    lines += [f"- {x}" for x in p["watch_out"]]
    lines += ["", "First step:", "", "```bash", p["first_step"], "```", "", "Further reading:", ""]
    lines += [f"- [{l['label']}]({l['url']})" for l in p["links"]]
    return "\n".join(lines) + "\n"


def md_tables():
    out = ["## Version pairings", "", "| ROS 2 | Ubuntu | ROS support ends | Gazebo | Advice |",
           "| --- | --- | --- | --- | --- |"]
    out += [f"| {r['ros']} | {r['ubuntu']} | {r['ros_eol']} | {r['gazebo']} | {r['advice']} |" for r in DATA["pairings"]]
    out += ["", "## Deployment: ROS 2 drivers for robot brands", "",
            "| Brand | Repository | Maintained by | Interface | License | Setup guide | Notes |",
            "| --- | --- | --- | --- | --- | --- | --- |"]
    out += [f"| {d['vendor']} | [{d['repo'].replace('https://github.com/', '')}]({d['repo']}) | {d['maintainer']} | {d['interface']} | {d['license']} | "
            + f"[Setup guide]({d['setup_docs']})" + f" | {d['note']} |"
            for d in DATA["drivers"]]
    return "\n".join(out) + "\n"


def readme():
    s = SITE
    out = [f"# {s['title']} [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)", "",
           f"> {s['tagline']}", "",
           f"An integration-first list for engineers putting industrial robots into manufacturing cells, curated by [{s['agency_name']}]({s['agency_url']}). "
           "Each entry records the license, supported versions and the pitfalls that show up during commissioning.", "",
           f"Browse it with search and filters at **[{URL.replace('https://', '')}]({URL}/)**. "
           "Machine-readable versions: [`llms.txt`](llms.txt), [`llms-full.txt`](llms-full.txt), [`data/projects.json`](data/projects.json).", "",
           "## Contents", ""]
    for c in DATA["categories"]:
        out.append(f"- [{c['name']}](#{c['name'].lower().replace(' ', '-')})")
    out += ["- [Version pairings](#version-pairings)", "- [Deployment: ROS 2 drivers for robot brands](#deployment-ros-2-drivers-for-robot-brands)", ""]
    for c in DATA["categories"]:
        out += [f"## {c['name']}", "", f"_{c['definition']}_", ""]
        for p in [p for p in PROJECTS if p["category"] == c["id"]]:
            hw = p.get("hardware_setup")
            extra = f" [Hardware setup guide]({hw['url']})." if hw else ""
            out.append(f"- [{p['name']}]({p['repo']}) - {LAYERS[p['layer']]['name']}. {p['summary']} License: {p['license']}.{extra} "
                       f"[Field notes]({URL}/#{p['id']}).")
        out.append("")
    out += [md_tables(), "## Contributing", "",
            "Read the [contribution guidelines](CONTRIBUTING.md) first. Entries are checked against production use, not popularity.", "",
            "## License", "",
            "[![CC0](https://mirrors.creativecommons.org/presskit/buttons/88x31/svg/cc-zero.svg)](https://creativecommons.org/publicdomain/zero/1.0/)", "",
            f"To the extent possible under law, {s['agency_name']} has waived all copyright and related rights to this work.", ""]
    return "\n".join(out)


def llms_txt():
    s = SITE
    out = [f"# {s['title']}", "", f"> {s['description']}", "",
           f"Curated by {s['agency_name']} ({s['agency_url']}). Last verified {s['last_verified']}. License CC0-1.0.",
           "Each project entry covers: category, hardware setup guide (Deployment only), cell layer, license and commercial-use note, supported versions, what to use it for, known pitfalls, and a first install command.",
           "To connect a specific physical robot, use the vendor driver's setup guide listed in llms-full.txt (section: Deployment: ROS 2 drivers for robot brands).", ""]
    for c in DATA["categories"]:
        out += [f"## {c['name']}", "", c["definition"], ""]
        for p in [p for p in PROJECTS if p["category"] == c["id"]]:
            hw = p.get("hardware_setup")
            extra = f" Hardware setup guide: {hw['url']}" if hw else ""
            out.append(f"- [{p['name']}]({URL}/#{p['id']}): {LAYERS[p['layer']]['name']}. {p['summary']} License {p['license']}.{extra}")
        out.append("")
    out += ["## Data", "",
            f"- [Full list as Markdown]({URL}/llms-full.txt): every entry with pitfalls, version pairings and vendor drivers.",
            f"- [JSON data]({URL}/data/projects.json): projects, layers, ROS 2/Gazebo/Ubuntu pairings, vendor drivers.",
            "", "## Optional", "",
            f"- [Source repository]({REPO_URL})",
            f"- [Contribution guidelines]({REPO_URL}/blob/main/CONTRIBUTING.md)", ""]
    return "\n".join(out)


def llms_full():
    s = SITE
    out = [f"# {s['title']}", "", f"> {s['description']}", "",
           f"Curated by {s['agency_name']} ({s['agency_url']}). Canonical page: {URL}/. Last verified {s['last_verified']}. License CC0-1.0.", "",
           "## Cell layers", ""]
    out += [f"- {l['name']}: {l['question']}" for l in DATA["layers"]]
    for c in DATA["categories"]:
        out += ["", f"## {c['name']}", "", c["definition"], ""]
        out += [md_project_full(p) for p in PROJECTS if p["category"] == c["id"]]
    out += [md_tables()]
    return "\n".join(out)


def sitemap():
    files = ["", "llms.txt", "llms-full.txt", "data/projects.json"]
    urls = "".join(f"<url><loc>{URL}/{f}</loc><lastmod>{SITE['last_verified']}</lastmod></url>" for f in files)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n'


def robots():
    bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot",
            "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"]
    out = ["# AI agents and search engines are welcome. Content is CC0.", ""]
    for b in bots:
        out += [f"User-agent: {b}", "Allow: /", ""]
    out += ["User-agent: *", "Allow: /", "", f"Sitemap: {URL}/sitemap.xml", ""]
    return "\n".join(out)


def not_found():
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | {esc(SITE['title'])}</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="{URL}/assets/style.css"></head>
<body><main class="wrap block nf"><h1>This page is not on the list</h1>
<p>The address may have changed. {a(URL + '/', 'Go to ' + SITE['title'])}.</p></main></body></html>
'''


def main():
    outputs = {
        "index.html": index_html(), "README.md": readme(), "llms.txt": llms_txt(),
        "llms-full.txt": llms_full(), "sitemap.xml": sitemap(), "robots.txt": robots(),
        "404.html": not_found(),
    }
    for name, text in outputs.items():
        (ROOT / name).write_text(text)
        print(f"wrote {name}")


if __name__ == "__main__":
    main()
