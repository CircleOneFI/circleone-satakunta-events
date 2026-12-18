/**
 * Events List block registration
 */

import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import Edit from './edit';
import save from './save';
import deprecated from './deprecated';
import metadata from './block.json';

/**
 * Register the Events List block
 */
registerBlockType( metadata.name, {
	edit: Edit,
	save,
	deprecated,
} );
