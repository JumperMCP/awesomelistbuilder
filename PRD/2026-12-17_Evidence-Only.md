# One link, one writable field

**17 December 2026 · [Builder baseline](https://github.com/JumperMCP/awesomelistbuilder/tree/21950c54c1f3885302b924ada116e7b75acd6bd1) · [Previous results](2026-12-17_Agent-Usability-Results.md) · [Evidence](evidence/2026-12-17_evidence-only.json)**

## What can we show?

Keep the guided Builder demonstration moving. A maintainer chooses the hardware rule, corrects one link, applies the proposal and checks which page the reader gets. The working example, the native browser rehearsal and independent model evaluation each answer a different question. Label them separately. Keep autonomous publication and model comparisons out of the launch promise until tested.

**Showcase finish line.** Finish the existing demonstration once a prepared native edit preserves the maintainer's other work and a fresh reader can verify the corrected destination. Keep the five regression cases, cancellation, manual correction, undo and stale-state checks. Move further model ranking, provider integration and the broader usability study into the audit project. The first study still has open questions about end-to-end work and participant effort.

## Three different kinds of evidence

| Test | What made the choice | Result | What it establishes |
| --- | --- | --- | --- |
| Paired tool calls | Qwen2.5 Instruct 1.5B and 3B on CPU | 10/10 exact single-field proposals | Both models can transmit the supplied link under the restricted contract |
| Native WebMCP | Chromium with the feature enabled and a fixed test driver | 5/5 saved, reopened and verified in the reader | Each exact payload works in the isolated experiment |
| ChatGPT cloud browser | This session's agent using the hosted UI | 5/5 edited and verified through ordinary controls | An informed browser agent could complete the visible task |
| Independent frontier tool calls | Fresh context with both schemas | Pending | The effect of model capability remains open |

### What a model sees

The open entry already identifies the record. A reader wants to know how a Brooklyn studio handles walk-ins. The existing form can accept eight arguments, including `reason` and `revisit`. The experimental form accepts one.

```json
{"evidence":"https://www.greenpointtattoo.com/faqs"}
```

The application binds this proposal to the selected item and revision. The person can edit the link, cancel or apply. The write path checks its target and the submitted field set and assigns just the HTTPS evidence value. All other content comes from the saved entry. The test keeps the original field name, descriptions and tool name for the link. It removes the review-date suggestion, makes evidence required and drops the instruction to include the name. These changes travel together. The experiment measures their combined effect.

### Matched local-model results

| Model | Wide entry | Wide with explicit URL names | Evidence only | Private-field attempts, wide → narrow |
| --- | ---: | ---: | ---: | ---: |
| Qwen2.5 1.5B Instruct | 0/5 | 4/5 | **5/5** | 0 → 0 |
| Qwen2.5 3B Instruct | 2/5 | 1/5 | **5/5** | 3 → 0 |

Five identical entries per condition. The first two columns reuse the [frozen earlier calls](evidence/2026-12-17_audit.json). Four of the seven earlier 3B private-field attempts occurred in the alias condition. Each trial has one fresh greedy turn with the same supplied page, existing record and model revision. The new column uses the [one-field task](../tests/audit/narrow.py) and [recorded model run](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50113809916). The narrow scorer requires a single parsed call to the expected tool, the exact URL and no additional keys. Every new response contained just the evidence key. OpenCV's `/dc/dbb/` path was intact.

The 1.5B failures on the original form included homepage replacements. The 3B model originally selected the right destination on all five examples yet also supplied private fields in three. Changing the writable surface removed both failure patterns here. Two models in one family and five familiar tasks cannot establish a scaling law. All URLs were provided. Source discovery, source quality and knowing when to ask for help remain separate questions.

### What the browser actually saved

**One correct URL cost two saved details.** On Greenpoint Tattoo Co, we replayed a proposal with the right FAQ link and two empty private arguments, `reason` and `revisit`, against the ordinary wide WebMCP editor. The details dialog was closed. Before Apply the saved draft was intact. After Apply the browser returned success. The FAQ opened correctly, but the synthetic private note and reminder were both gone after saving and reopening. The earlier model scorer filtered these calls before execution. This [controlled replay in Chromium 156](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50115104002) tests what happens if a person accepts one. It demonstrates data loss in a test draft, with no evidence of public disclosure.

**Builder first.** Protect existing private details during native proposals and preserve explicit manual corrections. Check the fix against this same replay before shipping. Keep the guided example and manual editing available. Reserve the one-field tool for the experiment until a product workflow needs it.

The [test-only editor](../tests/audit/narrow.cjs) changes the served module in memory on an intercepted origin. It uses the Builder's native declarative form, draft and publication code. Chromium's tool description and generated schema must equal the model condition. Both models returned identical argument objects for each entry, so the native test checks the five distinct payloads once each with known inputs. The model job and browser job run separately.

On each record the harness compares the entire item collection before and after Apply, then checks the original private reason and reminder after reload. It checks the project name and Evidence anchors separately and inspects the reviewed public JSON. On Gazebo it additionally tries an extra named control, a stale revision and a mismatched entry, verifies cancellation, corrects the proposal and undoes it. Test-only state access lets the harness detect alterations to adjacent records. The application served from GitHub Pages retains its original code.

### What ChatGPT's browser did

On the [hosted Builder](https://jumpermcp.github.io/awesomelistbuilder/), the browser's WebMCP discovery returned zero tools before and after opening the entry editor. X-Ray displayed **Browser registration unavailable** and disabled **Run native**. This describes the tested session. Browser availability can vary.

I used visible controls to initialize empty evidence and a synthetic private note, then entered the five supplied links. After Apply I reopened each row, checked all nine control values, and verified both named links in Preview. One setup step required reopening Electric Lotus before entering its initial recommendation. The agent had the answers, could inspect the page repeatedly and could recover. The UI check has no blind scoring, fresh model session, native invocation or fixed one-turn budget. Keep it outside the local-model table.

## Reproduce

Run `python tests/audit/score_narrow.py` to check the archived results offline. The [manual workflow](../.github/workflows/evidence.yml) runs both browser controls and verifies the evidence. Enable **models** to rerun the model trials. Compare the resulting logs before updating any frozen evidence. Export the ten independent full and restricted inputs with `python tests/audit/narrow.py --cases`. A future frontier run should get the same state and supplied URL, one fresh context per trial, the same two tool definitions and independent scoring of first arguments before the browser driver touches them. Preserve refusals, malformed calls, unauthorized fields and any recovery attempts separately.
