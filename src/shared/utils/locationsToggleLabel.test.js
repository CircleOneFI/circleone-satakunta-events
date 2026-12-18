import { describe, it, expect } from 'vitest';
import { getLocationsToggleLabel } from './locationsToggleLabel';

describe( 'getLocationsToggleLabel', () => {
	it( 'reports no filtering when nothing is selected', () => {
		expect( getLocationsToggleLabel( 0, 17 ) ).toBe(
			'Kaikki (ei suodatusta)'
		);
	} );

	it( 'reports no filtering when every municipality is selected', () => {
		expect( getLocationsToggleLabel( 17, 17 ) ).toBe(
			'Kaikki (ei suodatusta)'
		);
	} );

	it( 'uses the singular form for one selection', () => {
		expect( getLocationsToggleLabel( 1, 17 ) ).toBe( '1 kunta valittu' );
	} );

	it( 'uses the plural form with the count otherwise', () => {
		expect( getLocationsToggleLabel( 5, 17 ) ).toBe( '5 kuntaa valittu' );
	} );
} );
