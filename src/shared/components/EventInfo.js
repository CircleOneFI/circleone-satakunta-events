/**
 * Shared EventInfo component
 * Compact event details in table-like format
 */

import { TagList } from './Tag';
import { LOCALES, t } from '../languages';
import { formatDateRangeParts } from '../utils/formatters';
import { TicketLink } from '../pricing';
import './EventInfo.scss';

/**
 * EventInfo component
 *
 * @param {Object}  props           - Component props
 * @param {Object}  props.event     - Event data
 * @param {string}  props.className - Additional class name
 * @param {boolean} props.showTitle - Whether to show section title
 * @param {string}  props.language  - Language code for UI labels
 * @return {Element} EventInfo component
 */
const EventInfo = ( {
	event,
	className = '',
	showTitle = true,
	language = 'fi',
} ) => {
	if ( ! event ) {
		return null;
	}

	// Normalized view-model fields (see shared/normalizeEvent.js)
	const {
		startTime,
		endTime,
		location,
		locationExtraInfo,
		keywords = [],
		audience = [],
		url,
		contact = {},
		isVirtual,
		virtualEventUrl,
		priceLabel: price = '',
	} = event;

	const locale = LOCALES[ language ] || LOCALES.en;

	// Same-day/same-year collapse lives in the shared module
	const range = formatDateRangeParts( startTime, endTime, locale );
	const timeRange = [ range.startTime, range.endTime ]
		.filter( Boolean )
		.join( ' - ' );

	const baseClass = 'event-info';
	const rootClass = className ? `${ baseClass } ${ className }` : baseClass;

	return (
		<div className={ rootClass }>
			{ showTitle && (
				<h3 className={ `${ baseClass }__title` }>
					{ t( 'eventDetails', language ) }
				</h3>
			) }
			<dl className={ `${ baseClass }__list` }>
				{ /* Date & Time */ }
				{ startTime && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'time', language ) }</dt>
						<dd>
							{ range.startDate }
							{ range.endDate && ` - ${ range.endDate }` }
							{ timeRange &&
								t( 'timeSeparator', language ) + timeRange }
						</dd>
					</div>
				) }

				{ /* Location */ }
				{ location && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'location', language ) }</dt>
						<dd>
							{ /* location.name is display-ready: the proxy
							     composes and dedupes venue name + address */ }
							{ location.name }
							{ locationExtraInfo && (
								<span className={ `${ baseClass }__extra` }>
									{ locationExtraInfo }
								</span>
							) }
							{ isVirtual && (
								<span className={ `${ baseClass }__badge` }>
									{ t( 'virtual', language ) }
								</span>
							) }
						</dd>
					</div>
				) }

				{ /* Price */ }
				{ price && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'price', language ) }</dt>
						<dd>{ price }</dd>
					</div>
				) }

				{ /* Ticket URL */ }
				{ url && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'buyTickets', language ) }</dt>
						<dd className={ `${ baseClass }__links` }>
							<TicketLink href={ url } />
						</dd>
					</div>
				) }

				{ /* Virtual Event Link */ }
				{ virtualEventUrl && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'eventLink', language ) }</dt>
						<dd className={ `${ baseClass }__links` }>
							<TicketLink href={ virtualEventUrl } />
						</dd>
					</div>
				) }

				{ /* Categories */ }
				{ keywords.length > 0 && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'categories', language ) }</dt>
						<dd>
							<TagList tags={ keywords } />
						</dd>
					</div>
				) }

				{ /* Audience */ }
				{ audience.length > 0 && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'audience', language ) }</dt>
						<dd>
							<TagList tags={ audience } />
						</dd>
					</div>
				) }

				{ /* Provider */ }
				{ contact.name && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'organizer', language ) }</dt>
						<dd>{ contact.name }</dd>
					</div>
				) }

				{ /* Contact */ }
				{ ( contact.email || contact.phone ) && (
					<div className={ `${ baseClass }__row` }>
						<dt>{ t( 'contact', language ) }</dt>
						<dd className={ `${ baseClass }__links` }>
							{ contact.email && (
								<a href={ `mailto:${ contact.email }` }>
									{ contact.email }
								</a>
							) }
							{ contact.phone && (
								<a href={ `tel:${ contact.phone }` }>
									{ contact.phone }
								</a>
							) }
						</dd>
					</div>
				) }
			</dl>
		</div>
	);
};

export default EventInfo;
