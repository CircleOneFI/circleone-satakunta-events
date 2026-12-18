import { defineConfig, transformWithOxc } from 'vite';

// The date tests expect Finnish time; without this they fail on a machine in
// another time zone, such as the CI runner (UTC).
process.env.TZ = 'Europe/Helsinki';

/**
 * wp-scripts (Babel) compiles JSX inside plain .js files, while Vite only
 * does so for .jsx. This plugin transforms the plugin's .js sources as JSX so
 * the unit tests can import modules that contain markup without renaming files.
 */
const jsxInJs = {
	name: 'satakunta-jsx-in-js',
	enforce: 'pre',
	async transform( code, id ) {
		if ( ! /\/src\/.*\.js$/.test( id ) || id.includes( 'node_modules' ) ) {
			return null;
		}
		return transformWithOxc( code, id, {
			lang: 'jsx',
			jsx: { runtime: 'automatic' },
		} );
	},
};

export default defineConfig( {
	plugins: [ jsxInJs ],
	test: {
		environment: 'jsdom',
		include: [ 'src/**/*.test.js' ],
		restoreMocks: true,
	},
} );
