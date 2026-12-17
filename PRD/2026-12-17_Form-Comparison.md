# Two ways to edit the same form

**17 December 2026 · Awesome List Builder · Chromium**

**The reader got the same guide in all eight pairs. The difference showed up in the edit history.**

After reopening the ordinary edit, the Builder said **Edited by you** eight times. After the browser tool call it said **Agent proposal reviewed** eight times. In both cases automation supplied the initial text and an automated Expert step corrected it. The label records the submission path. A person could still have written some or all of the words.

## What the film can show

Let the ordinary agent succeed first. Give it a homepage and watch it fill in the evidence field. Replace that link with a setup guide, then apply. The reader gets the guide.

Repeat on the same sheet with WebMCP. Pause on the pending **builder_entry** proposal. The browser knows which operation the agent requested. The Expert edits the evidence. On Apply the same submit handler sees `agentInvoked`, the Builder returns the draft revision through `respondWith`, and the agent reads the corrected record. Show that last read. Reopen Project details and compare the two history labels. The receipt alone says which revision was saved. The read shows which link won.

For a form owner this is the concrete distinction. The vendor can expose a named operation, keep the validation and submit logic it already uses, and return a result to the caller. The Builder draws the proposal label and decides what to include in the response. Ordinary automation can also check the outcome through a separate read. The visible Expert insight control sits outside the tool’s parameters. Keep authorization checks on the operation itself.

## Controlled browser test

[Browser run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50067529862) · [Trial data](evidence/2026-12-17_forms.json) · [Protocol](2026-12-16_Awesome-List-Builder.md#controlled-form-comparison)

| Observation | Ordinary | Declarative |
| --- | ---: | ---: |
| Both proposed fields correct on first attempt | 8/8 | 8/8 |
| Draft unchanged while pending | 8/8 | 8/8 |
| Proposal label displayed | 0/8 | 8/8 |
| Correction saved on Apply | 8/8 | 8/8 |
| Caller received a matching submit receipt | 0/8 | 8/8 |
| Saved correction survived reopening | 8/8 | 8/8 |
| Correction and advice survived a second edit | 8/8 | 8/8 |
| Public JSON matched its pair and excluded private text | 8/8 | 8/8 |
| Median start to editable handoff | 16.5 ms | 27 ms |
| Median Apply to verified draft read | 50.5 ms | 48 ms |

Chromium 156.0.8078.4, Playwright 1.64.0. Four paired repetitions each for Gazebo and Franka ROS 2. Eight pairs exercise two tasks. Alternating order, fresh browser contexts, 1440 × 900, reduced motion, same nine-project draft, same hardware-guide choice, same source snapshot. Both use the real imperative `builder_sources` and `builder_draft` reads. The editor and the private/public split come from the shipped Builder. **Run example** prepares local data. The trial uses a local test origin and leaves the public edition alone.

1. Clear the sample recommendation and evidence, commit that setup, then verify both are blank. On each ordinary edit remove the active form’s tool attributes and parameter descriptions. Check tool discovery in both directions. Compare the editor controls, types, labels and constraints across each pair.
2. Supply the same recommendation and the project homepage as provisional evidence. The ordinary driver fills two controls by label. The declarative driver calls the browser’s `builder_entry` with those values plus unchanged project, section, status and URL. Both count as one proposal with zero model calls in this phase. Allow one attempt.
3. Verify both visible values and an unchanged stored draft. Playwright acts as the Expert, replacing the homepage with the specific guide, adding public advice and a private reason, and clicking Apply. Verify a single revision and read the saved fields independently.
4. Save, reload, reopen and propose a second edit to the description alone. Leave the evidence and both Expert fields out of the proposal. Verify those fields survived, apply, and read again. Inspect the ZIP review’s `site/list.json` for the nine entries, edited text, advice, guide and absence of the private marker. Compare the full JSON across the pair after dropping generated IDs and resolving section references to titles.

The two timing rows are medians in milliseconds on a hosted runner. The first starts after discovery and field choice. It includes the browser proposal marker wait on the declarative side. The second starts just before Apply and includes the receipt where available and a draft read. The timers exclude model inference and human deliberation. They measure these particular driver paths.

## Model field selection

[Qwen2.5 1.5B Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct/tree/989aa7980e4cf806f80c7fef2b1adb7bc71aa306) ran locally on the GitHub runner CPU. Each of the two projects received one fresh greedy turn per interface, with the same wording, 32 output tokens, no examples and no retries. The only changes within each pair were the field menu and corresponding field names. The model chose where two supplied values should go. The driver opened the editor, handled the unchanged fields, enacted the correction and checked the result.

The ordinary menu came from visible form labels and included the Expert’s advice. The tool menu contained parameter keys from the browser’s input schema, including private reason and revisit fields. We first tested those keys alone. A production agent may also use the full schema, descriptions and validation errors. This is a narrow test of how clearly the menus communicate intent.

| One turn per project | Ordinary | Declarative |
| --- | ---: | ---: |
| Correct fields and strict JSON, original menus | 2/2 | 0/2 |
| Correct fields when read by a person, original menus | 2/2 | 1/2 |
| Correct fields and strict JSON, matching help | 2/2 | 0/2 |
| Correct fields when read by a person, matching help | 2/2 | 0/2 |

[Original model run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50067377301) · The ordinary responses were valid JSON arrays containing `Recommendation` and `Evidence URL`. Both tool responses had Markdown fences. The strict parser rejected them before invocation. Inside the fences, the Franka answer selected `description` and `evidence`. The Gazebo answer selected `description` and `url`, risking a change to the project homepage. Formatting and field choice are separate problems. Counting the contents by hand changes no browser scores.

[Follow-up with identical help](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50067878756) · We supplied the same explanations for the two URL fields through ordinary HTML titles and declarative parameter descriptions. We read both back from the browser before passing them to the model. The ordinary choices stayed correct. Both tool responses now selected `url` and used Markdown fences. The hints failed to resolve the ambiguity on these prompts. [Repeating the original menus](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50068014071) reproduced all four original responses exactly. The repeat checks reproducibility and adds no new projects.

Two related tasks and one small model give us a design lead. Keep an explicit distinction between the canonical homepage and supporting evidence. Validate the proposed destinations before acting. A tool call that returns a receipt can still carry a poorly chosen value. Keep the person’s ability to change it.

## Reproduce

Run from the repository root with the locked dependencies and WebMCP-enabled Chromium. The [browser driver](../tests/forms.cjs) enables the Chromium flag. The first command sequence also prepares the two field menus for the optional model step. Use a scratch checkout for the generated JSON.

```sh
npm ci --ignore-scripts
npx --no-install playwright install --with-deps chromium
node tests/forms.cjs
```

For the optional [model probe](../tests/choose_fields.py), use the [manual comparison workflow](../.github/workflows/forms.yml). Enable **model**. Run once with **help_text** off and once with it on. The latter adds the extra help in the test browser only. The workflow pins the CPU library and Transformers. The Python script pins the weights. Each `CHOICE` line contains the raw model output. Each `TRIAL` records a browser outcome. Compare `SUMMARY` counts for both policies even when the workflow is green. Invalid model selections count as missed tasks and the driver blocks them before typing.

Two development attempts ([first](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50066899782), [second](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50067080350)) stopped at a missing PyTorch wheel after the browser checks. The model runs used PyTorch 2.9.1+cpu and Transformers 4.57.3. The original scoring script failed the job on rejected answers. The rerunnable version separates model misses from test infrastructure errors.

## Limits and next test

The [initial smoke test](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50066291321) started with the correct guide already saved. An old value could masquerade as a preserved correction. We tightened the starting state and added the second edit. Only the stricter run contributes to the browser table.

A participant study can now test whether people spot the pending change, correct it and know what was saved. Measure follow-up work for the form owner too. A broader agent trial should give both sides the same time and source access and let each agent discover the workflow, choose evidence, handle a changed source, recover from errors and verify its own result. Keep claims about enjoyment, conversion, support and editorial quality for those trials.
