import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextInput, type BoardRow } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { tigerSmall, tigerSmallTail3 } from '../../../site/art/tiger';
import { useSound } from '../../../site/sound';
import { palindrome } from './palindromeChecker';
import './palindrome.css';

const EXAMPLES = ['eye', '_eye', 'race car', 'not a palindrome', 'A man, a plan, a canal. Panama', 'My age is 0, 0 si ega ym.', '1 eye for of 1 eye.'];

/** What palindrome() compares: letters and digits, lower-cased (the same cleaning, for the tiles). */
const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

function Tiles({ chars, diff, label }: { chars: string[]; diff: number; label: string }) {
	return (
		<div className="pal-row">
			<span className="pal-row__label">{label}</span>
			<p className="ps-visually-hidden">
				{label}: {chars.join('') || 'nothing yet'}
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
				{ label: 'Verdict', value: isPalindrome ? 'Palindrome' : 'Not a palindrome', tone: isPalindrome ? 'ok' : 'error' },
				{
					label: 'Why',
					value:
						cleaned.length === 0
							? 'No letters or digits to compare'
							: diff === -1
								? `All ${cleaned.length} ${cleaned.length === 1 ? 'character reads' : 'characters read'} the same both ways`
								: `Position ${diff + 1}: ${forward[diff]} ≠ ${reversed[diff]}`,
					mono: diff !== -1,
				},
			];

	return (
		<AlgorithmPage
			slug="palindrome-checker"
			object="The waiting-room mirror"
			signature="palindrome(str)"
			about={
				<>
					<p>A palindrome reads the same forwards and backwards.</p>
					<p>
						The function lower-cases your text, drops everything that isn’t a letter or a digit, and compares the
						result with its reverse.
					</p>
					<p>The mirror shows both strings; the first pair that differs is the reason it isn’t one.</p>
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
				<Field label="Type a word or sentence" hint="Punctuation, spaces and capitals are ignored." id="text-input">
					{p => <TextInput {...p} value={text} onChange={e => setText(e.target.value)} autoComplete="off" spellCheck={false} />}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="check-btn" type="submit" variant="primary">
						Check
					</PressButton>
				</div>
				<div id="result">
					<DepartureBoard title="Result" rows={rows} empty="Type something to check" flipKey={`${isPalindrome}|${checks}`} />
				</div>
			</form>
			<div className="ps-algo__result">
				<div className={`pal-mirror ${long ? 'is-long' : ''}`}>
					<div className="pal-glass">
						<div className="pal-rows" tabIndex={long ? 0 : undefined} role={long ? 'region' : undefined} aria-label={long ? 'Mirror rows' : undefined}>
							<Tiles chars={forward} diff={diff} label="Letters and digits" />
							<Tiles chars={reversed} diff={diff} label="Reversed" />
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
