// Run with: node --test tests/events.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

const source = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/events.ts`, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', source)(mod, mod.exports);
const E = mod.exports;

const event = E.getEvent('vibe-a-thon-1');
const at = (iso) => new Date(iso);

test('event #1 is defined with a capacity and complete content', () => {
  assert.ok(event);
  assert.equal(event.capacity, 40);
  assert.ok(event.tracks.length >= 4);
  assert.ok(event.agenda.length >= 8);
  assert.equal(event.rubric.reduce((n, r) => n + r.points, 0), 100, 'rubric must total 100 points');
  assert.ok(event.tracks.every((t) => t.brief && t.proof), 'every track needs a brief and a proof');
  assert.equal(new Set(events().map((e) => e.slug)).size, events().length, 'slugs are unique');
});
function events() { return E.events; }

test('event state follows the clock', () => {
  assert.equal(E.eventState(event, at('2027-01-01T12:00:00Z')), 'upcoming');
  assert.equal(E.eventState(event, at('2027-01-23T18:00:00Z')), 'live'); // 12:00 Chicago
  assert.equal(E.eventState(event, at('2027-01-24T12:00:00Z')), 'past');
});

test('registration closes at start, submissions open at start and close 48h after the end', () => {
  assert.equal(E.registrationOpen(event, at('2027-01-23T14:00:00Z')), true); // 8:00 Chicago
  assert.equal(E.registrationOpen(event, at('2027-01-23T15:30:00Z')), false); // 9:30 Chicago
  assert.equal(E.submissionsOpen(event, at('2027-01-23T14:00:00Z')), false);
  assert.equal(E.submissionsOpen(event, at('2027-01-23T20:00:00Z')), true);
  assert.equal(E.submissionsOpen(event, at('2027-01-25T22:00:00Z')), true); // < 48h after 5:15pm CST
  assert.equal(E.submissionsOpen(event, at('2027-01-26T00:00:00Z')), false);
});

test('upcoming and past lists split correctly', () => {
  assert.equal(E.upcomingEvents(at('2027-01-01T00:00:00Z')).length, 1);
  assert.equal(E.upcomingEvents(at('2027-02-01T00:00:00Z')).length, 0);
  assert.equal(E.pastEvents(at('2027-02-01T00:00:00Z')).length, 1);
});

test('dates render in the event time zone', () => {
  assert.match(E.formatEventDate(event), /Saturday, January 23, 2027/);
  assert.match(E.formatEventTimes(event), /9:00 AM/);
  assert.match(E.formatEventTimes(event), /5:15 PM/);
});

test('input cleaning and validation', () => {
  assert.equal(E.cleanText('  hi\u0000 there  ', 20), 'hi there');
  assert.equal(E.cleanText('x'.repeat(50), 10).length, 10);
  assert.equal(E.cleanText(undefined, 10), '');
  assert.ok(E.validEmail('a@b.co'));
  assert.ok(!E.validEmail('nope'));
  assert.ok(!E.validEmail('a b@c.co'));
  assert.ok(E.validHttpsUrl('https://example.com/x'));
  assert.ok(!E.validHttpsUrl('http://example.com'));
  assert.ok(!E.validHttpsUrl('javascript:alert(1)'));
  assert.ok(!E.validHttpsUrl('https://localhost'));
});

test('structured data is a valid schema.org Event', () => {
  const ld = E.eventJsonLd(event, 'https://www.letsvibeai.com');
  assert.equal(ld['@type'], 'Event');
  assert.equal(ld.isAccessibleForFree, true);
  assert.equal(ld.url, 'https://www.letsvibeai.com/events/vibe-a-thon-1');
  assert.equal(ld.maximumAttendeeCapacity, 40);
});
