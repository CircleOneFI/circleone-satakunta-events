/**
 * Custom hook for fetching keywords (categories); each content type has
 * its own vocabulary
 */

import useReferenceList from './useReferenceList';
import { resolveContentType } from '../api';

/**
 * Fetch the category list for a content type
 *
 * @param {string} contentType - "events" or "activities"
 * @param {string} language    - Language code (optional, uses config default)
 * @return {Object} Keywords data
 */
const useKeywords = ( contentType = 'events', language = null ) => {
	const keywords = useReferenceList( 'keywords', contentType, language );

	// Hobby categories are many (85); sort for a scannable dropdown.
	// Event topics keep API order (curated, only 14).
	return {
		keywords:
			resolveContentType( contentType ) === 'activities'
				? [ ...keywords ].sort( ( a, b ) =>
						a.name.localeCompare( b.name, 'fi' )
					)
				: keywords,
	};
};

export default useKeywords;
