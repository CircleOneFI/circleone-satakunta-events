const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const webpack = require( 'webpack' );
const config = require( './config.json' );

const isProd = process.env.NODE_ENV === 'production';
const apiUrl = isProd ? config.prod.apiUrl : config.dev.apiUrl;

// Find and extend the existing DefinePlugin instead of adding a new one
const plugins = defaultConfig.plugins.map( ( plugin ) => {
	if ( plugin instanceof webpack.DefinePlugin ) {
		return new webpack.DefinePlugin( {
			...plugin.definitions,
			'process.env.SATAKUNTA_EVENTS_API_URL': JSON.stringify( apiUrl ),
		} );
	}
	return plugin;
} );

module.exports = {
	...defaultConfig,
	plugins,
};
