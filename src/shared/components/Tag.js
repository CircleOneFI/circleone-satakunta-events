/**
 * Shared Tag component
 */

import './Tag.scss';

/**
 * Tag component
 *
 * @param {Object} props          - Component props
 * @param {string} props.children - Tag text
 * @param {string} props.variant  - Tag variant (default, keyword, audience)
 * @return {Element} Tag component
 */
const Tag = ( { children, variant = 'default' } ) => {
	const className =
		variant === 'default'
			? 'satakunta-tag'
			: `satakunta-tag satakunta-tag--${ variant }`;

	return <span className={ className }>{ children }</span>;
};

/**
 * TagList component - wrapper for multiple tags
 *
 * @param {Object} props         - Component props
 * @param {Array}  props.tags    - Array of tag strings
 * @param {string} props.variant - Tag variant
 * @return {Element} TagList component
 */
export const TagList = ( { tags = [], variant = 'default' } ) => {
	if ( ! tags.length ) {
		return null;
	}

	return (
		<ul className="satakunta-tag-list">
			{ tags.map( ( tag ) => (
				<li key={ tag }>
					<Tag variant={ variant }>{ tag }</Tag>
				</li>
			) ) }
		</ul>
	);
};

export default Tag;
