# Domain Glossary

Terms used in this plugin's code, issues, and UI. Use these exactly; noted synonyms are deliberate per-surface translations, not drift.

## Content type

The either/or choice of what a block lists: **events** or **activities**. Stored in the `contentType` block attribute whose value is the API path segment (`"events"` | `"activities"`): no mapping layer. Default `"events"`. A block shows one content type, never both.

## Event (Tapahtuma)

An item from the LinkedEvents events source, served by the API proxy at `/events` and `/events/:id`. UI label: *Tapahtumat*.

## Hobby (Harrastus / activity)

A recurring hobby/activity item from the separate LinkedEvents activity source. **In code and API paths the term is `activities`** (`/activities`, `/activities/:id`): the proxy has no `/hobbies` route. UI label: *Harrastukset*. "Hobby" is the spoken/UI-facing name; `activities` is the code name. Response shape is identical to Event.

Known asymmetries vs Event:

- Categories are separate vocabularies: `/keywords` lists event topics (14, e.g. `pori:topic:museum`), `/keywords?type=activities` lists hobby categories (85, e.g. `pori:sportsandoutdoors:dancing`). Both filter their own list type via `keyword=<id>`; the vocabularies do not overlap, so a chosen category never survives a content-type switch. Most hobby categories currently contain zero activities: an empty result is normal, not an error.
- Audiences are also separate vocabularies: `/audiences` lists event audiences, `/audiences?type=activities` lists hobby audiences (e.g. the ids behind Lapset/Nuoret; only `pori:audience:adults` exists in both). Same non-overlap rule as categories: clear the selection on a content-type switch.
- `/locations` applies to both.

## Event page (Tapahtumasivu)

The WordPress page (default `/tapahtuma/`) hosting the Single Event block. Deep links carry the item id in `?e=<id with ":" as ".">` and the content type in `?t=a` (hobby; absent = event, keeping old links valid). Each language has its own event page and events list page: the Polylang translation when linked, else a page at the language's default slug (`satakunta_events_page_slugs()`: `event`/`events`, `evenemanget`/`evenemang`, `veranstaltung`/`veranstaltungen`, `захід`/`події`), else the Finnish page.

The Single Event block is rendered entirely server-side in PHP (no frontend JS): `render.php` builds the full markup from the transient-cached fetch that also powers the SEO title/meta. Its `event-info` details list mirrors the React `EventInfo` component (still used by the list/calendar popovers) and its `event-details` classes are styled by `EventDetails.scss`: the CSS class contract is shared, so changes to either side's classes must be applied to both. The React `EventDetails` component itself was deleted when server rendering landed. One deliberate difference: the title of the details list is an `h2` on the event page, where it follows the `h1`, and an `h3` in the popover, where it follows the event's `h2`.
