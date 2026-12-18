/**
 * Pagination component
 */

import { t, tf } from '../../shared/languages';

/**
 * Pagination component
 *
 * @param {Object}   props                 - Component props
 * @param {number}   props.currentPage     - Current page number
 * @param {number}   props.totalPages      - Total number of pages
 * @param {Function} props.onPageChange    - Page change handler
 * @param {boolean}  props.hasNextPage     - Whether there is a next page
 * @param {boolean}  props.hasPreviousPage - Whether there is a previous page
 * @param {string}   props.language        - Language code for labels
 * @return {Element} Pagination component
 */
const Pagination = ( {
	currentPage,
	totalPages,
	onPageChange,
	hasNextPage,
	hasPreviousPage,
	language = 'fi',
} ) => {
	const maxButtonsToShow = 5;
	const pageButtons = [];

	// Always show first page
	pageButtons.push(
		<button
			key="first"
			className={ `events-pagination__page ${
				currentPage === 1 ? 'events-pagination__page--current' : ''
			}` }
			onClick={ () => onPageChange( 1 ) }
			aria-label={ tf( 'pageN', language, 1 ) }
			aria-current={ currentPage === 1 ? 'page' : undefined }
			type="button"
		>
			1
		</button>
	);

	// Calculate range of pages to show
	let startPage = Math.max(
		2,
		currentPage - Math.floor( maxButtonsToShow / 2 )
	);
	const endPage = Math.min(
		totalPages - 1,
		startPage + maxButtonsToShow - 3
	);

	if ( endPage - startPage < maxButtonsToShow - 3 ) {
		startPage = Math.max( 2, endPage - ( maxButtonsToShow - 3 ) + 1 );
	}

	// Add ellipsis before middle pages if needed
	if ( startPage > 2 ) {
		pageButtons.push(
			<span key="ellipsis1" className="events-pagination__ellipsis">
				...
			</span>
		);
	}

	// Add middle pages
	for ( let i = startPage; i <= endPage; i++ ) {
		pageButtons.push(
			<button
				key={ i }
				className={ `events-pagination__page ${
					currentPage === i ? 'events-pagination__page--current' : ''
				}` }
				onClick={ () => onPageChange( i ) }
				aria-label={ tf( 'pageN', language, i ) }
				aria-current={ currentPage === i ? 'page' : undefined }
				type="button"
			>
				{ i }
			</button>
		);
	}

	// Add ellipsis after middle pages if needed
	if ( endPage < totalPages - 1 ) {
		pageButtons.push(
			<span key="ellipsis2" className="events-pagination__ellipsis">
				...
			</span>
		);
	}

	// Always show last page if more than one page
	if ( totalPages > 1 ) {
		pageButtons.push(
			<button
				key="last"
				className={ `events-pagination__page ${
					currentPage === totalPages
						? 'events-pagination__page--current'
						: ''
				}` }
				onClick={ () => onPageChange( totalPages ) }
				aria-label={ tf( 'pageN', language, totalPages ) }
				aria-current={ currentPage === totalPages ? 'page' : undefined }
				type="button"
			>
				{ totalPages }
			</button>
		);
	}

	return (
		<nav
			className="events-pagination events-pagination--numbered"
			role="navigation"
			aria-label={ t( 'pagination', language ) }
		>
			<button
				className={ `events-pagination__arrow ${
					! hasPreviousPage
						? 'events-pagination__arrow--disabled'
						: ''
				}` }
				onClick={ () => onPageChange( currentPage - 1 ) }
				disabled={ ! hasPreviousPage }
				aria-label={ t( 'previousPage', language ) }
				type="button"
			>
				←
			</button>

			<div className="events-pagination__pages">{ pageButtons }</div>

			<button
				className={ `events-pagination__arrow ${
					! hasNextPage ? 'events-pagination__arrow--disabled' : ''
				}` }
				onClick={ () => onPageChange( currentPage + 1 ) }
				disabled={ ! hasNextPage }
				aria-label={ t( 'nextPage', language ) }
				type="button"
			>
				→
			</button>
		</nav>
	);
};

export default Pagination;
