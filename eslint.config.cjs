/**
 * ESLint flat config.
 *
 * Extends the `@wordpress/scripts` defaults with project-specific overrides.
 */
const globals = require( 'globals' );
const wpDefaults = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	...wpDefaults,

	// Frontend view scripts and components run in the browser.
	{
		files: [ 'src/**/*.js' ],
		languageOptions: {
			globals: { ...globals.browser },
		},
	},

	// Tooling config files import packages provided by @wordpress/scripts
	// (webpack, globals) that are not listed in package.json.
	{
		files: [ 'webpack.config.js', 'eslint.config.cjs' ],
		rules: { 'import/no-extraneous-dependencies': 'off' },
	},
];
