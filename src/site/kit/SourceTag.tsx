import './kit.css';

export type Source = 'live' | 'recorded' | 'own-key' | 'example';

const text: Record<Source, string> = {
	live: 'Runs in your browser',
	recorded: 'Recorded example',
	'own-key': 'Your own key',
	example: 'Example',
};

/** Says where a result comes from, so nothing recorded passes for live. */
export function SourceTag({ source, children }: { source: Source; children?: React.ReactNode }) {
	return <span className={`ps-k-source ps-k-source--${source}`}>{children ?? text[source]}</span>;
}
