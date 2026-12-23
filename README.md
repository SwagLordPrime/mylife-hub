<h1><img src="screenshots/banner.png" width="100%" alt="MyLife Hub. It says when it doesn’t know. A blue bedside television shows six app tiles, one of them a question mark. A big black cat sleeps next to it."></h1>

**A phone home screen for the apps I use at home, styled like a late-night TV broadcast.** Every app is a channel. One line says what to do today. When it can't tell whether an app is up, it says NO READING.

I set the screens, the look and the rules. AI agents wrote the code. It's a working build, and this copy has my addresses taken out. Nothing fills in its status file yet, so every app says NO READING.

<p>
  <img src="screenshots/day.png" width="32%" alt="Home by day: a red header that reads Today's Broadcast, no directive set, and six app tiles that each say No Reading.">
  <img src="screenshots/alert.png" width="32%" alt="The alert: a red header that reads Emergency Broadcast, then Log Today's Workout in large letters. Below it, Gym and Finance are OK, Jellyfin is offline and Memory is stale.">
  <img src="screenshots/night.png" width="32%" alt="Home at night: the header goes dark and reads Standing By, off air.">
</p>

*By day, on alert, and off air after 22:00. The alert is made-up example data from the test page.*

[Case study](CASE_STUDY.md) · [My other builds](https://swaglordprime.github.io)

## Try it in a minute

You need Git and a browser. There's nothing to install and no server to start.

```bash
git clone https://github.com/SwagLordPrime/mylife-hub
```

1. Open `index.html`. Every app says NO READING, because nothing has been checked.
2. Open `test-states.html`. Its buttons switch between calm, alert, standby and the channel guide, with example data.
3. To make it yours, put your own addresses in [`links.js`](links.js). A channel left at `null` says NO LINK.

## One rule: never guess

<img src="screenshots/channels.png" width="420" alt="The channel guide with example data. Gym and Finance have a green square, Jellyfin red and Memory amber. Builds is gray because its last check was three days ago. Room and Meal are gray because nobody ever checked them.">

*Example data. An app's square means the same on every screen: green is OK, amber is stale, red is offline, gray is NO READING. Builds was fine three days ago, and that doesn't count.*

- The hub asks the network for nothing. It reads two small files beside it: [`links.js`](links.js) for the addresses and [`feed.js`](feed.js) for the checks.
- A channel gets a color only if `feed.js` names the check that ran and the time it ran.
- A check more than a day old, or dated in the future, doesn't count.
- If `feed.js` is empty or more than a day old, every channel goes gray.
- `node --test` draws the hub's own screens in a stand-in browser and checks every rule here but the first. It also takes each rule out once, to see the test fail.

## How it was made

<table>
<tr><th align="left">I set</th><td>The screens, the look, what the hub may and may not claim, and what I'd check before saying yes</td></tr>
<tr><th align="left">Agents wrote</th><td>All of it: about 38 KB of plain JavaScript and 34 KB of CSS, no framework, no build step</td></tr>
<tr><th align="left">Checked by</th><td>A second agent, against the written spec, for each version</td></tr>
</table>

Claude Code built it as jobs on my [Common Room](https://github.com/SwagLordPrime/common-room-showcase) board, and an OpenAI Codex reviewer checked each version:

1. **The bare hub,** with every channel gray until a real check says otherwise.
2. **Real links,** two marked with where they work: "home network only" and "PC only".
3. **The full look,** with its fonts stored next to it.

## What went wrong

**The home screen showed an app nobody had checked the same as one that was up.** That's the one thing it promises never to do. Now every screen shows the same mark, and the tests hold it there.

## About this copy

It's my own hub with the private parts taken out:

- Every address in `links.js` is empty.
- One channel for a private project became a neutral MEMORY channel.
- One project line was removed, and a few names and lines were made generic.

The calm look and the marks on the home tiles were added here later.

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
