/**
 * Shared block hydration: serialize attributes to data-attributes and parse
 * them back, driven by the block.json attribute schema so each block
 * declares an attribute exactly once. The PHP side mirror is
 * satakunta_events_data_attributes() (same schema via the registered
 * block type).
 */

/**
 * Parse a boolean data attribute
 *
 * @param {string} value - Attribute value
 * @return {boolean} Parsed boolean
 */
export const parseBoolean = ( value ) => {
	return value === 'true' || value === '1' || value === true;
};

/**
 * Parse a JSON data attribute safely
 *
 * @param {string} value        - JSON string
 * @param {*}      defaultValue - Default value if parsing fails
 * @return {*} Parsed value or default
 */
export const parseJSON = ( value, defaultValue = [] ) => {
	if ( ! value ) {
		return defaultValue;
	}
	try {
		return JSON.parse( value );
	} catch {
		return defaultValue;
	}
};

/**
 * Parse a container's dataset into attribute values per the block.json
 * attribute schema (dataset keys equal attribute names: the DOM maps
 * data-events-per-page to dataset.eventsPerPage)
 *
 * @param {Object} dataset       - Container element's dataset
 * @param {Object} attributeDefs - block.json "attributes" object
 * @return {Object} Parsed attribute values with schema defaults applied
 */
export const parseAttributes = ( dataset, attributeDefs ) => {
	const out = {};
	for ( const [ name, def ] of Object.entries( attributeDefs ) ) {
		const raw = dataset[ name ];
		switch ( def.type ) {
			case 'boolean':
				out[ name ] =
					raw === undefined ? !! def.default : parseBoolean( raw );
				break;
			case 'number':
				out[ name ] =
					raw === undefined
						? ( def.default ?? 0 )
						: parseInt( raw, 10 ) || def.default || 0;
				break;
			case 'array':
			case 'object':
				out[ name ] = parseJSON( raw, def.default ?? [] );
				break;
			default:
				out[ name ] = raw ?? def.default ?? '';
		}
	}
	return out;
};

/**
 * Serialize attributes to a data-attribute object for a save function,
 * per the block.json attribute schema. Values are passed through raw
 * (React stringifies) except arrays/objects, which are JSON-encoded,
 * matching the historical hand-written markup byte for byte.
 *
 * @param {Object} attributes    - Block attribute values
 * @param {Object} attributeDefs - block.json "attributes" object
 * @return {Object} Props object of data-* keys
 */
export const toDataAttributes = ( attributes, attributeDefs ) => {
	const out = {};
	for ( const [ name, def ] of Object.entries( attributeDefs ) ) {
		const key =
			'data-' + name.replace( /[A-Z]/g, ( m ) => '-' + m.toLowerCase() );
		out[ key ] =
			def.type === 'array' || def.type === 'object'
				? JSON.stringify( attributes[ name ] )
				: attributes[ name ];
	}
	return out;
};
