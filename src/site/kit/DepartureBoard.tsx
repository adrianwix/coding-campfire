import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import './kit.css';

export interface BoardRow {
	label: string;
	value: ReactNode;
	/** Tints the value: ok (mint), warn (yellow), error (peach); plain cream otherwise. */
	tone?: 'ok' | 'warn' | 'error';
	/** Mono, tabular figures for numbers, codes and ids. */
	mono?: boolean;
}

export interface DepartureBoardProps {
	/** Board heading, e.g. "Result". */
	title?: string;
	rows: BoardRow[];
	/** Shown when there are no rows, e.g. "Type something to check". */
	empty?: ReactNode;
	/** Changes to this key replay the one flap; pass the input or response id. */
	flipKey?: string | number;
}

/**
 * The result readout: an ink departure board with cream split-flap rows. A polite live region, so
 * screen readers hear each new result once. Rows flap once (steps, 180 ms) when `flipKey` changes;
 * reduced motion makes it instant (the site-wide rule zeroes the animation).
 */
export function DepartureBoard({ title = 'Result', rows, empty, flipKey }: DepartureBoardProps) {
	const headingId = useId();
	const [flip, setFlip] = useState(false);
	const first = useRef(true);
	useEffect(() => {
		if (first.current) {
			first.current = false;
			return;
		}
		setFlip(true);
		const id = window.setTimeout(() => setFlip(false), 200);
		return () => window.clearTimeout(id);
	}, [flipKey]);
	return (
		<section className="ps-k-board" aria-labelledby={headingId}>
			<h3 className="ps-k-board__title" id={headingId}>
				{title}
			</h3>
			<div className="ps-k-board__rows" aria-live="polite" aria-atomic="true">
				{rows.length === 0 ? (
					<p className="ps-k-board__empty">{empty ?? 'Waiting for input'}</p>
				) : (
					<dl>
						{rows.map(row => (
							<div key={row.label} className="ps-k-board__row">
								<dt>{row.label}</dt>
								<dd className={`${row.tone ? `is-${row.tone}` : ''} ${row.mono ? 'is-mono' : ''} ${flip ? 'is-flipping' : ''}`}>
									{row.value}
								</dd>
							</div>
						))}
					</dl>
				)}
			</div>
		</section>
	);
}
