/**
 * EventPopover component - Native Popover API
 */

import { useRef, useEffect, Suspense } from '@wordpress/element';
import { useEvent } from '../../shared/hooks';
import { buildEventPageUrl } from '../../shared/api';
import { startViewTransition } from '../../shared/utils/viewTransitions';
import ErrorBoundary from '../../shared/components/ErrorBoundary';
import {
	CalendarIcon,
	ClockIcon,
	UsersIcon,
	TicketIcon,
	ChevronRightIcon,
	CloseIcon,
} from '../../shared/components/Icons';
import EventInfo from '../../shared/components/EventInfo';
import { LOCALES, t } from '../../shared/languages';
import { formatDateTime } from '../../shared/utils/formatters';

/**
 * Loading skeleton for popover
 */
const PopoverSkeleton = () => (
	<div className="event-popover__skeleton" aria-hidden="true">
		<div className="event-popover__skeleton-image simple-skeleton" />
		<div className="event-popover__skeleton-content">
			<div className="event-popover__skeleton-title simple-skeleton" />
			<div className="event-popover__skeleton-meta">
				<div className="event-popover__skeleton-meta-item simple-skeleton" />
				<div className="event-popover__skeleton-meta-item simple-skeleton" />
				<div className="event-popover__skeleton-meta-item simple-skeleton" />
			</div>
			<div className="event-popover__skeleton-description simple-skeleton" />
			<div className="event-popover__skeleton-description simple-skeleton" />
			<div className="event-popover__skeleton-description simple-skeleton" />
			<div className="event-popover__skeleton-link simple-skeleton" />
		</div>
	</div>
);

/**
 * Inner content component that fetches and displays event data
 *
 * @param {Object}  props                   - Component props
 * @param {string}  props.eventId           - Event ID to display
 * @param {string}  props.contentType       - "events" or "activities"
 * @param {string}  props.language          - Language code
 * @param {boolean} props.showEventPageLink - Whether to show the event page link
 * @param {boolean} props.showQuickInfo     - Whether to show the quick info row
 * @return {Element} Popover content
 */
const PopoverContent = ( {
	eventId,
	contentType,
	language,
	showEventPageLink,
	showQuickInfo,
} ) => {
	const { event } = useEvent( eventId, language, contentType );

	// Extract event data
	const {
		id,
		name = '',
		description = '',
		shortDescription = '',
		startTime,
		images,
		audience = [],
		priceLabel: price = '',
	} = event || {};

	const imageUrl = images?.lg || '';
	const displayDescription = description || shortDescription || '';

	// Format date and time for meta section
	const locale = LOCALES[ language ] || LOCALES.en;
	const { date: dateString, time: timeString } = formatDateTime(
		startTime,
		locale
	);

	return (
		<>
			{ imageUrl && (
				<div className="event-popover__image-wrapper">
					<img
						src={ imageUrl }
						srcSet={ images?.srcset }
						alt={ name }
						className="event-popover__image"
					/>
				</div>
			) }

			<div className="event-popover__content">
				<h2 id="popover-title" className="event-popover__title">
					{ name }
				</h2>

				{ showQuickInfo && (
					<div className="event-popover__meta">
						{ dateString && (
							<span className="event-popover__meta-item">
								<CalendarIcon />
								{ dateString }
							</span>
						) }
						{ timeString && (
							<span className="event-popover__meta-item">
								<ClockIcon />
								{ timeString }
							</span>
						) }
						{ audience.length > 0 && (
							<span className="event-popover__meta-item">
								<UsersIcon />
								{ audience.join( ', ' ).toLowerCase() }
							</span>
						) }
						{ price && (
							<span className="event-popover__meta-item">
								<TicketIcon />
								{ price }
							</span>
						) }
					</div>
				) }

				{ displayDescription && (
					<div className="event-popover__description">
						{ displayDescription }
					</div>
				) }

				<EventInfo
					event={ event }
					className="event-popover__info"
					language={ language }
				/>

				{ showEventPageLink && (
					<a
						href={ buildEventPageUrl( id, contentType ) }
						className="event-popover__event-link"
					>
						{ t( 'eventPage', language ) }
						<ChevronRightIcon />
					</a>
				) }
			</div>
		</>
	);
};

/**
 * EventPopover component
 *
 * @param {Object}   props                   - Component props
 * @param {string}   props.eventId           - Event ID to display
 * @param {string}   props.language          - Language code
 * @param {Function} props.onClose           - Close handler
 * @param {string}   props.contentType       - "events" or "activities"
 * @param {boolean}  props.showEventPageLink - Whether to show the event page link
 * @param {boolean}  props.showQuickInfo     - Whether to show the quick info row
 * @return {Element} EventPopover component
 */
const EventPopover = ( {
	eventId,
	contentType = 'events',
	language = 'fi',
	onClose,
	showEventPageLink = false,
	showQuickInfo = true,
} ) => {
	const popoverRef = useRef( null );

	// Show popover on mount and handle toggle event for native close
	useEffect( () => {
		const popover = popoverRef.current;
		if ( ! popover ) {
			return;
		}

		// Show popover with View Transition
		startViewTransition( () => {
			if ( popover.isConnected ) {
				popover.showPopover();
			}
		} );

		// Handle native popover toggle event (fires when closed via backdrop/escape)
		const handleToggle = ( e ) => {
			if ( e.newState === 'closed' ) {
				onClose();
			}
		};

		popover.addEventListener( 'toggle', handleToggle );

		return () => {
			popover.removeEventListener( 'toggle', handleToggle );
		};
	}, [ onClose ] );

	// Handle close button click
	const handleClose = () => {
		startViewTransition( () => {
			popoverRef.current?.hidePopover();
		} );
	};

	return (
		<div
			ref={ popoverRef }
			popover="auto"
			className="event-popover"
			role="dialog"
			aria-modal="true"
			aria-labelledby="popover-title"
		>
			<button
				type="button"
				className="event-popover__close"
				onClick={ handleClose }
				aria-label={ t( 'close', language ) }
			>
				<CloseIcon />
			</button>
			<div className="event-popover__container">
				<ErrorBoundary
					fallback={
						<div className="event-popover__error">
							<p>{ t( 'loadError', language ) }</p>
						</div>
					}
				>
					<Suspense fallback={ <PopoverSkeleton /> }>
						<PopoverContent
							eventId={ eventId }
							contentType={ contentType }
							language={ language }
							showEventPageLink={ showEventPageLink }
							showQuickInfo={ showQuickInfo }
						/>
					</Suspense>
				</ErrorBoundary>
			</div>
		</div>
	);
};

export default EventPopover;
