/**
 * Label for the municipality filter dropdown toggle in the block editor.
 */

import { __ } from '@wordpress/i18n';

/**
 * Describe the current municipality selection.
 *
 * @param {number} selectedCount - Number of selected municipalities
 * @param {number} totalCount    - Number of available municipalities
 * @return {string} Toggle label
 */
export const getLocationsToggleLabel = ( selectedCount, totalCount ) => {
	if ( selectedCount === 0 || selectedCount === totalCount ) {
		return __( 'Kaikki (ei suodatusta)', 'circleone-satakunta-events' );
	}
	if ( selectedCount === 1 ) {
		return `1 ${ __( 'kunta valittu', 'circleone-satakunta-events' ) }`;
	}
	return `${ selectedCount } ${ __(
		'kuntaa valittu',
		'circleone-satakunta-events'
	) }`;
};
