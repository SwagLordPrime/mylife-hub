# Case study: MyLife Hub

**The job:** one phone screen for the apps I use at home, that never says one is up unless it knows.<br>
**My part:** the screens, the look, the rules for what the hub may claim, and what I'd check before saying yes.<br>
**Their part:** Claude Code wrote the code. An OpenAI Codex reviewer checked each version against the written spec.<br>
**Now:** a working build. This public copy has every address left empty.

## The problem

I run several apps at home: a gym tracker, a media server, a budgeting app, a task board for my AI assistants. On my phone they were a pile of bookmarks. Some only worked at home, and some only over a private VPN.

I wanted one screen that opens every app, tells me the one thing to do today, and is honest about what's up.

## What I decided

**Never guess.** A green light you can't trust teaches you to ignore it. So the hub shows a state only when a file names the check that ran and the time it ran. If the file or the check is missing, incomplete or more than a day old, the answer is NO READING.

**It asks for nothing.** The hub makes no network calls of its own. There's nothing to wait for, and nothing gets sent anywhere.

**Say where a link works.** Some carry a label, like "home network only", because a link that fails quietly when I'm out is worse than no link.

**One thing to do today.** Not a list. If there isn't one, it says so and stands by.

**Make it look like something.** A late-night TV broadcast: channels, a guide, a station that goes off air at 22:00.

## How it was built

Each version was a job on my [Common Room](https://github.com/SwagLordPrime/common-room-showcase) board. One agent built it, and a different one checked it before I accepted it.

1. **The bare hub,** with every state unknown by design.
2. **Real links,** some labelled by place.
3. **The full look,** with its fonts stored next to it.

## What went wrong

**The README still described visual effects that had been taken out.** It was rewritten with every screen open.

**The home screen broke the one rule.** It drew an app nobody had checked the same as one that was up, and a month-old check still showed as OK. Now every screen shows the same mark, and [tests](tests/readings.test.mjs) hold it to the rule.

## What it can't do

- **It doesn't check anything itself.** Something else has to write the status file. Until it does, every channel is gray.
- **It isn't an app.** It's a web page. It opens in any browser.

## Try it

[Open two files](README.md#try-it-in-a-minute): the hub as it ships, and a test page with every state in example data.
