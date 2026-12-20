<?php

/**
 * Plugin Name:       CircleOne Satakunta Events -tapahtumat
 * Plugin URI:        https://github.com/CircleOneFI/circleone-satakunta-events
 * Description:       Näyttää Satakunta Events -palvelun tapahtumat ja harrastukset lohkoina: lista, kalenteri ja tapahtumasivu.
 * Version:           3.4.0
 * Requires at least: 7.2
 * Requires PHP:      8.4
 * Author:            CircleOne
 * Author URI:        https://circleone.fi/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       circleone-satakunta-events
 * Update URI:        https://github.com/CircleOneFI/circleone-satakunta-events
 *
 * Copyright (C) 2025-2026 CircleOne / Teemu Jönkkäri
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, see <https://www.gnu.org/licenses/>.
 *
 * @package SatakuntaEventsBlocks
 */

if (! defined('ABSPATH')) {
	exit; // Exit if accessed directly.
}

// Plugin constants
define('SATAKUNTA_EVENTS_API_URL', 'http://localhost:8787');
define('SATAKUNTA_EVENTS_PAGE_URL', '/tapahtuma/');
define('SATAKUNTA_EVENTS_LIST_PAGE_URL', '/tapahtumat/');
// Prefix of the transients that cache API event responses
define('SATAKUNTA_EVENTS_EVENT_TRANSIENT_PREFIX', 'satakunta_event_');

// Updates come from the releases of the public GitHub repository, without a token.
require_once __DIR__ . '/includes/class-github-updater.php';

(new CircleOne\SatakuntaEvents\GitHub_Updater(__FILE__, 'CircleOneFI/circleone-satakunta-events'))->register();

/**
 * Add the plugin icon to the update offer, so the Updates screen shows it
 * (plugins hosted on GitHub have no wordpress.org assets).
 *
 * @param mixed  $update      Update offer, false when there is none.
 * @param array  $plugin_data Headers of the plugin being checked.
 * @param string $plugin_file That plugin's file, relative to the plugins directory.
 * @return mixed
 */
function satakunta_events_update_icons($update, $plugin_data, $plugin_file)
{
	if (! is_array($update) || $plugin_file !== plugin_basename(__FILE__)) {
		return $update;
	}
	$update['icons'] = array(
		'1x' => plugins_url('assets/icon-128x128.png', __FILE__),
		'2x' => plugins_url('assets/icon-256x256.png', __FILE__),
	);
	return $update;
}
add_filter('update_plugins_github.com', 'satakunta_events_update_icons', 11, 3);

/**
 * Register custom block category for Satakunta Events blocks.
 *
 * @param array $categories Existing block categories.
 * @return array Modified block categories.
 */
function satakunta_events_register_block_category($categories)
{
	return array_merge(
		array(
			array(
				'slug'  => 'satakunta-events',
				'title' => __('Satakunta Events', 'circleone-satakunta-events'),
				'icon'  => 'calendar-alt',
			),
		),
		$categories
	);
}
add_filter('block_categories_all', 'satakunta_events_register_block_category');

/**
 * Give the blocks the plugin's version. WordPress puts a block's version in
 * the address of its stylesheets, and the version in block.json stays the
 * same from release to release: without this a browser keeps the styles of
 * the old release after an update.
 *
 * @param array $metadata Block metadata from block.json.
 * @return array Metadata, with the plugin version on this plugin's blocks.
 */
function satakunta_events_block_version($metadata)
{
	static $version = null;

	if (! str_starts_with($metadata['name'] ?? '', 'satakunta-events/')) {
		return $metadata;
	}
	// The plugin header is the one place the version is written in PHP.
	$version ??= get_file_data(__FILE__, array('Version' => 'Version'))['Version'];
	if ('' !== $version) {
		$metadata['version'] = $version;
	}
	return $metadata;
}
add_filter('block_type_metadata', 'satakunta_events_block_version');
/**
 * Registers the block using a `blocks-manifest.php` file, which improves the performance of block type registration.
 * Behind the scenes, it also registers all assets so they can be enqueued
 * through the block editor in the corresponding context.
 *
 * @see https://make.wordpress.org/core/2025/03/13/more-efficient-block-type-registration-in-6-8/
 * @see https://make.wordpress.org/core/2024/10/17/new-block-type-registration-apis-to-improve-performance-in-wordpress-6-7/
 */
function satakunta_events_blocks_init()
{
	/**
	 * Registers the block(s) metadata from the `blocks-manifest.php` and registers the block type(s)
	 * based on the registered block metadata.
	 * Added in WordPress 6.8 to simplify the block metadata registration process added in WordPress 6.7.
	 *
	 * @see https://make.wordpress.org/core/2025/03/13/more-efficient-block-type-registration-in-6-8/
	 */
	if (function_exists('wp_register_block_types_from_metadata_collection')) {
		wp_register_block_types_from_metadata_collection(__DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php');
		return;
	}

	/**
	 * Registers the block(s) metadata from the `blocks-manifest.php` file.
	 * Added to WordPress 6.7 to improve the performance of block type registration.
	 *
	 * @see https://make.wordpress.org/core/2024/10/17/new-block-type-registration-apis-to-improve-performance-in-wordpress-6-7/
	 */
	if (function_exists('wp_register_block_metadata_collection')) {
		wp_register_block_metadata_collection(__DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php');
	}
	/**
	 * Registers the block type(s) in the `blocks-manifest.php` file.
	 *
	 * @see https://developer.wordpress.org/reference/functions/register_block_type/
	 */
	$manifest_data = require __DIR__ . '/build/blocks-manifest.php';
	foreach (array_keys($manifest_data) as $block_type) {
		register_block_type(__DIR__ . "/build/{$block_type}");
	}
}
add_action('init', 'satakunta_events_blocks_init');

/**
 * Pass configuration to frontend scripts via wp_localize_script.
 *
 * Every block with a view script gets the same config: a page may hold only
 * a calendar, and without the config its event links fall back to the
 * default Finnish event page regardless of the page language.
 */
function satakunta_events_enqueue_scripts()
{
	$language = satakunta_events_frontend_language();
	$config   = array(
		'apiUrl'       => SATAKUNTA_EVENTS_API_URL,
		'eventPageUrl' => satakunta_events_page_url('event', $language),
		'language'     => $language,
	);
	foreach (array('satakunta-events/list', 'satakunta-events/calendar') as $block_name) {
		wp_localize_script(
			generate_block_asset_handle($block_name, 'viewScript'),
			'satakuntaEventsConfig',
			$config
		);
	}
}
add_action('wp_enqueue_scripts', 'satakunta_events_enqueue_scripts');

/**
 * Helper: Resolve the requested content type from ?t= (whitelisted).
 * Only 'a' marks a hobby link; anything else is events.
 *
 * @return string 'events' or 'activities' (anything else falls back to 'events').
 */
function satakunta_events_get_content_type()
{
	$type = isset($_GET['t']) ? sanitize_text_field($_GET['t']) : '';
	return $type === 'a' ? 'activities' : 'events';
}

/**
 * Helper: Request args for server-side API calls.
 *
 * The API proxy authenticates by Origin/Referer domain whitelist. Browsers
 * send Origin automatically; PHP does not, so send the site URL explicitly.
 *
 * @return array wp_remote_get args.
 */
function satakunta_events_remote_args()
{
	return array(
		'headers' => array('Origin' => home_url()),
		'timeout' => 10,
	);
}

/**
 * Helper: Decode the event ID carried in the event page URL (?e=).
 *
 * The data source separator ":" is carried as ".", which never occurs in
 * ids: "system.abc" means "system:abc". Base64 was used before, but web
 * application firewalls decode base64 and block anything that reads like a
 * PHP function call, which "system:" does, so most event pages were blocked.
 * Base64 values are still accepted so links shared or indexed earlier keep
 * working.
 *
 * @param string $encoded_id Value of the ?e= parameter.
 * @return string|null Event ID, or null when the value is not a valid id.
 */
function satakunta_events_decode_event_id($encoded_id)
{
	$event_id = str_contains($encoded_id, '.')
		? str_replace('.', ':', $encoded_id)
		: base64_decode($encoded_id, true);

	if (!$event_id || !preg_match('/^[a-zA-Z0-9:_-]+$/', $event_id)) {
		return null;
	}
	return $event_id;
}

/**
 * Helper: Fetch event data from API (with caching).
 *
 * @param string $encoded_id Event ID as carried in the URL (see satakunta_events_decode_event_id).
 * @param string $content_type 'events' or 'activities'.
 * @param string $language Language code for the API content.
 * @return object|null Event data or null on failure.
 */
function satakunta_events_get_event_data($encoded_id, $content_type = 'events', $language = 'fi')
{
	$event_id = satakunta_events_decode_event_id($encoded_id);
	if (!$event_id) {
		return null;
	}

	// Type and language in the cache key so variants never collide
	$cache_key = SATAKUNTA_EVENTS_EVENT_TRANSIENT_PREFIX . md5($content_type . ':' . $language . ':' . $event_id);
	$cached = get_transient($cache_key);
	if ($cached) {
		return $cached;
	}

	$response = wp_remote_get(
		SATAKUNTA_EVENTS_API_URL . '/' . $content_type . '/' . $event_id . '?lang=' . rawurlencode($language),
		satakunta_events_remote_args()
	);

	if (is_wp_error($response)) {
		return null;
	}

	$body = wp_remote_retrieve_body($response);
	$data = json_decode($body);

	// API returns { meta, data } structure
	$event = isset($data->data) ? $data->data : null;

	if (!$event || !isset($event->id)) {
		return null;
	}

	// Same lifetime as the API's own response cache for single events
	set_transient($cache_key, $event, 3 * HOUR_IN_SECONDS);

	return $event;
}

/**
 * Helper: Resolve the frontend language for the current request.
 *
 * The page language decides what every block shows: with a multilingual
 * plugin (Polylang/WPML) the current page's locale, otherwise the site
 * locale. Blocks have no language setting of their own (the list and
 * calendar blocks' `language` attribute is kept only so saved markup stays
 * valid, and is overwritten at render time).
 *
 * Any language code is passed through: the API machine-translates content
 * for languages it has no source text for, and the plugin's own UI strings
 * fall back to English for languages they are not translated into.
 *
 * @return string Two-letter language code.
 */
function satakunta_events_frontend_language()
{
	$code = strtolower(substr(determine_locale(), 0, 2));
	return $code !== '' ? $code : 'fi';
}

/**
 * Helper: Language of the post being edited, for the block editor preview.
 *
 * Polylang and WPML know the post's language before the page is ever
 * rendered; without them the site language applies, as on the frontend.
 *
 * @return string Two-letter language code.
 */
function satakunta_events_editor_language()
{
	$post_id = get_the_ID();
	if ($post_id && function_exists('pll_get_post_language')) {
		$code = pll_get_post_language($post_id, 'slug');
		if ($code) {
			return strtolower(substr($code, 0, 2));
		}
	}
	if ($post_id && defined('ICL_SITEPRESS_VERSION')) {
		$details = apply_filters('wpml_post_language_details', null, $post_id);
		if (is_array($details) && !empty($details['language_code'])) {
			return strtolower(substr($details['language_code'], 0, 2));
		}
	}
	// get_locale(), not determine_locale(): in admin the latter returns the
	// editing user's own profile language, which the frontend never uses
	$code = strtolower(substr(get_locale(), 0, 2));
	return $code !== '' ? $code : 'fi';
}

/**
 * Pass the edited post's language to the block editor scripts.
 */
function satakunta_events_enqueue_editor_assets()
{
	$config = array('language' => satakunta_events_editor_language());
	foreach (array('satakunta-events/list', 'satakunta-events/calendar') as $block_name) {
		wp_localize_script(
			generate_block_asset_handle($block_name, 'editorScript'),
			'satakuntaEventsEditorConfig',
			$config
		);
	}
}
add_action('enqueue_block_editor_assets', 'satakunta_events_enqueue_editor_assets');

/**
 * Default slugs of the plugin's two pages per language: the event page
 * (Single Event block) and the events list page it links back to.
 *
 * Polylang translations win when they exist; these slugs are the fallback
 * for sites without Polylang, or where the translation is not linked.
 * The Finnish entry is the default for every other language.
 *
 * @return array<string, array{event: string, list: string}>
 */
function satakunta_events_page_slugs()
{
	return array(
		'fi' => array('event' => 'tapahtuma', 'list' => 'tapahtumat'),
		'sv' => array('event' => 'evenemanget', 'list' => 'evenemang'),
		'en' => array('event' => 'event', 'list' => 'events'),
		'de' => array('event' => 'veranstaltung', 'list' => 'veranstaltungen'),
		'uk' => array('event' => 'захід', 'list' => 'події'),
	);
}

/**
 * Helper: URL of one of the plugin's pages for the given language.
 *
 * Resolution order: the Polylang translation of the Finnish page, then a
 * page at the language's default slug (see satakunta_events_page_slugs),
 * then the Finnish default path.
 *
 * @param string $page     'event' or 'list'.
 * @param string $language Language code.
 * @return string Page URL (path only).
 */
function satakunta_events_page_url($page, $language)
{
	$slugs        = satakunta_events_page_slugs();
	$default_slug = $slugs['fi'][$page];
	$default_path = '/' . $default_slug . '/';

	$default_page = get_page_by_path($default_slug);
	if ($default_page && function_exists('pll_get_post')) {
		$translated_id = pll_get_post($default_page->ID, $language);
		if ($translated_id) {
			$url = wp_make_link_relative(get_permalink($translated_id));
			if ($url) {
				return $url;
			}
		}
	}

	$slug = $slugs[$language][$page] ?? $default_slug;
	if ($slug !== $default_slug) {
		$language_page = get_page_by_path($slug);
		if ($language_page) {
			$url = wp_make_link_relative(get_permalink($language_page));
			if ($url) {
				return $url;
			}
		}
	}

	return $default_path;
}

/**
 * Helper: IDs of every page that acts as the event page: the Finnish page,
 * its Polylang translations and pages at the per-language default slugs.
 *
 * @return int[]
 */
function satakunta_events_event_page_ids()
{
	$ids = array();
	foreach (satakunta_events_page_slugs() as $language_slugs) {
		$page = get_page_by_path($language_slugs['event']);
		if ($page) {
			$ids[] = (int) $page->ID;
			if (function_exists('pll_get_post_translations')) {
				$ids = array_merge($ids, array_map('intval', array_values(pll_get_post_translations($page->ID))));
			}
		}
	}
	return array_values(array_unique($ids));
}

/**
 * List block is static-save, so its language is set at render time by
 * rewriting the hydration data-attribute to the page language.
 *
 * @param string $block_content Rendered block markup.
 * @return string Markup with the resolved language.
 */
function satakunta_events_route_list_language($block_content)
{
	$language = satakunta_events_frontend_language();
	return preg_replace(
		'/data-language="[a-z]*"/',
		'data-language="' . esc_attr($language) . '"',
		$block_content,
		1
	);
}
add_filter('render_block_satakunta-events/list', 'satakunta_events_route_list_language');

/**
 * Helper: Serialize block attributes to hydration data-attributes, driven
 * by the registered block type's attribute schema (block.json) so each
 * attribute is declared exactly once. JS-side mirror: parseAttributes in
 * src/shared/hydration.js.
 *
 * @param array    $attributes Block attribute values.
 * @param WP_Block $block      Block instance (provides the schema).
 * @return string Space-prefixed data-attribute string, escaped.
 */
function satakunta_events_data_attributes($attributes, $block)
{
	$out = '';
	foreach ((array) ($block->block_type->attributes ?? array()) as $name => $def) {
		$value = $attributes[$name] ?? ($def['default'] ?? null);
		if (null === $value) {
			continue;
		}

		$key = 'data-' . strtolower(preg_replace('/([A-Z])/', '-$1', $name));
		switch ($def['type'] ?? 'string') {
			case 'boolean':
				$value = $value ? 'true' : 'false';
				break;
			case 'array':
			case 'object':
				$value = wp_json_encode($value);
				break;
			default:
				$value = (string) $value;
		}

		$out .= sprintf(' %s="%s"', $key, esc_attr($value));
	}
	return $out;
}

/**
 * Helper: UI strings for the server-rendered Single Event block.
 * Mirrors src/shared/languages.js (the source of truth for the React blocks).
 *
 * @param string $key Text key.
 * @param string $lang Language code.
 * @return string Translated string (Finnish fallback).
 */
function satakunta_events_ui_text($key, $lang)
{
	static $strings = array(
		'eventDetails'     => array('fi' => 'Tapahtuman tiedot', 'sv' => 'Information om evenemanget', 'en' => 'Event details', 'de' => 'Veranstaltungsdetails', 'uk' => 'Деталі події'),
		'time'             => array('fi' => 'Aika', 'sv' => 'Tid', 'en' => 'Time', 'de' => 'Zeit', 'uk' => 'Час'),
		'timeSeparator'    => array('fi' => ', klo ', 'sv' => ', kl. ', 'en' => ', ', 'de' => ', ', 'uk' => ', '),
		'location'         => array('fi' => 'Sijainti', 'sv' => 'Plats', 'en' => 'Location', 'de' => 'Ort', 'uk' => 'Місце'),
		'virtual'          => array('fi' => 'Virtuaalinen', 'sv' => 'Virtuell', 'en' => 'Virtual', 'de' => 'Virtuell', 'uk' => 'Онлайн'),
		'price'            => array('fi' => 'Hinta', 'sv' => 'Pris', 'en' => 'Price', 'de' => 'Preis', 'uk' => 'Ціна'),
		'free'             => array('fi' => 'Maksuton', 'sv' => 'Gratis', 'en' => 'Free', 'de' => 'Kostenlos', 'uk' => 'Безкоштовно'),
		'buyTickets'       => array('fi' => 'Osta liput', 'sv' => 'Köp biljetter', 'en' => 'Buy tickets', 'de' => 'Tickets kaufen', 'uk' => 'Купити квитки'),
		'eventLink'        => array('fi' => 'Tapahtumalinkki', 'sv' => 'Evenemangslänk', 'en' => 'Event link', 'de' => 'Veranstaltungslink', 'uk' => 'Посилання на подію'),
		'categories'       => array('fi' => 'Kategoriat', 'sv' => 'Kategorier', 'en' => 'Categories', 'de' => 'Kategorien', 'uk' => 'Категорії'),
		'audience'         => array('fi' => 'Kohderyhmät', 'sv' => 'Målgrupper', 'en' => 'Audience', 'de' => 'Zielgruppen', 'uk' => 'Цільові групи'),
		'organizer'        => array('fi' => 'Järjestäjä', 'sv' => 'Arrangör', 'en' => 'Organizer', 'de' => 'Veranstalter', 'uk' => 'Організатор'),
		'contact'          => array('fi' => 'Yhteystiedot', 'sv' => 'Kontaktuppgifter', 'en' => 'Contact', 'de' => 'Kontakt', 'uk' => 'Контакти'),
		'notFound'         => array('fi' => 'Hakemaasi tapahtumaa ei löytynyt. Katso kaikki tapahtumat ', 'sv' => 'Evenemanget du sökte hittades inte. Se alla evenemang på ', 'en' => 'The event you were looking for was not found. See all events on the ', 'de' => 'Die gesuchte Veranstaltung wurde nicht gefunden. Alle Veranstaltungen finden Sie auf der ', 'uk' => 'Подію, яку ви шукали, не знайдено. Усі події дивіться на сторінці '),
		'eventsPage'       => array('fi' => 'Tapahtumat', 'sv' => 'Evenemang', 'en' => 'Events', 'de' => 'Veranstaltungen', 'uk' => 'Події'),
		'eventsPageSuffix' => array('fi' => '-sivulta', 'sv' => '-sidan', 'en' => ' page', 'de' => '-Seite', 'uk' => ''),
		'backToEvents'     => array('fi' => 'Takaisin tapahtumiin', 'sv' => 'Tillbaka till evenemang', 'en' => 'Back to events', 'de' => 'Zurück zu den Veranstaltungen', 'uk' => 'Назад до подій'),
	);

	if (!isset($strings[$key])) {
		return '';
	}

	// array_key_exists(), not ??, so an intentionally empty translation ('' suffix
	// in uk) is kept; languages without their own strings fall back to English
	return array_key_exists($lang, $strings[$key]) ? $strings[$key][$lang] : $strings[$key]['en'];
}

/**
 * Helper: Format an ISO datetime for display in the block's language.
 *
 * @param string $iso ISO 8601 datetime string.
 * @param string $lang Language code.
 * @param bool   $include_year Whether the date includes the year.
 * @return array Array with 'date' and 'time' strings.
 */
function satakunta_events_format_datetime($iso, $lang, $include_year = true)
{
	if (!$iso) {
		return array('date' => '', 'time' => '');
	}

	try {
		$date = new DateTimeImmutable($iso);
	} catch (Exception $e) {
		return array('date' => '', 'time' => '');
	}
	$date = $date->setTimezone(wp_timezone());

	// ponytail: fixed per-language patterns instead of full ICU formatting;
	// matches the browsers' toLocaleString output closely enough
	$formats = array(
		'fi' => array('j.n.Y', 'j.n.', 'H.i'),
		'sv' => array('j.n.Y', 'j.n.', 'H.i'),
		'en' => array('d/m/Y', 'd/m', 'H:i'),
		'de' => array('j.n.Y', 'j.n.', 'H:i'),
		'uk' => array('d.m.Y', 'd.m.', 'H:i'),
	);
	list($with_year, $no_year, $time_format) = $formats[$lang] ?? $formats['en'];

	return array(
		'date' => $date->format($include_year ? $with_year : $no_year),
		// Midnight means "no time given" in the source data, so hide it
		'time' => '00:00' === $date->format('H:i') ? '' : $date->format($time_format),
	);
}

/**
 * Helper: SEO meta (title/description/image) for the current request.
 *
 * @return array|null Array with 'title', 'description', 'image', or null
 *                    when the request is not an event page.
 */
function satakunta_events_current_event_meta()
{
	static $meta = false;
	if (false !== $meta) {
		return $meta;
	}

	$meta = null;
	if (is_page() && isset($_GET['e'])) {
		$event = satakunta_events_get_event_data(sanitize_text_field($_GET['e']), satakunta_events_get_content_type(), satakunta_events_frontend_language());
		if ($event && isset($event->name)) {
			$meta = array(
				'title'       => $event->name,
				'description' => isset($event->shortDescription) ? wp_strip_all_tags($event->shortDescription) : '',
				'image'       => isset($event->thumbnails->lg) ? $event->thumbnails->lg : '',
			);
		}
	}
	return $meta;
}

/**
 * Dynamic page title for event pages (core mechanism; SEO plugins that
 * bypass it are fed through their own filters below).
 *
 * @param array $title Title parts.
 * @return array Modified title parts.
 */
function satakunta_events_filter_title($title)
{
	$meta = satakunta_events_current_event_meta();
	if ($meta) {
		$title['title'] = $meta['title'];
	}
	return $title;
}
add_filter('document_title_parts', 'satakunta_events_filter_title');

/**
 * Complete a breadcrumb trail for an event: the name of the event replaces
 * the event page as the current item, and the events list comes before it.
 *
 * @param array[]    $items       Items of the trail: 'label', optional 'url' and 'allow_html'.
 * @param string     $event_title Name of the event.
 * @param array|null $list_item   Item of the events list page, null when there is none.
 * @return array[] Completed trail.
 */
function satakunta_events_breadcrumb_trail($items, $event_title, $list_item)
{
	$items = array_values($items);
	$last  = array_key_last($items);

	// The current item has no link. The block leaves it out when it is set
	// to hide the current page: then only the events list is added.
	$has_current = null !== $last && empty($items[$last]['url']);

	// Something else, such as the theme, has completed the trail already
	if ($has_current && $items[$last]['label'] === $event_title) {
		return $items;
	}

	if ($has_current) {
		// Plain text: the block escapes a label that does not allow HTML
		$items[$last] = array('label' => $event_title);
	}

	if (!$list_item) {
		return $items;
	}

	// The event page may be a child of the list page: then it is in the trail
	$list_url = untrailingslashit($list_item['url']);
	foreach ($items as $item) {
		if (!empty($item['url']) && untrailingslashit($item['url']) === $list_url) {
			return $items;
		}
	}

	array_splice($items, $has_current ? $last : count($items), 0, array($list_item));

	return $items;
}

/**
 * The breadcrumbs block (core/breadcrumbs) knows only the WordPress page, so
 * on the event page its trail would end with the page. Give it the event
 * from the same source as the page title.
 *
 * @param array[] $items Items of the trail.
 * @return array[] Trail, completed on the event page.
 */
function satakunta_events_breadcrumb_items($items)
{
	if (!is_array($items) || !is_page() || !in_array((int) get_queried_object_id(), satakunta_events_event_page_ids(), true)) {
		return $items;
	}

	// Null when the address names no event or the event is not found
	$meta = satakunta_events_current_event_meta();
	if (!$meta || '' === (string) $meta['title']) {
		return $items;
	}

	$list_item = null;
	$list_id   = url_to_postid(home_url(satakunta_events_page_url('list', satakunta_events_frontend_language())));
	if ($list_id) {
		$list_item = array(
			'label'      => get_the_title($list_id),
			'url'        => get_permalink($list_id),
			'allow_html' => true,
		);
	}

	return satakunta_events_breadcrumb_trail($items, $meta['title'], $list_item);
}
add_filter('block_core_breadcrumbs_items', 'satakunta_events_breadcrumb_items');

/*
 * The SEO Framework: feed the event into its generation filters so its own
 * title/description/og/twitter output (with the admin-configured format)
 * carries the event data.
 */
function satakunta_events_tsf_title($title, $args = null)
{
	// Auto-determined front-end query only, not admin/API generations
	if (null !== $args) {
		return $title;
	}
	$meta = satakunta_events_current_event_meta();
	return $meta ? $meta['title'] : $title;
}
add_filter('the_seo_framework_title_from_generation', 'satakunta_events_tsf_title', 10, 2);

function satakunta_events_tsf_description($desc, $args = null)
{
	if (null !== $args) {
		return $desc;
	}
	$meta = satakunta_events_current_event_meta();
	return ($meta && $meta['description']) ? $meta['description'] : $desc;
}
add_filter('the_seo_framework_generated_description', 'satakunta_events_tsf_description', 10, 2);

function satakunta_events_tsf_image($details, $args = null)
{
	if (null !== $args) {
		return $details;
	}
	$meta = satakunta_events_current_event_meta();
	if (!$meta || !$meta['image']) {
		return $details;
	}

	// TSF reads every key of its image-details shape; 0/'' = unknown
	return array(
		array(
			'url'      => $meta['image'],
			'id'       => 0,
			'width'    => 0,
			'height'   => 0,
			'alt'      => $meta['title'],
			'caption'  => '',
			'filesize' => 0,
		),
	);
}
add_filter('the_seo_framework_custom_image_details', 'satakunta_events_tsf_image', 10, 2);

/*
 * Yoast SEO (wordpress-seo): same idea via its documented presenter filters.
 */
function satakunta_events_wpseo_title($title)
{
	$meta = satakunta_events_current_event_meta();
	return $meta ? $meta['title'] : $title;
}
add_filter('wpseo_title', 'satakunta_events_wpseo_title');
add_filter('wpseo_opengraph_title', 'satakunta_events_wpseo_title');
add_filter('wpseo_twitter_title', 'satakunta_events_wpseo_title');

function satakunta_events_wpseo_description($desc)
{
	$meta = satakunta_events_current_event_meta();
	return ($meta && $meta['description']) ? $meta['description'] : $desc;
}
add_filter('wpseo_metadesc', 'satakunta_events_wpseo_description');
add_filter('wpseo_opengraph_desc', 'satakunta_events_wpseo_description');
add_filter('wpseo_twitter_description', 'satakunta_events_wpseo_description');

function satakunta_events_wpseo_image($image)
{
	$meta = satakunta_events_current_event_meta();
	return ($meta && $meta['image']) ? $meta['image'] : $image;
}
add_filter('wpseo_opengraph_image', 'satakunta_events_wpseo_image');
add_filter('wpseo_twitter_image', 'satakunta_events_wpseo_image');

/**
 * Meta tags for SEO and social sharing on event pages.
 */
function satakunta_events_meta_tags()
{
	// The SEO Framework / Yoast own the meta output when active: the event
	// data reaches them via their filters, so ours would be duplicates
	if (defined('THE_SEO_FRAMEWORK_VERSION') || defined('WPSEO_VERSION')) {
		return;
	}

	if (!is_page() || !isset($_GET['e'])) {
		return;
	}

	$event = satakunta_events_get_event_data(sanitize_text_field($_GET['e']), satakunta_events_get_content_type(), satakunta_events_frontend_language());
	if (!$event) {
		return;
	}

	$description = isset($event->shortDescription)
		? wp_strip_all_tags($event->shortDescription)
		: '';
	$image = isset($event->thumbnails->lg) ? $event->thumbnails->lg : '';
	$title = isset($event->name) ? $event->name : '';

	// Meta description
	if ($description) {
		echo '<meta name="description" content="' . esc_attr($description) . '">' . "\n";
	}

	// Open Graph tags
	if ($title) {
		echo '<meta property="og:title" content="' . esc_attr($title) . '">' . "\n";
	}
	if ($description) {
		echo '<meta property="og:description" content="' . esc_attr($description) . '">' . "\n";
	}
	if ($image) {
		echo '<meta property="og:image" content="' . esc_url($image) . '">' . "\n";
	}
	echo '<meta property="og:type" content="event">' . "\n";

	// Twitter Card
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
}
add_action('wp_head', 'satakunta_events_meta_tags', 1);

/**
 * Redirect the event page (or any of its translations) to the events list
 * of the same language when no event ID is provided.
 */
function satakunta_events_redirect_empty_event_page()
{
	if (isset($_GET['e']) || !is_page()) {
		return;
	}
	if (!in_array((int) get_queried_object_id(), satakunta_events_event_page_ids(), true)) {
		return;
	}
	$language = satakunta_events_frontend_language();
	wp_safe_redirect(satakunta_events_page_url('list', $language), 301);
	exit;
}
add_action('template_redirect', 'satakunta_events_redirect_empty_event_page');

/**
 * Delete the transients that cache API event responses.
 *
 * Transients live in wp_options, or in the object cache when a persistent
 * one is in use; that case clears the whole transient groups, since cached
 * keys cannot be listed by prefix there.
 */
function satakunta_events_clear_event_transients()
{
	global $wpdb;

	$wpdb->query(
		$wpdb->prepare(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
			$wpdb->esc_like('_transient_' . SATAKUNTA_EVENTS_EVENT_TRANSIENT_PREFIX) . '%',
			$wpdb->esc_like('_transient_timeout_' . SATAKUNTA_EVENTS_EVENT_TRANSIENT_PREFIX) . '%'
		)
	);

	if (wp_using_ext_object_cache() && function_exists('wp_cache_flush_group')) {
		wp_cache_flush_group('transient');
		wp_cache_flush_group('transient_timeout');
	}
}

/**
 * Clear cached event responses when this plugin is updated, so a new version
 * never renders event data cached by the previous one (for example after
 * the API response shape changes).
 *
 * @param WP_Upgrader $upgrader   Upgrader instance.
 * @param array       $hook_extra Details of the completed operation.
 */
function satakunta_events_on_plugin_update($upgrader, $hook_extra)
{
	if (($hook_extra['action'] ?? '') !== 'update' || ($hook_extra['type'] ?? '') !== 'plugin') {
		return;
	}
	if (in_array(plugin_basename(__FILE__), (array) ($hook_extra['plugins'] ?? array()), true)) {
		satakunta_events_clear_event_transients();
	}
}
add_action('upgrader_process_complete', 'satakunta_events_on_plugin_update', 10, 2);
