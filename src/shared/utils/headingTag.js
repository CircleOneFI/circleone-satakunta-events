/**
 * Heading level of the title of a card or a row.
 *
 * The right level depends on the page around the block: a card title is one
 * level below the heading the block sits under. Only the editor knows that
 * heading, so the level is a block setting (the headingLevel attribute).
 * The default is 2: in practice the blocks sit straight under the h1.
 */

export const HEADING_LEVELS = [ 2, 3, 4 ];

export const DEFAULT_HEADING_LEVEL = 2;

/**
 * The heading element for a level.
 *
 * @param {number} level - Heading level from the block attribute
 * @return {string} Tag name, h2 for a level the block does not offer
 */
export const headingTag = ( level ) =>
	`h${ HEADING_LEVELS.includes( level ) ? level : DEFAULT_HEADING_LEVEL }`;
