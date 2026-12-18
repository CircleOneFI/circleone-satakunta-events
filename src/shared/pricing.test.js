import { describe, it, expect } from 'vitest';
import { priceLabel } from './pricing';

describe( 'priceLabel', () => {
	it( 'isFree wins over everything', () => {
		expect(
			priceLabel( {
				isFree: true,
				price: '10 €',
				offers: [ { price: '5 €' } ],
			} )
		).toBe( 'Maksuton' );
	} );

	it( 'localizes the free label', () => {
		expect( priceLabel( { isFree: true }, 'en' ) ).toBe( 'Free' );
	} );

	it( 'price beats offers', () => {
		expect(
			priceLabel( { price: '10 €', offers: [ { price: '5 €' } ] } )
		).toBe( '10 €' );
	} );

	it( 'falls back to offers[0].price', () => {
		expect( priceLabel( { offers: [ { price: '5 €' } ] } ) ).toBe( '5 €' );
	} );

	it( 'empty when nothing is priced (hidden)', () => {
		expect( priceLabel( {} ) ).toBe( '' );
		expect( priceLabel( { offers: [] } ) ).toBe( '' );
		expect( priceLabel( null ) ).toBe( '' );
	} );
} );
