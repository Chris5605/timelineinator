# Change log

## Inventions and classic literature

- Added indoor plumbing, the automobile, and sliced bread milestones to the inventions collection.
- Added a classic literature collection of novels by publication year, with sources and import tests.

## Expanded collections and timeline clearing

- Expanded all three existing collections and added space exploration and inventions collections.
- Added a confirmed action to clear every timeline entry, including entries hidden by filters.
- Updated collection sources, usage instructions, and duplicate-import tests.

## Importable collections

- Added curated world events, famous people, and surprising-overlap collections with a dropdown and import button.
- Added exact duplicate skipping and import feedback; documented collection sources and updated the local Node server command.
- Added tests for collection data and duplicate handling.

## Simplified surname groups

- Hid redundant one-person surname groups while keeping every person visible.
- Removed possible-relative suggestions and their inference rules.

## Surname grouping

- Added an optional surname-grouped view, with people listed under their birth and married surnames and events and things in a separate section.
- Added explicitly tentative parent, child, and spouse suggestions based on surname and year rules.
- Documented the inference rules and added tests for grouping and relationship boundaries.

## Timeline appearance

- Changed event bars and their legend marker to a distinct plum color.
- Reduced row spacing and enlarged timeline bars and single-year markers.

## Simplified layout

- Removed the introductory banner and decorative text, keeping the title and timeline controls together.
- Moved the legend beside the filters and simplified the dialog headings.

## Initial application

- Added a dependency-free browser app with a horizontal timeline for people, events, and things.
- Added search, type filtering, entry creation, editing, deletion, and restoration of the bundled example.
- Added CSV import with append/replace options, validation, and local browser persistence.
- Added responsive styling, keyboard-accessible controls, and status/error messages.
- Aligned timeline gridlines with year labels and documented the single-tab storage limitation.
- Added a README with setup, usage, data format, persistence, and testing instructions.
- Added focused tests for the example CSV, parsing, validation, and name display.
