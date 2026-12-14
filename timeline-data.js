(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TimelineData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function validateEntry(input, currentYear = new Date().getFullYear()) {
    const type = input.type;
    if (!['p', 'e', 't'].includes(type)) throw new Error('Type must be p, e, or t.');
    const text = value => String(value == null ? '' : value).trim();
    const year = (value, label, optional) => {
      const raw = text(value);
      if (!raw && optional) return null;
      if (!/^\d{1,4}$/.test(raw) || Number(raw) < 1) throw new Error(`${label} must be a whole year from 1 to 9999.`);
      return Number(raw);
    };
    const start = year(input.start, type === 'p' ? 'Birth year' : type === 'e' ? 'Start year' : 'Year', false);
    const end = type === 't' ? null : year(input.end, type === 'p' ? 'Death year' : 'End year', type === 'p');
    if (end !== null && end < start) throw new Error('The end year cannot be earlier than the start year.');
    if (type === 'p' && end === null && start > currentYear) throw new Error('A living person cannot have a birth year in the future.');
    if (type === 'p') {
      const firstName = text(input.firstName);
      const birthName = text(input.birthName);
      const marriedName = text(input.marriedName);
      if (!firstName || !birthName) throw new Error('First name and birth surname are required.');
      return { type, firstName, birthName, marriedName, start, end };
    }
    const name = text(input.name);
    if (!name) throw new Error('Name is required.');
    return { type, name, start, end };
  }

  function parseRows(csv) {
    const rows = [];
    let row = [], field = '', quoted = false, closedQuote = false, line = 1, rowLine = 1;
    csv = csv.replace(/^\uFEFF/, '');
    for (let i = 0; i < csv.length; i++) {
      const char = csv[i];
      if (quoted) {
        if (char === '"') {
          if (csv[i + 1] === '"') { field += '"'; i++; }
          else { quoted = false; closedQuote = true; }
        } else {
          if (char === '\n') line++;
          field += char;
        }
      } else if (char === '"') {
        if (field || closedQuote) throw new Error(`Line ${line}: unexpected quote.`);
        quoted = true;
      } else if (char === ',') {
        row.push(field); field = ''; closedQuote = false;
      } else if (char === '\n' || char === '\r') {
        if (char === '\r' && csv[i + 1] === '\n') i++;
        row.push(field); rows.push({ fields: row, line: rowLine });
        row = []; field = ''; closedQuote = false; line++; rowLine = line;
      } else {
        if (closedQuote) throw new Error(`Line ${line}: unexpected character after closing quote.`);
        field += char;
      }
    }
    if (quoted) throw new Error(`Line ${rowLine}: unterminated quoted field.`);
    if (field || row.length || closedQuote) { row.push(field); rows.push({ fields: row, line: rowLine }); }
    return rows;
  }

  function parseCSV(csv, currentYear) {
    const entries = [];
    for (const row of parseRows(csv)) {
      const fields = row.fields.map(field => field.trim());
      if (fields.every(field => !field)) continue;
      const type = fields[0].toLowerCase();
      try {
        if (fields.length > 6 && fields.slice(6).some(Boolean)) throw new Error('Too many columns.');
        let input;
        if (type === 'p') input = { type, firstName: fields[1], birthName: fields[2], marriedName: fields[3], start: fields[4], end: fields[5] };
        else if (type === 'e') {
          if (fields.slice(4).some(Boolean)) throw new Error('Unexpected extra values for an event.');
          input = { type, name: fields[1], start: fields[2], end: fields[3] };
        } else if (type === 't') {
          if (fields.slice(3).some(Boolean)) throw new Error('Unexpected extra values for a thing.');
          input = { type, name: fields[1], start: fields[2] };
        } else throw new Error('Type must be p, e, or t.');
        entries.push(validateEntry(input, currentYear));
      } catch (error) {
        throw new Error(`Line ${row.line}: ${error.message}`);
      }
    }
    if (!entries.length) throw new Error('The CSV does not contain any entries.');
    return entries;
  }

  function toCSV(entries) {
    if (!entries.length) throw new Error('The timeline is empty. Add entries before exporting.');
    const escape = value => {
      const text = value == null ? '' : String(value);
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const rows = entries.map((input, index) => {
      const entry = validateEntry(input);
      const textFields = entry.type === 'p'
        ? [['first name', entry.firstName], ['birth surname', entry.birthName], ['married surname', entry.marriedName]]
        : [['name', entry.name]];
      for (const [label, value] of textFields) {
        if (/^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200d\u2060\ufeff]*[=+\-@]/u.test(value)) {
          throw new Error(`Entry ${index + 1} (${displayName(entry)}): ${label} could be interpreted as a spreadsheet formula. Clear filters and edit this entry before exporting.`);
        }
      }
      const fields = entry.type === 'p'
        ? [entry.type, entry.firstName, entry.birthName, entry.marriedName, entry.start, entry.end]
        : entry.type === 'e'
          ? [entry.type, entry.name, entry.start, entry.end]
          : [entry.type, entry.name, entry.start];
      return fields.map(escape).join(',');
    });
    return `\uFEFF${rows.join('\r\n')}\r\n`;
  }

  function displayName(entry) {
    if (entry.type !== 'p') return entry.name;
    const surname = entry.marriedName && entry.marriedName !== entry.birthName
      ? `${entry.birthName} → ${entry.marriedName}` : entry.birthName;
    return `${entry.firstName} ${surname}`;
  }

  function appendUniqueEntries(existing, incoming) {
    const key = entry => JSON.stringify(entry.type === 'p'
      ? [entry.type, entry.firstName, entry.birthName, entry.marriedName, entry.start, entry.end]
      : [entry.type, entry.name, entry.start, entry.end]);
    const seen = new Set(existing.map(key));
    const added = [];
    incoming.forEach(entry => {
      const entryKey = key(entry);
      if (!seen.has(entryKey)) {
        seen.add(entryKey);
        added.push(entry);
      }
    });
    return { entries: existing.concat(added), added: added.length, skipped: incoming.length - added.length };
  }

  function surnameKey(name) {
    return name.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function familyGroups(entries) {
    const groups = new Map();
    entries.forEach((entry, index) => {
      if (entry.type !== 'p') return;
      const seen = new Set();
      [entry.birthName, entry.marriedName].forEach(name => {
        const key = surnameKey(name);
        if (!key || seen.has(key)) return;
        seen.add(key);
        if (!groups.has(key)) groups.set(key, { name: name.trim(), members: [] });
        groups.get(key).members.push(index);
      });
    });
    const sharedMembers = new Set();
    groups.forEach(group => {
      if (group.members.length > 1) group.members.forEach(index => sharedMembers.add(index));
    });
    return Array.from(groups.entries())
      .filter(([key, group]) => group.members.length > 1 ||
        (!sharedMembers.has(group.members[0]) && key === surnameKey(entries[group.members[0]].birthName)))
      .map(([, group]) => group)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }

  return { validateEntry, parseCSV, toCSV, displayName, familyGroups, appendUniqueEntries };
});
