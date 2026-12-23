/**
 * EventCard component - Classic grid display mode
 */

import { formatDateRange, truncateText } from '../../shared/utils/formatters';
import { TagList } from '../../shared/components/Tag';
import BlurImage from '../../shared/components/BlurImage';
import { buildEventPageUrl } from '../../shared/api';
import { headingTag } from '../../shared/utils/headingTag';

/**
 * EventCard component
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
 * @return {Element} EventCard component
 */
const EventCard = ( {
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
	const imageUrl = images.md;
	const machineDate = startTime ? new Date( startTime ).toISOString() : '';
	const description = shortDescription
		? truncateText( shortDescription, 120 )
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
			className={ `event-card${ isActive ? ' event-card--active' : '' }${
				! showImages || ! imageUrl ? ' event-card--no-image' : ''
			}` }
			onMouseEnter={ handlePrefetch }
			aria-labelledby={ `event-title-${ blockId }-${ index }` }
			itemScope
			itemType="https://schema.org/Event"
		>
			{ showImages && imageUrl && (
				<BlurImage
					src={ imageUrl }
					srcSet={ images.srcset }
					sizes="(max-width: 640px) 320px, (max-width: 960px) 640px, 960px"
					placeholder={ placeholder }
					alt={ name }
					className="event-card__image-wrapper"
					imgClassName="event-card__image"
					itemProp="image"
				/>
			) }

			<div className="event-card__content">
				<Title
					id={ `event-title-${ blockId }-${ index }` }
					className="event-card__title"
					itemProp="name"
				>
					<a
						href={ eventPageUrl }
						className="event-card__link"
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

				<div className="event-card__meta">
					{ timeString && (
						<time
							dateTime={ machineDate }
							className="event-card__time"
							itemProp="startDate"
						>
							{ timeString }
						</time>
					) }

					{ showLocation && location && (
						<div
							className="event-card__location"
							itemProp="location"
							itemScope
							itemType="https://schema.org/Place"
						>
							<span itemProp="name">{ location.name }</span>
						</div>
					) }
				</div>

				{ showDescription && description && (
					<p
						className="event-card__description"
						itemProp="description"
					>
						{ description }
					</p>
				) }
			</div>
		</article>
	);
};

export default EventCard;
