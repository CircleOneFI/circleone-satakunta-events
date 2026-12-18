import { beforeAll, describe, it, expect } from 'vitest';
import buildEventsQuery from './buildEventsQuery';

beforeAll( () => {
	process.env.SATAKUNTA_EVENTS_API_URL = 'https://api.test';
} );

describe( 'buildEventsQuery', () => {
	it( 'defaults to the /events path', () => {
		expect( buildEventsQuery() ).toBe( 'https://api.test/events' );
	} );

	it( 'uses /activities when contentType is activities', () => {
		expect( buildEventsQuery( { contentType: 'activities' } ) ).toBe(
			'https://api.test/activities'
		);
	} );

	it( 'falls back to /events for unknown content types', () => {
		expect( buildEventsQuery( { contentType: 'hax' } ) ).toBe(
			'https://api.test/events'
		);
	} );

	it( 'serializes all params with comma-joined locations', () => {
		const url = new URL(
			buildEventsQuery( {
				page: 2,
				limit: 12,
				lang: 'fi',
				locations: [ 'pori', 'rauma' ],
				keyword: 'kw',
				audience: 'aud',
				text: 'haku',
				start: '2026-01-01',
				end: '2026-02-01',
				skip: 3,
				bbox: '22.4,62.0,22.5,62.1',
				excludeOngoing: true,
			} )
		);
		expect( url.pathname ).toBe( '/events' );
		expect( url.searchParams.get( 'page' ) ).toBe( '2' );
		expect( url.searchParams.get( 'limit' ) ).toBe( '12' );
		expect( url.searchParams.get( 'lang' ) ).toBe( 'fi' );
		expect( url.searchParams.get( 'location' ) ).toBe( 'pori,rauma' );
		expect( url.searchParams.get( 'keyword' ) ).toBe( 'kw' );
		expect( url.searchParams.get( 'audience' ) ).toBe( 'aud' );
		expect( url.searchParams.get( 'text' ) ).toBe( 'haku' );
		expect( url.searchParams.get( 'start' ) ).toBe( '2026-01-01' );
		expect( url.searchParams.get( 'end' ) ).toBe( '2026-02-01' );
		expect( url.searchParams.get( 'skip' ) ).toBe( '3' );
		expect( url.searchParams.get( 'bbox' ) ).toBe( '22.4,62.0,22.5,62.1' );
		expect( url.searchParams.get( 'excludeOngoing' ) ).toBe( '1' );
	} );

	it( 'serializes keyword and audience for activities too', () => {
		const url = new URL(
			buildEventsQuery( {
				contentType: 'activities',
				keyword: 'pori:sportsandoutdoors:dancing',
				audience: 'aud',
			} )
		);
		expect( url.pathname ).toBe( '/activities' );
		expect( url.searchParams.get( 'keyword' ) ).toBe(
			'pori:sportsandoutdoors:dancing'
		);
		expect( url.searchParams.get( 'audience' ) ).toBe( 'aud' );
	} );
} );
