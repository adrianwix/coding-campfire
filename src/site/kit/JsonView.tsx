import './kit.css';

export type JsonToken = { kind: 'key' | 'string' | 'number' | 'literal' | 'punct'; text: string };

/** Splits pretty-printed JSON into tokens for tinting. Pure, so it is unit-tested. */
export function tokenizeJson(json: string): JsonToken[] {
	const tokens: JsonToken[] = [];
	const re = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([^"\d\-tfn]+|[\s\S])/g;
	let m: RegExpExecArray | null;
	while ((m = re.exec(json))) {
		if (m[1] && m[2]) {
			tokens.push({ kind: 'key', text: m[1] }, { kind: 'punct', text: m[2] });
		} else if (m[1]) tokens.push({ kind: 'string', text: m[1] });
		else if (m[3]) tokens.push({ kind: 'number', text: m[3] });
		else if (m[4]) tokens.push({ kind: 'literal', text: m[4] });
		else tokens.push({ kind: 'punct', text: m[0] });
	}
	return tokens;
}

/** Pretty JSON (or plain text responses such as "success") in tabular mono with tinted tokens. */
export function JsonView({ value, label }: { value: unknown; label?: string }) {
	const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
	const tokens = typeof value === 'string' ? [{ kind: 'string' as const, text }] : tokenizeJson(text);
	return (
		<pre className="ps-k-json" aria-label={label} tabIndex={0}>
			<code>
				{tokens.map((t, i) => (
					<span key={i} className={`ps-k-json__${t.kind}`}>
						{t.text}
					</span>
				))}
			</code>
		</pre>
	);
}
