import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface Tab {
	id: string;
	label: ReactNode;
	panel: ReactNode;
	/** A small count or number shown before the label. */
	badge?: ReactNode;
}

/**
 * Tabs in the station style (paper buttons; the chosen one orange and pressed in). Arrow keys, Home and
 * End move between tabs. Every panel stays in the page (hidden when not chosen), so forms keep their input.
 */
export function Tabs({ tabs, value, onChange, label, idPrefix, className = '' }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label: string; idPrefix: string; className?: string }) {
	const refs = useRef<(HTMLButtonElement | null)[]>([]);
	const onKey = (e: KeyboardEvent, i: number) => {
		const n = tabs.length;
		const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
		if (to === null) return;
		e.preventDefault();
		const next = (to + n) % n;
		onChange(tabs[next].id);
		refs.current[next]?.focus();
	};
	return (
		<div className={`ps-be-tabs ${className}`}>
			<div className="ps-be-tabs__list" role="tablist" aria-label={label} style={{ '--tabs': tabs.length } as React.CSSProperties}>
				{tabs.map((t, i) => (
					<button
						key={t.id}
						ref={el => {
							refs.current[i] = el;
						}}
						type="button"
						role="tab"
						id={`${idPrefix}-tab-${t.id}`}
						aria-controls={`${idPrefix}-panel-${t.id}`}
						aria-selected={value === t.id}
						tabIndex={value === t.id ? 0 : -1}
						className="ps-be-tab"
						onClick={() => onChange(t.id)}
						onKeyDown={e => onKey(e, i)}
					>
						{t.badge !== undefined && (
							<span className="ps-be-tab__badge" aria-hidden="true">
								{t.badge}
							</span>
						)}
						{t.label}
					</button>
				))}
			</div>
			{tabs.map(t => (
				<div
					key={t.id}
					role="tabpanel"
					id={`${idPrefix}-panel-${t.id}`}
					aria-labelledby={`${idPrefix}-tab-${t.id}`}
					hidden={value !== t.id}
					className="ps-be-tabs__panel"
				>
					{t.panel}
				</div>
			))}
		</div>
	);
}
