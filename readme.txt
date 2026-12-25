=== CircleOne Satakunta Events -tapahtumat ===
Contributors: teemujonkkari
Tags: events, gutenberg, blocks, satakunta, tapahtumat
Requires at least: 7.2
Tested up to: 7.2
Requires PHP: 8.4
Stable tag: 3.7.1
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Näyttää Satakunta Events -palvelun tapahtumat ja harrastukset lohkoina: lista, kalenteri ja tapahtumasivu.

== Description ==

**Lisäosa tarvitsee CircleOnen maksullisen rajapinnan käyttöoikeuden.** Tapahtumat haetaan CircleOnen ylläpitämästä rajapinnasta, ja lohkot toimivat vain sivustolla, jolle käyttöoikeus on myönnetty. Lisätietoa: https://circleone.fi/docs/satakunta-events-tapahtumalohkot-esittely.html

CircleOne Satakunta Events -tapahtumat näyttää Satakunta Events -palvelun tapahtumat ja harrastukset sivuston omina lohkoina. Tapahtumia ei tallenneta WordPressiin, joten järjestäjän tekemä muutos näkyy sivustolla ilman ylläpitoa.

**Lohkot:**

* **Tapahtumalista**: ruudukko tai lista, rajaukset ja sivutus
* **Tapahtumakalenteri**: päivämäärän mukaan selattava näkymä, aikaväli ja tekstihaku
* **Tapahtumasivu**: yksittäisen tapahtuman tiedot omalla sivullaan

**Ominaisuudet:**

* Tapahtumat tai harrastukset, kalenterissa myös molemmat
* Rajaus kunnan, kategorian, kohderyhmän ja tekstihaun mukaan
* Viisi kieltä (fi, sv, en, de, uk); lohkot seuraavat sivun kieltä
* Tapahtuman tiedot ponnahdusnäkymässä tai tapahtumasivulla
* Päivitykset WordPressin päivitysnäkymään GitHub-julkaisuista

Lisäosa ei ole Satakunta Events -palvelun eikä sen ylläpitäjien virallinen tuote.

== Installation ==

1. Lataa circleone-satakunta-events.zip osoitteesta https://github.com/CircleOneFI/circleone-satakunta-events/releases/latest
2. Asenna se kohdasta Lisäosat > Lisää lisäosa > Lataa lisäosa ja ota käyttöön
3. Lisää lohkot sivuille editorissa

Jos sivustolla on vanha Satakunta Events Blocks, poista se ensin käytöstä. Lohkot ja niiden asetukset säilyvät.

== Changelog ==

= 3.7.1 =
* An update is offered with a "circleone-signed:" address that only this plugin's own signature check can download. If the plugin is not loaded when the update is installed (deactivated, not network active on a site of a network, wp --skip-plugins), the update fails instead of being installed unchecked.

= 3.7.0 =
* Updates are installed only when their zip carries the maintainer's signature for that release, checked over the downloaded file before WordPress installs it. A release without a signature is not offered, and the zip of an older release attached to a newer one is refused.

= 3.6.0 =
* Accessibility: the titles of the cards and list rows are an h2 instead of an h3, so the heading levels no longer skip one when the block comes straight after the h1 of the page. This applies to the blocks already on the pages. The look of the titles does not change.
* New setting "Korttien otsikkotaso" in the Events List and Events Calendar blocks: H2, H3 or H4. Choose H3 for a block that sits under an h2.
* Accessibility: the text search field of the calendar is named by its visible label "Hae tekstillä" (WCAG 2.5.3).
* Accessibility: the calendar no longer writes the same id on two elements.

= 3.5.1 =
* WordPress's Updates page and the "View details" window now show which WordPress and PHP the plugin requires and which WordPress it is tested with.

= 3.5.0 =
* Cards and list rows write a date of the current year without the year: `18.7. 09.30` instead of `18.7.2026 09.30`. A date of another year keeps the year. The event page and the popover still give the full date.
* New variables for the texts of a card: `--satakunta-events-card-gap` for the gap between the title, the tags, the time and place and the description, and `--satakunta-events-meta-gap` and `-meta-line-height` for the time and the place.
* The time and the place of a card can sit side by side: set `--satakunta-events-meta-direction` to `row`, and name a separator such as `"·"` with `--satakunta-events-meta-separator`. The separator is left out when the place wraps under the time or the card has only one of the two.
* Without the new variables the cards look as before, apart from the year.


= 3.4.0 =
* The Tapahtumat and Harrastukset toggle has its own variables. The selected button takes its background, text and hover background from `--satakunta-events-type-selected-bg`, `-type-selected-color` and `-type-selected-bg-hover`, so a theme can set them as a pair without touching the pagination or the layout toggle. The unselected button can fill on hover with `-type-bg-hover` and `-type-color-hover`.
* New variables for the weight, font size, minimum height and padding of the toggle buttons: `--satakunta-events-type-weight`, `-type-font-size`, `-type-min-height` and `-type-padding`.
* Without the new variables the toggle looks as before.


= 3.3.0 =
* Event page: the trail of the WordPress Breadcrumbs block ends in the name of the event instead of the name of the page, and the event list of the same language is linked before it. This works for hobbies and for every language version. A theme that already completes the trail itself does not get the items twice.
* New variable `--satakunta-events-info-title-weight` for the weight of the details list title on the event page and in the popover. The default is 600, as before.


= 3.2.0 =
* Keyboard focus looks the same everywhere: the Tapahtumat and Harrastukset selector, the search and clear buttons, the layout toggle, the pagination, the cards, the rows, the popover's close button and the back link show one ring. Its colour, width and offset come from the new variables `--satakunta-events-focus-color`, `-focus-width` and `-focus-offset`.
* The blocks can be turned around for a dark background. Surfaces that were a fixed white follow variables: the list row and the empty result box take `--satakunta-events-card-bg`, the filter fields the new `--satakunta-events-field-bg`, and the text of the event popover the new `--satakunta-events-popover-color`. The README lists the variables a dark site sets together.
* Event page: the title of the details list is an h2, so the heading levels no longer skip one. New variables for the details list, the radius of the main image, the description and the back link. The details list variables also apply in the popover.
* The time and place of a list row read `--satakunta-events-meta-color`, as on the card.
* Fixed: a list row showed the town twice after the place.
* Fixed: on a narrow window the main image of the event page could load a file that was too small.
* Without the new variables the blocks look as before, with two differences: the focus ring of the buttons is the brand colour instead of the browser's own, and a site that has set `--satakunta-events-card-bg` gets that colour on list rows too.


= 3.1.1 =
* Fixed: after an update a browser could keep showing the old styles of the Events Calendar block, because the address of its stylesheet did not change between releases. The address now carries the plugin version, so the new styles load right after the update.


= 3.1.0 =
* New CSS variables for themes: the colour of the card title and its hover colour, the weight of the event time, the shape and text of the tags, the filter fields, the search and clear buttons, the divider under them, the layout toggle and the pagination. The README lists every variable with its default.
* The card shadow variable `--satakunta-events-card-shadow` works now, on cards and on list rows. It was documented, but no style read it. Its default is `none`: a site that has set the variable gets the shadow.
* The buttons of the layout toggle can be set apart with `--satakunta-events-layout-toggle-gap`, each with its own frame.
* The focused filter field has a clearer focus ring, and it also shows in forced colors mode.
* Without the new variables the blocks look as before, with two small differences: the layout toggle is 2 pixels wider, and the filter fields have square corners unless `--satakunta-events-field-radius` is set, also in a theme that rounds its form fields.


= 3.0.0 =
* Renamed to CircleOne Satakunta Events -tapahtumat. The plugin folder and main file are now circleone-satakunta-events, so a site that has Satakunta Events Blocks installs this version as a new plugin: deactivate the old plugin, install and activate this one, then delete the old one. Blocks and their settings stay as they are.
* License changed to GPL-2.0-or-later. The source is public at github.com/CircleOneFI/circleone-satakunta-events. Using the blocks still requires access to the CircleOne events API.
* Updates come from the public GitHub releases without an access token. The bundled plugin-update-checker library is gone.
* Requires WordPress 7.2 and PHP 8.4.
* Security: ticket and stream links in the event popup accept only web addresses (http or https), and the image placeholder only a base64 image.
* Build tools and bundled libraries updated.


= 2.15.0 =
* New setting "Näytä pikatiedot otsikon alla" on the Single Event block: hides the row of date, time, audiences and price under the title. On by default.
* New setting "Näytä pikatiedot ponnahdusikkunassa" on the Events List and Events Calendar blocks: hides the same row in the event popup. On by default.
* Hiding the row leaves no empty space under the event page title.

= 2.14.0 =
* The page language now decides what every block shows: the Events List and Events Calendar blocks no longer have a language setting. They follow the page language on multilingual sites and otherwise the site language, as the Single Event block already did. The editor preview follows the page being edited.
* Fixed: on a page with only the Events Calendar block, event links always led to the Finnish event page. They now lead to the event page of the page's language.
* Each language has its own event page and events list page: the Polylang translation when linked, otherwise a page at the language's default address (event/events, evenemanget/evenemang, veranstaltung/veranstaltungen, захід/події), otherwise the Finnish page. The "Back to events" link follows the same rule.
* Opening the event page without an event now redirects to the events list of the same language.

= 2.13.2 =
* Single event pages cache the event data for three hours instead of one, matching the events API.

= 2.13.1 =
* Fixed: event pages returned "403 Forbidden" on hosts whose firewall blocks base64-encoded ids such as system:... Event links now carry the id as plain text (for example ?e=system.abc123). Older base64 links keep working.

= 2.13.0 =
* Cached event data is cleared automatically when the plugin is updated, so a new version never shows event details cached by the previous one.

= 2.12.0 =
* Single Event block: the municipality filter now matches the event's municipality from the API, so events entered with a street address as the venue are no longer hidden.
* Single Event block: the language setting is gone. The block follows the page language on multilingual sites and otherwise the site language.
* Any site language is accepted. Texts without a translation fall back to English instead of Finnish.
* Requires the events API 1.20.0 or newer.

= 2.11.0 =
* Event titles are now real links, so keyboard navigation, middle-click and "open in new tab" work on event cards.
* On multilingual (Polylang) sites, event links and the "Back to events" link stay in the visitor's language.
* Removed the unused poster layout from the Events List block.
* Build tooling updated to wp-scripts 36 and Vitest, including a webpack fix for production bundles.

= 2.10.4 =
* Tested with WordPress 7.1.

= 2.10.3 =
* Events and hobbies whose time is 00.00 now show only the date.

= 2.10.2 =
* Tested with WordPress 7.0.4.

= 2.10.1 =
* Maintenance release, no user-facing changes.

= 2.10.0 =
* Added a plugin icon, shown in the update notice and plugin details.

= 2.9.4 =
* Fixed: single event pages still showed "event not found" on live sites after 2.9.3. Please update to 2.9.4.

= 2.9.3 =
* Fixed: single event pages showed "event not found" for every event since 2.8.0. Event links now open correctly again. Please update to 2.9.3.

= 2.9.2 =
* Fixes the 2.9.1 update package: the event list stopped loading on some sites because the package contained wrong files. Please update to 2.9.2.

= 2.9.1 =
* Fixed: the calendar's category and target group dropdowns now show their options in the block's language instead of always Finnish

= 2.9.0 =
* The public calendar and list views are now fully translated: filter labels, buttons, the Tapahtumat/Harrastukset toggle, date picker and all other texts follow the block's language setting (Finnish, Swedish, English, German, Ukrainian)
* On sites using Polylang or WPML, blocks automatically follow the page language, and the event page loads its content and search-engine metadata in that language
* Fixed: events priced only through the ticket system now show their price in the list popup too
* Times are shown consistently everywhere (e.g. 09.30), and multi-day ranges within the same year no longer repeat the year

= 2.8.0 =
* Blocks can now show hobbies (harrastukset) in addition to events: choose Tapahtumat, Harrastukset, or in the calendar block Molemmat, which gives visitors a toggle between the two
* Hobbies have their own category and target group filters (85 hobby categories, e.g. Tanssi, Jumppa, Golf)
* Hobby links open on the event page just like events
* The event page loads noticeably faster and shows full content to search engines: it is now rendered on the server without JavaScript
* Event pages now work correctly with The SEO Framework and Yoast SEO: page title, description and share image come from the event
* Fixed: the municipality restriction (KUNNAT) on the event page never matched any event and showed "not found": it now filters by the event's city
* Fixed: address no longer shown twice in event details
* Now requires WordPress 7.0 and PHP 8.3

= 2.7.0 =
* Added German and Ukrainian as language options for all blocks
* Event detail labels (time, location, price, categories, etc.) are now shown in the selected language: previously they were always in Finnish
* Dates and times are formatted according to the selected language

= 2.6.0 =
* Events List now shows multi-day events only on their start day, so ongoing exhibitions and long events no longer fill the top of the list
* Events Calendar is unchanged and still shows multi-day events for their whole duration

= 2.5.1 =
* Fix pagination arrow buttons not scrolling to top of block on page change

= 2.5.0 =
* Add location whitelist filter to single event block: show "not found" message if event is not in allowed towns
* Add bounding box (bbox) filter to events list block for geographic area filtering

= 2.4.4 =
* Add smooth scroll to top with offset when pagination is clicked
* Automatically scrolls to the top of the block when navigating between pages
* Includes 120px offset to account for sticky headers and navigation bars
* Applies to both Events List and Events Calendar blocks

= 2.4.3 =
* Reorder event info fields - ticket and virtual event links now appear directly after price
* Improved information hierarchy for better user experience

= 2.4.2 =
* Fix ticket URL display in event info using correct API field name (url instead of infoUrl)
* Add support for virtual event links (virtualEventUrl field)
* Fix EventPopover console error when closing (InvalidStateError)
* Disable semantic-release workflow in favor of manual releases

= 2.4.1 =
* Display ticket and virtual event URLs in event info

= 2.4.0 =
* Use auto-fill grid columns for classic-grid layout (responsive improvements)
* Fix datepicker popper positioning in calendar view
* Add form-color hover and active states for better accessibility
* Add comprehensive technical documentation
* Add focused architecture and security overview
* Update README with release workflow and SBOM compliance

= 2.3.2 =
* Update tested WordPress version to 6.9

= 2.3.1 =
* Update license to all rights reserved

= 2.3.0 =
* Create clean plugin zip for releases (automated packaging without dev dependencies)

= 2.2.0 =
* Add GitHub token for private repo update checks (enables automatic updates)

= 2.1.1 =
* Correct plugin header indentation

= 2.1.0 =
* Add automatic updates and semantic-release (automated version bumping)
* Update tested WordPress version to 6.8
* Handle peer dependency conflicts in SBOM workflow
* Use npm install instead of npm ci in workflow

