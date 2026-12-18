/**
 * Shared SWR fetcher and cache configs for all hooks
 */

/**
 * Fetch a URL and return parsed JSON, throwing on HTTP errors
 *
 * @param {string} url - URL to fetch
 * @return {Promise<Object>} Response data
 */
export const fetcher = async ( url ) => {
	const response = await fetch( url );
	if ( ! response.ok ) {
		throw new Error( `API error: ${ response.status }` );
	}
	return response.json();
};

/**
 * SWR config for reference lists (locations, keywords, audiences).
 * They are static, so cache long; no suspense so filters render while
 * the lists load.
 */
export const referenceListConfig = {
	revalidateOnFocus: false,
	dedupingInterval: 3600000, // 1 hour
	errorRetryCount: 2,
};
