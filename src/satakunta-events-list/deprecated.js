/**
 * Deprecated versions of the Events List block.
 *
 * v3: markup before the headingLevel attribute existed (no
 * data-heading-level). Same schema-driven save as the current one, minus
 * that attribute; it migrates to its default (2) on next save.
 *
 * v2: markup before the showQuickInfo attribute existed (no
 * data-show-quick-info). As v3, minus that attribute too; it migrates to
 * its default (true) on next save.
 *
 * v1: markup before the contentType attribute existed (no data-content-type).
 * Blocks saved with the old markup validate against this and are migrated
 * silently on next save (contentType falls back to its default "events").
 */

import { useBlockProps } from '@wordpress/block-editor';
import { toDataAttributes } from '../shared/hydration';
import metadata from './block.json';

/**
 * A deprecated version whose save is the schema-driven one for an older
 * set of attributes.
 *
 * @param {Object} attributeDefs - The block.json "attributes" of that version
 * @return {Object} Deprecation entry
 */
const schemaVersion = ( attributeDefs ) => ( {
	attributes: attributeDefs,
	supports: metadata.supports,
	save( { attributes } ) {
		const blockProps = useBlockProps.save( {
			className: 'satakunta-events-list',
			...toDataAttributes( attributes, attributeDefs ),
		} );

		const skeletonClass =
			attributes.displayMode === 'list'
				? 'satakunta-events-list__skeleton--list'
				: 'satakunta-events-list__skeleton--grid';

		return (
			<div { ...blockProps }>
				<div
					className={ `satakunta-events-list__loading ${ skeletonClass }` }
				>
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
	},
} );

const { headingLevel, ...v3Attributes } = metadata.attributes;
const v3 = schemaVersion( v3Attributes );

const { showQuickInfo, ...v2Attributes } = v3Attributes;
const v2 = schemaVersion( v2Attributes );

const { contentType, ...v1Attributes } = v2Attributes;

const v1 = {
	attributes: v1Attributes,
	supports: metadata.supports,
	save( { attributes } ) {
		const {
			eventsPerPage,
			skip,
			selectedLocations,
			keyword,
			audience,
			textSearch,
			language,
			displayMode,
			showImages,
			showDescription,
			showLocation,
			showKeywords,
			showAudience,
			showPagination,
			mobileSlider,
			openInPopup,
			showEventPageLink,
			bbox,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: 'satakunta-events-list',
			'data-events-per-page': eventsPerPage,
			'data-skip': skip,
			'data-selected-locations': JSON.stringify( selectedLocations ),
			'data-keyword': keyword,
			'data-audience': audience,
			'data-text-search': textSearch,
			'data-language': language,
			'data-display-mode': displayMode,
			'data-show-images': showImages,
			'data-show-description': showDescription,
			'data-show-location': showLocation,
			'data-show-keywords': showKeywords,
			'data-show-audience': showAudience,
			'data-show-pagination': showPagination,
			'data-mobile-slider': mobileSlider,
			'data-open-in-popup': openInPopup,
			'data-show-event-page-link': showEventPageLink,
			'data-bbox': bbox,
		} );

		const skeletonClass =
			displayMode === 'list'
				? 'satakunta-events-list__skeleton--list'
				: 'satakunta-events-list__skeleton--grid';

		return (
			<div { ...blockProps }>
				<div
					className={ `satakunta-events-list__loading ${ skeletonClass }` }
				>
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
	},
};

export default [ v3, v2, v1 ];
