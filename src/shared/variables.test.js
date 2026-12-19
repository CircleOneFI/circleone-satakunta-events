/**
 * The CSS variables are the plugin's styling interface: a theme sets
 * `--satakunta-events-*` values and the README lists them with their defaults.
 * These tests hold the README list and the styles to each other.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join( __dirname, '..', '..' );
const NAME = '--satakunta-events-[a-z0-9-]+';

// Documented and declared, but no rule reads it: the list view title takes
// its size from --satakunta-events-title-size. Left as it is until it is
// decided whether to wire the variable in or drop it.
const KNOWN_UNREAD = [ '--satakunta-events-list-title-size' ];

/**
 * Every SCSS source of the plugin, keyed by path.
 *
 * @param {string} dir - Directory to walk
 * @return {Object} Path to file contents
 */
const readStyles = ( dir ) =>
	readdirSync( dir, { withFileTypes: true } ).reduce( ( files, entry ) => {
		const path = join( dir, entry.name );
		if ( entry.isDirectory() ) {
			return { ...files, ...readStyles( path ) };
		}
		return entry.name.endsWith( '.scss' )
			? { ...files, [ path ]: readFileSync( path, 'utf8' ) }
			: files;
	}, {} );

const squash = ( value ) => value.replace( /\s+/g, ' ' ).trim();

/**
 * Drops the fallbacks nested inside a value, so `var(--a, var(--b, red))`
 * reads as the README writes it: `var(--a)`.
 *
 * @param {string} value - CSS value
 * @return {string} Value without nested fallbacks
 */
const withoutNestedFallbacks = ( value ) => {
	let result = '';
	// One frame per open parenthesis. Only a var() has a fallback to drop:
	// the commas of rgba() and the like are part of the value.
	const frames = [];
	for ( const char of value ) {
		if ( char === ')' ) {
			frames.pop();
		}
		const dropping = frames.some( ( frame ) => frame.dropping );
		if ( char === ',' && ! dropping && frames.at( -1 )?.isVar ) {
			frames.at( -1 ).dropping = true;
			continue;
		}
		if ( ! dropping ) {
			result += char;
		}
		if ( char === '(' ) {
			frames.push( {
				isVar: ! dropping && result.endsWith( 'var(' ),
				dropping: false,
			} );
		}
	}
	return squash( result );
};

/**
 * The variables the README documents, with the default it gives each.
 *
 * @return {Object} Variable name to documented default
 */
const documentedVariables = () => {
	const readme = readFileSync( join( ROOT, 'README.md' ), 'utf8' );
	const block = readme
		.split( '```css' )
		.find( ( part ) => part.includes( '--satakunta-events-' ) )
		.split( '```' )[ 0 ];
	const documented = {};
	const declaration = new RegExp( `^\\s*(${ NAME }):\\s*([^;]+);`, 'gm' );
	for ( const [ , name, value ] of block.matchAll( declaration ) ) {
		documented[ name ] = squash( value );
	}
	return documented;
};

/**
 * What the styles do with each variable: the default declared on :root, if
 * any, and the fallbacks of the rules that read it.
 *
 * @return {Object} Variable name to { declared, fallbacks }
 */
const styledVariables = () => {
	const styled = {};
	const entry = ( name ) =>
		( styled[ name ] ??= { declared: null, fallbacks: new Set() } );

	for ( const file of Object.values( readStyles( join( ROOT, 'src' ) ) ) ) {
		// A variable named in a comment is not a rule that reads it.
		const source = file
			.replace( /\/\*[\s\S]*?\*\//g, '' )
			.replace( /^\s*\/\/.*$/gm, '' );
		const declaration = new RegExp( `^\\s*(${ NAME }):\\s*([^;]+);`, 'gm' );
		for ( const [ , name, value ] of source.matchAll( declaration ) ) {
			entry( name ).declared = squash( value );
		}

		const read = new RegExp( `var\\(\\s*(${ NAME })\\s*([,)])`, 'g' );
		for ( const match of source.matchAll( read ) ) {
			const variable = entry( match[ 1 ] );
			variable.read = true;
			if ( match[ 2 ] === ')' ) {
				continue;
			}
			// Take the fallback up to the parenthesis that closes this var().
			let depth = 1;
			let end = match.index + match[ 0 ].length;
			while ( depth > 0 ) {
				const char = source[ end++ ];
				if ( char === '(' ) {
					depth++;
				} else if ( char === ')' ) {
					depth--;
				}
			}
			variable.fallbacks.add(
				withoutNestedFallbacks(
					source.slice( match.index + match[ 0 ].length, end - 1 )
				)
			);
		}
	}
	return styled;
};

describe( 'CSS variables', () => {
	const documented = documentedVariables();
	const styled = styledVariables();

	it( 'the README documents variables', () => {
		expect( Object.keys( documented ).length ).toBeGreaterThan( 20 );
	} );

	it.each(
		Object.keys( documented ).filter(
			( name ) => ! KNOWN_UNREAD.includes( name )
		)
	)( '%s is read by a style rule', ( name ) => {
		expect( styled[ name ]?.read ).toBe( true );
	} );

	it.each( Object.keys( styled ).filter( ( name ) => styled[ name ].read ) )(
		'%s is documented in the README',
		( name ) => {
			expect( documented ).toHaveProperty( name );
		}
	);

	// A default that names another variable would resolve on :root and stop
	// following a theme that sets that variable on body or on a block.
	it.each(
		Object.keys( styled ).filter(
			( name ) => styled[ name ].declared !== null
		)
	)( '%s has a fixed value as its :root default', ( name ) => {
		expect( styled[ name ].declared ).not.toContain( 'var(' );
	} );

	it.each( Object.keys( documented ) )(
		'%s has its true default in the README',
		( name ) => {
			// Without a :root default, the rules that read the variable carry it.
			const { declared, fallbacks } = styled[ name ];
			const defaults =
				declared === null ? [ ...fallbacks ] : [ declared ];
			expect( defaults ).toContain( documented[ name ] );
		}
	);
} );
