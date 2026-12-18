/**
 * LoadingSkeleton component - Loading state placeholders
 */

/**
 * ListRowSkeleton - Skeleton for list mode rows
 *
 * @param {Object}  props                 - Component props
 * @param {boolean} props.showImages      - Whether images are shown
 * @param {boolean} props.showDescription - Whether description is shown
 * @param {boolean} props.showLocation    - Whether location is shown
 * @param {boolean} props.showKeywords    - Whether keywords are shown
 * @param {boolean} props.showAudience    - Whether audience tags are shown
 * @return {Element} ListRowSkeleton component
 */
const ListRowSkeleton = ( {
	showImages,
	showDescription,
	showLocation,
	showKeywords,
	showAudience,
} ) => (
	<div
		className={ `event-card event-card--skeleton${
			! showImages ? ' event-card--no-image' : ''
		}` }
	>
		{ showImages && (
			<div className="event-card__image-wrapper simple-skeleton" />
		) }
		<div className="event-card__content">
			<div className="event-card__title simple-skeleton" />
			{ showAudience && (
				<ul className="satakunta-tag-list">
					<li className="satakunta-tag simple-skeleton" />
					<li className="satakunta-tag simple-skeleton" />
				</ul>
			) }
			{ showKeywords && (
				<ul className="satakunta-tag-list">
					<li className="satakunta-tag simple-skeleton" />
					<li className="satakunta-tag simple-skeleton" />
				</ul>
			) }
			<div className="event-card__meta">
				<div className="event-card__time simple-skeleton" />
				{ showLocation && (
					<div className="event-card__location simple-skeleton" />
				) }
			</div>
			{ showDescription && (
				<div className="event-card__description simple-skeleton" />
			) }
		</div>
	</div>
);

/**
 * CardSkeleton - Skeleton for classic_grid mode cards
 *
 * @param {Object}  props                 - Component props
 * @param {boolean} props.showImages      - Whether images are shown
 * @param {boolean} props.showDescription - Whether description is shown
 * @param {boolean} props.showLocation    - Whether location is shown
 * @param {boolean} props.showKeywords    - Whether keywords are shown
 * @param {boolean} props.showAudience    - Whether audience tags are shown
 * @return {Element} CardSkeleton component
 */
const CardSkeleton = ( {
	showImages,
	showDescription,
	showLocation,
	showKeywords,
	showAudience,
} ) => (
	<div
		className={ `event-card event-card--skeleton${
			! showImages ? ' event-card--no-image' : ''
		}` }
	>
		{ showImages && (
			<div className="event-card__image-wrapper simple-skeleton" />
		) }
		<div className="event-card__content">
			<div className="event-card__title simple-skeleton" />
			{ showAudience && (
				<ul className="satakunta-tag-list">
					<li className="satakunta-tag simple-skeleton" />
					<li className="satakunta-tag simple-skeleton" />
				</ul>
			) }
			{ showKeywords && (
				<ul className="satakunta-tag-list">
					<li className="satakunta-tag simple-skeleton" />
					<li className="satakunta-tag simple-skeleton" />
				</ul>
			) }
			<div className="event-card__meta">
				<div className="event-card__time simple-skeleton" />
				{ showLocation && (
					<div className="event-card__location simple-skeleton" />
				) }
			</div>
			{ showDescription && (
				<div className="event-card__description simple-skeleton" />
			) }
		</div>
	</div>
);

/**
 * LoadingSkeleton component
 *
 * @param {Object}  props                 - Component props
 * @param {string}  props.displayMode     - Display mode (classic_grid, list)
 * @param {number}  props.count           - Number of skeleton items to show
 * @param {boolean} props.showImages      - Whether images are shown
 * @param {boolean} props.showDescription - Whether description is shown
 * @param {boolean} props.showLocation    - Whether location is shown
 * @param {boolean} props.showKeywords    - Whether keywords are shown
 * @param {boolean} props.showAudience    - Whether audience tags are shown
 * @return {Element} LoadingSkeleton component
 */
const LoadingSkeleton = ( {
	displayMode = 'classic_grid',
	count = 8,
	showImages = true,
	showDescription = true,
	showLocation = true,
	showKeywords = false,
	showAudience = false,
} ) => {
	const items = Array.from( { length: count }, ( _, i ) => i );

	if ( displayMode === 'list' ) {
		return (
			<div className="simple-skeleton-list" aria-hidden="true">
				{ items.map( ( index ) => (
					<ListRowSkeleton
						key={ index }
						showImages={ showImages }
						showDescription={ showDescription }
						showLocation={ showLocation }
						showKeywords={ showKeywords }
						showAudience={ showAudience }
					/>
				) ) }
				<span className="screen-reader-text">
					Ladataan tapahtumia...
				</span>
			</div>
		);
	}

	// Classic grid
	return (
		<div className="simple-skeleton-classic-grid" aria-hidden="true">
			{ items.map( ( index ) => (
				<CardSkeleton
					key={ index }
					showImages={ showImages }
					showDescription={ showDescription }
					showLocation={ showLocation }
					showKeywords={ showKeywords }
					showAudience={ showAudience }
				/>
			) ) }
			<span className="screen-reader-text">Ladataan tapahtumia...</span>
		</div>
	);
};

export default LoadingSkeleton;
