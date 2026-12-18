/**
 * View Transition API utilities for Satakunta Events blocks
 *
 * Provides smooth visual transitions when opening/closing popovers
 * and navigating between event cards and detail views.
 */

/**
 * Check if the View Transition API is supported
 *
 * @return {boolean} True if View Transition API is available
 */
export const isViewTransitionSupported = () => {
	return typeof document !== 'undefined' && 'startViewTransition' in document;
};

/**
 * Start a view transition with fallback for unsupported browsers
 *
 * @param {Function} callback - The DOM mutation to perform
 * @return {Promise<void>} Promise that resolves when transition is complete
 */
export const startViewTransition = ( callback ) => {
	if ( isViewTransitionSupported() ) {
		return document.startViewTransition( callback ).finished;
	}
	// Fallback for browsers without View Transition API
	callback();
	return Promise.resolve();
};

/**
 * Generate a unique view transition name for an event image
 *
 * @param {string} eventId - The event ID
 * @return {string} CSS view-transition-name value
 */
export const getEventImageTransitionName = ( eventId ) => {
	return `event-image-${ eventId }`;
};

/**
 * Generate inline style object with view-transition-name
 *
 * @param {string} eventId - The event ID
 * @return {Object} Style object with viewTransitionName property
 */
export const getEventImageTransitionStyle = ( eventId ) => {
	return {
		viewTransitionName: getEventImageTransitionName( eventId ),
	};
};

/**
 * Prepare an element for view transition by setting the transition name
 *
 * @param {HTMLElement} element        - The DOM element
 * @param {string}      transitionName - The transition name to set
 */
export const setTransitionName = ( element, transitionName ) => {
	if ( element ) {
		element.style.viewTransitionName = transitionName;
	}
};

/**
 * Clear the view transition name from an element
 *
 * @param {HTMLElement} element - The DOM element
 */
export const clearTransitionName = ( element ) => {
	if ( element ) {
		element.style.viewTransitionName = '';
	}
};
