/**
 * CalendarView component - Main container with filters and events
 */

import {
	useState,
	useRef,
	useCallback,
	useEffect,
	Suspense,
} from '@wordpress/element';
import DatePicker, { registerLocale } from 'react-datepicker';
import { fi } from 'date-fns/locale/fi';
import { sv } from 'date-fns/locale/sv';
import { enGB } from 'date-fns/locale/en-GB';
import { de } from 'date-fns/locale/de';
import { uk } from 'date-fns/locale/uk';
import { format } from 'date-fns';
import { t, tf } from '../../shared/languages';
import {
	useEvents,
	useKeywords,
	useAudiences,
	prefetchEvent,
} from '../../shared/hooks';
import { buildEventPageUrl } from '../../shared/api';
import ErrorBoundary from '../../shared/components/ErrorBoundary';
import LoadingSkeleton from '../../satakunta-events-list/components/LoadingSkeleton';
import {
	SearchIcon,
	GridIcon,
	ListIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from '../../shared/components/Icons';
import EventCard from '../../satakunta-events-list/components/EventCard';
import EventRow from '../../satakunta-events-list/components/EventRow';
import EventPopover from '../../satakunta-events-list/components/EventPopover';
import Pagination from '../../satakunta-events-list/components/Pagination';

// DatePicker locales keyed by the block's language codes
const DATE_LOCALES = { fi, sv, en: enGB, de, uk };
Object.entries( DATE_LOCALES ).forEach( ( [ code, locale ] ) =>
	registerLocale( code, locale )
);

// String keys that follow the content type (translations in shared/languages.js)
const CONTENT_KEYS = {
	events: {
		empty: 'noEventsFound',
		count: 'eventsCount',
		searchPlaceholder: 'searchEvents',
		listLabel: 'eventsListLabel',
	},
	activities: {
		empty: 'noActivitiesFound',
		count: 'activitiesCount',
		searchPlaceholder: 'searchActivities',
		listLabel: 'activitiesListLabel',
	},
};

/**
 * EventsListSection - Inner component that fetches and displays events
 * Uses suspense: true so it suspends while loading
 *
 * @param {Object}      props                   - Component props
 * @param {number}      props.eventsPerPage     - Number of events per page
 * @param {Object}      props.searchParams      - Active search filters
 * @param {string[]}    props.selectedLocations - Location IDs to filter by
 * @param {string}      props.language          - Language code
 * @param {string}      props.currentLayout     - Layout mode (classic_grid, list)
 * @param {boolean}     props.showImages        - Whether to show images
 * @param {boolean}     props.showDescription   - Whether to show description
 * @param {boolean}     props.showLocation      - Whether to show location
 * @param {boolean}     props.showKeywords      - Whether to show keywords
 * @param {boolean}     props.showAudience      - Whether to show audience
 * @param {string}      props.blockId           - Unique block ID
 * @param {string|null} props.activeEventId     - ID of the event open in the popover
 * @param {Function}    props.onEventClick      - Event click handler
 * @param {Function}    props.onPrefetch        - Event prefetch handler
 * @param {Object}      props.scrollRef         - Ref to the scroll container
 * @param {string}      props.contentType       - "events" or "activities"
 * @param {number}      props.headingLevel      - Heading level of the card titles
 * @return {Element} Events list section
 */
const EventsListSection = ( {
	contentType,
	eventsPerPage,
	searchParams,
	selectedLocations,
	language,
	currentLayout,
	showImages,
	showDescription,
	showLocation,
	showKeywords,
	showAudience,
	blockId,
	activeEventId,
	onEventClick,
	onPrefetch,
	scrollRef,
	headingLevel,
} ) => {
	// Fetch events data (with suspense: true, data is guaranteed when rendered)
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
		keyword: searchParams.keyword,
		audience: searchParams.audience,
		locations: selectedLocations,
		textSearch: searchParams.text,
		start: searchParams.start,
		end: searchParams.end,
		language,
	} );

	const isFirstRender = useRef( true );
	useEffect( () => {
		if ( isFirstRender.current ) {
			isFirstRender.current = false;
			return;
		}
		if ( ! scrollRef?.current ) {
			return;
		}
		const top =
			scrollRef.current.getBoundingClientRect().top +
			window.scrollY -
			120;
		window.scrollTo( { top, behavior: 'smooth' } );
	}, [ page ] );

	const handlePageChange = ( newPage ) => {
		// Drop focus from the pagination button via the list's own document
		// (not the global one) so this also works inside an iframed editor
		scrollRef?.current?.ownerDocument.activeElement?.blur();
		goToPage( newPage );
	};

	/**
	 * Get container class based on display mode
	 */
	const getContainerClass = () => {
		const classes = [ 'satakunta-events-list__container' ];
		if ( currentLayout === 'classic_grid' ) {
			classes.push( 'satakunta-events-list__container--classic-grid' );
		} else {
			classes.push( 'satakunta-events-list__container--list' );
		}
		return classes.join( ' ' );
	};

	/**
	 * Render event component based on display mode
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
			onEventClick,
			onPrefetch,
			isActive: activeEventId === event.id,
			contentType,
			headingLevel,
		};

		if ( currentLayout === 'classic_grid' ) {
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

		return (
			<EventRow
				key={ event.id }
				{ ...commonProps }
				showImages={ showImages }
				showDescription={ showDescription }
				showLocation={ showLocation }
			/>
		);
	};

	const keys = CONTENT_KEYS[ contentType ] || CONTENT_KEYS.events;

	// Empty state
	if ( events.length === 0 ) {
		return (
			<div className="satakunta-events-list__empty">
				<p>{ t( keys.empty, language ) }</p>
			</div>
		);
	}

	return (
		<>
			{ /* Events count */ }
			{ totalCount > 0 && (
				<div className="satakunta-events-list__meta">
					{ tf( keys.count, language, totalCount, events.length ) }
				</div>
			) }

			<div
				className={ getContainerClass() }
				role="feed"
				aria-label={ t( keys.listLabel, language ) }
			>
				{ events.map( ( event, index ) =>
					renderEvent( event, index )
				) }
			</div>

			{ /* Pagination */ }
			{ totalPages > 1 && (
				<Pagination
					currentPage={ page }
					totalPages={ totalPages }
					onPageChange={ handlePageChange }
					hasNextPage={ hasNextPage }
					hasPreviousPage={ hasPreviousPage }
					language={ language }
				/>
			) }
		</>
	);
};

/**
 * CalendarView component
 *
 * @param {Object}  props                   - Component props
 * @param {number}  props.eventsPerPage     - Number of events per page
 * @param {string}  props.displayMode       - Default display mode (classic_grid, list)
 * @param {boolean} props.showImages        - Whether to show images
 * @param {boolean} props.showDescription   - Whether to show description
 * @param {boolean} props.showLocation      - Whether to show location
 * @param {boolean} props.showKeywords      - Whether to show keywords
 * @param {boolean} props.showAudience      - Whether to show audience
 * @param {Array}   props.selectedLocations - Pre-selected location IDs for filtering
 * @param {string}  props.language          - Language code
 * @param {boolean} props.openInPopup       - Whether to open events in popup
 * @param {string}  props.blockId           - Unique block ID
 * @param {boolean} props.showEventPageLink - Whether to show the event page link
 * @param {boolean} props.showQuickInfo     - Whether to show the popup's quick info row
 * @param {string}  props.contentType       - "events", "activities" or "both"
 * @param {number}  props.headingLevel      - Heading level of the card titles
 * @return {Element} CalendarView component
 */
const CalendarView = ( {
	contentType = 'events',
	eventsPerPage = 12,
	displayMode: defaultDisplayMode = 'classic_grid',
	showImages = true,
	showDescription = true,
	showLocation = true,
	showKeywords = false,
	showAudience = false,
	selectedLocations = [],
	language = 'fi',
	openInPopup = true,
	showEventPageLink = false,
	showQuickInfo = true,
	headingLevel = 2,
	blockId = '',
} ) => {
	// Form values (before search)
	const [ formValues, setFormValues ] = useState( {
		keyword: '',
		audience: '',
		text: '',
		start: '',
		end: '',
	} );

	// Search params (after search button click)
	const [ searchParams, setSearchParams ] = useState( {
		keyword: '',
		audience: '',
		text: '',
		start: '',
		end: '',
	} );

	// Layout state
	const [ currentLayout, setCurrentLayout ] = useState( defaultDisplayMode );

	// Date range state
	const [ dateRange, setDateRange ] = useState( [ null, null ] );
	const [ startDate, endDate ] = dateRange;

	// Popover state
	const [ activeEventId, setActiveEventId ] = useState( null );
	const containerRef = useRef( null );

	// Active content type: fixed by the block setting, or visitor-switchable
	// via the pill toggle when the block is set to 'both' (events by default)
	const [ activeType, setActiveType ] = useState(
		contentType === 'both' ? 'events' : contentType
	);

	// Fetch keywords and audiences from API (no suspense - renders immediately
	// with empty arrays); both vocabularies differ per content type
	const { keywords } = useKeywords( activeType, language );
	const { audiences } = useAudiences( activeType, language );

	const keys = CONTENT_KEYS[ activeType ] || CONTENT_KEYS.events;
	const dateLocale = DATE_LOCALES[ language ] || enGB;

	/**
	 * Handle pill toggle click: refetch immediately, keep date/text, clear
	 * category and audience (their vocabularies differ per content type)
	 * @param {string} type - "events" or "activities"
	 */
	const handleTypeSwitch = ( type ) => {
		if ( type === activeType ) {
			return;
		}
		setActiveType( type );
		setFormValues( ( prev ) => ( { ...prev, keyword: '', audience: '' } ) );
		setSearchParams( ( prev ) => ( {
			...prev,
			keyword: '',
			audience: '',
		} ) );
	};

	/**
	 * Handle form field change
	 * @param {string} field - Form field name
	 * @param {string} value - New field value
	 */
	const handleFormChange = ( field, value ) => {
		setFormValues( ( prev ) => ( {
			...prev,
			[ field ]: value,
		} ) );
	};

	/**
	 * Handle date range change
	 * @param {Array} dates - [start, end] Date tuple from the date picker
	 */
	const handleDateRangeChange = ( dates ) => {
		const [ start, end ] = dates;
		setDateRange( dates );

		setFormValues( ( prev ) => ( {
			...prev,
			start: start ? start.toISOString().split( 'T' )[ 0 ] : '',
			end: end ? end.toISOString().split( 'T' )[ 0 ] : '',
		} ) );
	};

	/**
	 * Handle search button click
	 */
	const handleSearch = () => {
		setSearchParams( { ...formValues } );
	};

	/**
	 * Handle clear button click
	 */
	const handleClear = () => {
		setFormValues( {
			keyword: '',
			audience: '',
			text: '',
			start: '',
			end: '',
		} );
		setDateRange( [ null, null ] );
		setSearchParams( {
			keyword: '',
			audience: '',
			text: '',
			start: '',
			end: '',
		} );
	};

	/**
	 * Handle event click to open popover or navigate
	 * @param {string} eventId - Clicked event ID
	 */
	const handleEventClick = ( eventId ) => {
		if ( openInPopup ) {
			setActiveEventId( eventId );
		} else {
			window.location.href = buildEventPageUrl( eventId, activeType );
		}
	};

	/**
	 * Close the popover
	 */
	const handleClosePopover = () => {
		setActiveEventId( null );
	};

	/**
	 * Prefetch event on hover
	 */
	const prefetchTimeoutRef = useRef( null );
	const handlePrefetch = useCallback(
		( eventId ) => {
			if ( prefetchTimeoutRef.current ) {
				clearTimeout( prefetchTimeoutRef.current );
			}
			prefetchTimeoutRef.current = setTimeout( () => {
				prefetchEvent( eventId, language, activeType );
			}, 200 );
		},
		[ language, activeType ]
	);

	return (
		<div
			ref={ containerRef }
			className="satakunta-events-calendar__container"
		>
			{ /* Filters */ }
			<>
				{ contentType === 'both' && (
					<div
						className="satakunta-events-calendar__type-toggle"
						role="group"
						aria-label={ t( 'contentType', language ) }
					>
						<button
							type="button"
							className={ `satakunta-events-calendar__type-btn ${
								activeType === 'events'
									? 'satakunta-events-calendar__type-btn--active'
									: ''
							}` }
							aria-pressed={ activeType === 'events' }
							onClick={ () => handleTypeSwitch( 'events' ) }
						>
							<span className="satakunta-events-calendar__type-label">
								{ t( 'events', language ) }
							</span>
						</button>
						<button
							type="button"
							className={ `satakunta-events-calendar__type-btn ${
								activeType === 'activities'
									? 'satakunta-events-calendar__type-btn--active'
									: ''
							}` }
							aria-pressed={ activeType === 'activities' }
							onClick={ () => handleTypeSwitch( 'activities' ) }
						>
							<span className="satakunta-events-calendar__type-label">
								{ t( 'hobbies', language ) }
							</span>
						</button>
					</div>
				) }
				<div className="satakunta-events-calendar__filters">
					<div className="satakunta-events-calendar__filter-group">
						<label htmlFor={ `${ blockId }-keyword` }>
							{ t( 'category', language ) }
						</label>
						<select
							id={ `${ blockId }-keyword` }
							value={ formValues.keyword }
							onChange={ ( e ) =>
								handleFormChange( 'keyword', e.target.value )
							}
						>
							<option value="">
								{ t( 'allCategories', language ) }
							</option>
							{ keywords.map( ( kw ) => (
								<option key={ kw.id } value={ kw.id }>
									{ kw.name }
								</option>
							) ) }
						</select>
					</div>

					<div className="satakunta-events-calendar__filter-group">
						<label htmlFor={ `${ blockId }-audience` }>
							{ t( 'audienceFilter', language ) }
						</label>
						<select
							id={ `${ blockId }-audience` }
							value={ formValues.audience }
							onChange={ ( e ) =>
								handleFormChange( 'audience', e.target.value )
							}
						>
							<option value="">
								{ t( 'allAudiences', language ) }
							</option>
							{ audiences.map( ( aud ) => (
								<option key={ aud.id } value={ aud.id }>
									{ aud.name }
								</option>
							) ) }
						</select>
					</div>

					<div className="satakunta-events-calendar__filter-group">
						<label htmlFor={ `${ blockId }-date-range` }>
							{ t( 'dateRange', language ) }
						</label>
						<DatePicker
							id={ `${ blockId }-date-range` }
							locale={
								DATE_LOCALES[ language ] ? language : 'en'
							}
							selected={ startDate }
							onChange={ handleDateRangeChange }
							startDate={ startDate }
							endDate={ endDate }
							selectsRange
							dateFormat="d.M.yyyy"
							isClearable
							placeholderText={ t( 'selectDateRange', language ) }
							minDate={ new Date() }
							maxDate={
								new Date(
									new Date().setFullYear(
										new Date().getFullYear() + 1
									)
								)
							}
							className="satakunta-events-calendar__datepicker"
							renderCustomHeader={ ( {
								date,
								decreaseMonth,
								increaseMonth,
								prevMonthButtonDisabled,
								nextMonthButtonDisabled,
							} ) => (
								<div className="datepicker-header">
									<button
										type="button"
										onClick={ decreaseMonth }
										disabled={ prevMonthButtonDisabled }
										className="datepicker-header__nav"
									>
										<ChevronLeftIcon />
									</button>
									<span className="datepicker-header__month">
										{ format( date, 'LLLL yyyy', {
											locale: dateLocale,
										} ) }
									</span>
									<button
										type="button"
										onClick={ increaseMonth }
										disabled={ nextMonthButtonDisabled }
										className="datepicker-header__nav"
									>
										<ChevronRightIcon />
									</button>
								</div>
							) }
						/>
					</div>

					<div className="satakunta-events-calendar__filter-group satakunta-events-calendar__filter-group--search">
						<label htmlFor={ `${ blockId }-text` }>
							{ t( 'textSearch', language ) }
						</label>
						<input
							type="text"
							id={ `${ blockId }-text` }
							value={ formValues.text }
							onChange={ ( e ) =>
								handleFormChange( 'text', e.target.value )
							}
							placeholder={ t(
								keys.searchPlaceholder,
								language
							) }
						/>
					</div>
				</div>

				<div className="satakunta-events-calendar__actions">
					<div className="satakunta-events-calendar__actions-left">
						<button
							type="button"
							className="satakunta-events-calendar__button satakunta-events-calendar__button--primary"
							onClick={ handleSearch }
						>
							<SearchIcon />
							{ t( 'search', language ) }
						</button>

						<button
							type="button"
							className="satakunta-events-calendar__button "
							onClick={ handleClear }
						>
							{ t( 'clearFilters', language ) }
						</button>
					</div>

					<div className="satakunta-events-calendar__layout-toggle">
						<button
							type="button"
							className={ `satakunta-events-calendar__layout-btn ${
								currentLayout === 'classic_grid'
									? 'satakunta-events-calendar__layout-btn--active'
									: ''
							}` }
							onClick={ () => setCurrentLayout( 'classic_grid' ) }
							aria-label={ t( 'gridView', language ) }
							title={ t( 'grid', language ) }
						>
							<GridIcon />
						</button>

						<button
							type="button"
							className={ `satakunta-events-calendar__layout-btn ${
								currentLayout === 'list'
									? 'satakunta-events-calendar__layout-btn--active'
									: ''
							}` }
							onClick={ () => setCurrentLayout( 'list' ) }
							aria-label={ t( 'listView', language ) }
							title={ t( 'list', language ) }
						>
							<ListIcon />
						</button>
					</div>
				</div>
			</>

			{ /* Events list with its own Suspense boundary */ }
			<ErrorBoundary>
				<Suspense
					fallback={
						<LoadingSkeleton
							displayMode={ currentLayout }
							count={ eventsPerPage }
							showImages={ showImages }
							showDescription={ showDescription }
							showLocation={ showLocation }
							showKeywords={ showKeywords }
							showAudience={ showAudience }
						/>
					}
				>
					<EventsListSection
						contentType={ activeType }
						eventsPerPage={ eventsPerPage }
						searchParams={ searchParams }
						selectedLocations={ selectedLocations }
						language={ language }
						currentLayout={ currentLayout }
						showImages={ showImages }
						showDescription={ showDescription }
						showLocation={ showLocation }
						showKeywords={ showKeywords }
						showAudience={ showAudience }
						blockId={ blockId }
						activeEventId={ activeEventId }
						onEventClick={ handleEventClick }
						onPrefetch={ handlePrefetch }
						scrollRef={ containerRef }
						headingLevel={ headingLevel }
					/>
				</Suspense>
			</ErrorBoundary>

			{ /* Event Popover */ }
			{ activeEventId && (
				<EventPopover
					eventId={ activeEventId }
					contentType={ activeType }
					language={ language }
					onClose={ handleClosePopover }
					showEventPageLink={ showEventPageLink }
					showQuickInfo={ showQuickInfo }
				/>
			) }
		</div>
	);
};

export default CalendarView;
