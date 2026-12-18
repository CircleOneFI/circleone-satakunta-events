/**
 * Shared query builder for LinkedEvents list requests.
 *
 * Owns every param name, the location serialization (comma-joined)
 * and the content-type path segment (/events vs /activities).
 */

import { getApiUrl, resolveContentType } from './api';

/**
 * Build the list API URL with query parameters
 *
 * @param {Object} params             - Query parameters
 * @param {string} params.contentType - "events" or "activities" (default "events")
 * @return {string} Full API URL
 */
const buildEventsQuery = ( params = {} ) => {
	const contentType = resolveContentType( params.contentType );
	const url = new URL( `${ getApiUrl() }/${ contentType }` );

	if ( params.page ) {
		url.searchParams.set( 'page', params.page.toString() );
	}
	if ( params.limit ) {
		url.searchParams.set( 'limit', params.limit.toString() );
	}
	if ( params.lang ) {
		url.searchParams.set( 'lang', params.lang );
	}
	if ( params.locations?.length ) {
		url.searchParams.set( 'location', params.locations.join( ',' ) );
	}
	if ( params.keyword ) {
		url.searchParams.set( 'keyword', params.keyword );
	}
	if ( params.audience ) {
		url.searchParams.set( 'audience', params.audience );
	}
	if ( params.text ) {
		url.searchParams.set( 'text', params.text );
	}
	if ( params.start ) {
		url.searchParams.set( 'start', params.start );
	}
	if ( params.end ) {
		url.searchParams.set( 'end', params.end );
	}
	if ( params.skip ) {
		url.searchParams.set( 'skip', params.skip.toString() );
	}
	if ( params.bbox ) {
		url.searchParams.set( 'bbox', params.bbox );
	}
	if ( params.excludeOngoing ) {
		url.searchParams.set( 'excludeOngoing', '1' );
	}

	return url.toString();
};

export default buildEventsQuery;
