# Random Agent Challenge

**Closed on 17 December 2026 after three prompts to Opus 5.5 Medium.** A direct prompt produced a useful robotics guide. A second prompt changed the editorial rule. The third showed how much depends on the evidence an editor actually has.

[Prompts and replies](opus55medium.md) · [Saved site](opus55medium/) · [Edition 2 record](opus55medium_p3/) · [Builder comparison](../../PRD/2026-12-16_Awesome-List-Builder.md#11-what-the-comparison-taught-us)

## What survived inspection

| Request | What we could check |
| --- | --- |
| 1. Build a guide from four seeds | The retained site includes the four seeds plus ros2_control, BehaviorTree.CPP, open62541 and rmw_zenoh. It has a generator, filters, a driver table and machine-readable files. The snapshot already includes the second prompt’s edits. |
| 2. Separate hardware from simulation and find Franka’s joint-state guide | The [data](opus55medium/data/projects.json) places ros2_control and OpenCV under Deployment and Gazebo under Simulation. The [agent index](opus55medium/llms.txt) points to the [driver table](opus55medium/llms-full.txt), which links to the same Franka guide as the [Builder edition](https://awesome-robotics.snlr308.workers.dev/). |
| 3. Require industrial robot or controller setup and reconcile a later edition | [Opus reported](opus55medium.md#L149) moving OpenCV and ros2_control to Supporting software, retaining the two guides as further reading, separating ABB’s simulation instructions, and keeping the Franka link. It asked whether virtual controllers and vendor drivers counted. |

We ran the saved Python generator in a disposable copy. All seven generated files matched the archive byte for byte. The author, organization and site address still use placeholders.

The third prompt assumed three months of drift and a colleague’s independent edits. Opus checked both assumptions. The session was still on 17 December and the supplied folder contained only its own work. The proposed merge therefore had no independent changes to reconcile. The independent agent reads, Edition 2 files and rollback tags remain claims from the transcript. The [checkout repair](https://github.com/JumperMCP/awesomelistbuilder/commit/45aa6d2e8c6a9c89ad6dd82810bc375ffdb3cf5b) preserves the nested commit ID. Reproducing that edition would require the original repository history.

## What changed in the Builder

A rule should still apply on the next edit. Delete Franka’s guide after reserving Deployment for physical hardware. The draft keeps the selection and reports a hold. Preview and export omit Franka. Restore its reviewed guide and it returns. A new guide needs the Expert’s judgment. The [browser replay](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50189516593) checks that transition through save, reopen and export.

The [Builder maintenance rehearsal](https://github.com/JumperMCP/awesomelistbuilder/actions/runs/50122416879) supplies separate contributor and maintainer changes and verifies a Git revert. That controlled fixture answers a different question from the Opus session. The challenge measured neither paired effort nor user preference. The launch demonstration follows one visible human decision through to a reader.
