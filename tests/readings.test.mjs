// What the hub says about an app, for every kind of status file. Needs Node 18 or newer, nothing else:
//
//     node --test
//
// Each rule runs twice: on the real mylife.js, and on a copy with that one rule taken out, which has to be noticed.
// Home, the channel guide and the app's own screen are all drawn and all have to agree.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

process.env.TZ = 'UTC';
const script = fs.readFileSync(new URL('../mylife.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../mylife.css', import.meta.url), 'utf8');
const NOW = Date.UTC(2026, 11, 22, 18, 0), DAY = 1440;                 // a Tuesday, 18:00; ages are in minutes
const ago = min => new Date(NOW - min * 60000).toISOString();
const good = { state: 'HEALTHY', check: 'MONITOR', checked_at: ago(50) };
const file = (app, rest) => ({ version: 1, source: 'TEST', read_at: ago(1), channels: app ? { '01': app } : {}, ...rest });

// Just enough of a browser to open one page. later() lets time pass on a page that stays open.
function open(page, feed, code) {
  let now = NOW, everySecond;
  const Clock = class extends Date { constructor(...a) { super(...(a.length ? a : [now])); } };
  const none = () => {};
  const el = () => ({ style: { setProperty: none }, classList: { add: none, remove: none }, setAttribute: none, getAttribute: () => null,
    addEventListener: none, appendChild: none, getBoundingClientRect: () => ({ width: 0 }), querySelector: el, innerHTML: '' });
  const screen = el();
  const window = { MYLIFE_FEED: feed, MYLIFE_LINKS: {}, location: { search: '?ch=01' }, history: {}, addEventListener: none, scrollTo: none };
  const document = { documentElement: el(), body: el(), getElementById: () => screen, querySelector: el, createElement: el };
  vm.runInNewContext(code, { window, document, Date: Clock, setInterval: f => { everySecond = f; }, clearInterval: none });
  window.MyLife.start(page);
  return { html: () => screen.innerHTML, later: min => { now += min * 60000; everySecond(); } };
}

const COLOR = { 's-ok': 'green', 's-stale': 'amber', 's-off': 'red', 's-none': 'gray' };
const WHERE = {   // the square, the word and the last check of app 01 on each screen; the guide has no word
  home: /class="tile[^>]*aria-label="01 .*?class="sq (\S+)"[^>]*><\/i><b>([^<]+)<\/b>(?:<span class="when">([^<]+))?/s,
  guide: /class="chrow[^>]*aria-label="01 .*?class="sq (\S+)"[^>]*><\/i>()<span class="when mono">([^<]+)/s,
  signal: /class="sq (\S+)"[^>]*><\/i>([^<]+)<.*?LAST CHECK<\/div><div class="cv">([^<]+)/s,
};
const say = (html, page) => { const m = WHERE[page].exec(html); return [COLOR[m[1]], m[2], m[3]].filter(Boolean).join(' '); };
const everywhere = (feed, code) => Object.keys(WHERE).map(page => say(open(page, feed, code).html(), page));
const wanted = (color, word, last) => [last === 'NEVER' ? `${color} ${word}` : `${color} ${word} ${last}`, `${color} ${last}`, `${color} ${word} ${last}`];

// Take one rule out of the script. The line has to be there exactly once, or this file no longer fits the code.
function without([line, instead]) {
  assert.equal(script.split(line).length, 2, 'not found once in mylife.js: ' + line);
  return script.replace(line, () => instead);
}
function rule(name, check, taken) {
  test(name, () => check(script));
  test(name + ' (rule taken out: noticed)', () => { const broken = without(taken); assert.throws(() => check(broken)); });
}

const NO = (last) => ['gray', 'NO READING', last];
const cases = [
  ['no status file', null, NO('NEVER'), ["return { state: 'UNKNOWN', check: '',", "return { state: 'HEALTHY', check: '',"]],
  ['a status file more than a day old', file(good, { read_at: ago(DAY + 1) }), NO('UNREAD'), ['if (now - readAt > DAY_MS) return bad;', '']],
  ['a status file dated in the future', file(good, { read_at: ago(-6) }), NO('UNREAD'), ['if (readAt - now > SLACK_MS) return bad;', '']],
  ['a status file with no time on it', file(good, { read_at: undefined }), NO('UNREAD'), ['if (!readAt) return bad;', 'readAt = readAt || now;']],
  ['a partly filled file: this app is missing', { ...file(null), channels: { '02': good } }, NO('NEVER'), ["if (!c || typeof c !== 'object') return none('NEVER');", "c = c || f.feed.channels['02'];"]],
  ['a check more than a day old', file({ ...good, checked_at: ago(DAY + 1) }), NO('1D AGO'), ["if (now - at > DAY_MS) return none(age(at, now) + ' AGO');", '']],
  ['a check dated in the future', file({ ...good, checked_at: ago(-6) }), NO('BAD TIME'), ["if (at - now > SLACK_MS) return none('BAD TIME');", '']],
  ['a check with no time', file({ ...good, checked_at: undefined }), NO('NO TIME'), ["if (!at) return none('NO TIME');", 'at = at || now;']],
  ['a check with no name', file({ ...good, check: ' ' }), NO('NO NAME'), ["if (typeof c.check !== 'string' || !c.check.trim()) return none('NO NAME');", '']],
  ['a state the hub has no word for', file({ ...good, state: 'GREAT' }), NO('UNREAD'), ["if (STATES.indexOf(c.state) < 0) return none('UNREAD');", "c.state = 'HEALTHY';"]],
  ['stale, with no time it was last seen', file({ ...good, state: 'STALE' }), NO('UNREAD'), ["if (c.state === 'STALE' && !(seen && seen <= at)) return none('UNREAD');", '']],
  ['a good check', file(good), ['green', 'OK', '17:10'], ["HEALTHY: ['s-ok', 'OK']", "HEALTHY: ['s-none', 'OK']"]],
  ['a good check from last night', file({ ...good, checked_at: ago(19 * 60) }), ['green', 'OK', '19H AGO'], ["stripDate(at) === stripDate(now) ? hhmm(at)", 'true ? hhmm(at)']],
  ['an app reported stale', file({ ...good, state: 'STALE', last_seen: ago(3 * DAY) }), ['amber', 'STALE', '17:10'], ["STALE: ['s-stale', 'STALE']", "STALE: ['s-off', 'STALE']"]],
  ['an app reported offline', file({ ...good, state: 'OFFLINE' }), ['red', 'OFFLINE', '17:10'], ["OFFLINE: ['s-off', 'OFFLINE']", "OFFLINE: ['s-ok', 'OFFLINE']"]],
];
for (const [name, feed, says, taken] of cases) rule(name, code => assert.deepEqual(everywhere(feed, code), wanted(...says)), taken);

rule('only real readings are counted', code => {
  const feed = file(null, { channels: { '01': good, '02': { ...good, checked_at: ago(3 * DAY) } } });
  for (const page of ['home', 'guide']) assert.match(open(page, feed, code).html(), />1 OF 7 REPORTING</);
}, ["channel(f, n).state !== 'UNKNOWN'", 'true']);

rule('a page left open goes gray when its reading turns a day old', code => {
  const page = open('home', file(good), code);
  assert.equal(say(page.html(), 'home'), 'green OK 17:10');
  page.later(DAY - 45);
  assert.equal(say(page.html(), 'home'), 'gray NO READING 1D AGO');
}, ['if (recheck) recheck(d);', '']);

test('one color per meaning, and none of them is the accent you can change', () => {
  const colors = Object.keys(COLOR).map(c => (css.match(new RegExp('\\.v3 \\.sq\\.' + c + '\\{background:([^}]+)\\}')) || css.match(/\.v3 \.sq\{[^}]*background:([^;]+);/))[1]);
  assert.deepEqual(colors, ['var(--ok)', 'var(--stale)', 'var(--alert)', 'var(--muted)']);
});
