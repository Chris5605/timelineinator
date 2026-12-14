# Timelineinator

Timelineinator is a browser-based workspace for seeing people, events, and things together on a horizontal timeline. It starts with the included example CSV. Add, edit, delete, search, and filter entries, or import your own CSV.

## Run locally

You need a modern browser with JavaScript enabled and a local web server. The app has no package dependencies or build step.

From this directory, start a server using one of these options:

**Python** (if installed):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

**Node.js** (if installed): run this PowerShell command from the project directory:

```powershell
node -e "const http=require('http'),fs=require('fs'),path=require('path'); const files={'/':'index.html','/index.html':'index.html','/styles.css':'styles.css','/app.js':'app.js','/timeline-data.js':'timeline-data.js','/example-data.csv':'example-data.csv'}; const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.csv':'text/csv; charset=utf-8'}; http.createServer((req,res)=>{const file=files[new URL(req.url,'http://localhost').pathname]; if(!file){res.writeHead(404);res.end('Not found');return;} fs.readFile(file,(err,data)=>{if(err){res.writeHead(500);res.end('Could not read file');return;} res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(data);});}).listen(8000,'127.0.0.1',()=>console.log('Open http://localhost:8000'))"
```

Open **http://localhost:8000** in your browser. Stop the server with `Ctrl+C` in the terminal. Use a server rather than opening the HTML file directly: browsers may block loading the example CSV from a `file:` URL. If port 8000 is occupied, choose a different port in the command and URL.

## Use the timeline

- **Add:** Select **Add to timeline**, choose a type, fill in the fields, and select **Save entry**. A person needs a first name, birth surname, and birth year; a married surname and death year are optional. Leave the death year blank for someone living. Events need a name, start year, and end year. Things need a name and a year.
- **Edit or delete:** Use the **Edit** or **Delete** controls next to an entry. Deletion asks for confirmation.
- **Explore:** Search by displayed name or date, or filter by type. Scroll the timeline horizontally to explore its years. Entries are ordered by their starting year. People and events appear as bars; things appear as diamonds. A living person's bar extends to the current year.
- **Group by surname:** Check **Group by surname** to group people by birth and married surnames. A person appears in both groups when both are shared with others. A one-person group is hidden if that person belongs to a shared group; if neither surname is shared, the person appears once under their birth surname. Groups are determined from the entire timeline before search and type filters are applied. Matching ignores case and repeated spaces; shared surnames do not confirm family relationships. People are ordered by birth year within each group, followed by events and things in chronological order. Uncheck the box to return to the chronological view. The checkbox resets when the page is reloaded.
- **Import:** Select **Import CSV**, choose a file, and choose whether to append its entries or replace the timeline. Replacement asks for confirmation. The entire file is validated before any entries are added; errors include the CSV line number when applicable. Fix the file and try again if an import fails.
- **Restore the example:** Select **Restore example data** below the timeline and confirm. This replaces the current timeline and cannot be undone.

Changes are saved automatically in this browser's local storage for this site and port. They do not sync across browsers or devices and may be erased if browser site data is cleared or private browsing ends. Use one tab at a time: an older tab can overwrite changes made in another. The app does not upload data; anyone with access to this browser profile may be able to read it. Keep your original CSV files as backups. There is currently no CSV export or undo.

## CSV format

Use UTF-8, one entry per row, **without a header**. The first column identifies the type. The example's empty first row and other fully blank rows are ignored. Spaces around fields are trimmed. Use normal CSV quoting for fields containing commas, line breaks, or double quotes; represent a double quote inside a quoted field as `""`.

| Type | Columns | Example |
| --- | --- | --- |
| Person | `p,first name,birth surname,married surname,birth year,death year` | `p,Ada,Smith,Jones,1950,` |
| Event | `e,name,start year,end year` | `e,An event,1980,1985` |
| Thing | `t,name,year` | `t,A milestone,1990` |

Type letters are case-insensitive. Person first names and birth surnames are required; married surnames and death years can be empty. An empty death year means the person is living, so their birth year cannot be in the future. If the married surname differs from the birth surname, both are displayed. Events require both years. Years must be whole numbers from 1 through 9999, and end years cannot precede start years. Future years are allowed for events, things, and people with a death year. Extra trailing empty columns are allowed, as in the example file.

Example with a comma in a name:

```csv
t,"A milestone, remembered",1990
```

## Tests

With Node.js installed, run:

```powershell
node --test tests\timeline-data.test.js
```

The tests cover the example, CSV quoting and validation, year rules, name presentation, and surname grouping.
