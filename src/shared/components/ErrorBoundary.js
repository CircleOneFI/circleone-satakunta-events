/**
 * ErrorBoundary Component for catching errors in Suspense boundaries
 */

import { Component } from '@wordpress/element';

class ErrorBoundary extends Component {
	state = { hasError: false, error: null };

	static getDerivedStateFromError( error ) {
		return { hasError: true, error };
	}

	render() {
		if ( this.state.hasError ) {
			return (
				this.props.fallback || (
					<p className="satakunta-events-error" role="alert">
						Virhe ladattaessa tapahtumia. Yritä myöhemmin uudelleen.
					</p>
				)
			);
		}
		return this.props.children;
	}
}

export default ErrorBoundary;
