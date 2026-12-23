import { renderToString } from '@wordpress/element';
import { describe, expect, it, vi } from 'vitest';
import metadata from './block.json';
import save from './save';
import deprecated from './deprecated';

// Only the wrapper props matter here: the editor package is not loaded.
vi.mock( '@wordpress/block-editor', () => ( {
	useBlockProps: { save: ( props ) => props },
} ) );

const defaults = Object.fromEntries(
	Object.entries( metadata.attributes ).map( ( [ name, def ] ) => [
		name,
		def.default,
	] )
);

const markupOf = ( version ) =>
	renderToString( version.save( { attributes: defaults } ) );

const current = markupOf( { save } );
const [ v3, v2 ] = deprecated;

// A saved block is valid only if some version writes its markup again
// exactly. Each new attribute adds a data attribute, so the version before
// it must keep writing the markup without it.
describe( 'Events List deprecations', () => {
	it( 'writes the heading level in the current markup', () => {
		expect( current ).toContain( ' data-heading-level="2"' );
	} );

	it( 'keeps the markup from before the heading level setting', () => {
		expect( v3.attributes ).not.toHaveProperty( 'headingLevel' );
		expect( markupOf( v3 ) ).toBe(
			current.replace( ' data-heading-level="2"', '' )
		);
	} );

	it( 'keeps the markup from before the quick info setting', () => {
		expect( v2.attributes ).not.toHaveProperty( 'headingLevel' );
		expect( v2.attributes ).not.toHaveProperty( 'showQuickInfo' );
		expect( markupOf( v2 ) ).toBe(
			markupOf( v3 ).replace( ' data-show-quick-info="true"', '' )
		);
	} );
} );
