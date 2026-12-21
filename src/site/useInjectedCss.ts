import { useLayoutEffect } from 'react';

/**
 * Wraps a project's stylesheet in the `project` cascade layer, so it styles its own route but can
 * never outrank the station chrome (whose CSS is unlayered). `@charset` is dropped and `@import`s are
 * hoisted, because neither is allowed inside a layer block.
 */
export function layerProjectCss(css: string): string {
	const imports: string[] = [];
	const body = css
		.replace(/@charset\s+[^;]+;/gi, '')
		.replace(/@import\s+[^;]+;/gi, rule => {
			imports.push(rule.replace(/;$/, ' layer(project);'));
			return '';
		});
	return `${imports.join('\n')}\n@layer project {\n${body}\n}`;
}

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
			el.textContent = layerProjectCss(css);
			document.head.appendChild(el);
			return el;
		});
		return () => nodes.forEach(el => el.remove());
	}, [styles]);
}
