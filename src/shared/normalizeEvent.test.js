import { describe, it, expect } from 'vitest';
import normalizeEvent from './normalizeEvent';

describe( 'normalizeEvent', () => {
	it( 'returns null for empty input', () => {
		expect( normalizeEvent( null ) ).toBeNull();
		expect( normalizeEvent( undefined ) ).toBeNull();
	} );

	it( 'resolves per-size image fallbacks and srcset', () => {
		const vm = normalizeEvent( {
			thumbnails: { md: 'MD', srcset: 'SET' },
		} );
		expect( vm.images ).toEqual( {
			sm: 'MD',
			md: 'MD',
			lg: 'MD',
			srcset: 'SET',
		} );
	} );

	it( 'handles a minimal event with no thumbnails or provider', () => {
		const vm = normalizeEvent( { id: 'x', name: 'N' } );
		expect( vm.images ).toEqual( { sm: '', md: '', lg: '', srcset: '' } );
		expect( vm.contact ).toEqual( { name: '', email: '', phone: '' } );
		expect( vm.priceLabel ).toBe( '' );
		expect( vm.isVirtual ).toBe( false );
		expect( vm.name ).toBe( 'N' );
	} );

	it( 'derives the price label from an offers-only event', () => {
		const vm = normalizeEvent( { offers: [ { price: '5 €' } ] } );
		expect( vm.priceLabel ).toBe( '5 €' );
	} );

	it( 'localizes the free label with the given language', () => {
		expect( normalizeEvent( { isFree: true }, 'en' ).priceLabel ).toBe(
			'Free'
		);
	} );

	it( 'maps provider and isVirtualEvent to contact and isVirtual', () => {
		const vm = normalizeEvent( {
			isVirtualEvent: true,
			provider: { name: 'Org', email: 'a@b.fi' },
		} );
		expect( vm.isVirtual ).toBe( true );
		expect( vm.contact ).toEqual( {
			name: 'Org',
			email: 'a@b.fi',
			phone: '',
		} );
	} );

	it( 'keeps only web addresses in the links and a base64 image as the placeholder', () => {
		const vm = normalizeEvent( {
			url: 'javascript:alert(1)',
			virtualEventUrl: 'https://striimi.example/live',
			placeholder: 'data:image/png;base64,AAAA);color:red',
		} );
		expect( vm.url ).toBe( '' );
		expect( vm.virtualEventUrl ).toBe( 'https://striimi.example/live' );
		expect( vm.placeholder ).toBe( '' );
	} );
} );
