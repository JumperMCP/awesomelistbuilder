# Do good forms make good agent tools?

**Research PRD · 17 December 2026 · Jumper MCP**

[Argument in brief](../DO-GOOD-FORMS-MAKE-GOOD-AGENT-TOOLS.md) · [Results](2026-12-17_Agent-Usability-Results.md) · [Original comparison](2026-12-17_Form-Comparison.md) · [Builder requirements](2026-12-16_Awesome-List-Builder.md)

## The reader is the judge

“Can I walk in?” A Brooklyn studio's name should open its homepage. Evidence should take the reader directly to the studio's answer. In Robotics, the project name opens Gazebo and the evidence should show an engineer how to simulate a sensor. A page can have two working links, a valid submission and a saved revision while sending both readers to the wrong place.

**Hypothesis.** Clear labels and explicit parameter names help an agent put the right information in the right place. A browser tool can also make a proposal recognizable and return a revision. Measure each effect independently. An even result, a regression or a win for ordinary forms is useful.

Freeze the [shipped Builder](https://github.com/JumperMCP/awesomelistbuilder/tree/2899b0c1253924bcd8d112a081e016c9fd5877af) and the [original model results](evidence/2026-12-17_forms.json). Keep the live contract, Pages content, source index, publishing workflow and existing robotics edition intact. All changes to identifiers belong in test representations. The Builder remains the first audit subject.

## A job a maintainer recognizes

1. Open a saved entry and add the page that supports a recommendation. Keep the homepage, section, status, public Expert insight and private note intact. In the reverse task, change the main destination and leave the reference alone.
2. Show the proposal and verify the draft is unchanged until Apply. Let the Expert fix a mistake or cancel. Require a matching revision on save and read the actual values back. A person makes the editorial decision. Automation handles replay in the lab.
3. Reopen the draft. Locate the **named** links in Preview. Inspect the same destinations in the reviewed public JSON. Look for private text and edits to unrelated records. Record missing or wrong destinations even if the browser accepted the edit.
4. For a field trial give a fresh reader a question. Record which link they follow first, whether it answers the question and how often they have to return. A later trial can measure actual publication and WebMCPlet retrieval with an approved staging site.

## First study

| Question | Control and intervention | Score |
| --- | --- | --- |
| Which field would the model change? | 100 paired requests across human labels, short keys, explicit URL names, opaque identifiers and opaque identifiers annotated with the human labels | Correct first choice, split by destination, phrasing and project |
| Can it propose an edit? | Use Qwen's tool template with the captured Chromium schema. Swap only the two URL keys and their references in the current values. Keep the sample fixed. | Parseable call, correct tool and required name, exact supporting link, preserved values and no extra edits |
| Would a reader notice? | Replay eligible proposals in the real Builder. Separately inject a deliberate link swap. | Named anchor destinations, saved readback, public fields, private exclusion |
| Is the vendor's submission claim true? | Block validation, cancel a valid submit, and inspect a separately intercepted request carrying legacy keys. | Distinct counts for validation, submit event, serialized payload, server acceptance and record readback |

The [routing tasks](../tests/audit/route.py) use five entries, ten phrasing pairs and two directions. The 100 requests share five underlying records. A paired request appears in every condition. The A/B test isolates field choice by comparing the next-token scores for two offered options. It withholds URL values. Its human labels are strings drawn from the form. It measures a much narrower ability than navigating a page. Report preference for the first position. Counterbalance within entries and repeat with the exact order reversed before inferring a naming effect.

The [call study](../tests/audit/calls.py) uses the [actual captured schemas](../tests/audit/schemas.json), complete descriptions, types, enumerations and the existing row. Ask for a supporting URL only. Retain raw outputs, source revision, model revision, token counts, treatment order and the reason for every rejected attempt. Distinguish a malformed envelope from an incorrect URL, an invented value or an unintended edit. For an admissible patch the driver supplies unchanged values from the current local draft and translates the tested alias. This keeps generated arguments out of unrelated fields. Report accepted proposals and browser replays separately. Preserve every failure.

**Models.** Start with Qwen2.5 Instruct 1.5B to connect to the first probe. Repeat the complete tool call with 3B. In the next round use the same tasks with an on-device browser model and a frontier agent with tool access. Record model, version, prompt, browser, interface, permissions, token budget and retry policy. Measure latency and cost separately. Expose the final links to reviewers before showing them any model names.

### Awesome Tattoos Brooklyn

Use [Greenpoint Tattoo Co](https://www.greenpointtattoo.com/faqs) and [Electric Lotus Tattoo](https://www.electriclotustattoo.com/faq) as source-backed cases in an isolated two-entry draft. The first explains how walk-ins are allocated. The second explains how to check availability. Keep the owner's site, FAQ, artist portfolio and booking destination distinct. A visitor looking for availability should reach information before a transaction. Avoid personal details, prices, live appointment requests or health advice. Recheck source text and contact links before any publication.

This is an outlier for the Awesome List format. It tests whether ordinary websites, FAQs and portfolios can support curation outside software. For a future city edition add competing sources such as an artist's own portfolio and a studio directory. Let the Expert decide which one substantiates the recommendation. Keep the existing two-link schema for the paired test.

### Follow-up after observing the first 1.5B calls

A correctly routed OpenCV link changed by one character during generation. Test an alternative that keeps URLs in the application. Ask the same model to choose between two source IDs. Present the correct page first and second in separate turns. Keep the homepage read-only and replay only a correct, resolved candidate. Separate this new task from the original comparison.

### Priority after the first study

Give a supporting-link update one writable field. In the [3B run](2026-12-17_Agent-Usability-Results.md) seven proposals supplied private fields, including empty values. The [first restricted trial](2026-12-17_Evidence-Only.md) produced ten exact calls across both Qwen sizes. The full tool lost private details in an approved replay. Ten fresh ChatGPT contexts passed both conditions (5/5 each). The browser replay also passed. Keep a live, unassisted native run separate from these results. Remove any instruction to suggest a review date in this operation. Preserve private data via the application state, verify revision and field permissions on Apply, and treat an explicit clear as a separate action. Test the ordinary manual form and keyboard operation after any change. Hold public field names stable until a new cohort and stronger agent support a migration.

## Legacy forms and the proposed adapter

Choose the smallest integration compatible with what the owner controls.

| Owner controls | First intervention | How to verify it |
| --- | --- | --- |
| HTML and endpoint | Keep one declarative form. Use specific names and associated labels. Add a parameter description only where it adds meaning. | Inspect the generated schema, propose a correction, compare saved and public fields |
| HTML, fixed backend keys | Use clean controls and translate once at serialization or at the server boundary. Keep the old request format. | Capture the outgoing body and compare it with a known valid submission. Include hidden state and repeated values. |
| Fixed names, editable labels or attributes | Keep the identifiers. Improve the labels and describe ambiguous parameters. | Rerun the task using the full schema with and without the extra text |
| Application state or a supported widget API | Offer one narrowly scoped imperative proposal that calls the same application service. Keep the write pending for review. | Test permissions, validation, cancellation, stale revisions, retries and authoritative readback |
| Cross-origin embed with no authorized bridge | Ask the vendor to expose a tool or a documented integration. Keep manual handoff available. | Verify origin, ownership and the receiving service's result |

The submitted shim is useful as a sketch of a mapping table. Its unconditional success reply is unsafe. A validation failure can stop submission. A handler can cancel, save asynchronously or receive a server rejection. A call to `requestSubmit()` supplies no receipt. The registration code also assumes one browser API. The [Builder bridge](../docs/bridge.mjs) already detects multiple registry shapes and handles registration lifetime.

A viable adapter resolves every target and checks types, permissions and revision before changing anything. Reject unknown fields, duplicate mappings and stale targets. Apply a complete patch to a reversible draft through supported controls. Preserve untouched inputs, checkboxes, multi-selects, repeated fields and hidden state. Synthetic events can have different behavior from user interaction. Framework state must agree with the displayed values. Mark a proposal as pending until the application supplies confirmation. Distinguish validation failure, cancellation, uncertain outcome, rejection and confirmed save. Reconcile a timeout before retrying. Expose one operation per intent to avoid duplicate tools. Keep the site usable with ordinary HTML.

Prefer a shared test specification describing intent, expected effects and forbidden changes. Generating every form and adapter from a shared mapping is useful only after several integrations demonstrate the same semantics. Keep the service authoritative for permissions and validation.

## Product decision for Jumper MCP

**Start with an agent usability audit.** A customer selects one consequential task, supplies sanctioned test data and a staging environment, and agrees on what a usable record means. Deliver a short replay, the before/after record, a failure classification, the smallest repair and the paired retest. Include a failure where submission succeeded and the reader still lost the intended outcome. Redact user data. Record only consented fixtures.

[Exatom's guide, pp. 9–13](https://exatom.io/downloads/how-to-make-your-forms-ai-ready-exatom-2026.pdf) covers field clarity, constraints, usable controls, WebMCP exposure and assisted-submission measurement. Its [WebMCP offering](https://exatom.io/webmcp/) already uses its tag and reports which fields an assistant filled and where it got stuck. A useful collaboration question is whether a completed request produced the record the customer intended. For a test-drive request on a sandbox, compare the chosen model, dealer, language and preferred time with the stored record. Measure correction rate and usable records alongside the funnel. Their paper reports an early [Kia Belgium pilot](https://exatom.io/blog/kia-belgium-webmcp-pilot/) across four forms in two languages. Ask about current outcomes separately.

**A concrete test for a potential partner.** Give a synthetic prospect a home address near one showroom and a preferred dealer near work. Request a test drive near work. Repeat with the preference reversed, in Dutch and French, keeping the rest of the record constant. Ask which dealer actually received the lead. Obtain the partner's test environment and agreement on expected routing first. These are proposed tests, with no claim about the behavior of Kia’s forms.

**Builder 2 decision gate.** Keep the existing Builder focused on curation. Consider an independent audit workbench after pilots with at least two independent form owners, including one fixed backend. Require a repeatable failure, a measured improvement on held-out examples, unchanged manual behavior and a reusable check across both sites. A permission violation, false confirmation, lost correction or private disclosure blocks release. Only describe business uplift after a prospective study measures it.

## Next experiments

- Compare the actual accessibility tree, normal browser interaction and full native tool use with equivalent information. Record task completion, recovery, abandoned attempts and user interruptions.
- Hold the form constant. Vary one feature at a time, including descriptions with concrete examples, alternative names, ordering, and schema-constrained output. Test on unseen wording and sites. Split by task family before selecting a winner.
- Include protective controls such as missing evidence, two plausible FAQs, an existing contradictory answer, private fields, a changed source and an intentional cancel. Reward a necessary clarification.
- Extend to supplier quotes, departure and arrival, shipping and billing, and registration and event dates. Compare meaning after a real sandbox service accepts or rejects a request. Keep a separate score for usability with people.

## Technical references

[Chrome agentic forms](https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/agentic-forms) · [Chrome updates](https://developer.chrome.com/docs/ai/webmcp/updates) · [WebMCP draft](https://webmachinelearning.github.io/webmcp/) · [Qwen function calling](https://qwen.readthedocs.io/en/v2.5/framework/function_call.html) · [requestSubmit](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit) · [formdata event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/formdata_event) · [Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy) · [Small-model schema research](https://arxiv.org/abs/2510.07248)
