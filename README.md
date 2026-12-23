<p align="center"><a href="https://swaglordprime.github.io/hub/"><picture><source media="(max-width: 600px)" srcset="screenshots/banner-phone.png"><img src="screenshots/banner.png" width="100%" alt="MYLIFE HUB. 07:42. A check lasts a day. Next to it a demo with four apps: Gym OK, 2 min ago. Media OFF, 8 h ago. Memory OK, 16 h ago. Meals NO READING, never. It opens the hub."></picture></a></p>

**A home screen that admits what it doesn't know.** [Try it](https://swaglordprime.github.io/hub/), nothing to install.

It's a phone home screen for the apps I use at home. It has one rule: no OK without the time of the check. After a day the OK goes out until somebody checks again, because a green light you can't trust teaches you to ignore it.

I set the screens, the look and the rule. AI agents wrote the code. It works, and the current version is the last one.

[Try it](https://swaglordprime.github.io/hub/) · [Case study](CASE_STUDY.md) · [All my builds](https://swaglordprime.github.io)

<a href="#run-it-yourself"><picture><source media="(max-width: 600px)" srcset="screenshots/proof-phone.png"><img src="screenshots/proof.png" width="100%" alt="MyLife Hub 35 of 35"></picture></a>

35 tests draw the hub's own screens in a stand-in browser and check what it says about an app. All pass, re-run December 23, 2026.

<p><picture><source media="(max-width: 600px)" srcset="screenshots/screens-phone.png"><img src="screenshots/screens.png" width="100%" alt="Screens of the hub. By day: a red header that reads Today's Broadcast, no directive set, and six app tiles that each say No Reading. On alert: Emergency Broadcast, then Log Today's Workout in large letters, with Gym and Finance OK, Jellyfin offline and Memory stale. At night: the header goes dark and reads Standing By, off air."></picture></p>

The real hub on alert, with made-up example data. By day it's calm, and after 22:00 it goes off air. Nothing fills in its status file yet, so for now every app says NO READING.

## One rule: never guess

<img src="screenshots/channels.png" width="390" align="right" vspace="8" alt="The channel guide with example data. Gym and Finance have a green square, Jellyfin red and Memory amber. Builds is gray because its last check was three days ago. Room and Meal are gray because nobody ever checked them.">

**A color needs proof.** An app gets one only if the status file names the check that ran and the time it ran.

**Old news doesn't count.** Neither does a check dated in the future. In this example, Builds was fine three days ago. Now it's gray.

**No file, no colors.** If the status file is empty or more than a day old, every app goes gray.

**It asks the network for nothing.** It reads two small files beside it: [`links.js`](links.js) for the addresses and [`feed.js`](feed.js) for the checks.

**Every screen shows the same mark.** Green is OK, amber is stale, red is offline, gray is NO READING.<br clear="right">

## Run it yourself

You need Git, and Node 18 or newer for the tests. There's nothing to install and no server to start.

```bash
git clone https://github.com/SwagLordPrime/mylife-hub
cd mylife-hub
node --test
```

The tests check every rule above except the one about the network. They also take each rule out once, to see a test fail.

To look around, open `index.html` in a browser. `test-states.html` has buttons for calm, alert, standby and the channel guide, with example data. To make it yours, put your own addresses in [`links.js`](links.js). A channel left at `null` says NO LINK.

## How it was made

About 38 KB of plain JavaScript and 34 KB of CSS. No framework, no build step. Claude Code wrote it as jobs on my [Common Room](https://github.com/SwagLordPrime/common-room-showcase) board, and Codex checked each version against the written spec.

<details>
<summary><b>What's in each file</b></summary>

| File | What it does |
|---|---|
| `index.html` | Home: today's line, six channels, the guide and the board |
| `guide.html` | Every channel with its state and last check |
| `signal.html?ch=01` | One channel's page |
| `brief.html` | The morning brief's page |
| `projects.html` | One plain line per project |
| `settings.html` | Accent color and reduced motion, kept in the browser |
| `test-states.html` | Every state, with labelled example data |
| `links.js` | The addresses. Empty here |
| `feed.js` | The status file. Empty here |
| `mylife.js`, `mylife.css` | The whole hub |
| `tests/` | What an app may say, for every kind of status file |

Fonts are Oswald, Share Tech Mono and a small part of Noto Serif JP, all under the SIL Open Font License 1.1. Sources are in [`fonts/FONTS.md`](fonts/FONTS.md).

</details>

## What went wrong

It showed an app nobody had checked the same as one that was up. Now an app nobody checked says NO READING on every screen, and the tests hold it there.

## About this copy

It's my own hub with the private parts taken out: every address in `links.js` is empty, and a few names and lines are generic. The calm look and the marks on the home tiles were added here later.
