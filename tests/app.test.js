const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const TimelineData = require('../timeline-data.js');
const TimelineCollections = require('../collections.js');

async function startApp({ saved = null, fetch }) {
  const nodes = new Map();
  function node(id) {
    if (!nodes.has(id)) {
      nodes.set(id, {
        value: id === 'type-filter' ? 'all' : '',
        textContent: '',
        classList: { toggle() {} },
        listeners: {},
        addEventListener(type, handler) { this.listeners[type] = handler; },
        append() {},
        replaceChildren() {}
      });
    }
    return nodes.get(id);
  }
  const document = {
    getElementById: node,
    createElement: () => ({ textContent: '' }),
    querySelectorAll: () => []
  };
  const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  vm.runInNewContext(source, {
    document, TimelineData, TimelineCollections, fetch,
    localStorage: { getItem: () => saved }
  });
  await new Promise(resolve => setImmediate(resolve));
  return node;
}

test('a missing starter file leaves an empty timeline usable and reports the error', async () => {
  const node = await startApp({ fetch: async () => ({ ok: false, status: 404 }) });
  for (const id of ['add-open', 'import-open', 'export-csv', 'collection-select', 'collection-import']) {
    assert.equal(node(id).disabled, false);
  }
  assert.match(node('status').textContent, /HTTP 404.*still add or import/);
  assert.equal(node('entry-count').textContent, '0 ENTRIES');
});

test('exporting an empty timeline reports why no file was downloaded', async () => {
  const node = await startApp({ saved: '[]', fetch: () => { throw new Error('Should not fetch starter data'); } });
  node('export-csv').listeners.click();
  assert.match(node('status').textContent, /Could not export timeline: The timeline is empty/);
});

test('invalid saved data still blocks editing rather than being replaced', async () => {
  const node = await startApp({
    saved: '{invalid',
    fetch: () => { throw new Error('Should not fetch starter data'); }
  });
  assert.equal(node('add-open').disabled, true);
  assert.equal(node('export-csv').disabled, true);
  assert.match(node('status').textContent, /Could not load your timeline/);
});
