const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseCSV, toCSV, validateEntry, displayName, familyGroups, appendUniqueEntries } = require('../timeline-data.js');
const collections = require('../collections.js');

test('parses the bundled starter data', () => {
  const csv = fs.readFileSync(path.join(__dirname, '..', 'starter-data.csv'), 'utf8');
  const entries = parseCSV(csv, 2026);
  assert.equal(entries.length, 4);
  assert.deepEqual(entries.reduce((counts, entry) => {
    counts[entry.type] = (counts[entry.type] || 0) + 1;
    return counts;
  }, {}), { p: 2, e: 1, t: 1 });
  assert.equal(displayName(entries[1]), 'Marie Sklodowska → Curie');
});

test('parses quoted commas, escaped quotes, and embedded newlines', () => {
  const entries = parseCSV('t,"A ""quoted"", thing",1980\r\ne,"First\nsecond",2000,2001', 2026);
  assert.equal(entries[0].name, 'A "quoted", thing');
  assert.equal(entries[1].name, 'First\nsecond');
});

test('exports all entry types with CSV escaping and preserves them on import', () => {
  const entries = parseCSV('p,"Ana, María","O""Brien",Jones,1980,\ne,"First\nsecond",2000,2001\nt,Milestone,1990', 2026);
  const csv = toCSV(entries);
  assert.equal(csv, '\uFEFFp,"Ana, María","O""Brien",Jones,1980,\r\ne,"First\nsecond",2000,2001\r\nt,Milestone,1990\r\n');
  assert.deepEqual(parseCSV(csv, 2026), entries);
});

test('does not export an empty or invalid timeline', () => {
  assert.throws(() => toCSV([]), /timeline is empty/i);
  assert.throws(() => toCSV([{ type: 'invalid' }]), /Type must be/);
});

test('blocks spreadsheet formulas in every user-controlled text field', () => {
  const person = { type: 'p', firstName: 'Ada', birthName: 'Smith', marriedName: 'Jones', start: 1980, end: null };
  for (const [field, label] of [['firstName', 'first name'], ['birthName', 'birth surname'], ['marriedName', 'married surname']]) {
    for (const prefix of ['=', '+', '-', '@']) {
      assert.throws(() => toCSV([{ ...person, [field]: `${prefix}formula` }]), new RegExp(`${label} could be interpreted`));
    }
  }
  for (const type of ['e', 't']) {
    for (const prefix of ['=', '+', '-', '@', ' \t=', '\u0000+', '\u200b-']) {
      const entry = { type, name: `${prefix}formula`, start: 2000, end: 2001 };
      assert.throws(() => toCSV([person, entry]), /Entry 2 .*name could be interpreted/);
    }
  }
});

test('preserves imported formula-like text and safely round-trips non-leading operators', () => {
  const unsafe = parseCSV('t,=1+1,2000', 2026);
  assert.equal(unsafe[0].name, '=1+1');
  assert.throws(() => toCSV(unsafe), /spreadsheet formula/);
  const safe = parseCSV('t,"A, =1+1",2000\ne,Email @ home,2001,2002', 2026);
  assert.deepEqual(parseCSV(toCSV(safe), 2026), safe);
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

test('all collections parse and overlapping entries are skipped on import', () => {
  const parsed = collections.map(collection => parseCSV(collection.csv, 2026));
  assert.equal(new Set(collections.map(collection => collection.id)).size, collections.length);
  const first = appendUniqueEntries([], parsed[1]);
  const repeated = appendUniqueEntries(first.entries, parsed[1]);
  assert.equal(repeated.added, 0);
  assert.equal(repeated.skipped, parsed[1].length);
  const overlapping = appendUniqueEntries(first.entries, parsed[2]);
  assert.equal(overlapping.added, 4);
  assert.equal(overlapping.skipped, 6);
  assert.equal(overlapping.entries.length, first.entries.length + 4);
});

test('duplicate detection compares all relevant fields and skips duplicates within an import', () => {
  const existing = parseCSV('e,Event,1900,1905\np,Ada,Smith,,1900,1980', 2026);
  const incoming = parseCSV('e,Event,1900,1905\ne,Event,1900,1906\np,Ada,Smith,,1900,1980\np,Ada,Smith,Jones,1900,1980\nt,Thing,1900\nt,Thing,1900', 2026);
  const result = appendUniqueEntries(existing, incoming);
  assert.equal(result.added, 3);
  assert.equal(result.skipped, 3);
  assert.deepEqual(result.entries.slice(0, existing.length), existing);
});

test('world events collection skips an exact entry from the example', () => {
  const example = parseCSV(fs.readFileSync(path.join(__dirname, '..', 'starter-data.csv'), 'utf8'), 2026);
  const result = appendUniqueEntries(example, parseCSV(collections.find(collection => collection.id === 'world-events').csv, 2026));
  assert.equal(result.skipped, 2);
});

test('new collections skip overlapping events already imported from other collections', () => {
  const getEntries = id => parseCSV(collections.find(collection => collection.id === id).csv, 2026);
  const existing = getEntries('world-events').concat(getEntries('surprising-overlaps'));
  const space = appendUniqueEntries(existing, getEntries('space-exploration'));
  assert.equal(space.skipped, 2);
  assert.ok(space.added > 0);
  const inventions = appendUniqueEntries(space.entries, getEntries('inventions'));
  assert.equal(inventions.skipped, 1);
  assert.ok(inventions.added > 0);
});

test('inventions include the requested milestones and classic literature can be imported without duplicates', () => {
  const getEntries = id => parseCSV(collections.find(collection => collection.id === id).csv, 2026);
  const inventions = getEntries('inventions');
  for (const [name, year] of [
    ['Tremont House opens with indoor plumbing', 1829],
    ['Benz automobile patent application', 1886],
    ['Machine-sliced bread sold', 1928]
  ]) {
    assert.ok(inventions.some(entry => entry.type === 't' && entry.name === name && entry.start === year));
  }
  const literature = getEntries('classic-literature');
  assert.ok(literature.some(entry => entry.name === 'Pride and Prejudice by Jane Austen' && entry.start === 1813));
  const imported = appendUniqueEntries(inventions, literature);
  assert.equal(imported.added, literature.length);
  const repeated = appendUniqueEntries(imported.entries, literature);
  assert.equal(repeated.added, 0);
  assert.equal(repeated.skipped, literature.length);
});
