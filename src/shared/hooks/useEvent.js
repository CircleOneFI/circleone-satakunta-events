/**
 * Custom hook for fetching a single event
 */

import useSWR, { preload } from 'swr';
import { getApiUrl, getLanguage, resolveContentType } from '../api';
import normalizeEvent from '../normalizeEvent';
import { fetcher } from './fetcher';

/**
 * SWR configuration for single event
 */
const eventConfig = {
	suspense: true,
	revalidateOnFocus: false,
	dedupingInterval: 300000, // 5 minutes
	errorRetryCount: 2,
};

/**
 * Custom hook for fetching a single event
 *
 * @param {string} eventId     - Event ID to fetch
 * @param {string} language    - Language code (optional, uses config default)
 * @param {string} contentType - "events" or "activities"
 * @return {Object} Event data and state
 */
const useEvent = ( eventId, language = null, contentType = 'events' ) => {
	const apiUrl = getApiUrl();
	const lang = language || getLanguage();
	const type = resolveContentType( contentType );

	// Only fetch if we have an event ID
	const url = eventId
		? `${ apiUrl }/${ type }/${ eventId }?lang=${ lang }`
		: null;

	// Fetch data with SWR (suspense: true handles loading, ErrorBoundary handles errors)
	const { data: response } = useSWR( url, fetcher, eventConfig );

	// Extract the event from response.data (API returns { meta, data })
	// With conditional fetching (null url), response is undefined
	return {
		event: normalizeEvent( response?.data || null, lang ),
	};
};

/**
 * Prefetch event data on hover
 *
 * @param {string} eventId     - Event ID to prefetch
 * @param {string} language    - Language code
 * @param {string} contentType - "events" or "activities"
 */
export const prefetchEvent = (
	eventId,
	language = null,
	contentType = 'events'
) => {
	if ( ! eventId ) {
		return;
	}

	const apiUrl = getApiUrl();
	const lang = language || getLanguage();
	const url = `${ apiUrl }/${ resolveContentType(
		contentType
	) }/${ eventId }?lang=${ lang }`;

	preload( url, fetcher );
};

export default useEvent;
