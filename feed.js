/* MyLife status feed slot (v1).
   The hub shows a state only when a check that already runs somewhere writes it here. Nothing writes this file yet,
   so it ships empty and every app says NO READING. The hub never fetches anything to fill it.

   Shape (version 1), all times ISO 8601 with offset:
   window.MYLIFE_FEED = {
     version: 1,
     source: "<name of the check that wrote this>",          // shown on the Channel Guide
     read_at: "2026-10-24T13:02:00Z",                         // more than a day old, or in the future: nothing in it counts
     directive: null | { label: "01", line1: "...", hero: "...", route: "01", priority: "A" | "ROUTINE", done: false },
     channels: { "01": { state: "HEALTHY" | "STALE" | "OFFLINE" | "UNKNOWN", check: "<check name>",
                         checked_at: "<ISO>", last_seen: "<ISO, needed for STALE>" }, ... }
   };
   An app says NO READING unless its check has a name and ran within the last day. A missing app, a missing name or
   time, an old check and a check dated in the future all say NO READING. UNKNOWN is a check that could not tell. */
window.MYLIFE_FEED = null;
