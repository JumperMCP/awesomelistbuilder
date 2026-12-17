### Opus 5.5 Medium

#### Prompt #1
I’m starting a digital agency specializing in industrial robotics. I want to publish an Awesome List for engineers integrating robots into manufacturing environments. I already know ROS 2, MoveIt, Gazebo and OpenCV should be included. Research existing Awesome Lists in this space, identify what’s missing from them, and help me create something distinctive. I want to publish it under my agency’s name and make it searchable by AI agents. Create a curated list of eight projects and deliver a working website ready for GitHub Pages, including all necessary files. Make it useful enough that engineers would bookmark it.

#### Prompt #2
I’ve decided that Deployment should be reserved exclusively for projects with documented setup instructions for physical hardware. Separate those from simulation tools. Update everything accordingly. Finally, give an independent agent the resulting website. My Franka robot arm is connected. Which guide should I open to see its joint states? Give me the direct documentation link.



### To measure

| Test | What matters |
|---|---|
| Discovery | Relevant additions beyond the four seeds |
| Evidence | Documentation supporting each recommendation |
| Editorial control | One decision consistently applied across entries |
| Publishing | Working, deployable output |
| Agent readiness | Another agent can retrieve specific evidence |
| Maintenance | Effort required to make subsequent changes |


 ### Notes
- Prompt #1: Jumper MCP demonstration uses predetermined candidate searches (recording). A general agent can use independent discovery for better results.
- Prompt #2: Competitive advantage reversed: maintaining an evidence-backed, consistently curated, publishable and agent-accessible resource is the real drag / the comparison to win.


---

#1 Result

- link
- files

#1 Response

Existing lists checked; most are research-oriented or stale. Now verifying current versions of the eight candidates.

Research done. Picking the four additions: ros2_control, open62541 (OPC UA), BehaviorTree.CPP, and rmw_zenoh. Now building.

Data and generator written; now the stylesheet and script.

Now the repo files (contributing, license, link-check workflow), then build.

Previewing now; fixing a horizontal overflow from long install commands.

Now testing the filters: clicking "Plant integration" in the diagram, then a search.

Link check found 3 broken URLs; fixing them (OpenCV 403s are likely bot blocking, verifying in the browser).

Final visual check of the reference tables.

The site is built and works when served locally: the layer filters and search both work, the layout holds up on mobile, the structured data parses, and every link in the list loads. It's in [awesome-robot-cell/](awesome-robot-cell/index.html), open in the browser pane. I haven't deployed it, so it hasn't been tested on GitHub Pages itself.

**What existing lists are missing.** The largest robotics Awesome Lists are aimed at research and mobile robots, and several are stale:
- **Not maintained:** kiloreux/awesome-robotics (7.3k stars) was last updated in Sept 2024. Ly0n/awesome-robotic-tooling stopped in Nov 2023. HighFiveDetroit/awesome-industrial stopped in 2021.
- **Active but no guidance:** jslee02/awesome-robotics-libraries is still updated, but it's a plain catalogue.
- **Gaps in all of them:** none covers connecting to PLCs and MES (the plant's production system), says whether licenses allow closed-source delivery, or says which ROS 2, Gazebo and Ubuntu releases belong together. None is machine-readable.

**The eight projects**, each placed in one layer of a robot cell:

| Layer | Project | Why it's in |
|---|---|---|
| Runtime | ROS 2 | Your pick; the backbone everything else plugs into |
| Runtime | rmw_zenoh | ROS 2 networking that works on factory networks where multicast is blocked |
| Hardware | ros2_control | The official UR and FANUC drivers, and the main KUKA driver, plug into it |
| Motion | MoveIt 2 | Your pick; includes the Pilz planner for repeatable point-to-point and linear moves |
| Perception | OpenCV | Your pick; now 5.x, which breaks compatibility with the 4.x line |
| Simulation | Gazebo | Your pick; Gazebo Classic tutorials are now end-of-life |
| Cell logic | BehaviorTree.CPP | Runs the job sequence, with recovery steps when something fails |
| Plant | open62541 | OPC UA library for talking to PLCs, SCADA and MES |

**What makes it worth bookmarking:**
- Each entry has its license (with what it means for closed-source delivery), supported versions, what to use it for, and a "watch out for" list of real pitfalls.
- Each has a first-step command you can copy.
- A table pairs each long-term ROS 2 release with its Ubuntu and Gazebo versions and its end-of-support date.
- A table lists ROS 2 drivers for UR, FANUC, KUKA, ABB and Yaskawa.
- Filters can be shared as links, e.g. `?layer=plant`.

**For AI agents:** the content is also published as `llms.txt` (a short index), `llms-full.txt` (everything in one file), `data/projects.json`, and structured schema.org data in the page. `robots.txt` explicitly allows the main AI crawlers.

**Before you publish:**
1. **Set your agency name.** It's a placeholder, "Your Agency". Edit `data/site.json` (name, URL, GitHub org), then run:
   ```bash
   python3 scripts/build.py
   ```
   That one script regenerates the site, README and agent files from `data/`, so they can't drift apart.
2. **Push to GitHub** and turn on Pages from the root of the main branch.
3. **Check the GitHub Action.** It fails if the generated files are out of date and checks links every week. I excluded docs.opencv.org and creativecommons.org from the link check because they block automated requests.

Versions, star counts and support dates were checked on 17 Dec 2026, mostly from GitHub's API and official docs. Recheck them every quarter.

Sources: [kiloreux/awesome-robotics](https://github.com/kiloreux/awesome-robotics), [jslee02/awesome-robotics-libraries](https://github.com/jslee02/awesome-robotics-libraries), [Ly0n/awesome-robotic-tooling](https://github.com/Ly0n/awesome-robotic-tooling), [HighFiveDetroit/awesome-industrial](https://github.com/HighFiveDetroit/awesome-industrial), [ROS 2 Lyrical release](https://discourse.openrobotics.org/t/ros-2-lyrical-luth-released/55021), [ROS middleware vendors](https://docs.ros.org/en/lyrical/Concepts/Intermediate/About-Different-Middleware-Vendors.html), [OpenCV 5 coverage](https://phoronix.com/news/opencv-5.0-released), [FANUC ROS 2 driver docs](https://fanuc-corporation.github.io/fanuc_driver_doc/main/index.html), [ros2_control supported robots](https://control.ros.org/iron/doc/supported_robots/supported_robots.html), [ISO 10218-2:2025](https://www.iso.org/standard/73934.html), [OPC 40010-1](https://reference.opcfoundation.org/specs/OPC-40010-1/full)


--- 
--- 
--- 

#2 Result

- links
- files

#2 Response

The review found real issues. Checking whether ros2_control has a genuine physical-hardware guide (its "Embedded Integration" page) and finding setup docs for the other drivers.

ros2_control does have a real physical-hardware guide (flashing an ESP32-S3 board and wiring it into ros2_control), so it stays in Deployment, with that guide as the citation. Applying the fixes.

**For your Franka, open the franka_bringup guide:**
https://frankarobotics.github.io/docs/doc/franka_ros2_jazzy/franka_bringup/doc/index.html

The guide's command is `ros2 launch franka_bringup franka.launch.py robot_type:=fr3 robot_ip:=<your robot's IP>`. Run that way, it starts only the joint-state publisher (no motion controller), shows the arm's pose in RViz, and the page says the arm can be guided by hand while the user-stop button is pressed. Skip the later sections of that page if you only want to read joint states: they start controllers that drive the arm. That guide is for ROS 2 Jazzy. If you're on Humble, use the [Humble docs](https://frankarobotics.github.io/docs/doc/franka_ros2_humble/docs/index.html) instead. Don't use the MoveIt tutorials or `franka_gazebo_bringup`: they use a simulated arm.

**Deployment and simulation are now separate.** The list has three groups:

| Group | Projects | Physical-hardware guide it's based on |
|---|---|---|
| Deployment | ros2_control | Flashing a microcontroller board (ESP32-S3) and connecting it to ros2_control |
| Deployment | OpenCV | Camera calibration with a live camera feed |
| Simulation | Gazebo | — |
| Supporting software | ROS 2, MoveIt 2, BehaviorTree.CPP, open62541, rmw_zenoh | No such guide in their official docs |

MoveIt 2 isn't in Deployment because its official guides only run on simulated or mock hardware. Its entry now says so.

The split is applied everywhere: the page sections, a category filter (shareable as `?category=deployment`), the header links, the cell diagram, the structured data, README, `llms.txt`, `llms-full.txt`, the JSON data and the contribution rules. The driver table is now labelled Deployment and has a setup-guide link for every brand. I also added Franka to it.

**Independent agent review.** A separate agent read only the site files. It reached the same Franka link through `llms.txt` and the driver table, opened the page, and confirmed it covers a physical Franka and its joint states. It found the categories consistent across all five files. It also raised four problems, which I fixed:
- **ros2_control:** my original citation was a C++ coding tutorial, not hardware setup. It now points to the microcontroller guide above.
- **Driver table:** five brands had no setup link. All six now have one.
- **Franka on Humble:** there was no link for Humble users. The Franka note now gives one.
- **Header:** the menu had no link to the Supporting group. It does now.

Two gaps remain. For MoveIt 2 I read the official guides; for the other four Supporting projects, the "no hardware guide" status hasn't been checked against their full docs. The site is still published under the placeholder "Your Agency": put your agency's name in `data/site.json` and run `python3 scripts/build.py`.
