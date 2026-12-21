import { useEffect, useRef } from 'react';
import { useInjectedCss } from './useInjectedCss';

interface ChartHostProps {
	/** The page body the chart originally had in its index.html (element ids the fCC tests rely on). */
	html: string;
	styles: readonly string[];
	/** Renders the chart into `root` and returns a cleanup function. */
	mount: (root: HTMLElement) => () => void;
}

/** Renders a plain-TS/D3 chart into its own container and tears it down on unmount. */
export function ChartHost({ html, styles, mount }: ChartHostProps) {
	const ref = useRef<HTMLDivElement>(null);
	useInjectedCss(styles);
	useEffect(() => {
		const root = ref.current!;
		root.innerHTML = html;
		const cleanup = mount(root);
		return () => {
			cleanup();
			root.replaceChildren();
		};
	}, [html, mount]);
	return <div ref={ref} />;
}
