/**
 * EventRow component - List display mode
 */

import { formatDateRange, truncateText } from '../../shared/utils/formatters';
import { TagList } from '../../shared/components/Tag';
import BlurImage from '../../shared/components/BlurImage';
import { buildEventPageUrl } from '../../shared/api';
import { headingTag } from '../../shared/utils/headingTag';

/**
 * EventRow component
 *
 * @param {Object}   props                 - Component props
 * @param {Object}   props.event           - Event data
 * @param {boolean}  props.showImages      - Whether to show images
 * @param {boolean}  props.showDescription - Whether to show description
 * @param {boolean}  props.showLocation    - Whether to show location
 * @param {boolean}  props.showKeywords    - Whether to show keywords
 * @param {boolean}  props.showAudience    - Whether to show audience
 * @param {string}   props.blockId         - Block ID
 * @param {number}   props.index           - Event index
 * @param {Function} props.onEventClick    - Click handler
 * @param {boolean}  props.isActive        - Whether this event is active
 * @param {Function} props.onPrefetch      - Prefetch handler
 * @param {string}   props.contentType     - "events" or "activities", for the title link
 * @param {number}   props.headingLevel    - Heading level of the title (2 to 4)
 * @return {Element} EventRow component
 */
const EventRow = ( {
	event,
	showImages = true,
	showDescription = true,
	showLocation = true,
	showKeywords = false,
	showAudience = false,
	blockId,
	index,
	onEventClick,
	onPrefetch,
	isActive = false,
	contentType = 'events',
	headingLevel = 2,
} ) => {
	const {
		id,
		name,
		shortDescription,
		startTime,
		endTime,
		location,
		images,
		placeholder,
		keywords = [],
		audience = [],
	} = event;

	const timeString = formatDateRange( startTime, endTime );
	const imageUrl = images.sm;
	const machineDate = startTime ? new Date( startTime ).toISOString() : '';
	const description = shortDescription
		? truncateText( shortDescription, 150 )
		: '';

	const eventPageUrl = buildEventPageUrl( id, contentType );
	const Title = headingTag( headingLevel );

	/**
	 * Handle title link click. With a handler the click is handled in-page
	 * (popover or custom navigation); without one the link navigates normally.
	 *
	 * @param {Event} e - Click event
	 */
	const handleClick = ( e ) => {
		if ( onEventClick ) {
			e.preventDefault();
			onEventClick( id );
		}
	};

	const handlePrefetch = () => {
		if ( onPrefetch ) {
			onPrefetch( id );
		}
	};

	return (
		<article
			className={ `event-row ${ isActive ? 'event-row--active' : '' }` }
			onMouseEnter={ handlePrefetch }
			aria-labelledby={ `event-title-${ blockId }-${ index }` }
			itemScope
			itemType="https://schema.org/Event"
		>
			{ showImages && imageUrl && (
				<BlurImage
					src={ imageUrl }
					srcSet={ images.srcset }
					sizes="(max-width: 640px) 320px, 640px"
					placeholder={ placeholder }
					alt={ name }
					className="event-row__image"
					itemProp="image"
				/>
			) }

			<div className="event-row__content">
				<Title
					id={ `event-title-${ blockId }-${ index }` }
					className="event-row__title"
					itemProp="name"
				>
					<a
						href={ eventPageUrl }
						className="event-row__link"
						onClick={ handleClick }
						onFocus={ handlePrefetch }
						itemProp="url"
					>
						{ name }
					</a>
				</Title>

				{ showAudience && audience.length > 0 && (
					<TagList tags={ audience } />
				) }

				{ showKeywords && keywords.length > 0 && (
					<TagList tags={ keywords } />
				) }

				{ timeString && (
					<time
						dateTime={ machineDate }
						className="event-row__time"
						itemProp="startDate"
					>
						{ timeString }
					</time>
				) }

				{ showLocation && location && (
					<div
						className="event-row__location"
						itemProp="location"
						itemScope
						itemType="https://schema.org/Place"
					>
						{ /* location.name is display-ready: the API composes
						     the venue name and address, town included */ }
						<span itemProp="name">{ location.name }</span>
					</div>
				) }

				{ showDescription && description && (
					<p
						className="event-row__description"
						itemProp="description"
					>
						{ description }
					</p>
				) }
			</div>
		</article>
	);
};

export default EventRow;
