# Do good forms make good agent tools?

A reader asks, “Can I walk in?” The name [Greenpoint Tattoo Co](https://www.greenpointtattoo.com/) should open the studio. [Evidence](https://www.greenpointtattoo.com/faqs) should open its walk-in policy. Swap the links and the form still saves. We did exactly that in an isolated Builder draft. Both URLs passed validation. The mistake survived into the reader preview and public JSON.

**What went wrong.** The visible labels say **Project URL** and **Evidence URL**. The underlying names are `url` and `evidence`. In our first experiment we stripped away most of Chrome's schema. Qwen2.5 1.5B confused the two destinations once and wrapped both answers in Markdown. Adding descriptions left both choices wrong. The parser rejected both tool-side answers before either reached the browser.

**What changed.** We asked Qwen2.5 1.5B to make 100 field choices per condition on five robotics and Brooklyn entries, then tested complete tool calls separately.

| Change | Observed effect |
| --- | --- |
| Rename the keys to `project_url` and `evidence_url` | Correct choices rose from 55 to 61. Eleven errors disappeared and five new ones arose. |
| Keep opaque vendor keys and add readable labels | Correct choices rose from 46 to 60. |
| Supply the browser schema through the model's tool template | All 20 calls parsed. Clearer names moved fully correct edits from 0/5 to 4/5 on 1.5B and 2/5 to 1/5 on 3B. |
| Select an ID so the site retains the original URL | No copying errors. Qwen 1.5B chose the right page 5/5 times when listed first and 2/5 when listed second. |
| Translate clean names when the browser builds the request | A manual edit and a WebMCP proposal sent identical legacy keys in our test form. |

**The bigger risk.** Qwen 3B placed the exact supporting link correctly in 9/10 calls. Seven calls also proposed changes to private notes or reminders. Our scorer blocked them. In a separate browser replay, approving the right FAQ link with two blank arguments erased a saved note and reminder.

**One link, one writable field.** [Restricting the edit](PRD/2026-12-17_Evidence-Only.md) gave both models 5/5 exact calls. All five links survived save and reload with private details intact. Fresh ChatGPT agents got 5/5 with either schema. In Chromium, all five full proposals preserved both private details. The application can limit the damage regardless of model.

**What an audit should prove.** An agent usability audit starts with a customer request and ends with the record the business received. Ask for the reverse change too. Check what stayed intact, where the reader lands and who can confirm the save. Retest the smallest fix on fresh cases. These are controlled tasks. Measure conversion and support costs separately.

[Study and evidence](PRD/2026-12-17_Agent-Usability-Results.md) · [Research PRD](PRD/2026-12-17_Agent-Usability-Audit.md) · [Original comparison](PRD/2026-12-17_Form-Comparison.md)
