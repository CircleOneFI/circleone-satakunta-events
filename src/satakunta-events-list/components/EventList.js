/**
 * EventList component - Main container for events display
 */

import { useState, useRef, useCallback, useEffect } from '@wordpress/element';
import { useEvents, prefetchEvent } from '../../shared/hooks';
import { buildEventPageUrl } from '../../shared/api';
import { t, tf } from '../../shared/languages';
import EventCard from './EventCard';
import EventPopover from './EventPopover';
import Pagination from './Pagination';

/**
 * EventList component
 *
 * @param {Object}   props                   - Component props
 * @param {number}   props.eventsPerPage     - Number of events per page
 * @param {number}   props.skip              - Number of events to skip
 * @param {string[]} props.selectedLocations - Location IDs to filter by
 * @param {string}   props.keyword           - Keyword filter
 * @param {string}   props.audience          - Audience filter
 * @param {string}   props.textSearch        - Text search query
 * @param {string}   props.language          - Language code
 * @param {string}   props.displayMode       - Display mode (classic_grid, list)
 * @param {boolean}  props.showImages        - Whether to show images
 * @param {boolean}  props.showDescription   - Whether to show description
 * @param {boolean}  props.showLocation      - Whether to show location
 * @param {boolean}  props.showKeywords      - Whether to show keywords
 * @param {boolean}  props.showAudience      - Whether to show audience
 * @param {boolean}  props.showPagination    - Whether to show pagination
 * @param {boolean}  props.mobileSlider      - Whether to use mobile slider
 * @param {string}   props.blockId           - Unique block ID
 * @param {string}   props.contentType       - "events" or "activities"
 * @param {boolean}  props.openInPopup       - Whether to open events in popup
 * @param {boolean}  props.showEventPageLink - Whether to show the event page link
 * @param {boolean}  props.showQuickInfo     - Whether to show the popup's quick info row
 * @param {string}   props.bbox              - Bounding box filter
 * @param {number}   props.headingLevel      - Heading level of the card titles
 * @return {Element} EventList component
 */
const EventList = ( {
	contentType = 'events',
	eventsPerPage = 12,
	skip = 0,
	selectedLocations = [],
	keyword = '',
	audience = '',
	textSearch = '',
	language = 'fi',
	displayMode = 'classic_grid',
	showImages = true,
	showDescription = true,
	showLocation = true,
	showKeywords = false,
	showAudience = false,
	showPagination = true,
	mobileSlider = false,
	openInPopup = true,
	showEventPageLink = false,
	showQuickInfo = true,
	bbox = '',
	headingLevel = 2,
	blockId = '',
} ) => {
	// Popover state
	const [ activeEventId, setActiveEventId ] = useState( null );
	const containerRef = useRef( null );

	// Fetch events data (with suspense: true, data is guaranteed)
	const {
		events,
		page,
		totalPages,
		totalCount,
		hasNextPage,
		hasPreviousPage,
		goToPage,
	} = useEvents( {
		contentType,
		eventsPerPage,
		skip,
		locations: selectedLocations,
		keyword,
		audience,
		textSearch,
		language,
		bbox,
		// Multi-day events are listed only on their start day; the calendar
		// block still shows them across their whole duration
		excludeOngoing: true,
	} );

	/**
	 * Handle event click to open popover or navigate to event page
	 *
	 * @param {string} eventId - Event ID
	 */
	const handleEventClick = ( eventId ) => {
		if ( openInPopup ) {
			setActiveEventId( eventId );
		} else {
			window.location.href = buildEventPageUrl( eventId, contentType );
		}
	};

	/**
	 * Close the popover
	 */
	const handleClosePopover = () => {
		setActiveEventId( null );
	};

	/**
	 * Prefetch event on hover with 200ms delay
	 */
	const prefetchTimeoutRef = useRef( null );
	const handlePrefetch = useCallback(
		( eventId ) => {
			if ( prefetchTimeoutRef.current ) {
				clearTimeout( prefetchTimeoutRef.current );
			}
			prefetchTimeoutRef.current = setTimeout( () => {
				prefetchEvent( eventId, language, contentType );
			}, 200 );
		},
		[ language, contentType ]
	);

	const isFirstRender = useRef( true );
	useEffect( () => {
		if ( isFirstRender.current ) {
			isFirstRender.current = false;
			return;
		}
		if ( ! containerRef.current ) {
			return;
		}
		const top =
			containerRef.current.getBoundingClientRect().top +
			window.scrollY -
			120;
		window.scrollTo( { top, behavior: 'smooth' } );
	}, [ page ] );

	const handlePageChange = ( newPage ) => {
		// Drop focus from the pagination button via the list's own document
		// (not the global one) so this also works inside an iframed editor
		containerRef.current?.ownerDocument.activeElement?.blur();
		goToPage( newPage );
	};

	const isActivities = contentType === 'activities';

	// Empty state
	if ( ! events || events.length === 0 ) {
		return (
			<div className="satakunta-events-list__empty">
				<p>
					{ t(
						isActivities ? 'noActivitiesFound' : 'noEventsFound',
						language
					) }
				</p>
			</div>
		);
	}

	// Determine container class based on display mode
	const getContainerClass = () => {
		const classes = [ 'satakunta-events-list__container' ];

		if ( displayMode === 'list' ) {
			classes.push( 'satakunta-events-list__container--list' );
		} else {
			classes.push( 'satakunta-events-list__container--classic-grid' );
		}

		if ( mobileSlider && displayMode !== 'list' ) {
			classes.push( 'satakunta-events-list__container--mobile-slider' );
		}

		return classes.join( ' ' );
	};

	/**
	 * Render event component based on display mode
	 *
	 * @param {Object} event - Event data
	 * @param {number} index - Event index
	 * @return {Element} Event component
	 */
	const renderEvent = ( event, index ) => {
		const commonProps = {
			event,
			showKeywords,
			showAudience,
			blockId,
			index,
			onEventClick: handleEventClick,
			onPrefetch: handlePrefetch,
			isActive: activeEventId === event.id,
			contentType,
			headingLevel,
		};

		if ( displayMode !== 'list' ) {
			return (
				<EventCard
					key={ event.id }
					{ ...commonProps }
					showImages={ showImages }
					showDescription={ showDescription }
					showLocation={ showLocation }
				/>
			);
		}

		// list mode - vertical list of cards
		return (
			<EventCard
				key={ event.id }
				{ ...commonProps }
				showImages={ showImages }
				showDescription={ showDescription }
				showLocation={ showLocation }
			/>
		);
	};

	return (
		<div ref={ containerRef } className="satakunta-events-list__wrapper">
			{ /* Events count info */ }
			{ showPagination && totalCount > 0 && (
				<div className="satakunta-events-list__meta">
					{ tf(
						isActivities ? 'activitiesCount' : 'eventsCount',
						language,
						totalCount,
						events.length
					) }
				</div>
			) }

			{ /* Events grid/list */ }
			<div
				className={ getContainerClass() }
				role="feed"
				aria-label={ t(
					isActivities ? 'activitiesListLabel' : 'eventsListLabel',
					language
				) }
			>
				{ events.map( ( event, index ) =>
					renderEvent( event, index )
				) }
			</div>

			{ /* Pagination */ }
			{ showPagination && totalPages > 1 && (
				<Pagination
					currentPage={ page }
					totalPages={ totalPages }
					onPageChange={ handlePageChange }
					hasNextPage={ hasNextPage }
					hasPreviousPage={ hasPreviousPage }
					language={ language }
				/>
			) }

			{ /* Event Popover */ }
			{ activeEventId && (
				<EventPopover
					eventId={ activeEventId }
					contentType={ contentType }
					language={ language }
					onClose={ handleClosePopover }
					showEventPageLink={ showEventPageLink }
					showQuickInfo={ showQuickInfo }
				/>
			) }
		</div>
	);
};

export default EventList;
