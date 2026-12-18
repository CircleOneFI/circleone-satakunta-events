/**
 * Shared pricing module: one owner for the price label precedence and the
 * external ticket-link markup. The PHP server renderer (render.php)
 * mirrors the same precedence.
 */

import { t } from './languages';
import { safeHttpUrl } from './utils/safeUrl';

/**
 * The price string for an event, owning the precedence and visibility
 * rule: isFree wins, then price, then offers[0].price, else empty
 * (empty = don't render a price row/badge).
 *
 * @param {Object} event    - Event data
 * @param {string} language - Language code for the "free" label
 * @return {string} Price label, or '' when there is nothing to show
 */
export const priceLabel = ( event, language = 'fi' ) => {
	if ( ! event ) {
		return '';
	}
	if ( event.isFree ) {
		return t( 'free', language );
	}
	return event.price || event.offers?.[ 0 ]?.price || '';
};

/**
 * External link with the shared ticket-link attributes
 *
 * @param {Object} props           - Component props
 * @param {string} props.href      - Link URL (renders nothing unless http or https)
 * @param {string} props.className - Optional class name
 * @param {*}      props.children  - Link content (defaults to the URL)
 * @return {Element|null} Anchor element or null
 */
export const TicketLink = ( { href, className, children } ) => {
	const address = safeHttpUrl( href );
	if ( ! address ) {
		return null;
	}
	return (
		<a
			href={ address }
			target="_blank"
			rel="noopener noreferrer"
			className={ className }
		>
			{ children ?? href }
		</a>
	);
};
