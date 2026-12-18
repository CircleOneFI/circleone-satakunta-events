/**
 * Shared hook for the reference-list endpoints (locations, keywords,
 * audiences): same fetch, cache config and envelope unwrap, differing
 * only in path and content type.
 */

import useSWR from 'swr';
import { getApiUrl, getLanguage, resolveContentType } from '../api';
import { fetcher, referenceListConfig } from './fetcher';

/**
 * Fetch a reference list from the API
 *
 * @param {string} endpoint    - Path segment ('locations' | 'keywords' | 'audiences')
 * @param {string} contentType - "events" or "activities" (vocabularies differ)
 * @param {string} language    - Language code (optional, uses config default)
 * @return {Array} List items (empty while loading)
 */
const useReferenceList = (
	endpoint,
	contentType = 'events',
	language = null
) => {
	const params = new URLSearchParams();
	if ( resolveContentType( contentType ) === 'activities' ) {
		params.set( 'type', 'activities' );
	}
	// Finnish is the API default; keep those URLs bare so cache keys stay valid
	const lang = language || getLanguage();
	if ( lang && lang !== 'fi' ) {
		params.set( 'lang', lang );
	}
	const query = params.toString();
	const url = `${ getApiUrl() }/${ endpoint }${ query ? `?${ query }` : '' }`;

	const { data } = useSWR( url, fetcher, referenceListConfig );

	return data?.data || [];
};

export default useReferenceList;
