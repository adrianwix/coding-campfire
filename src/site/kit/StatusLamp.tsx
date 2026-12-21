import './kit.css';

export type LampState = 'idle' | 'working' | 'ok' | 'warn' | 'error';

/** A square signal lamp with its meaning always written beside it (never colour alone). */
export function StatusLamp({ state, children }: { state: LampState; children: React.ReactNode }) {
	return (
		<span className={`ps-k-lamp ps-k-lamp--${state}`}>
			<span className="ps-k-lamp__light" aria-hidden="true" />
			<span className="ps-k-lamp__text">{children}</span>
		</span>
	);
}
