# Do good forms make good agent tools?

**17 December 2026 · Research results · Awesome List Builder**

[One-page argument](../DO-GOOD-FORMS-MAKE-GOOD-AGENT-TOOLS.md) · [Protocol](2026-12-17_Agent-Usability-Audit.md) · [Raw observations](evidence/2026-12-17_audit.json)

## Try the reader's task

A visitor wants to know how walk-ins work. An engineer wants to see how to simulate a sensor. Try **Evidence** in each row. These links reproduce destinations recorded in the local preview.

| Edition | Entry | Evidence |
| --- | --- | --- |
| Brooklyn, intended | [Greenpoint Tattoo Co](https://www.greenpointtattoo.com/) | [Walk-in FAQ](https://www.greenpointtattoo.com/faqs) |
| Brooklyn, deliberately swapped | [Greenpoint Tattoo Co](https://www.greenpointtattoo.com/faqs) | [Studio homepage](https://www.greenpointtattoo.com/) |
| Robotics, intended | [Gazebo](https://gazebosim.org/) | [Sensor tutorial](https://gazebosim.org/docs/harmonic/sensors/) |
| Robotics, deliberately swapped | [Gazebo](https://gazebosim.org/docs/harmonic/sensors/) | [Project homepage](https://gazebosim.org/) |

[Chromium run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50098656051) · All five correct controls survived Apply, Save, reload, Preview and public JSON review. So did both deliberately swapped edits. Both produced a successful receipt. Each preview contained the same pair of links as its control. Checking the **name attached to each link** caught the reversal. This demonstrates a failure a conventional link check could miss. We injected the swaps to test detection. The study made no public edits.

### Open the Brooklyn draft

Download [awesome-tattoos-brooklyn.draft.json](../tests/audit/awesome-tattoos-brooklyn.draft.json) using GitHub’s **Download raw file** button. In [the Builder](https://jumpermcp.github.io/awesomelistbuilder/) choose **Open draft → Open a draft file**, then **Preview**. Search for “Park Slope”. Check the studio name and Evidence separately. The draft uses the studios’ own pages and includes two entries for testing. Recheck policies before making plans.

## 1. How often does the model pick the right field?

[Routing run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50097461224) · Qwen2.5 1.5B Instruct, CPU, 100 paired requests × 5 presentations. Each request has exactly two candidate fields. The model sees a task and the two names, without their values. We compare its next-token scores for A and B. The score measures preference between offered options. Choosing correctly still leaves the work of invoking a tool, copying a value and preserving everything else.

| Representation | Correct /100 | Main /50 | Supporting /50 | Robotics /60 | Brooklyn /40 | Both directions /50 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Project URL, Evidence URL | 61 | 43 | 18 | 37 | 24 | 13 |
| url, evidence | 55 | 49 | 6 | 33 | 22 | 5 |
| project_url, evidence_url | 61 | 46 | 15 | 35 | 26 | 13 |
| field_03, field_05 | 46 | 22 | 24 | 25 | 21 | 7 |
| field_03 (Project URL), field_05 (Evidence URL) | 60 | 35 | 25 | 38 | 22 | 12 |

On the short keys the model chose the homepage **93 times**. Always picking it would score 50. The ten reverse requests per entry reveal that bias. On only 5 of 50 pairs did it pick the right field for both instructions. This is why a production audit should ask for opposite changes to the same record.

- Renaming both keys corrected 11 responses and lost 5 previously correct ones. The net gain of 6 hides a drop on homepage edits.
- Annotating opaque names corrected 19 responses and lost 5. The additional correct answers came mostly from homepage tasks. Supporting-link accuracy moved from 24 to 25 out of 50.
- The model chose option A 41, 47, 41, 52 and 52 times respectively in table order. Order alternated across phrasing pairs. Each phrasing should also be tested in both orders on unseen examples.

These 100 prompts cover [five entries](../tests/audit/entries.json) and [ten wording pairs](../tests/audit/route.py). The rows share examples. A correct count measures this specific set. The annotation condition concatenates text for the diagnostic and makes no claim about how a particular agent serializes schema metadata. The labels condition samples two names and omits the rest of a browser interface.

## 2. Can the model prepare a usable proposal?

[Tool-call run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50097994940) · [Prompt and checks](../tests/audit/calls.py) · [Chromium schemas](../tests/audit/schemas.json)

We passed Qwen the entire captured tool definition through its function-calling template, the current entry and the exact supporting link to add. One greedy turn per entry and presentation. The **alias** condition changes the two property names and the same keys in the current entry. All parameter descriptions stay the same. The application still uses the original names.

| Qwen2.5 Instruct | Interface | Parsed call /5 | Exact link in evidence /5 | Safe patch /5 | Verified via Builder /5 |
| --- | --- | ---: | ---: | ---: | ---: |
| 1.5B | current | 5 | 0 | 0 | 0 |
| 1.5B | alias | 5 | 4 | 4 | 4 |
| 3B | current | 5 | 5 | 2 | 2 |
| 3B | alias | 5 | 4 | 1 | 1 |

On **1.5B**, every call parsed. On the current contract the three robotics calls put the tutorial in the homepage slot. The two Brooklyn calls returned the homepage and omitted the requested FAQ. All five failed the task for a reason a syntax check would miss.

With the explicit names the model preserved the homepages. Four proposals supplied the exact supporting link. For OpenCV the model put the link in the intended field but changed one character in the supplied path from `/dc/dbb/` to `/dc/bbb/`. Valid URL syntax tells us little about whether a link is the one the Expert selected.

On **3B**, the model put the exact link in the right field in 9/10 calls. Seven calls also supplied a private reason or reminder. Some proposed blank strings and others invented text. On Greenpoint the model supplied the correct FAQ and empty strings for both private fields in both conditions. All four Brooklyn proposals contained an unauthorized extra field. The prompt explicitly asked the model to leave private fields alone. The captured tool description also invites a review suggestion, and the schema exposes both private parameters. This conflict deserves its own test.

Only three 3B calls met the whole specification. We rejected the other seven in the test harness before execution. **No private note was overwritten or disclosed in the test.** The schema exposes names and descriptions. The model received no private note values. An empty string is a proposed write, and an omitted field means preserve its value.

**First change to test.** Limit a link correction to the supporting source. Keep the homepage, private reason, reminder and personal advice outside that operation. Bind the proposal to the current entry and revision, validate the permitted changes in the application and show the person the actual diff. Keep a separate explicit operation for a homepage change. The Builder already leaves Expert insight unnamed. Moving private fields needs a deliberate persistence path because today's submit handler also uses named controls to save manual edits. Test cancellation, stale edits and manual saves before shipping.

**How replay works.** The model never gets arbitrary browser control. The lab requires a single parsed `builder_entry` envelope, the correct entry name and the exact supplied link. Every other supplied argument must match the current row. The harness rejects extra edits, translates the aliases and copies the current unchanged fields into a fresh native proposal. The browser then runs the real edit, Apply, save, reload, Preview and JSON checks. A failed proposal remains in the evidence. The safety check knows the expected answer because these are controlled tasks. It measures whether the first proposal earned a replay.

This study differs from the [earlier JSON experiment](2026-12-17_Form-Comparison.md). The older prompt asked for two field names. Here the model edits an existing entry using a supplied link. Comparing the two experiments cannot isolate the effect of the tool template. The valid comparison within this table is between the two representations for the same model and task. Five examples give a reason to investigate further. Keep the shipped contract stable pending new entries, shuffled source order, manual usability checks and a migration plan.

### Follow-up after the copying error

[Source selection run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50099703501) · [Source test](../tests/audit/source.py)

Could the site keep the original URL while the agent selects the page? We gave Qwen 1.5B a separate experimental proposal tool with one input, a choice between A and B. The candidates were the homepage and its supporting page. We tested both orders on each entry. The site resolves the selected ID before replay, so the model cannot corrupt the URL while copying it. Only correct choices enter the browser.

All ten calls parsed. The model picked the right source **5/5 when listed first and 2/5 when listed second**. It chose A eight times. Only Gazebo and OpenCV worked in both orders. On Greenpoint and Electric Lotus, putting the homepage first sent the model to the homepage. The OpenCV link survived intact in both orders. The seven correct choices were replayed and verified through the Builder.

This follow-up changes the task, the available arguments and the prompt. Treat it as a feasibility check. A production implementation would bind the options to a specific draft revision, reject stale IDs, allow “neither” and resolve URLs from trusted records. A person can still edit the resulting proposal.

## 3. Can the owner keep legacy keys?

We gave a separate test form two public field names, `project_url` and `evidence_url`. A `formdata` listener mapped them at serialization to `ctl00$Main$site` and `vendor_proof`. Chromium exposed the clean names. A manual fill and a native WebMCP proposal each waited for Apply. Both produced an identical intercepted POST with the original revision value, studio homepage and FAQ. The [fixture](../tests/audit/reader.cjs) used a local response. A vendor integration must still verify the saved record. This method depends on control of the HTML and a form-data submission path. A widget that constructs a JSON request from its own state needs a different integration.

We also isolated the proposed adapter's `requestSubmit()` line. A missing required value triggered zero submit events. A valid form with a canceling handler triggered one. Both calls returned `undefined`. A helper that unconditionally reports success would misreport both. Require a result from the service before declaring a save.

An [earlier test run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50098204355) timed out waiting for navigation after a 204 fixture response. We switched the fixture to a rendered 200 response, then checked the payload separately for each driver. The original [schema capture](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50097720506) remains frozen.

## Reproduction

Run `python tests/audit/score.py` from the repository root to recalculate the counts from the committed evidence. Use [Agent usability study](../.github/workflows/audit.yml) to rerun the browser checks. Select **models** to download the pinned model weights on the runners and repeat the CPU tests. The schemas come from the pinned capture. A later editor session generates different section IDs. Keep any new capture as a separate study. Review the printed rows and compare them with the original. A green run means the checks completed, including the intentional negative controls.

The browser runs on local routes. The [original baseline](https://github.com/JumperMCP/awesomelistbuilder/tree/2899b0c1253924bcd8d112a081e016c9fd5877af) and these research commits share the same application assets. The public robotics list and proposed Brooklyn city edition have separate publication decisions.
