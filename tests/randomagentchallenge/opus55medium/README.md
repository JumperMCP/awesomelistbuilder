# Awesome Robot Cell [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

> Open-source software for putting industrial robots to work on the factory floor.

An integration-first list for engineers putting industrial robots into manufacturing cells, curated by [Your Agency](https://example.com). Each entry records the license, supported versions and the pitfalls that show up during commissioning.

Browse it with search and filters at **[your-org.github.io/awesome-robot-cell](https://your-org.github.io/awesome-robot-cell/)**. Machine-readable versions: [`llms.txt`](llms.txt), [`llms-full.txt`](llms-full.txt), [`data/projects.json`](data/projects.json).

## Contents

- [Deployment](#deployment)
- [Simulation](#simulation)
- [Supporting software](#supporting-software)
- [Version pairings](#version-pairings)
- [Deployment: ROS 2 drivers for robot brands](#deployment-ros-2-drivers-for-robot-brands)

## Deployment

_Projects whose official documentation includes setup instructions for physical hardware (robots, sensors or I/O). Each entry links to that guide._

- [ros2_control](https://github.com/ros-controls/ros2_control) - Hardware control. A hardware abstraction layer and controller manager. Vendors and integrators write one hardware interface; standard controllers such as joint_trajectory_controller run on top of it. License: Apache-2.0. [Hardware setup guide](https://control.ros.org/jazzy/doc/zephyr-zenoh-integration/doc/getting_started.html). [Field notes](https://your-org.github.io/awesome-robot-cell/#ros2_control).
- [OpenCV](https://github.com/opencv/opencv) - Perception. The standard computer vision library: calibration, fiducial markers, 2D inspection and ONNX model inference. License: Apache-2.0. [Hardware setup guide](https://docs.opencv.org/4.x/d4/d94/tutorial_camera_calibration.html). [Field notes](https://your-org.github.io/awesome-robot-cell/#opencv).

## Simulation

_Tools for testing the cell in software before or without physical hardware._

- [Gazebo](https://github.com/gazebosim/gz-sim) - Simulation. Physics and sensor simulation that runs the same ROS 2 stack you deploy, so the cell can be exercised before hardware arrives. License: Apache-2.0. [Field notes](https://your-org.github.io/awesome-robot-cell/#gazebo).

## Supporting software

_Libraries and middleware used in both real and simulated cells, whose official documentation has no setup instructions for physical hardware._

- [ROS 2](https://github.com/ros2/ros2) - Runtime and network. The middleware and tooling that every other project here plugs into: nodes, topics, services, actions, parameters, launch files and lifecycle-managed startup. License: Apache-2.0. [Field notes](https://your-org.github.io/awesome-robot-cell/#ros2).
- [MoveIt 2](https://github.com/moveit/moveit2) - Motion planning. Collision-aware motion planning, inverse kinematics and task planning for arms, plus real-time servoing. License: BSD-3-Clause. [Field notes](https://your-org.github.io/awesome-robot-cell/#moveit2).
- [BehaviorTree.CPP](https://github.com/BehaviorTree/BehaviorTree.CPP) - Cell logic. A behavior tree engine for sequencing cell tasks with explicit fallback and retry branches, defined in XML and loaded at runtime. License: MIT. [Field notes](https://your-org.github.io/awesome-robot-cell/#behaviortree_cpp).
- [open62541](https://github.com/open62541/open62541) - Plant integration. An OPC UA client and server in C99, the practical bridge between a ROS 2 cell and PLCs, SCADA and MES. License: MPL-2.0. [Field notes](https://your-org.github.io/awesome-robot-cell/#open62541).
- [rmw_zenoh](https://github.com/ros2/rmw_zenoh) - Runtime and network. A ROS 2 middleware built on Eclipse Zenoh. It replaces multicast DDS discovery with a router, which suits segmented factory networks. License: Apache-2.0. [Field notes](https://your-org.github.io/awesome-robot-cell/#rmw_zenoh).

## Version pairings

| ROS 2 | Ubuntu | ROS support ends | Gazebo | Advice |
| --- | --- | --- | --- | --- |
| Humble | 22.04 | May 2027 | Fortress | Existing cells only. Fortress support ended in Sep 2026; plan the move to Jazzy. |
| Jazzy | 24.04 | May 2029 | Harmonic | Default for new cells in 2027. Widest vendor driver and package coverage. |
| Lyrical | 26.04 | May 2031 | Jetty | Longest support. Choose it once every driver and package you need is released for it. |

## Deployment: ROS 2 drivers for robot brands

| Brand | Repository | Maintained by | Interface | License | Setup guide | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Universal Robots | [UniversalRobots/Universal_Robots_ROS2_Driver](https://github.com/UniversalRobots/Universal_Robots_ROS2_Driver) | Vendor | ros2_control | BSD-3-Clause | [Setup guide](https://docs.universal-robots.com/Universal_Robots_ROS2_Documentation/doc/ur_robot_driver/ur_robot_driver/doc/installation/robot_setup.html) | CB3 and e-Series controllers. Maintained by Universal Robots. |
| FANUC | [FANUC-CORPORATION/fanuc_driver](https://github.com/FANUC-CORPORATION/fanuc_driver) | Vendor | ros2_control | Apache-2.0 | [Setup guide](https://fanuc-corporation.github.io/fanuc_driver_doc/main/index.html) | Streaming driver. The main branch targets Jazzy; the humble branch serves Humble. |
| KUKA | [kroshu/kuka_drivers](https://github.com/kroshu/kuka_drivers) | KUKA developers (kroshu) | ros2_control | Apache-2.0 | [Setup guide](https://github.com/kroshu/kuka_drivers/wiki) | Covers several KUKA controller OSs. A separate kuka-ros/kuka_drivers repo targets iiQKA.OS2. |
| ABB | [PickNikRobotics/abb_ros2](https://github.com/PickNikRobotics/abb_ros2) | Community (PickNik) | ros2_control over EGM | Apache-2.0 | [Setup guide](https://github.com/PickNikRobotics/abb_ros2/blob/rolling/docs/README.md) | Requires the EGM option on the controller. |
| Yaskawa | [Yaskawa-Global/motoros2](https://github.com/Yaskawa-Global/motoros2) | Vendor | micro-ROS on the controller | Apache-2.0 | [Setup guide](https://github.com/Yaskawa-Global/motoros2#installation) | Runs on the robot controller itself and is not a ros2_control interface. |
| Franka Robotics | [frankarobotics/franka_ros2](https://github.com/frankarobotics/franka_ros2) | Vendor | ros2_control | Apache-2.0 | [Setup guide](https://frankarobotics.github.io/docs/doc/franka_ros2_jazzy/franka_bringup/doc/index.html) | FR3 and FR3 Duo. This guide is for Jazzy; Humble users should use the franka_ros2 Humble documentation (frankarobotics.github.io/docs/doc/franka_ros2_humble/docs/index.html). |

## Contributing

Read the [contribution guidelines](CONTRIBUTING.md) first. Entries are checked against production use, not popularity.

## License

[![CC0](https://mirrors.creativecommons.org/presskit/buttons/88x31/svg/cc-zero.svg)](https://creativecommons.org/publicdomain/zero/1.0/)

To the extent possible under law, Your Agency has waived all copyright and related rights to this work.
