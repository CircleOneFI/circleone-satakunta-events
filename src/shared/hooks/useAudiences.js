/**
 * Custom hook for fetching audiences (target groups); each content type
 * has its own vocabulary
 */

import useReferenceList from './useReferenceList';

/**
 * Fetch the audience list for a content type
 *
 * @param {string} contentType - "events" or "activities"
 * @param {string} language    - Language code (optional, uses config default)
 * @return {Object} Audiences data
 */
const useAudiences = ( contentType = 'events', language = null ) => {
	return {
		audiences: useReferenceList( 'audiences', contentType, language ),
	};
};

export default useAudiences;
