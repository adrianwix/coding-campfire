import { useLayoutEffect } from 'react';

/**
 * Injects raw CSS (import it with `?inline`) into <head> while the calling route is mounted.
 * Each project keeps its original global styles (Bootstrap, normalize.css, body rules, Sass),
 * but they only exist on that project's route and are removed again on unmount.
 */
export function useInjectedCss(styles: readonly string[]): void {
	useLayoutEffect(() => {
		const nodes = styles.map(css => {
			const el = document.createElement('style');
			el.dataset.projectStyle = '';
			el.textContent = css;
			document.head.appendChild(el);
			return el;
		});
		return () => nodes.forEach(el => el.remove());
	}, [styles]);
}
