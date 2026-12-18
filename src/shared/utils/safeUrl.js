/**
 * Checks for addresses that come from event data. Organisers enter the data,
 * so an address is not trusted before it goes into an href or a CSS url().
 */

const IMAGE_DATA_URL =
	/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/]+={0,2}$/;

/**
 * Web address for an href, or '' when the value is not an http(s) address.
 * An address without a scheme gets http://, like esc_url() does in PHP.
 *
 * @param {unknown} value - Address from event data
 * @return {string} Address that is safe in an href, or ''
 */
export const safeHttpUrl = ( value ) => {
	if ( typeof value !== 'string' ) {
		return '';
	}
	const trimmed = value.trim();
	if ( ! trimmed ) {
		return '';
	}
	const address = trimmed.includes( ':' ) ? trimmed : `http://${ trimmed }`;
	try {
		const { protocol } = new URL( address );
		return protocol === 'http:' || protocol === 'https:' ? address : '';
	} catch {
		return '';
	}
};

/**
 * Low-quality image placeholder for a CSS url(), or '' when the value is not
 * a base64 image data address. The strict form keeps a value from closing the
 * url() and adding its own CSS.
 *
 * @param {unknown} value - Placeholder from event data
 * @return {string} Data address that is safe in a CSS url(), or ''
 */
export const safePlaceholder = ( value ) =>
	typeof value === 'string' && IMAGE_DATA_URL.test( value ) ? value : '';
