import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextInput, type BoardRow } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { useSound } from '../../../site/sound';
import { useT } from '../../../site/i18n';
import { telephoneCheck } from './telephoneNumberValidator';
import { lcd, rule } from './rule';
import { handset } from './art';
import { messages } from './i18n';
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
	const { t } = useT(messages);

	const empty = text.trim() === '';
	const valid = !empty && telephoneCheck(text);
	const rows: BoardRow[] = empty
		? []
		: [
				{ label: t('board.verdict'), value: valid ? t('board.valid') : t('board.invalid'), tone: valid ? 'ok' : 'error' },
				{ label: t('board.rule'), value: t(`rule.${rule(text, valid)}`) },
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
			object={t('object')}
			signature="telephoneCheck(str)"
			about={
				<>
					<p>{t('about.digits')}</p>
					<p>{t('about.allowed')}</p>
					<p>{t('about.board')}</p>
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
				<Field label={t('field.label')} hint={t('field.hint')} id="user-input">
					{p => <TextInput {...p} mono type="text" inputMode="tel" autoComplete="off" value={text} onChange={e => setText(e.target.value)} />}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="check-btn" type="submit" variant="primary">
						{t('check')}
					</PressButton>
					<PressButton id="clear-btn" onClick={() => setText('')}>
						{t('clear')}
					</PressButton>
				</div>
				<div id="results-div">
					<DepartureBoard title={t('board.title')} rows={rows} empty={t('board.empty')} flipKey={`${valid}|${rule(text, valid)}`} />
				</div>
			</form>
			<div className="ps-algo__result tel-side">
				<div className="tel-phone" aria-hidden="true">
					<div className={`tel-hook ${valid ? 'is-lifted' : ''}`}>
						<Sprite art={handset} scale={4} className="tel-handset" />
						<span className="tel-cord" />
					</div>
					<div className="tel-body">
						<span className="tel-sign">{t('phone')}</span>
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
						{t('history.title')}
					</h3>
					{history.length === 0 ? (
						<p className="ps-algo__note">{t('history.empty')}</p>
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
										<span className="tel-ticket__verdict">{h.valid ? t('history.valid') : t('history.invalid')}</span>
										<span className="ps-visually-hidden">{t('history.again')}</span>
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
