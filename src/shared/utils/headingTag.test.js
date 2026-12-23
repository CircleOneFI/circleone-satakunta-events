import { describe, expect, it } from 'vitest';
import { headingTag } from './headingTag';

describe( 'headingTag', () => {
	it( 'gives the element of an offered level', () => {
		expect( headingTag( 2 ) ).toBe( 'h2' );
		expect( headingTag( 3 ) ).toBe( 'h3' );
		expect( headingTag( 4 ) ).toBe( 'h4' );
	} );

	// A card title is never the h1 of a page, and a hand-edited attribute
	// must not produce an element that is not a heading.
	it( 'falls back to h2 for any other value', () => {
		expect( headingTag( 1 ) ).toBe( 'h2' );
		expect( headingTag( 7 ) ).toBe( 'h2' );
		expect( headingTag( undefined ) ).toBe( 'h2' );
		expect( headingTag( '3' ) ).toBe( 'h2' );
	} );
} );
