import { renderToString } from '@wordpress/element';
import { describe, expect, it } from 'vitest';
import EventRow from './EventRow';
import normalizeEvent from '../../shared/normalizeEvent';

/**
 * The text of the place line of a rendered row.
 *
 * @param {Object} location - Location as the API gives it
 * @return {string} Place text
 */
const placeOf = ( location ) => {
	const event = normalizeEvent( {
		id: 'system:1',
		name: 'Joulukahvila',
		startTime: '2026-12-30T09:00:00.000Z',
		location,
	} );
	const container = document.createElement( 'div' );
	container.innerHTML = renderToString(
		<EventRow event={ event } blockId="b" index={ 0 } showLocation />
	);
	return container.querySelector( '.event-row__location' ).textContent;
};

/**
 * The element of the title of a rendered row.
 *
 * @param {Object} props - Extra props for the row
 * @return {string} Tag name in lower case
 */
const titleTagOf = ( props = {} ) => {
	const event = normalizeEvent( {
		id: 'system:1',
		name: 'Joulukahvila',
		startTime: '2026-12-30T09:00:00.000Z',
	} );
	const container = document.createElement( 'div' );
	container.innerHTML = renderToString(
		<EventRow event={ event } blockId="b" index={ 0 } { ...props } />
	);
	return container.querySelector( '.event-row__title' ).tagName.toLowerCase();
};

describe( 'EventRow', () => {
	// The level depends on the heading the block sits under, so it comes
	// from the block setting.
	it( 'writes the title at the heading level of the block', () => {
		expect( titleTagOf() ).toBe( 'h2' );
		expect( titleTagOf( { headingLevel: 3 } ) ).toBe( 'h3' );
		expect( titleTagOf( { headingLevel: 4 } ) ).toBe( 'h4' );
	} );

	// The API composes the place name from the venue and its address, so the
	// town is already in it.
	it( 'shows the place once, as the API composed it', () => {
		expect(
			placeOf( {
				name: 'Sampolantie 1, 39930 Karvia',
				address: 'Sampolantie 1',
				city: 'Karvia',
				postalCode: '39930',
			} )
		).toBe( 'Sampolantie 1, 39930 Karvia' );
	} );

	it( 'shows a venue name with its address once', () => {
		expect(
			placeOf( {
				name: 'Palomiehentie, 27800 Säkylä',
				city: 'Palomiehentie, 27800 Säkylä',
			} )
		).toBe( 'Palomiehentie, 27800 Säkylä' );
	} );
} );
