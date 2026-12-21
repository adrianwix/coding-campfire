import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextInput, type BoardRow } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { useSound } from '../../../site/sound';
import { telephoneCheck } from './telephoneNumberValidator';
import { lcd, rule } from './rule';
import { handset } from './art';
import './payphone.css';

const EXAMPLES = ['555-555-5555', '1 (555) 555-5555', '(555)555-5555', '5555555555', '1 555)555-5555', '2 (757) 622-7382', '555-5555'];

interface Check {
	id: number;
	text: string;
	valid: boolean;
}

/** 04 Telephone Number Validator: the station payphone. */
export default function TelephoneNumberValidator() {
	const [text, setText] = useState('1 (555) 555-5555');
	const [history, setHistory] = useState<Check[]>([]);
	const { play } = useSound();

	const empty = text.trim() === '';
	const valid = !empty && telephoneCheck(text);
	const rows: BoardRow[] = empty
		? []
		: [
				{ label: 'Verdict', value: valid ? 'Valid US number' : 'Not a valid US number', tone: valid ? 'ok' : 'error' },
				{ label: 'Rule', value: rule(text, valid) },
			];

	/** Enter, Check or an example: logs a torn ticket and dials the cue. */
	const check = (value: string) => {
		if (!value.trim()) return;
		const ok = telephoneCheck(value);
		setHistory(list => [{ id: Date.now() + Math.random(), text: value, valid: ok }, ...list].slice(0, 5));
		play(ok ? 'dial-ok' : 'dial-no');
	};

	return (
		<AlgorithmPage
			slug="telephone-number-validator"
			object="The station payphone"
			signature="telephoneCheck(str)"
			about={
				<>
					<p>A US number has 10 digits, optionally after the country code 1.</p>
					<p>
						Spaces, dashes and a pair of parentheses around the 3-digit area code are allowed; letters, odd
						brackets and other country codes are not.
					</p>
					<p>The board names the rule that decided the answer, checked in the same order the function checks them.</p>
				</>
			}
			examples={
				<ExampleChips
					examples={EXAMPLES}
					onPick={v => {
						setText(v);
						check(v);
					}}
				/>
			}
		>
			<form
				className="ps-algo__work"
				onSubmit={e => {
					e.preventDefault();
					check(text);
				}}
			>
				<Field label="Phone number" hint="Any US format, e.g. 1 (555) 555-5555." id="user-input">
					{p => <TextInput {...p} mono type="text" inputMode="tel" autoComplete="off" value={text} onChange={e => setText(e.target.value)} />}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="check-btn" type="submit" variant="primary">
						Check
					</PressButton>
					<PressButton id="clear-btn" onClick={() => setText('')}>
						Clear
					</PressButton>
				</div>
				<div id="results-div">
					<DepartureBoard title="Result" rows={rows} empty="Type a number to check" flipKey={`${valid}|${rule(text, valid)}`} />
				</div>
			</form>
			<div className="ps-algo__result tel-side">
				<div className="tel-phone" aria-hidden="true">
					<div className={`tel-hook ${valid ? 'is-lifted' : ''}`}>
						<Sprite art={handset} scale={4} className="tel-handset" />
						<span className="tel-cord" />
					</div>
					<div className="tel-body">
						<span className="tel-sign">Telephone</span>
						<span className={`tel-lcd ${empty ? 'is-empty' : ''}`}>{lcd(text)}</span>
						<span className="tel-keys">
							{Array.from({ length: 12 }, (_, i) => (
								<i key={i} />
							))}
						</span>
						<span className="tel-slot" />
					</div>
				</div>
				<section className="tel-history" aria-labelledby="tel-history-title">
					<h3 className="tel-history__title" id="tel-history-title">
						Last checks
					</h3>
					{history.length === 0 ? (
						<p className="ps-algo__note">Press Check or Enter, or pick an example, and the number is torn off here.</p>
					) : (
						<ol className="tel-tickets">
							{history.map(h => (
								<li key={h.id}>
									<button
										type="button"
										className={`tel-ticket ${h.valid ? 'is-valid' : 'is-invalid'}`}
										onClick={() => {
											setText(h.text);
											check(h.text);
										}}
									>
										<span className="tel-ticket__number">{h.text}</span>
										<span className="tel-ticket__verdict">{h.valid ? 'Valid' : 'Not valid'}</span>
										<span className="ps-visually-hidden">: check again</span>
									</button>
								</li>
							))}
						</ol>
					)}
				</section>
			</div>
		</AlgorithmPage>
	);
}
