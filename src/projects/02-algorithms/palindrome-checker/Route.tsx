import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextInput, type BoardRow } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { tigerSmall, tigerSmallTail3 } from '../../../site/art/tiger';
import { useSound } from '../../../site/sound';
import { useT } from '../../../site/i18n';
import { palindrome } from './palindromeChecker';
import { messages } from './i18n';
import './palindrome.css';

const EXAMPLES = ['eye', '_eye', 'race car', 'not a palindrome', 'A man, a plan, a canal. Panama', 'My age is 0, 0 si ega ym.', '1 eye for of 1 eye.'];

/** What palindrome() compares: letters and digits, lower-cased (the same cleaning, for the tiles). */
const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

function Tiles({ chars, diff, label }: { chars: string[]; diff: number; label: string }) {
	const { t } = useT(messages);
	return (
		<div className="pal-row">
			<span className="pal-row__label">{label}</span>
			<p className="ps-visually-hidden">
				{label}: {chars.join('') || t('mirror.nothingYet')}
			</p>
			<ol className="pal-tiles" aria-hidden="true">
				{chars.length === 0
					? Array.from({ length: 5 }, (_, i) => <li key={i} className="pal-tile pal-tile--empty" />)
					: chars.map((c, i) => (
							<li key={i} className={`pal-tile ${diff === -1 || i < diff ? 'is-match' : i === diff ? 'is-diff' : ''}`}>
								{c}
							</li>
						))}
			</ol>
		</div>
	);
}

/** 01 Palindrome Checker: the waiting-room mirror. */
export default function PalindromeChecker() {
	const [text, setText] = useState('race car');
	const [checks, setChecks] = useState(0);
	const { play } = useSound();
	const { t } = useT(messages);

	const cleaned = clean(text);
	const forward = [...cleaned];
	const reversed = [...forward].reverse();
	const diff = forward.findIndex((c, i) => c !== reversed[i]);
	const isPalindrome = palindrome(text);
	const empty = text.trim() === '';
	const long = cleaned.length > 60;

	const rows: BoardRow[] = empty
		? []
		: [
				{ label: t('board.verdict'), value: isPalindrome ? t('board.yes') : t('board.no'), tone: isPalindrome ? 'ok' : 'error' },
				{
					label: t('board.why'),
					value:
						cleaned.length === 0
							? t('board.nothing')
							: diff === -1
								? t('board.same', { count: cleaned.length })
								: t('board.differ', { position: diff + 1, forward: forward[diff], reversed: reversed[diff] }),
					mono: diff !== -1,
				},
			];

	return (
		<AlgorithmPage
			slug="palindrome-checker"
			object={t('object')}
			signature="palindrome(str)"
			about={
				<>
					<p>{t('about.what')}</p>
					<p>{t('about.how')}</p>
					<p>{t('about.mirror')}</p>
				</>
			}
			examples={
				<ExampleChips
					examples={EXAMPLES}
					onPick={value => {
						setText(value);
						setChecks(n => n + 1);
						play('tap');
					}}
				/>
			}
		>
			<form
				className="ps-algo__work"
				onSubmit={e => {
					e.preventDefault();
					setChecks(n => n + 1);
				}}
			>
				<Field label={t('field.label')} hint={t('field.hint')} id="text-input">
					{p => <TextInput {...p} value={text} onChange={e => setText(e.target.value)} autoComplete="off" spellCheck={false} />}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="check-btn" type="submit" variant="primary">
						{t('check')}
					</PressButton>
				</div>
				<div id="result">
					<DepartureBoard title={t('board.title')} rows={rows} empty={t('board.empty')} flipKey={`${isPalindrome}|${checks}`} />
				</div>
			</form>
			<div className="ps-algo__result">
				<div className={`pal-mirror ${long ? 'is-long' : ''}`}>
					<div className="pal-glass">
						<div className="pal-rows" tabIndex={long ? 0 : undefined} role={long ? 'region' : undefined} aria-label={long ? t('mirror.rows') : undefined}>
							<Tiles chars={forward} diff={diff} label={t('mirror.forward')} />
							<Tiles chars={reversed} diff={diff} label={t('mirror.reversed')} />
						</div>
						<div className="pal-floor" aria-hidden="true">
							<span key={String(isPalindrome)} className={`pal-reflection ${isPalindrome && !empty ? 'is-true' : ''}`}>
								{/* The reflection only mirrors the tiger when the text is a palindrome. */}
								<Sprite art={isPalindrome && !empty ? tigerSmall : tigerSmallTail3} scale={4} flip={!(isPalindrome && !empty)} />
							</span>
						</div>
					</div>
					<Sprite art={tigerSmall} scale={4} flip className="pal-tiger" />
				</div>
			</div>
		</AlgorithmPage>
	);
}
