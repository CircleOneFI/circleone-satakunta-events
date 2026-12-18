/**
 * BlurImage component - LQIP blur-up pattern
 * Displays a low-quality placeholder that blurs up to full image on load
 */

import { useState, useCallback } from '@wordpress/element';
import { safePlaceholder } from '../utils/safeUrl';

/**
 * BlurImage component
 *
 * @param {Object} props              - Component props
 * @param {string} props.src          - Main image URL
 * @param {string} props.srcSet       - Image srcset string
 * @param {string} props.sizes        - Image sizes string
 * @param {string} props.placeholder  - Base64 placeholder data URL
 * @param {string} props.alt          - Image alt text
 * @param {string} props.className    - Additional class for wrapper
 * @param {string} props.imgClassName - Additional class for img element
 * @param {string} props.itemProp     - Schema.org itemProp attribute
 * @return {Element|null} BlurImage component or null if no image
 */
const BlurImage = ( {
	src,
	srcSet,
	sizes,
	placeholder,
	alt = '',
	className = '',
	imgClassName = '',
	itemProp,
} ) => {
	const [ isLoaded, setIsLoaded ] = useState( false );

	const handleLoad = useCallback( () => {
		setIsLoaded( true );
	}, [] );

	// No image to display
	if ( ! src ) {
		return null;
	}

	const lqip = safePlaceholder( placeholder );
	const wrapperStyle = lqip ? { backgroundImage: `url(${ lqip })` } : {};

	return (
		<div
			className={ `blur-image ${
				isLoaded ? 'blur-image--loaded' : ''
			} ${ className }` }
			style={ wrapperStyle }
		>
			<img
				src={ src }
				srcSet={ srcSet }
				sizes={ sizes }
				alt={ alt }
				className={ `blur-image__img ${ imgClassName }` }
				loading="lazy"
				decoding="async"
				onLoad={ handleLoad }
				{ ...( itemProp && { itemProp } ) }
			/>
		</div>
	);
};

export default BlurImage;
