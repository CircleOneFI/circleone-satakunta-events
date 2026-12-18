import { afterEach, describe, it, expect } from 'vitest';
import {
	resolveContentType,
	buildEventPageUrl,
	encodeEventId,
	getEditorLanguage,
} from './api';

afterEach( () => {
	delete window.satakuntaEventsConfig;
	delete window.satakuntaEventsEditorConfig;
} );

describe( 'resolveContentType', () => {
	it( 'whitelists to events/activities', () => {
		expect( resolveContentType( 'events' ) ).toBe( 'events' );
		expect( resolveContentType( 'activities' ) ).toBe( 'activities' );
		expect( resolveContentType( 'hax' ) ).toBe( 'events' );
		expect( resolveContentType( undefined ) ).toBe( 'events' );
	} );
} );

describe( 'buildEventPageUrl', () => {
	it( 'carries the id with ":" as "." and no t param for events', () => {
		expect( buildEventPageUrl( 'system:abc123' ) ).toBe(
			'/tapahtuma/?e=system.abc123'
		);
		expect( buildEventPageUrl( 'system:abc123', 'events' ) ).toBe(
			'/tapahtuma/?e=system.abc123'
		);
	} );

	it( 'appends &t=a for hobbies', () => {
		expect( buildEventPageUrl( 'system:abc123', 'activities' ) ).toBe(
			'/tapahtuma/?e=system.abc123&t=a'
		);
	} );

	it( 'uses the page language URL from the config', () => {
		window.satakuntaEventsConfig = { eventPageUrl: '/en/event/' };
		expect( buildEventPageUrl( 'system:abc123' ) ).toBe(
			'/en/event/?e=system.abc123'
		);
	} );
} );

describe( 'event id encoding', () => {
	it( 'replaces every ":" with "." (PHP reverses it)', () => {
		expect( encodeEventId( 'system:efKvBdlr7s' ) ).toBe(
			'system.efKvBdlr7s'
		);
		expect( encodeEventId( 'a:b:c_d-e' ) ).toBe( 'a.b.c_d-e' );
	} );
} );

describe( 'getEditorLanguage', () => {
	it( 'reads the language of the post being edited from the editor config', () => {
		window.satakuntaEventsEditorConfig = { language: 'uk' };
		expect( getEditorLanguage() ).toBe( 'uk' );
	} );

	it( 'falls back to Finnish without an editor config', () => {
		expect( getEditorLanguage() ).toBe( 'fi' );
	} );
} );
