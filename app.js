/* global TimelineData, TimelineCollections */
(function () {
  'use strict';

  const storageKey = 'timelineinator.entries.v1';
  const $ = id => document.getElementById(id);
  const timeline = $('timeline');
  const status = $('status');
  const entryDialog = $('entry-dialog');
  const entryForm = $('entry-form');
  const importDialog = $('import-dialog');
  const importForm = $('import-form');
  let entries = [];
  let editingIndex = null;
  let ready = false;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  function setReady(value) {
    ready = value;
    ['add-open', 'import-open', 'export-csv', 'search', 'type-filter', 'group-families', 'collection-select', 'collection-import', 'clear-timeline'].forEach(id => { $(id).disabled = !value; });
  }

  function save(next) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (error) {
      setStatus(`Could not save your timeline in this browser: ${error.message}`, true);
      return false;
    }
    entries = next;
    render();
    return true;
  }

  async function loadExample() {
    const response = await fetch('starter-data.csv');
    if (!response.ok) throw new Error(`Could not load example data (HTTP ${response.status}).`);
    return TimelineData.parseCSV(await response.text());
  }

  async function initialize() {
    setReady(false);
    setStatus('Loading your timeline…');
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) throw new Error('Saved data is not a list of entries.');
        entries = parsed.map(entry => TimelineData.validateEntry(entry));
      } else {
        try {
          entries = await loadExample();
        } catch (error) {
          setReady(true);
          render();
          setStatus(`Could not load example data: ${error.message} You can still add or import entries.`, true);
          return;
        }
      }
      setReady(true);
      setStatus('');
      render();
    } catch (error) {
      setStatus(`Could not load your timeline: ${error.message} Use “Restore example data” to start over.`, true);
      timeline.textContent = '';
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function dateLabel(entry) {
    if (entry.type === 't') return String(entry.start);
    return `${entry.start} – ${entry.end === null ? 'present · living' : entry.end}`;
  }

  function render() {
    const query = $('search').value.trim().toLowerCase();
    const filter = $('type-filter').value;
    const matches = entries.map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => (filter === 'all' || entry.type === filter) &&
        `${TimelineData.displayName(entry)} ${dateLabel(entry)}`.toLowerCase().includes(query))
      .sort((a, b) => a.entry.start - b.entry.start || a.index - b.index);
    const grouped = $('group-families').checked;
    $('family-note').hidden = !grouped;
    let visible = matches;
    if (grouped) {
      const byIndex = new Map(matches.map(item => [item.index, item]));
      visible = [];
      TimelineData.familyGroups(entries).forEach(group => {
        const members = group.members.map(index => byIndex.get(index)).filter(Boolean)
          .sort((a, b) => a.entry.start - b.entry.start || a.index - b.index);
        members.forEach((member, position) => visible.push({ ...member, heading: position === 0 ? group.name : null }));
      });
      const other = matches.filter(({ entry }) => entry.type !== 'p');
      other.forEach((item, position) => visible.push({ ...item, heading: position === 0 ? 'Events and things' : null }));
    }
    $('entry-count').textContent = `${entries.length} ${entries.length === 1 ? 'ENTRY' : 'ENTRIES'}`;
    timeline.replaceChildren();
    if (!visible.length) {
      timeline.append(element('div', 'empty-state', entries.length ? 'No entries match your search. Try another filter.' : 'Your timeline is empty. Add an entry to get started.'));
      return;
    }

    const currentYear = new Date().getFullYear();
    const ends = visible.map(({ entry }) => entry.end === null && entry.type === 'p' ? currentYear : (entry.end === null ? entry.start : entry.end));
    const min = Math.max(1, visible.reduce((lowest, { entry }) => Math.min(lowest, entry.start), 9999) - 2);
    const max = Math.min(9999, ends.reduce((highest, end) => Math.max(highest, end), 1) + 2);
    const span = Math.max(1, max - min);
    const width = Math.max(800, Math.min(4000, span * 9));
    const scale = element('div', 'timeline-inner');
    scale.style.setProperty('--track-width', `${width}px`);
    const axis = element('div', 'axis');
    axis.append(element('div', 'axis-label', 'ENTRY / YEAR'));
    const axisTrack = element('div', 'axis-track');
    const roughStep = span / 8;
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const fraction = roughStep / magnitude;
    const step = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * magnitude;
    const ticks = [];
    for (let year = Math.ceil(min / step) * step; year <= max; year += step) {
      const position = (year - min) / span * 100;
      ticks.push(position);
      const tick = element('span', 'axis-tick', String(year));
      tick.style.left = `${position}%`;
      axisTrack.append(tick);
    }
    axis.append(axisTrack);
    scale.append(axis);

    visible.forEach(({ entry, index, heading }, rowIndex) => {
      if (heading) {
        const groupHeading = element('div', 'group-heading');
        groupHeading.append(element('span', '', heading));
        scale.append(groupHeading);
      }
      const row = element('div', 'timeline-row');
      const label = element('div', 'row-label');
      const info = element('div', 'row-info');
      info.append(element('div', 'row-name', TimelineData.displayName(entry)));
      info.append(element('div', 'row-meta', `${entry.type === 'p' ? 'PERSON' : entry.type === 'e' ? 'EVENT' : 'THING'}  ·  ${dateLabel(entry)}`));
      const actions = element('div', 'row-actions');
      const edit = element('button', 'row-action', 'Edit');
      edit.type = 'button';
      edit.setAttribute('aria-label', `Edit ${TimelineData.displayName(entry)}`);
      edit.addEventListener('click', () => openEntry(index));
      const remove = element('button', 'row-action', 'Delete');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Delete ${TimelineData.displayName(entry)}`);
      remove.addEventListener('click', () => {
        if (window.confirm(`Delete "${TimelineData.displayName(entry)}" from your timeline?`)) {
          if (save(entries.filter((_, itemIndex) => itemIndex !== index))) setStatus('Entry deleted.');
        }
      });
      actions.append(edit, remove);
      label.append(info, actions);
      const track = element('div', 'row-track');
      ticks.forEach(position => {
        const gridline = element('span', 'gridline');
        gridline.style.left = `${position}%`;
        track.append(gridline);
      });
      const bar = element('div', `timeline-bar type-${entry.type}`);
      const end = ends[rowIndex];
      bar.style.left = `${(entry.start - min) / span * 100}%`;
      if (entry.type !== 't') bar.style.width = `${Math.max((end - entry.start) / span * 100, 0.3)}%`;
      bar.title = `${TimelineData.displayName(entry)}: ${dateLabel(entry)}`;
      bar.setAttribute('aria-hidden', 'true');
      track.append(bar);
      row.append(label, track);
      scale.append(row);
    });
    timeline.append(scale);
  }

  function updateEntryFields() {
    const type = $('entry-type').value;
    $('person-fields').hidden = type !== 'p';
    $('name-fields').hidden = type === 'p';
    $('end-field').hidden = type === 't';
    $('start-label').textContent = type === 'p' ? 'Birth year' : type === 'e' ? 'Start year' : 'Year';
    $('end-label').textContent = type === 'p' ? 'Death year (leave blank if living)' : 'End year';
    entryForm.elements.firstName.required = type === 'p';
    entryForm.elements.birthName.required = type === 'p';
    entryForm.elements.name.required = type !== 'p';
    entryForm.elements.end.required = type === 'e';
  }

  function openEntry(index = null) {
    if (!ready) return;
    editingIndex = index;
    entryForm.reset();
    $('entry-error').textContent = '';
    $('entry-title').textContent = index === null ? 'Add an entry' : 'Edit entry';
    if (index !== null) {
      const entry = entries[index];
      for (const [key, value] of Object.entries(entry)) {
        if (entryForm.elements[key]) entryForm.elements[key].value = value === null ? '' : value;
      }
    }
    updateEntryFields();
    entryDialog.showModal();
  }

  $('add-open').addEventListener('click', () => openEntry());
  $('entry-type').addEventListener('change', updateEntryFields);
  entryForm.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(entryForm));
      const entry = TimelineData.validateEntry(data);
      const next = entries.slice();
      if (editingIndex === null) next.push(entry);
      else next[editingIndex] = entry;
      if (save(next)) {
        entryDialog.close();
        setStatus(editingIndex === null ? 'Entry added.' : 'Entry updated.');
      } else {
        $('entry-error').textContent = status.textContent;
      }
    } catch (error) {
      $('entry-error').textContent = error.message;
    }
  });

  $('import-open').addEventListener('click', () => {
    importForm.reset();
    $('import-error').textContent = '';
    importDialog.showModal();
  });
  $('export-csv').addEventListener('click', () => {
    try {
      const csv = TimelineData.toCSV(entries);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      try {
        const link = document.createElement('a');
        link.href = url;
        link.download = 'timeline.csv';
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setStatus('CSV download started.');
    } catch (error) {
      setStatus(`Could not export timeline: ${error.message}`, true);
    }
  });
  importForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = importForm.querySelector('[type="submit"]');
    button.disabled = true;
    $('import-error').textContent = '';
    try {
      const file = $('import-file').files[0];
      if (!file) throw new Error('Choose a CSV file to import.');
      const imported = TimelineData.parseCSV(await file.text());
      const replacing = $('import-mode').value === 'replace';
      if (replacing && !window.confirm('Replace all entries in your current timeline?')) return;
      if (save(replacing ? imported : entries.concat(imported))) {
        importDialog.close();
        setStatus(`Imported ${imported.length} ${imported.length === 1 ? 'entry' : 'entries'}.`);
      } else {
        $('import-error').textContent = status.textContent;
      }
    } catch (error) {
      $('import-error').textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
  $('search').addEventListener('input', render);
  $('type-filter').addEventListener('change', render);
  $('group-families').addEventListener('change', render);
  TimelineCollections.forEach(collection => {
    const option = element('option', '', collection.name);
    option.value = collection.id;
    $('collection-select').append(option);
  });
  $('collection-select').addEventListener('change', () => {
    const collection = TimelineCollections.find(item => item.id === $('collection-select').value);
    $('collection-description').textContent = collection ? collection.description : '';
  });
  $('collection-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const collection = TimelineCollections.find(item => item.id === $('collection-select').value);
      if (!collection) throw new Error('Choose a collection to import.');
      const imported = TimelineData.parseCSV(collection.csv);
      const result = TimelineData.appendUniqueEntries(entries, imported);
      if (result.added && !save(result.entries)) return;
      const hidden = $('search').value.trim() || $('type-filter').value !== 'all';
      setStatus(`Added ${result.added} ${result.added === 1 ? 'entry' : 'entries'}; skipped ${result.skipped} exact ${result.skipped === 1 ? 'duplicate' : 'duplicates'}.${result.added && hidden ? ' Active filters may hide imported entries.' : ''}`);
    } catch (error) {
      setStatus(`Could not import collection: ${error.message}`, true);
    }
  });
  $('clear-timeline').addEventListener('click', () => {
    if (!entries.length) {
      setStatus('The timeline is already empty.');
      return;
    }
    if (!window.confirm('Delete all entries, including any hidden by filters? This cannot be undone.')) return;
    if (save([])) setStatus('Timeline cleared.');
  });
  $('reset-example').addEventListener('click', async () => {
    if (!window.confirm('Replace your current timeline with the example data? This cannot be undone.')) return;
    try {
      const example = await loadExample();
      if (save(example)) {
        setReady(true);
        setStatus('Example data restored.');
      }
    } catch (error) {
      setStatus(`Could not restore example data: ${error.message}`, true);
    }
  });
  initialize();
})();
