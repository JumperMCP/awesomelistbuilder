# Contributing

Thanks for helping keep this list useful. It is deliberately short: every entry has to earn its place in a production robot cell.

## What gets in

A project is added only if it meets all of these:

1. **Open-source license** approved by the OSI. Copyleft is allowed, but the license note must say what it means for a closed-source cell.
2. **Maintained.** A release or commit to the default branch within the last 12 months.
3. **Runs on a supported long-term release** of ROS 2 (or is independent of ROS).
4. **Used in production.** You can point to a real cell, case study or vendor that uses it. Research prototypes go elsewhere.
5. **Fills a gap.** It covers a layer of the cell or a problem that existing entries do not.

## Categories

Every entry gets exactly one category in `data/projects.json`:

- **deployment**: only if the project's official documentation includes setup instructions for physical hardware (robots, sensors or I/O). Add the guide under `hardware_setup` with its URL. A demo that runs on simulated or mock hardware does not qualify.
- **simulation**: tools for testing the cell without physical hardware.
- **supporting**: everything else, used in both real and simulated cells.

## How to propose a change

1. Edit `data/projects.json`. Fill every field of the entry, including at least two `watch_out` items from real experience.
2. Run `python3 scripts/build.py` to regenerate `index.html`, `README.md`, `llms.txt`, `llms-full.txt` and `sitemap.xml`.
3. Open a pull request that explains which criteria the project meets, with links.

Corrections (versions, licenses, broken links, dead projects) are always welcome and need no justification beyond a source.

## Style

- Sentence case, plain language, no marketing claims.
- Describe what a project does in a cell, not what its website says about itself.
- Every factual claim about versions or support dates should be checkable from an official source.
