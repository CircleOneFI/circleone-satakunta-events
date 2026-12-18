/**
 * Frontend view script for Events Calendar block
 *
 * Hydrates the static HTML output with React components
 */

import { createRoot } from '@wordpress/element';
import ErrorBoundary from '../shared/components/ErrorBoundary';
import CalendarView from './components/CalendarView';
import { parseAttributes } from '../shared/hydration';
import metadata from './block.json';

/**
 * Get configuration from data attributes per the block.json schema
 *
 * @param {HTMLElement} container - Block container element
 * @return {Object} Configuration object
 */
const getConfig = ( container ) => {
	return parseAttributes( container.dataset, metadata.attributes );
};

/**
 * Initialize a single block instance
 *
 * @param {HTMLElement} container - Block container element
 */
const initBlock = ( container ) => {
	// Skip if already hydrated
	if ( container.dataset.hydrated === 'true' ) {
		return;
	}

	// Get configuration from data attributes
	const config = getConfig( container );

	// Generate unique block ID
	const blockId =
		container.id ||
		`events-calendar-${ Math.random().toString( 36 ).slice( 2, 9 ) }`;
	container.id = blockId;

	// Create React root and render with ErrorBoundary
	// CalendarView handles its own Suspense for the events list
	const root = createRoot( container );
	root.render(
		<ErrorBoundary>
			<CalendarView { ...config } blockId={ blockId } />
		</ErrorBoundary>
	);

	// Mark as hydrated
	container.dataset.hydrated = 'true';
};

/**
 * Initialize all Events Calendar blocks on the page
 */
const initAllBlocks = () => {
	const blocks = document.querySelectorAll(
		'.wp-block-satakunta-events-calendar'
	);
	blocks.forEach( initBlock );
};

// Initialize on DOM ready
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAllBlocks );
} else {
	initAllBlocks();
}

// Re-initialize if new blocks are added dynamically (e.g., via AJAX)
const observer = new MutationObserver( ( mutations ) => {
	mutations.forEach( ( mutation ) => {
		mutation.addedNodes.forEach( ( node ) => {
			if ( node.nodeType === Node.ELEMENT_NODE ) {
				// Check if the added node is a block
				if (
					node.classList?.contains(
						'wp-block-satakunta-events-calendar'
					)
				) {
					initBlock( node );
				}
				// Check for blocks within the added node
				const blocks = node.querySelectorAll?.(
					'.wp-block-satakunta-events-calendar'
				);
				blocks?.forEach( initBlock );
			}
		} );
	} );
} );

observer.observe( document.body, {
	childList: true,
	subtree: true,
} );
