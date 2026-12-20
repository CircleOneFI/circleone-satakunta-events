/**
 * Formatting utilities for Satakunta Events blocks.
 *
 * The hour style is pinned to 2-digit ("09.30") to match the PHP
 * server-side formatter (satakunta_events_format_datetime).
 */

/**
 * Format a date and time from an ISO string
 *
 * @param {string}  isoString   - ISO date string
 * @param {string}  locale      - Locale for formatting (default: 'fi-FI')
 * @param {boolean} includeYear - Whether the date includes the year
 * @return {Object} Object with 'date' and 'time' strings
 */
export const formatDateTime = (
	isoString,
	locale = 'fi-FI',
	includeYear = true
) => {
	if ( ! isoString ) {
		return { date: '', time: '' };
	}
	const d = new Date( isoString );
	return {
		date: d.toLocaleDateString(
			locale,
			includeYear
				? { day: 'numeric', month: 'numeric', year: 'numeric' }
				: { day: 'numeric', month: 'numeric' }
		),
		// Midnight means "no time given" in the source data, so hide it
		time:
			d.getHours() === 0 && d.getMinutes() === 0
				? ''
				: d.toLocaleTimeString( locale, {
						hour: '2-digit',
						minute: '2-digit',
					} ),
	};
};

/**
 * Date-range parts with the collapse rules applied exactly once:
 * - same day: endDate is empty (only the time range differs)
 * - same year, different days: year omitted from the start date
 * - a date in `currentYear`, when that is given: year omitted
 *
 * @param {string}      startTime   - ISO start time string
 * @param {string}      endTime     - ISO end time string
 * @param {string}      locale      - Locale for formatting (default: 'fi-FI')
 * @param {number|null} currentYear - Year whose dates are written without it
 * @return {Object} Object with startDate, startTime, endDate, endTime strings
 */
export const formatDateRangeParts = (
	startTime,
	endTime,
	locale = 'fi-FI',
	currentYear = null
) => {
	if ( ! startTime ) {
		return { startDate: '', startTime: '', endDate: '', endTime: '' };
	}

	const start = new Date( startTime );
	const end = endTime ? new Date( endTime ) : null;
	const sameDay = !! end && start.toDateString() === end.toDateString();
	const sameYear = !! end && start.getFullYear() === end.getFullYear();

	const startParts = formatDateTime(
		startTime,
		locale,
		! ( sameYear && ! sameDay ) && start.getFullYear() !== currentYear
	);
	const endParts = endTime
		? formatDateTime( endTime, locale, end.getFullYear() !== currentYear )
		: { date: '', time: '' };

	return {
		startDate: startParts.date,
		startTime: startParts.time,
		endDate: sameDay ? '' : endParts.date,
		endTime: endParts.time,
	};
};

/**
 * Format a date range as a single string (used by the list/calendar cards).
 * A date of the current year is written without the year: on a card the
 * reader takes "18.7." to be this year, and the event page gives the full date.
 *
 * @param {string} startTime - ISO start time string
 * @param {string} endTime   - ISO end time string
 * @param {string} locale    - Locale for formatting (default: 'fi-FI')
 * @param {Date}   now       - The moment that decides the current year
 * @return {string} Formatted date/time range
 */
export const formatDateRange = (
	startTime,
	endTime,
	locale = 'fi-FI',
	now = new Date()
) => {
	if ( ! startTime ) {
		return '';
	}

	const parts = formatDateRangeParts(
		startTime,
		endTime,
		locale,
		now.getFullYear()
	);
	const startStr = [ parts.startDate, parts.startTime ]
		.filter( Boolean )
		.join( ' ' );
	const endStr = [ parts.endDate, parts.endTime ]
		.filter( Boolean )
		.join( ' ' );

	return endStr ? `${ startStr } - ${ endStr }` : startStr;
};

/**
 * Truncate text to a maximum length, adding ellipsis if truncated
 *
 * @param {string} text      - Text to truncate
 * @param {number} maxLength - Maximum length (default: 150)
 * @return {string} Truncated text
 */
export const truncateText = ( text, maxLength = 150 ) => {
	if ( ! text || text.length <= maxLength ) {
		return text || '';
	}
	return text.substring( 0, maxLength ).trim() + '...';
};
