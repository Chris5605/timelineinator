const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseCSV, validateEntry, displayName, familyGroups } = require('../timeline-data.js');

test('parses the bundled example including its blank first row', () => {
  const csv = fs.readFileSync(path.join(__dirname, '..', 'example-data.csv'), 'utf8');
  const entries = parseCSV(csv, 2026);
  assert.equal(entries.length, 34);
  assert.deepEqual(entries.reduce((counts, entry) => {
    counts[entry.type] = (counts[entry.type] || 0) + 1;
    return counts;
  }, {}), { p: 28, e: 4, t: 2 });
  assert.equal(entries[0].end, null);
  assert.equal(displayName(entries[0]), 'Elizabeth Moody → Speten');
});

test('parses quoted commas, escaped quotes, and embedded newlines', () => {
  const entries = parseCSV('t,"A ""quoted"", thing",1980\r\ne,"First\nsecond",2000,2001', 2026);
  assert.equal(entries[0].name, 'A "quoted", thing');
  assert.equal(entries[1].name, 'First\nsecond');
});

test('rejects invalid CSV without producing partial results', () => {
  assert.throws(() => parseCSV('t,Good,2000\ne,Bad,2003,2001', 2026), /Line 2: The end year/);
  assert.throws(() => parseCSV('t,"unterminated,2000', 2026), /unterminated quoted field/);
  assert.throws(() => parseCSV('e,Event,2000,2001,unexpected', 2026), /Unexpected extra values/);
  assert.throws(() => parseCSV(',,,', 2026), /does not contain any entries/);
});

test('validates years and living people consistently', () => {
  const person = { type: 'p', firstName: ' Ada ', birthName: ' Smith ', marriedName: '', start: '2000', end: '' };
  assert.deepEqual(validateEntry(person, 2026), { type: 'p', firstName: 'Ada', birthName: 'Smith', marriedName: '', start: 2000, end: null });
  assert.throws(() => validateEntry({ ...person, start: '2027' }, 2026), /future/);
  assert.throws(() => validateEntry({ ...person, start: '0' }, 2026), /whole year/);
  assert.throws(() => validateEntry({ ...person, end: '1999' }, 2026), /end year/);
  assert.throws(() => validateEntry({ type: 'e', name: 'Event', start: 2000, end: '' }, 2026), /End year/);
});

test('renders names without repeating identical surnames', () => {
  assert.equal(displayName({ type: 'p', firstName: 'Lee', birthName: 'Kim', marriedName: 'Kim' }), 'Lee Kim');
  assert.equal(displayName({ type: 'p', firstName: 'Lee', birthName: 'Kim', marriedName: '' }), 'Lee Kim');
});

test('groups people under each distinct birth and married surname', () => {
  const entries = parseCSV('p,Ada,Smith,Jones,1950,2020\np,Lee, smith ,SMITH,1980,\np,Sam,Jones,,1979,\nt,Milestone,2000', 2026);
  assert.deepEqual(familyGroups(entries), [
    { name: 'Jones', members: [0, 2] },
    { name: 'Smith', members: [0, 1] }
  ]);
});

test('hides redundant singleton groups while keeping every person', () => {
  const entries = parseCSV([
    'p,Ada,Unique,Smith,1950,2020',
    'p,Lee,Smith,Rare,1980,',
    'p,Sam,Smith,,1979,',
    'p,Pat,Alone,Solo,1970,',
    'p,Kim,Only,,1960,'
  ].join('\n'), 2026);
  assert.deepEqual(familyGroups(entries), [
    { name: 'Alone', members: [3] },
    { name: 'Only', members: [4] },
    { name: 'Smith', members: [0, 1, 2] }
  ]);
});
