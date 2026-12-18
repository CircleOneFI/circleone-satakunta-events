import { describe, it, expect } from 'vitest';
import {
	parseBoolean,
	parseJSON,
	parseAttributes,
	toDataAttributes,
} from './hydration';

const SCHEMA = {
	contentType: { type: 'string', default: 'events' },
	eventsPerPage: { type: 'number', default: 12 },
	showImages: { type: 'boolean', default: true },
	mobileSlider: { type: 'boolean', default: false },
	selectedLocations: { type: 'array', default: [] },
};

describe( 'parseBoolean', () => {
	it( 'accepts "true", "1" and true', () => {
		expect( parseBoolean( 'true' ) ).toBe( true );
		expect( parseBoolean( '1' ) ).toBe( true );
		expect( parseBoolean( true ) ).toBe( true );
		expect( parseBoolean( 'false' ) ).toBe( false );
		expect( parseBoolean( undefined ) ).toBe( false );
	} );
} );

describe( 'parseJSON', () => {
	it( 'parses valid JSON and falls back on garbage', () => {
		expect( parseJSON( '["a"]' ) ).toEqual( [ 'a' ] );
		expect( parseJSON( 'nope{', [ 'x' ] ) ).toEqual( [ 'x' ] );
		expect( parseJSON( '', [] ) ).toEqual( [] );
	} );
} );

describe( 'parseAttributes', () => {
	it( 'parses a full dataset per schema types', () => {
		expect(
			parseAttributes(
				{
					contentType: 'activities',
					eventsPerPage: '24',
					showImages: 'false',
					mobileSlider: 'true',
					selectedLocations: '["se:13"]',
				},
				SCHEMA
			)
		).toEqual( {
			contentType: 'activities',
			eventsPerPage: 24,
			showImages: false,
			mobileSlider: true,
			selectedLocations: [ 'se:13' ],
		} );
	} );

	it( 'applies schema defaults for missing dataset keys', () => {
		expect( parseAttributes( {}, SCHEMA ) ).toEqual( {
			contentType: 'events',
			eventsPerPage: 12,
			showImages: true,
			mobileSlider: false,
			selectedLocations: [],
		} );
	} );

	it( 'falls back to the default on an unparseable number', () => {
		expect(
			parseAttributes( { eventsPerPage: 'abc' }, SCHEMA ).eventsPerPage
		).toBe( 12 );
	} );
} );

describe( 'toDataAttributes', () => {
	it( 'kebab-cases names and JSON-encodes arrays, values otherwise raw', () => {
		expect(
			toDataAttributes(
				{
					contentType: 'events',
					eventsPerPage: 12,
					showImages: true,
					mobileSlider: false,
					selectedLocations: [ 'se:13' ],
				},
				SCHEMA
			)
		).toEqual( {
			'data-content-type': 'events',
			'data-events-per-page': 12,
			'data-show-images': true,
			'data-mobile-slider': false,
			'data-selected-locations': '["se:13"]',
		} );
	} );

	it( 'round-trips through parseAttributes', () => {
		const attributes = {
			contentType: 'activities',
			eventsPerPage: 24,
			showImages: false,
			mobileSlider: true,
			selectedLocations: [ 'se:13', 'se:8' ],
		};
		// The DOM maps data-events-per-page to dataset.eventsPerPage;
		// simulate that plus React's value stringification
		const dataset = {};
		for ( const [ key, value ] of Object.entries(
			toDataAttributes( attributes, SCHEMA )
		) ) {
			const name = key
				.slice( 5 )
				.replace( /-([a-z])/g, ( _, c ) => c.toUpperCase() );
			dataset[ name ] = String( value );
		}
		expect( parseAttributes( dataset, SCHEMA ) ).toEqual( attributes );
	} );
} );
