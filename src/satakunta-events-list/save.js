/**
 * Save component for Events List block
 *
 * Outputs static HTML with data attributes that will be hydrated
 * by the view script with React components.
 */

import { useBlockProps } from '@wordpress/block-editor';
import { toDataAttributes } from '../shared/hydration';
import metadata from './block.json';

/**
 * Save function
 *
 * @param {Object} props            - Block props
 * @param {Object} props.attributes - Block attributes
 * @return {Element} Block save element
 */
export default function save( { attributes } ) {
	const blockProps = useBlockProps.save( {
		className: 'satakunta-events-list',
		// Hydration data-attributes, driven by the block.json schema;
		// same names and values as the historical hand-written markup,
		// so existing saved blocks stay valid
		...toDataAttributes( attributes, metadata.attributes ),
	} );

	// Determine skeleton class based on display mode
	const skeletonClass =
		attributes.displayMode === 'list'
			? 'satakunta-events-list__skeleton--list'
			: 'satakunta-events-list__skeleton--grid';

	return (
		<div { ...blockProps }>
			<div
				className={ `satakunta-events-list__loading ${ skeletonClass }` }
			>
				{ /* Loading skeleton - shown before React hydrates */ }
				{ Array.from( { length: 4 } ).map( ( _, index ) => (
					<div
						key={ index }
						className="satakunta-events-list__skeleton-item"
					>
						<div className="satakunta-events-list__skeleton-image"></div>
						<div className="satakunta-events-list__skeleton-content">
							<div className="satakunta-events-list__skeleton-title"></div>
							<div className="satakunta-events-list__skeleton-date"></div>
						</div>
					</div>
				) ) }
			</div>
		</div>
	);
}
