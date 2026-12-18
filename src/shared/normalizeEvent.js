/**
 * normalizeEvent: the adapter between raw LinkedEvents API shapes and the
 * view-model components consume. Owns every nested-field fallback so
 * components never touch raw response paths (thumbnails chains,
 * provider.*, isVirtualEvent). Applied at the hook layer.
 */

import { priceLabel } from './pricing';

/**
 * Normalize a raw API event into the component view-model.
 * Raw fields are kept (spread) and stable derived fields are added:
 *
 * - images: per-size URLs with fallbacks resolved, plus srcset
 * - priceLabel: localized display price ('' = nothing to show)
 * - isVirtual: boolean
 * - contact: { name, email, phone } from the provider
 *
 * @param {Object} apiEvent - Raw event from the API
 * @param {string} language - Language code for localized derivations
 * @return {Object|null} View-model event, or null for empty input
 */
const normalizeEvent = ( apiEvent, language = 'fi' ) => {
	if ( ! apiEvent ) {
		return null;
	}

	const thumbs = apiEvent.thumbnails || {};

	return {
		...apiEvent,
		images: {
			sm: thumbs.sm || thumbs.md || thumbs.lg || '',
			md: thumbs.md || thumbs.sm || thumbs.lg || '',
			lg: thumbs.lg || thumbs.md || thumbs.sm || '',
			srcset: thumbs.srcset || '',
		},
		priceLabel: priceLabel( apiEvent, language ),
		isVirtual: !! apiEvent.isVirtualEvent,
		contact: {
			name: apiEvent.provider?.name || '',
			email: apiEvent.provider?.email || '',
			phone: apiEvent.provider?.phone || '',
		},
	};
};

export default normalizeEvent;
