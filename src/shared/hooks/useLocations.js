/**
 * Custom hook for fetching locations (municipalities); applies to both
 * content types
 */

import useReferenceList from './useReferenceList';

/**
 * Fetch the municipality list
 *
 * @return {Object} Locations data
 */
const useLocations = () => {
	return { locations: useReferenceList( 'locations' ) };
};

export default useLocations;
