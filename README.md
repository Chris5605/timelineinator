# Timelineinator

Timelineinator is a browser-based workspace for seeing people, events, and things together on a horizontal timeline. It starts with the included starter CSV. Add, edit, delete, search, and filter entries, or import a collection or your own CSV.

## Run locally

You need a modern browser with JavaScript enabled and a local web server. The app has no package dependencies or build step.

From this directory, start a server using one of these options:

**Python** (if installed):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

**Node.js** (if installed): run this PowerShell command from the project directory:

```powershell
node -e "const http=require('http'),fs=require('fs'),path=require('path'); const files={'/':'index.html','/index.html':'index.html','/styles.css':'styles.css','/app.js':'app.js','/timeline-data.js':'timeline-data.js','/collections.js':'collections.js','/starter-data.csv':'starter-data.csv'}; const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.csv':'text/csv; charset=utf-8'}; http.createServer((req,res)=>{const file=files[new URL(req.url,'http://localhost').pathname]; if(!file){res.writeHead(404);res.end('Not found');return;} fs.readFile(file,(err,data)=>{if(err){res.writeHead(500);res.end('Could not read file');return;} res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(data);});}).listen(8000,'127.0.0.1',()=>console.log('Open http://localhost:8000'))"
```

Open **http://localhost:8000** in your browser. Stop the server with `Ctrl+C` in the terminal. Use a server rather than opening the HTML file directly: browsers may block loading the example CSV from a `file:` URL. If port 8000 is occupied, choose a different port in the command and URL.

The tracked `starter-data.csv` is used for new timelines and restoring the example. Existing saved timelines are unchanged. If the starter file cannot be loaded, the app reports the error and starts with an empty timeline so you can still add or import entries. The separate, ignored `example-data.csv`, if present locally, is not deployed; import it manually if you want to use it.

## Use the timeline

- **Add:** Select **Add to timeline**, choose a type, fill in the fields, and select **Save entry**. A person needs a first name, birth surname, and birth year; a married surname and death year are optional. Leave the death year blank for someone living. Events need a name, start year, and end year. Things need a name and a year.
- **Edit or delete:** Use the **Edit** or **Delete** controls next to an entry. Deletion asks for confirmation.
- **Explore:** Search by displayed name or date, or filter by type. Scroll the timeline horizontally to explore its years. Entries are ordered by their starting year. People and events appear as bars; things appear as diamonds. A living person's bar extends to the current year.
- **Group by surname:** Check **Group by surname** to group people by birth and married surnames. A person appears in both groups when both are shared with others. A one-person group is hidden if that person belongs to a shared group; if neither surname is shared, the person appears once under their birth surname. Groups are determined from the entire timeline before search and type filters are applied. Matching ignores case and repeated spaces; shared surnames do not confirm family relationships. People are ordered by birth year within each group, followed by events and things in chronological order. Uncheck the box to return to the chronological view. The checkbox resets when the page is reloaded.
- **Import a collection:** Choose **World events**, **Famous people**, **Surprising overlaps**, **Space exploration**, **Inventions and technology**, or **Classic literature**, then select **Import**. Entries are appended and saved locally. Exact duplicates already on the timeline or repeated within a collection are skipped, with counts shown afterward. Matching compares every stored field, including name spelling, capitalization, and years; similar but differently worded entries are not considered duplicates. Search or type filters may hide newly added entries. You can edit or delete collection entries like any others.
- **Import:** Select **Import CSV**, choose a file, and choose whether to append its entries or replace the timeline. Replacement asks for confirmation. The entire file is validated before any entries are added; errors include the CSV line number when applicable. Fix the file and try again if an import fails.
- **Export:** Select **Export CSV** to download `timeline.csv` as a backup. It contains every entry, including entries hidden by search or filters, in a format you can import later. Add at least one entry before exporting. To protect spreadsheet users, export is blocked if a name or surname starts with `=`, `+`, `-`, or `@`, including after leading whitespace or control characters. Clear filters and edit the indicated entry before exporting. Imports retain formula prefixes and do not add or remove formula-escaping characters.
- **Clear the timeline:** Select **Clear timeline** below the timeline and confirm. This deletes all entries, including entries hidden by search or filters, and cannot be undone. The empty timeline remains empty after reloading. You can then add entries, import collections or a CSV, or restore the example.
- **Restore the example:** Select **Restore example data** below the timeline and confirm. This replaces the current timeline and cannot be undone.

Changes are saved automatically in this browser's local storage for this site and port. They do not sync across browsers or devices and may be erased if browser site data is cleared or private browsing ends. Use one tab at a time: an older tab can overwrite changes made in another. The app does not upload data; anyone with access to this browser profile may be able to read it. Keep exported or original CSV files as backups. There is currently no undo.

## CSV format

Use UTF-8, one entry per row, **without a header**. The first column identifies the type. Fully blank rows are ignored. Spaces around fields are trimmed. Use normal CSV quoting for fields containing commas, line breaks, or double quotes; represent a double quote inside a quoted field as `""`.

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

## Collection sources

The starter collections use year-level dates. Boundaries for historical events can be defined differently.

- World events: [French Revolution](https://www.britannica.com/event/French-Revolution), [Haitian and Indian independence](https://www.historyofthe.world/tour/end-of-empires), [World Wars](http://news.bbc.co.uk/nol/ukfs_news/mobile/newsid_990000/newsid_999700/999717.stm), [Great Depression](https://www.history.com/articles/great-depression-history), [United Nations](https://www.un.org/en/about-us/history-of-the-un), [Apollo 11](https://www.nasa.gov/mission/apollo-11/), [Berlin Wall](https://www.dhm.de/archiv/ausstellungen/1989/en/index.html), [South African election](https://tpy.nelsonmandela.org/pages/part-i-democratic-breakthrough/setting-the-agenda/election).
- Famous people: [Lincoln](https://www.nps.gov/abli/learn/historyculture/lincoln-time-line-and-other-resource-materials.htm), [Darwin](https://www.britannica.com/biography/Charles-Darwin), [Nightingale](https://www.britannica.com/biography/Florence-Nightingale), [Curie](https://www.nobelprize.org/prizes/physics/1903/marie-curie/biographical/), [Gandhi](https://www.britannica.com/biography/Mahatma-Gandhi), [Einstein](https://www.nobelprize.org/prizes/physics/1921/einstein/biographical/), [Kahlo](https://www.britannica.com/biography/Frida-Kahlo), [Parks](https://home.nps.gov/people/rosa-parks.htm), [Mandela](https://www.britannica.com/biography/Nelson-Mandela), [King](https://www.britannica.com/biography/Martin-Luther-King-Jr).
- Surprising overlaps: [Lincoln and Darwin](https://www.britannica.com/biography/The-Darwin-Lincoln-Double-Bicentennial-2222484), the above biographies, [Nintendo](https://www.nintendo.com/us/about/), [Eiffel Tower](https://www.toureiffel.paris/en/the-monument/history), [first powered flight](https://airandspace.si.edu/explore/stories/innovators-early-flight), [Gagarin](https://www.nhiarchives.com/history/space-timeline/).
- Space exploration: [Sputnik, Voyager, Hubble, and ISS](https://www.nasa.gov/history/explore-nasas-history/), [Gagarin](https://www.nhiarchives.com/history/space-timeline/), [Apollo 11](https://www.nasa.gov/mission/apollo-11/), [Perseverance](https://www.jpl.nasa.gov/news/touchdown-nasas-mars-perseverance-rover-safely-lands-on-red-planet/), [Webb](https://science.nasa.gov/mission/webb/).
- Inventions and technology: [Tremont House plumbing](https://www.britannica.com/today-in-history/October-16-1829-Americas-First-Modern-Luxury-Hotels-Grand-Opening), [telephone](https://americanhistory.si.edu/collections/nmah_689864), [Benz automobile patent application](https://group.mercedes-benz.com/company/tradition/company-history/1885-1886.html), [powered flight](https://airandspace.si.edu/explore/stories/innovators-early-flight), [sliced bread](https://www.smithsonianmag.com/smart-news/take-look-patents-behind-sliced-bread-180963870/), [transistor](https://www.computerhistory.org/revolution/story/273), [Intel 4004](https://www.computerhistory.org/revolution/digital-logic/12/285), [Web proposal](https://worldwideweb.web.cern.ch/history/), [iPhone](https://www.apple.com/ie/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/). The plumbing entry marks one hotel's opening, not the invention of plumbing.
- Classic literature: [Britannica's chronological list of novels](https://www.britannica.com/topic/list-of-novels-2029972). Years mark first publication; the *Don Quixote* entry refers to its first part.

## Tests

With Node.js installed, run:

```powershell
node --test tests\*.test.js
```

The tests cover startup failure handling, the example, CSV import and export, quoting and validation, year rules, name presentation, surname grouping, and collection imports.
