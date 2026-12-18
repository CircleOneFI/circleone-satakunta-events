/**
 * API utilities for Satakunta Events blocks
 *
 * Uses the Cloudflare Worker API proxy for all requests.
 * API URL is passed via wp_localize_script to window.satakuntaEventsConfig
 */

/**
 * Get the API URL from build-time env variable
 *
 * @return {string} API base URL
 */
export const getApiUrl = () => {
	return process.env.SATAKUNTA_EVENTS_API_URL;
};

/**
 * Get the event page URL from WordPress config
 *
 * The URL is the event page of the current page's language (resolved in
 * PHP), so every block on the page links to the same event page.
 *
 * @return {string} Event page URL
 */
export const getEventPageUrl = () => {
	return window.satakuntaEventsConfig?.eventPageUrl || '/tapahtuma/';
};

/**
 * Get the language of the post being edited, from the editor config
 *
 * The editor preview follows the page being edited (its Polylang/WPML
 * language, else the site language), like the frontend does.
 *
 * @return {string} Language code
 */
export const getEditorLanguage = () => {
	return window.satakuntaEventsEditorConfig?.language || 'fi';
};

/**
 * Get the default language from WordPress config
 *
 * @return {string} Language code
 */
export const getLanguage = () => {
	return window.satakuntaEventsConfig?.language || 'fi';
};

/**
 * Encode an event ID for the event page URL.
 *
 * The data source separator ":" becomes ".", which never occurs in ids, so
 * "system:abc" is carried as "system.abc". Base64 was used before, but web
 * application firewalls decode base64 and block anything that reads like a
 * PHP function call, which "system:" does, so most event pages were blocked.
 *
 * @param {string} eventId - The event ID to encode
 * @return {string} URL-safe ID
 */
export const encodeEventId = ( eventId ) => eventId.replaceAll( ':', '.' );

/**
 * Whitelist a content type to a valid API path segment
 *
 * @param {string} value - Candidate content type
 * @return {string} "events" or "activities" (anything else falls back to "events")
 */
export const resolveContentType = ( value ) => {
	return value === 'activities' ? 'activities' : 'events';
};

/**
 * Build URL for single event page
 *
 * @param {string} eventId     - The event ID
 * @param {string} contentType - "events" or "activities"
 * @return {string} Full URL to event page
 */
export const buildEventPageUrl = ( eventId, contentType = 'events' ) => {
	const pageUrl = getEventPageUrl();
	const encodedId = encodeEventId( eventId );
	// Event links stay byte-identical; only hobbies carry the type param
	const typeParam =
		resolveContentType( contentType ) === 'activities' ? '&t=a' : '';
	return `${ pageUrl }?e=${ encodedId }${ typeParam }`;
};
