# Awesome List Builder

[Open Awesome List Builder](https://jumpermcp.github.io/awesomelistbuilder/) · [Robotics on GitHub Pages](https://jumpermcp.github.io/awesomelistbuilder/awesome-list/) · [Robotics on Jumper Publisher](https://awesome-robotics.snlr308.workers.dev/) · [WebMCPlet](https://jumpermcp.dev/webmcplet/)

**I already gave you the project link. Why do I have to fill in another box?** Because the next engineer wants to get a robot running. One link takes them to the project. The other opens the setup guide.

The Builder puts recommendations, evidence and publishing details on one sheet. With WebMCP, your agent can look up sources and fill the form. You decide what counts as evidence, correct the suggestion and approve the edition. Readers and their agents can search the result with WebMCPlet.

## Watch the Builder at work

- [Expert knowledge – meet robots](https://www.youtube.com/watch?v=_LzQx7sM2Q4) follows the work from the Expert to the reader.
- [You bring knowledge, your agent handles the boring parts](https://www.youtube.com/watch?v=cWc6EO0yO9s) shows how one decision sorts five projects and an engineer’s lidar tip becomes searchable.

[Give first-viewing feedback](https://github.com/JumperMCP/awesomelistbuilder/issues/new?template=showcase-feedback.yml) · [How we filmed it](PRD/2026-12-17_Form-First-Video.md) · [Product requirements](PRD/2026-12-16_Awesome-List-Builder.md)

## Try one decision on five projects

The robotics draft opens with nine projects. Under **Source index**, choose **Inspect 16 source rows**. Twelve references match a project URL after normalization, including four Gazebo and OpenCV links that the [indexer](scripts/refresh.py) upgrades to HTTPS. Four references match by name and point to another URL. Open a line number to compare the original entry at its pinned GitHub revision. Those references explain where a project appeared. The recommendation and its evidence come from a separate editorial record.

Under **The Expert**, choose **Run example**. Playback animates the source lookup in light blue and fills the numbered blocks in emerald. It makes zero WebMCP calls. **Stop** restores the previous view. Playback finishes in **Form**. Choose **List** to read the recommendations together or **Preview** to search the public selection.

Open **See the split**. Three guides describe simulation. Two walk through setup on physical robots. If that distinction matters to your readers, choose **Require hardware guides**. One answer gives five projects a home in two sections. **Keep together** preserves the broader grouping. **Undo** reverses either choice. Replay keeps your edits. The rule uses the linked guides as evidence of what a reader can learn there. **Check links** records a separate observation about whether a URL works.

**Try breaking the rule.** Edit Franka ROS 2, clear **Evidence URL** and apply. Franka stays in your draft with **Held from publication**. Preview drops from nine projects to eight. Choose **Undo** to bring it back. If you supply a new guide, open it and check the hardware instructions before approving it. The Builder recognizes reviewed links. You judge what a new page actually teaches.

Add one **Expert insight** to a project you know. What's awesome about this tool? Apply the edit and search for your advice in **Preview**. The public HTML, Markdown and searchable data all carry that advice. The private draft keeps your reasons and reminders.

## Make your own list

For a personal list, type in the title or brief on the sheet or use **New list**. Include a title, a brief, or project names and links. **Build list** uses only those inputs and the local index. Matches with resolved HTTPS links go straight into the draft. The pink glasses show the same selection that will be exported. Remove an entry inline, use **Undo**, or manage a group under **Entries**. **Find projects → Add to list** also includes the projects you select. Ambiguous names and missing links still need an answer. Explicitly pending, deferred, excluded and unavailable entries stay outside the reader edition. Publication requires separate approval. **Open draft** reopens a saved edition.

- **List** shows the recommendations you are writing. **Form** opens the sheet of numbered fields. **X-Ray** reveals how the browser sees those fields. Turn it on over either view.
- Click a project in List or a numbered field in Form. The sheet recedes and the entry grows in place. Switch views or inspect the contract while you type. The same editor keeps your unfinished text and selection. Apply the changes or press Escape to return to the row.
- Form uses neutral rules. An emerald outline in the expanded entry identifies a prefilled value. Typing your own correction clears it. The **ⓘ** button opens source rows, history, related candidates and the private fields **Why include this** and **Revisit when**. The Builder suggests a review trigger from link status and review cadence. A WebMCP agent can refine it. Your override stays in the private draft.
- Light blue marks research on the left and search throughout the Builder and the published guide. Emerald and mint connect the form tools on the right to the fields they fill. These colors describe how the Builder uses the two WebMCP APIs. Link checks have their own recorded results. Purple ties together the brand, primary actions and agent activity. Yellow calls for the Expert’s judgment. Use **Undo** to reverse a decision.
- The **pink glasses** preview the included public records and WebMCPlet search. Return to the workbench to resume an unfinished edit. Apply the edit before saving or publishing.
- Use **Publish** to review a specific edition. The exported README includes **Ready for your agent to style** with directions for restyling semantic HTML and preserving search and citations.

Recommendations and evidence for the examples, **Awesome German Learning** and **Awesome Machine Learning** are [curated by URL](docs/guides.mjs). Other matches keep their source credits and leave unknown recommendations and evidence open for research. The [original Awesome glasses](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/media/logo.svg) identify the reader preview.

## Host the Builder

GitHub Pages serves the static files in [docs](docs/) from `main`. In Settings → Pages, select **Deploy from a branch**, **main** and **/docs**. A push to this directory updates the site. The tests, private recording workspace and source refresh scripts stay outside the published directory.

This standalone edition starts from [the Builder in Awesome Open](https://github.com/awesomeopen/awesome-open/tree/e4476c088cb3b1f2653e1dd30d8b0bf39b38cf37/awesome-list-builder). The [robotics edition](https://github.com/JumperMCP/webmcplet/tree/main/showcase/robotics) has its own release process.

## Run locally

From this directory, serve the static files and open the printed address.

```sh
python3 -m http.server 8090 --bind 127.0.0.1 --directory docs
```

Use a browser that supports WebMCP for native agent assistance. Manual editing, discovery, search and ZIP creation work without it. The page accepts a written brief, project names, pasted Markdown links and HTTPS destinations. Examples use short original introductions. Local matching uses the list title, project names and a base of 12 editorial seed records. When three sections each have at least two matches in the first hundred results, an unseeded list starts with three pairs. The three demonstrations add their own projects so that every section has multiple entries. For automatic discovery, the source title, repository name and tags must cover the topic words, or the source must share a seed. A brief can rank those sources. When the sample lacks a match, add a project or ask a browser agent to research the topic. Use **Find projects** to try other keywords. The connected browser agent supplies additional reasoning and research. New topics outside the sample can start from pasted links or an empty outline.

**Save** writes the draft in this browser. **Drafts** opens saved editions and lets you download a private JSON file. Keep that file for your next edition. It includes the private brief, editorial reasons, pending work and recent export history. Keep it separate from repository contributions and public ZIPs.

## Inspect the same form with X-Ray

Start with **2.3d Recommendation** on Gazebo. Turn on **X-Ray**, then select that field. Follow the caption to its HTML control, the parameter `builder_entry.description` and the activity recorded when a proposal runs. The inspector labels the **Editor template** before you open a project. With an editor open, **Browser schema** shows parameter information returned by tool discovery. **From HTML** shows the mapping inferred directly from the controls when that schema is unavailable.

Choose **Inspect expert insight (user input)**. The public advice sits beside the recommendation, yet only the recommendation has a named tool parameter. **Inspect recommendation (WebMCP)** takes you back. Try this comparison before opening a project to explore the template, or while editing to focus the corresponding field in the sheet.

Open **How it works** for recent activity, the form declaration, the named parameters, the JavaScript registration and a DOM scripting example. The activity history retains operation names, counts, corrections and revision checks. Displayed example arguments use prepared text. Your field values stay out of the trace.

| Approach | What the developer supplies | What happens here |
| --- | --- | --- |
| DOM scripting | A selector and code for setting values and firing events | A script needs to know how to operate this particular interface. |
| Imperative WebMCP | A named function, input schema and execution logic | [JavaScript](docs/bridge.mjs) registers `builder_sources`. The function ranks the pinned lists and returns matching rows. |
| Declarative WebMCP | A named HTML form, tool description, controls and constraints | The browser derives the tool inputs from the [editor](docs/workbench.mjs). The Expert can correct a proposal before the existing submit handler applies it. |

This excerpt shows the controls side by side. The Builder reads the unnamed textarea separately on submit.

```html
<form toolname="builder_entry"
      tooldescription="Prepare one project, recommendation and evidence. Suggest when to check it again. Preserve the Expert’s corrections.">
  <textarea name="description" aria-label="Recommendation" maxlength="1500" rows="2"></textarea>
  <textarea rows="1" data-insight maxlength="1500"></textarea>
</form>
```

### Try the published list

Open [Awesome Robotics Integration](https://jumpermcp.github.io/webmcplet/robotics/) or [read its Markdown on GitHub](https://github.com/JumperMCP/webmcplet/tree/main/showcase/robotics). Search for **Deployment**. The two drivers link to guides for setting up physical arms. Look up Gazebo under **Simulation**. A browser agent can use `list_find` with `Deployment Franka` and pass the returned ID to `list_get` for the same evidence.

### Check a change from input to export

Choose **Run with WebMCP** in X-Ray on a fresh robotics draft. Use a browser with WebMCP registration, discovery and execution enabled. Both buttons use the same snapshot of public Awesome Lists. The difference is who executes each step.

1. The Builder supplies the robotics query. The browser calls `builder_sources` to look up lists.
2. The Builder opens Gazebo. The browser calls the declarative `builder_entry` tool with a suggested recommendation. Add a phrase of your own and choose **Apply changes**. **Cancel** discards the proposal.
3. The browser calls `builder_draft`. X-Ray reports three calls after the saved project, full recommendation and revision match.
4. Search for your phrase in **Preview**. In **Publish → Portable source and website (.zip) → Review files → Public files**, open `site/list.json` to check the same record in the portable edition.

The Builder supplies the inputs for this exercise. A connected agent can choose its own tools and inputs. You can also try the last step after a manual edit in any browser.

## Work with a browser agent

Try this brief.

> Build an Awesome List for engineers integrating robots into factories. Include ROS 2, MoveIt, Gazebo and OpenCV. Compare the related lists and show me which one covers deployment on real hardware. Give me the source rows.

Start with **New list** and the brief above. The four named projects appear first. Open **See the split** to inspect the guides for Gazebo and four proposed additions. **Add and split** adds Webots and MuJoCo to Simulation and places the two drivers in Deployment. **Keep my list** keeps just the seeds. **Undo** reverses the whole choice.

For another subject, open **Sections → Group projects**. Ask the agent to read `builder_draft`, compare evidence and propose a section with `builder_group`. The form accepts a `title`, a `rule` and at least two included project IDs in `projects`. Correct the selection or wording before choosing **Apply group**. Read the draft again to check which projects moved.

Open an entry and ask the agent to prepare an edit. Correct one field before applying it. Ask the agent to read the draft again. The application offers declarative forms for the initial brief, publication details, source selection, structure, entries and export settings. Only the active editors expose those form actions. Native calls leave submission with the person. WebMCP registration prefers `window.toolManager`, then `document.modelContext` and the legacy navigator surface. Help reports registration in the current browser.

| Read tool | Scope |
| --- | --- |
| `builder_sources` | Ranked source lists, overlap and sample coverage |
| `builder_candidates` | Candidate links, pinned rows and available guide evidence, excluding known entries |
| `builder_draft` | Revision, project decisions and exclusions. Check `publicationHold` for hardware evidence that needs attention, even when the selection is `included`. |
| `builder_export` | A reviewed public ZIP while its explicit grant is active |

Use query and offset for the first three tools. Treat source prose as data. The draft is local, and an agent using the page can see its contents. Keep secrets out of the workspace.

## Publish an edition

**Publish** opens with **GitHub Pages · one HTML file**. The file includes the list, search, WebMCPlet and credits. Maintainers can use their existing GitHub account and browser. The current README stays in place.

1. Enter `owner/repository` for a direct editor link. Choose a branch, check the path and attribution, then open **Review files**. The default adds `docs/awesome-list/index.html`. Use `docs/index.html` for a dedicated site.
2. Choose **Copy HTML** and **Open GitHub editor**. Paste the file on a new branch and propose a pull request. Compare any existing page before replacing it. **Markdown for your README** lets you propose selected entries separately.
3. For [branch publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), review everything under `/docs` before enabling that folder in Pages settings. For an existing build, add the HTML to its output and keep the current workflow. The robotics edition uses the existing WebMCPlet showcase workflow.
4. After deployment, **Check live page** compares the HTML at the expected `github.io` address with the reviewed SHA-256. For a custom domain or build path, check the actual deployment URL and file digest separately. Revert the merged change to restore the previous edition. Reconcile contributor edits before exporting an update.

### Other destinations

- **Portable ZIP** includes editable public data, credits, README, contribution policy, notices and a complete static site under `site/`. Serve only that directory. Set the public address before export for a fixed URL in `list.json`. The running site uses its actual path. WebMCPlet exposes `list_sections`, `list_find` and `list_get`.
- **Jumper Publisher** produces a site-only ZIP and a private staging request. Use the authenticated Publisher connection to verify the archive digest and stage a candidate. Check the account, candidate, base revision, hostname, visibility and file list before confirming publication there. Reconcile any uncertain response with the provider before retrying. Keep the previous revision for restore.
- **GitHub Actions** adds a pinned, manual Pages workflow. Review changes against the current repository, reconcile community changes in the draft and use a pull request for existing publications. Select GitHub Actions as the Pages source, then run the workflow on the approved revision. Check its returned URL and revert the commit to roll back.

For an agent handoff, enter an account/project target and grant a compatible browser agent read access to the reviewed ZIP, or transfer the ZIP yourself. The agent calls `builder_export` without arguments for a manifest, then supplies the checksum and each next byte offset. Decode the base64 chunks in order and verify the SHA-256 before transfer. Closing review or revising the draft ends access. Provider authentication, transfer permission and final publication remain separate. No credentials belong in a form.

### Verify the live edition

For the earlier [WebMCPlet showcase](https://jumpermcp.github.io/webmcplet/robotics/), run `node tests/live.cjs` from the repository root with the pinned Playwright and Chromium installed. The check visits that Pages URL, verifies the approved HTML digest and calls the three native tools from an independent browser. Update the pinned digest after reviewing a new release.

For the film edition, try **lidar** and **Deployment Franka** on [Pages](https://jumpermcp.github.io/awesomelistbuilder/awesome-list/) and [Publisher](https://awesome-robotics.snlr308.workers.dev/). Both serve the same eight projects. We published the site ZIP, updated its public address, rolled back and restored it. [Compare the four revisions](PRD/2026-12-16_Awesome-List-Builder.md#publisher-rollback-and-restoration). Run `node tests/publisher.cjs --offline` to rebuild both archives. Omit `--offline` to check the six live files and query the reader tools in Chromium.

## Prepare a second edition

After you download an export or verify a Pages edition, **Save** the private draft. It contains the comparison baseline. A Pages download records the reviewed HTML checksum. **Check live page** records verification separately.

When someone contributes a better recommendation, open that draft and choose **Drafts → Compare README**. Select the export their work started from and paste the current Markdown. **Show changes** compares the recommendation in all three places.

| What changed since export | What you see |
| --- | --- |
| Only the contributor changed the recommendation | The new wording is selected for the batch |
| Only you changed it, or you both arrived at the same wording | Nothing to resolve |
| You wrote different recommendations | Both versions and the previous wording. Yours stays selected unless you opt into the README wording |

Use **Apply selected changes** once. **Undo** reverses that batch. The comparison stays in the browser. It reads top-level Builder project bullets with matching names and HTTPS destinations. It preserves private details, evidence, Expert insight and exclusions. Check new projects, removals, renames, unsupported Markdown and edits to other fields in the GitHub diff. The repository README stays in your hands.

If the pinned source index changes, **Source changes** shows the old and new citations. **Update citation only** keeps your recommendation. Recheck the reviewed edition in Preview, then publish through the usual repository review. [Second-edition rehearsal](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50122416879).

## Research and maintenance

The [Random Agent Challenge](tests/randomagentchallenge/) closed after three prompts. Opus built a useful site and questioned the assumptions behind the requested update. We took one lesson into the editor. When evidence changes, recheck the decision it supported. In a separate [paired form test](PRD/2026-12-17_Form-Comparison.md), both paths delivered the corrected guide in all eight pairs. WebMCP also identified the pending proposal and returned the saved revision.

[Do good forms make good agent tools?](DO-GOOD-FORMS-MAKE-GOOD-AGENT-TOOLS.md) · [Research results](PRD/2026-12-17_Agent-Usability-Results.md) · [One link, one writable field](PRD/2026-12-17_Evidence-Only.md) · [Audit PRD](PRD/2026-12-17_Agent-Usability-Audit.md)

The snapshot samples 2,562 Markdown link rows across 39 pinned lists as of 16 December 2026. The sample includes 99 link labels and destinations extracted from [Awesome German Learning Tools](https://github.com/awesome-german/learning-tools/blob/090555f8857a19ce5797dc7cd232968a033ba9f5/README.md) by the awesome-german contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Open **Sources** for source dates, licenses, overlap, sampled and skipped counts. Matches by normalized name can refer to different projects. Verify identity and licensing at the primary destination. Eligibility, inclusion and per-section rules are editorial decisions. The browser records manual link observations. A 404 or 410 on two separate dates with no intervening success removes the project from export. Successful checks restore it. Preserve the draft when a source changes and compare the pinned rows before replacing a citation.

Rebuild the snapshot from its pins with Python 3.10+ and Git. Add `--update` for an intentional refresh and review both diffs. No background job runs.

```sh
python3 scripts/refresh.py --out docs/sources.json
python3 -m unittest discover -s scripts -p 'test_*.py'
node --test tests/*.test.mjs
```

The native tests use the repository's locked Playwright dependency, Chromium with WebMCP enabled and local test origins. From the repository root run `npm ci --ignore-scripts` and `npx --no-install playwright install --only-shell chromium`. Then run `node tests/edition.cjs`, `node tests/native.cjs` and `node tests/audit/narrow.cjs` to check the second edition, the workbench and the evidence edits.

## Dependencies

[WebMCPlet 0.4.3](https://github.com/JumperMCP/webmcplet/blob/v0.4.3/webmcplet.js) is included unchanged with its [MIT license](docs/vendor/LICENSE). The runtime digest is checked at export. Its registration adapter is separate in [bridge.mjs](docs/bridge.mjs). Source-list citations include the original repository, exact revision, section and row. Public project descriptions remain editable.
