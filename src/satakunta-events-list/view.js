/**
 * Frontend view script for Events List block
 *
 * Hydrates the static HTML output with React components
 */

import { createRoot, Suspense, lazy } from '@wordpress/element';
import ErrorBoundary from '../shared/components/ErrorBoundary';
import LoadingSkeleton from './components/LoadingSkeleton';
import { parseAttributes } from '../shared/hydration';
import metadata from './block.json';

const EventList = lazy( () => import( './components/EventList' ) );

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
		`events-list-${ Math.random().toString( 36 ).slice( 2, 9 ) }`;
	container.id = blockId;

	// Create React root and render with ErrorBoundary + Suspense
	const root = createRoot( container );
	root.render(
		<ErrorBoundary>
			<Suspense
				fallback={
					<LoadingSkeleton
						displayMode={ config.displayMode }
						count={ config.eventsPerPage }
						showImages={ config.showImages }
						showDescription={ config.showDescription }
						showLocation={ config.showLocation }
						showKeywords={ config.showKeywords }
						showAudience={ config.showAudience }
					/>
				}
			>
				<EventList { ...config } blockId={ blockId } />
			</Suspense>
		</ErrorBoundary>
	);

	// Mark as hydrated
	container.dataset.hydrated = 'true';
};

/**
 * Initialize all Events List blocks on the page
 */
const initAllBlocks = () => {
	const blocks = document.querySelectorAll(
		'.wp-block-satakunta-events-list'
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
					node.classList?.contains( 'wp-block-satakunta-events-list' )
				) {
					initBlock( node );
				}
				// Check for blocks within the added node
				const blocks = node.querySelectorAll?.(
					'.wp-block-satakunta-events-list'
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
