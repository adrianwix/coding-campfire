import { useEffect, useRef, useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextArea } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { useReducedMotion } from '../../../site/art/useScenery';
import { useT } from '../../../site/i18n';
import { useSound } from '../../../site/sound';
import { rot13 } from './caesarsCipher';
import { messages } from './i18n';
import { INNER_R, OUTER_R, WHEEL, wheelArt } from './wheel';
import './wheel.css';

const EXAMPLES = ['SERR PBQR PNZC', 'SERR CVMMN!', 'SERR YBIR?', 'GUR DHVPX OEBJA SBK WHZCF BIRE GUR YNML QBT.'];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const C = (WHEEL - 1) / 2 + 0.5;

const place = (i: number, r: number) => {
	const a = ((i * 360) / 26 - 90) * (Math.PI / 180);
	return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

/** The wheel: outer A–Z plain, inner A–Z turned 13 places; the last letter typed lights on both. */
function CipherWheel({ lit }: { lit: number }) {
	const { t, rich } = useT(messages);
	const reduced = useReducedMotion();
	// On load the inner ring turns 13 steps into place (520 ms); with reduced motion it is drawn in place.
	const [turn, setTurn] = useState(reduced ? 13 : 0);
	useEffect(() => {
		if (reduced) {
			setTurn(13);
			return;
		}
		const id = window.setInterval(() => setTurn(t => (t >= 13 ? (window.clearInterval(id), 13) : t + 1)), 40);
		return () => window.clearInterval(id);
	}, [reduced]);
	return (
		<figure className="cc-wheel">
			<div className="cc-wheel__disc">
				<Sprite art={wheelArt} scale={4} className="cc-wheel__art" />
				<svg className="cc-wheel__letters" viewBox={`0 0 ${WHEEL} ${WHEEL}`} aria-hidden="true">
					{[...ABC].map((letter, i) => {
						const o = place(i, OUTER_R);
						const n = place(i, INNER_R);
						const inner = ABC[(i + turn) % 26];
						return (
							<g key={letter}>
								{lit === i && <rect className="cc-lit cc-lit--outer" x={o.x - 3.2} y={o.y - 3.2} width={6.4} height={6.4} />}
								<text x={o.x} y={o.y} className="cc-letter">
									{letter}
								</text>
								{lit === i && turn === 13 && <rect className="cc-lit cc-lit--inner" x={n.x - 3.2} y={n.y - 3.2} width={6.4} height={6.4} />}
								<text x={n.x} y={n.y} className="cc-letter cc-letter--inner">
									{inner}
								</text>
							</g>
						);
					})}
				</svg>
			</div>
			<figcaption className="cc-wheel__caption">
				{lit >= 0
					? rich('wheel.last', {
							from: ABC[lit],
							to: ABC[(lit + 13) % 26],
							outer: c => <strong>{c}</strong>,
							inner: c => <strong>{c}</strong>,
						})
					: t('wheel.idle')}
			</figcaption>
		</figure>
	);
}

/** Decoded text for the board: letters plain, everything that passed through unchanged in grey. */
function Decoded({ text }: { text: string }) {
	const parts = text.match(/[A-Z]+|[^A-Z]+/g) ?? [];
	return (
		<span className="cc-decoded">
			{parts.map((part, i) =>
				/[A-Z]/.test(part[0]) ? (
					<span key={i}>{part}</span>
				) : (
					<span key={i} className="cc-pass">
						{part}
					</span>
				),
			)}
		</span>
	);
}

/** 03 Caesars Cipher: the signal-box cipher wheel. */
export default function CaesarsCipher() {
	const [text, setText] = useState('SERR PBQR PNZC');
	const [copied, setCopied] = useState('');
	const copiedTimer = useRef<number>(undefined);
	const { play } = useSound();
	const { t } = useT(messages);
	const output = rot13(text);
	const letters = text.match(/[A-Z]/g);
	const lit = letters ? ABC.indexOf(letters[letters.length - 1]) : -1;

	useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
	const copy = async () => {
		window.clearTimeout(copiedTimer.current);
		try {
			await navigator.clipboard.writeText(output);
			setCopied(t('copied'));
		} catch {
			setCopied(t('blocked'));
		}
		copiedTimer.current = window.setTimeout(() => setCopied(''), 2400);
	};

	return (
		<AlgorithmPage
			slug="caesars-cipher"
			object={t('object')}
			signature="rot13(str)"
			about={
				<>
					<p>{t('about.one')}</p>
					<p>{t('about.two')}</p>
					<p>{t('about.three')}</p>
				</>
			}
			examples={
				<ExampleChips
					examples={EXAMPLES}
					onPick={v => {
						setText(v);
						play('tap');
					}}
				/>
			}
		>
			<form className="ps-algo__work" onSubmit={e => e.preventDefault()}>
				<Field label={t('field.label')} hint={t('field.hint')} id="input">
					{p => (
						<TextArea
							{...p}
							mono
							rows={3}
							value={text}
							autoCapitalize="characters"
							spellCheck={false}
							placeholder="SERR PBQR PNZC"
							onChange={e => setText(e.target.value.toUpperCase())}
						/>
					)}
				</Field>
				<div id="output">
					<DepartureBoard
						title={t('board.title')}
						rows={
							text
								? [
										{
											label: t('board.row'),
											value: <Decoded text={output} />,
											mono: true,
										},
									]
								: []
						}
						empty={t('board.empty')}
					/>
				</div>
				<div className="ps-algo__actions">
					<PressButton onClick={copy} disabled={!text}>
						{t('copy')}
					</PressButton>
					<PressButton
						onClick={() => {
							setText(output);
							play('tap');
						}}
						disabled={!text}
					>
						{t('swap')}
					</PressButton>
					<span className="cc-status" role="status">
						{copied}
					</span>
				</div>
				<p className="ps-algo__note">{t('note')}</p>
			</form>
			<div className="ps-algo__result">
				<CipherWheel lit={lit} />
			</div>
		</AlgorithmPage>
	);
}
