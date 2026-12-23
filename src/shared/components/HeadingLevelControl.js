/**
 * Editor control for the heading level of the card titles, shared by the
 * Events List and Events Calendar blocks.
 */

import { __ } from '@wordpress/i18n';
import { SelectControl } from '@wordpress/components';
import { HEADING_LEVELS } from '../utils/headingTag';

const OPTIONS = HEADING_LEVELS.map( ( level ) => ( {
	label: `H${ level }`,
	value: String( level ),
} ) );

/**
 * HeadingLevelControl component
 *
 * @param {Object}                  props          - Component props
 * @param {number}                  props.value    - Current heading level
 * @param {(level: number) => void} props.onChange - Called with the chosen level
 * @return {Element} Select control
 */
const HeadingLevelControl = ( { value, onChange } ) => (
	<SelectControl
		label={ __( 'Korttien otsikkotaso', 'circleone-satakunta-events' ) }
		help={ __(
			'Yhtä tasoa alempi kuin otsikko, jonka alla lohko on: H2 heti sivun pääotsikon alla, H3 väliotsikon alla.',
			'circleone-satakunta-events'
		) }
		value={ String( value ) }
		options={ OPTIONS }
		onChange={ ( next ) => onChange( parseInt( next, 10 ) ) }
	/>
);

export default HeadingLevelControl;
