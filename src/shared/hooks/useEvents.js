/**
 * Custom hook for fetching events with SWR
 */

import {
	useState,
	useEffect,
	useMemo,
	useTransition,
} from '@wordpress/element';
import useSWR from 'swr';
import { getLanguage } from '../api';
import buildEventsQuery from '../buildEventsQuery';
import normalizeEvent from '../normalizeEvent';
import { fetcher } from './fetcher';

/**
 * Build SWR configuration
 *
 * @param {boolean} suspense - Whether to use Suspense mode
 * @return {Object} SWR configuration
 */
const buildSWRConfig = ( suspense = true ) => ( {
	suspense,
	revalidateOnFocus: false,
	dedupingInterval: 300000, // 5 minutes
	errorRetryCount: 2,
	keepPreviousData: true,
} );

/**
 * Custom hook for fetching and managing events data
 *
 * @param {Object}   options                - Hook options
 * @param {string}   options.contentType    - "events" or "activities"
 * @param {number}   options.eventsPerPage  - Number of events per page
 * @param {number}   options.skip           - Number of events to skip
 * @param {string[]} options.locations      - Location IDs to filter by
 * @param {string}   options.keyword        - Keyword filter
 * @param {string}   options.audience       - Audience filter
 * @param {string}   options.textSearch     - Text search query
 * @param {string}   options.language       - Language code
 * @param {string}   options.start          - Start date filter
 * @param {string}   options.end            - End date filter
 * @param {boolean}  options.suspense       - Whether to use Suspense mode (default: true)
 * @param {string}   options.bbox           - Bounding box filter
 * @param {boolean}  options.excludeOngoing - Whether to exclude already started events
 * @return {Object} Events data and state
 */
const useEvents = ( {
	contentType = 'events',
	eventsPerPage = 12,
	skip = 0,
	locations = [],
	keyword = '',
	audience = '',
	textSearch = '',
	language = null,
	start = '',
	end = '',
	bbox = '',
	excludeOngoing = false,
	suspense = true,
} = {} ) => {
	const [ page, setPage ] = useState( 1 );
	const [ meta, setMeta ] = useState( null );
	const [ isPending, startTransition ] = useTransition();

	// Use provided language or get from config
	const lang = language || getLanguage();

	// Build the cache key (URL)
	const cacheKey = buildEventsQuery( {
		contentType,
		page,
		limit: eventsPerPage,
		skip,
		lang,
		locations,
		keyword,
		audience,
		text: textSearch,
		start,
		end,
		bbox,
		excludeOngoing,
	} );

	// Fetch data with SWR
	// When suspense: true - React Suspense handles loading, ErrorBoundary handles errors
	// When suspense: false - returns isLoading/error for manual handling (editor mode)
	const { data, isLoading, error } = useSWR(
		cacheKey,
		fetcher,
		buildSWRConfig( suspense )
	);

	// Update meta when data changes
	useEffect( () => {
		if ( data?.meta ) {
			setMeta( data.meta );
		}
	}, [ data ] );

	// Reset to page 1 when filters change
	useEffect( () => {
		setPage( 1 );
	}, [
		contentType,
		eventsPerPage,
		skip,
		JSON.stringify( locations ),
		keyword,
		audience,
		textSearch,
		lang,
		start,
		end,
		bbox,
	] );

	// Components consume the normalized view-model, never raw API shapes
	const events = useMemo(
		() => ( data?.data || [] ).map( ( e ) => normalizeEvent( e, lang ) ),
		[ data, lang ]
	);

	// Calculate pagination info
	const totalCount = meta?.count || 0;
	const totalPages = meta?.totalPages || 1;
	const hasNextPage = meta?.hasNext || false;
	const hasPreviousPage = meta?.hasPrevious || false;

	// Pagination handlers - wrapped in startTransition to prevent Suspense during sync input
	const goToPage = ( newPage ) => {
		if ( newPage >= 1 && newPage <= totalPages ) {
			startTransition( () => {
				setPage( newPage );
			} );
		}
	};

	const nextPage = () => {
		if ( hasNextPage ) {
			startTransition( () => {
				setPage( ( prev ) => prev + 1 );
			} );
		}
	};

	const previousPage = () => {
		if ( hasPreviousPage ) {
			startTransition( () => {
				setPage( ( prev ) => prev - 1 );
			} );
		}
	};

	return {
		events,
		meta,
		page,
		totalPages,
		totalCount,
		hasNextPage,
		hasPreviousPage,
		goToPage,
		nextPage,
		previousPage,
		isPending,
		isLoading,
		error,
	};
};

export default useEvents;
