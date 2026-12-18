# WebMCP brings forms back to life

**Film brief · 17 December 2026 · 115 seconds · desktop, 16∶9**

## Published videos

| Watch on YouTube | What to follow |
| --- | --- |
| [Expert knowledge – meet robots](https://www.youtube.com/watch?v=_LzQx7sM2Q4) | How a visitor uses the Expert’s work |
| [You bring knowledge, your agent handles the boring parts](https://www.youtube.com/watch?v=cWc6EO0yO9s) | How the Expert sorts five projects and adds advice about lidar |

[Search the film edition on Pages](https://jumpermcp.github.io/awesomelistbuilder/awesome-list/) · [Try the restored Publisher edition](https://awesome-robotics.snlr308.workers.dev/) · [Give feedback](https://github.com/JumperMCP/awesomelistbuilder/issues/new?template=showcase-feedback.yml)

## First-viewing check

Ask three people who were independent of production to watch once, separately, before reading the technical notes. Send the video and the [blank response form](https://github.com/JumperMCP/awesomelistbuilder/issues/new?template=showcase-feedback.yml) together. Offer a private reply for anyone who prefers it. A public issue should contain only comments they want to share publicly.

> What did the person do? What did the software do? What was each link for? Where did the correction end up? What could you use in your own work? A timestamp for anything confusing would help.

For each viewer, record the film, an unprompted answer in their words, the first point of confusion and any follow-up after a replay. Obtain permission before quoting a private reply. Use the prompts below only after the first answer.

| Reviewer | Follow-up | First viewing |
| --- | --- | --- |
| List maintainer | What would you check before recommending the project? | Pending |
| Developer | Which work came from the browser, the Builder and the reader? | Pending |
| Form owner | What information must survive the edit, and who should approve it? | Pending |

Check whether each viewer can describe the human decision and find the result a reader receives. If someone needs coaching, record the point of confusion, revise the relevant caption or walkthrough and retest it. Report the three answers separately.

## Original film brief

> People don’t hate forms any less when they’re short. The trick is to let agents fill out the boring parts. People bring their knowledge.

Give the audience time to recognize the job. Copying a project URL takes a moment. Finding a guide that backs up a recommendation, doing it again for every project and fixing the same mistake in several places takes real work. Show one of those repetitions in full.

This film starts with the paperwork. Keep the existing 75-second robotics walkthrough as the product tour. Keep the continuous browser capture as the technical record. [Builder requirements](2026-12-16_Awesome-List-Builder.md) · [Try the sheet](https://jumpermcp.github.io/awesomelistbuilder/) · [Read the list](https://jumpermcp.github.io/webmcplet/robotics/)

## Finished cut

**WebMCP-Form-First.mp4** runs 1 minute 55 seconds at 1920 × 1080 and 24 fps. The cut uses on-screen captions and an original instrumental score. It ends with the actual sensor guide and an 8.5-second link frame. The supplier story has its own rehearsal ahead of it.

[Browser capture](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50120377199) · [Sanitized trace](evidence/2026-12-17_form-film.json) · [Capture script](../tests/form-film.cjs) · [Release description and links](form-first/description.txt) · [Captions](form-first/WebMCP-Form-First.srt)

The shots use Chromium 156 with WebMCP enabled and a fixed test driver. The empty sample demonstrates repetition. The personal brief starts a new draft. The Builder groups three simulators and two hardware projects after one decision. The ordinary take removes annotation attributes on the entry editor only. Each take starts the correction with a blank citation at r3, supplies the homepage and saves the sensor guide at r4. The ordinary path recorded **Edited by you** even though the initial entry was automated. The declarative path recorded **Agent proposal reviewed**. The receipt identifies the revision. A separate read checks the actual URL.

The graphics summarize recorded values. Camera moves, cursor movement and timings are editorial. A fresh reader called WebMCPlet on the existing public robotics site and got the same guide. Production checks covered laptop-size frames, the ending, caption timings, audio, encoding and the trace.

The [Random Agent Challenge](../tests/randomagentchallenge/) confirmed how much a direct agent can produce from a brief. Keep the story focused on what the viewer can inspect. Follow the Expert’s decision into the publication and ask the reader to find it.

## Who should recognize their problem?

A customer already has the information somewhere. A form owner needs complete, comparable answers. A developer needs one place to maintain validation and approval. A curious viewer needs to understand which part the person contributed. Show the same field from all four perspectives.

## Shooting script

| Time | Picture and action | Voice or caption |
| --- | --- | --- |
| 0–8 s | Start close on a project URL. Paste it. Tab to Evidence URL. Open the actual supporting guide. Come back, paste, and let the next empty project enter the frame. | “I just gave you the link.” |
| 8–15 s | Pull back once. Hold the repeating blocks of FORM AL–01 and the instruction “Complete one block per project.” Let the viewer scan. | “Now I have to do that for every project.” |
| 15–25 s | Take the form owner’s side. Match the homepage to “What is this?” and the guide to “How do I set it up?” Briefly remove the evidence column from a mockup. The reader loses the setup link. | “I need both. One link takes me to the project. The other gets the arm running.” |
| 25–32 s | Return to the original framing. Pause on the next blank row. Keep the sheet in place. | “The form can keep both fields. I’d like to stop copying links.” |
| 32–43 s | Pull back to reveal the title and pink glasses. This bureaucracy is for an Awesome List. Show the Expert’s brief in yellow long enough to read the four names. | “I’m making a list of robotics tools. I already know four I’d recommend.” |
| 43–56 s | Hold the same sheet. Light blue marks a source lookup. Emerald marks the actual browser proposal. Follow one row through to the draft. Show the true scale of the work that remains. | “My agent can look up the details and put them here.” |
| 56–69 s | Open See the split. Show three simulators and two hardware guides. Hold the question in yellow. Choose Add and split once. Show Undo. | “For Deployment, I want instructions for a real robot.” |
| 69–82 s | Zoom into Gazebo. Replace the general URL with the sensor guide, apply and show the exact correction in the next draft read. Keep a few words of the Expert’s own advice visible. | “This is the page I’d send a colleague. Use this one.” |
| 82–94 s | Open X-Ray on the same entry. Match the named HTML control to the browser’s parameter. Inspect Expert insight, then show the shared submit handler accepting the corrected value. | “The vendor already has a form. With WebMCP, the browser can offer it to an agent too.” |
| 94–105 s | Full-screen pink glasses. In the reader view find the corrected recommendation. Check the same evidence in the public edition through WebMCPlet. | “The next engineer gets the guide I chose.” |
| 105–115 s | Match-cut to a supplier quote. The buyer changes the quantity. The supplier recalculates. Hold on the buyer’s approval button. Finish with the Jumper mark and links. | “Fill in the part numbers. I’ll decide how many we need.” |

Use the supplier shot after a working rehearsal with test data. Until then use a clearly illustrated example, or stay with the actual robotics guide. A brief return to onboarding or grant applications can replace the quote. Keep one concrete ending.

## The comparison shot

In the [paired test](2026-12-17_Form-Comparison.md), both methods delivered the same guide. Let the ordinary automation work. At 82–94 seconds use a matching crop of Project details. The same revision position reads **Edited by you** for ordinary input and **Agent proposal reviewed** for a browser proposal in the Builder. Keep the visible correction in both takes. Use X-Ray as the lead-in, with the submit handler and receipt available in the companion capture. A history label tells us how the edit came in. It cannot establish who wrote every word.

## Direction and assets

- Keep the first 30 seconds free of technology terms. Let the repeated work establish the joke. “Feel like you’d rather do your taxes? Watch this.” is an optional alternate take after the pullback. Test it against silence.
- Use restrained single-color headlines, a neutral desktop, a small Jumper mark in the corner and the original Awesome glasses. Keep the working area stationary across the before and after. Use short zooms to reveal a field, then scale back to show what changed. Show actual counts.
- Yellow belongs to the person’s contribution. The same words can turn up in an emerald proposal when a tool enters them. Light blue identifies reads. Label the actor in words too. Blue-violet belongs to the agent and the Builder. Pink marks the switch to the reader.
- Keep one thought on screen at a time. Give the correction and readback a matching crop. Test without sound. Leave the last frame readable for at least six seconds. Extend to 120 seconds if needed.
- End with “WebMCP brings forms back to life”, the large Jumper mark, [Builder](https://jumpermcp.github.io/awesomelistbuilder/), [WebMCPlet](https://jumpermcp.dev/webmcplet/) and [robotics](https://jumpermcp.github.io/webmcplet/robotics/). Put clickable URLs in the description.

## Capture and release checks

1. Record the real field work with annotations disabled and enabled under the same conditions. Keep the ordinary agent’s successful actions. A person doing all the typing is a separate illustration of the workload. See the [controlled comparison](2026-12-16_Awesome-List-Builder.md#controlled-form-comparison).
2. Record the source lookup, browser activation, pending proposal, Expert edit, submit, revision and separate draft read. Publish a sanitized trace with the take. The Builder supplies the five-project grouping logic. The browser supplies the declarative invocation. WebMCPlet supplies the reader tools. Credit each one for its own work.
3. Use the existing approved public edition for read-only checks. Verify the guide matches the selected evidence. For an updated public edition obtain separate publication approval. Identify fixtures, prepared queries, edits and elapsed-time changes in the production notes and video description.
4. Give the rough cut to a maintainer, a form owner and a developer. Ask “Why did they need both links?”, “What did the person decide?”, “Where did their correction end up?” and “What could your own form reuse?” Recut any beat that needs a spoken explanation from the producer.
5. Check text at laptop size, captions, focus, contrast and private-data exclusion. Report measured results with the method and sample. Claims about conversion, completion time, support cost or enjoyment require their own trials.
