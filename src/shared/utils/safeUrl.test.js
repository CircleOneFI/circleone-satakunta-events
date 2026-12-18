import { describe, it, expect } from 'vitest';
import { safeHttpUrl, safePlaceholder } from './safeUrl';

describe( 'safeHttpUrl', () => {
	it( 'keeps http and https addresses', () => {
		expect( safeHttpUrl( 'https://liput.example/tapahtuma?id=1' ) ).toBe(
			'https://liput.example/tapahtuma?id=1'
		);
		expect( safeHttpUrl( ' http://example.fi ' ) ).toBe(
			'http://example.fi'
		);
	} );

	it( 'adds http:// to an address without a scheme, like esc_url() in PHP', () => {
		expect( safeHttpUrl( 'www.example.fi/liput' ) ).toBe(
			'http://www.example.fi/liput'
		);
	} );

	it( 'drops script, data and other schemes', () => {
		expect( safeHttpUrl( 'javascript:alert(1)' ) ).toBe( '' );

		expect( safeHttpUrl( ' JaVaScRiPt:alert(1)' ) ).toBe( '' );
		expect( safeHttpUrl( 'data:text/html,<script>1</script>' ) ).toBe( '' );
		expect( safeHttpUrl( 'vbscript:msgbox(1)' ) ).toBe( '' );
		expect( safeHttpUrl( 'mailto:a@example.fi' ) ).toBe( '' );
	} );

	it( 'drops anything that is not a usable address', () => {
		expect( safeHttpUrl( '' ) ).toBe( '' );
		expect( safeHttpUrl( undefined ) ).toBe( '' );
		expect( safeHttpUrl( { href: 'https://example.fi' } ) ).toBe( '' );
		expect( safeHttpUrl( 'http://' ) ).toBe( '' );
	} );
} );

describe( 'safePlaceholder', () => {
	it( 'keeps a base64 image data address', () => {
		const lqip = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
		expect( safePlaceholder( lqip ) ).toBe( lqip );
		expect( safePlaceholder( 'data:image/webp;base64,UklGRg==' ) ).toBe(
			'data:image/webp;base64,UklGRg=='
		);
	} );

	it( 'drops a value that could break out of the CSS url()', () => {
		expect(
			safePlaceholder(
				'data:image/png;base64,AAAA);background:url(https://evil.example/x'
			)
		).toBe( '' );
		expect( safePlaceholder( 'data:image/svg+xml,<svg onload=1>' ) ).toBe(
			''
		);
		expect( safePlaceholder( 'https://example.fi/kuva.jpg' ) ).toBe( '' );
		expect( safePlaceholder( undefined ) ).toBe( '' );
	} );
} );
