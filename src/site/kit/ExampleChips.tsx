import { useT } from '../i18n';
import { kitMessages } from './i18n';
import './kit.css';

export interface Example {
	/** What goes into the field. */
	value: string;
	/** Shown on the chip when it differs from the value (e.g. "now" for an empty input). */
	label?: string;
}

export interface ExampleChipsProps {
	examples: (string | Example)[];
	onPick: (value: string) => void;
	/** Group label, "Examples" by default. */
	label?: string;
}

/** A labeled row of example inputs (usually the freeCodeCamp test cases). One click fills and runs. */
export function ExampleChips({ examples, onPick, label: given }: ExampleChipsProps) {
	const { t } = useT(kitMessages);
	const label = given ?? t('examples');
	return (
		<div className="ps-k-chips" role="group" aria-label={label}>
			<span className="ps-k-chips__label" aria-hidden="true">
				{label}
			</span>
			{examples.map(ex => {
				const { value, label: text } = typeof ex === 'string' ? { value: ex, label: undefined } : ex;
				return (
					<button key={`${value}|${text ?? ''}`} type="button" className="ps-k-chip" onClick={() => onPick(value)}>
						{text ?? value}
					</button>
				);
			})}
		</div>
	);
}
