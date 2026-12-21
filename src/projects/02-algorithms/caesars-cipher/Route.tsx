import { useEffect, useRef, useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { DepartureBoard, ExampleChips, Field, PressButton, TextArea } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { useReducedMotion } from '../../../site/art/useScenery';
import { useSound } from '../../../site/sound';
import { rot13 } from './caesarsCipher';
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
				{lit >= 0 ? (
					<>
						Last letter: <strong>{ABC[lit]}</strong> on the outer ring becomes <strong>{ABC[(lit + 13) % 26]}</strong> on the inner ring.
					</>
				) : (
					'Outer ring: your letter. Inner ring: the letter 13 places on.'
				)}
			</figcaption>
		</figure>
	);
}

/** Decoded text for the board: letters plain, everything that passed through unchanged in grey. */
function Decoded({ text }: { text: string }) {
	const parts = text.match(/[A-Z]+|[^A-Z]+/g) ?? [];
	return (
		<span className="cc-decoded">
			{parts.map((part, i) => (/[A-Z]/.test(part[0]) ? <span key={i}>{part}</span> : <span key={i} className="cc-pass">{part}</span>))}
		</span>
	);
}

/** 03 Caesars Cipher: the signal-box cipher wheel. */
export default function CaesarsCipher() {
	const [text, setText] = useState('SERR PBQR PNZC');
	const [copied, setCopied] = useState('');
	const copiedTimer = useRef<number>(undefined);
	const { play } = useSound();
	const output = rot13(text);
	const letters = text.match(/[A-Z]/g);
	const lit = letters ? ABC.indexOf(letters[letters.length - 1]) : -1;

	useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
	const copy = async () => {
		window.clearTimeout(copiedTimer.current);
		try {
			await navigator.clipboard.writeText(output);
			setCopied('Decoded text copied.');
		} catch {
			setCopied('Copying was blocked; select the text to copy it.');
		}
		copiedTimer.current = window.setTimeout(() => setCopied(''), 2400);
	};

	return (
		<AlgorithmPage
			slug="caesars-cipher"
			object="The cipher wheel"
			signature="rot13(str)"
			about={
				<>
					<p>ROT13 is a Caesar cipher: every capital letter moves 13 places along the alphabet, wrapping from Z back to A.</p>
					<p>Spaces, digits and punctuation pass through unchanged.</p>
					<p>Because the alphabet has 26 letters, shifting twice brings you back where you started.</p>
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
				<Field label="Message" hint="Capital letters are shifted; spaces and punctuation pass through." id="input">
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
					<DepartureBoard title="Decoded" rows={text ? [{ label: 'Reads', value: <Decoded text={output} />, mono: true }] : []} empty="Type a message to decode" />
				</div>
				<div className="ps-algo__actions">
					<PressButton onClick={copy} disabled={!text}>
						Copy
					</PressButton>
					<PressButton
						onClick={() => {
							setText(output);
							play('tap');
						}}
						disabled={!text}
					>
						Swap
					</PressButton>
					<span className="cc-status" role="status">
						{copied}
					</span>
				</div>
				<p className="ps-algo__note">ROT13 is its own inverse: Swap moves the result into the message, so running it again gives your text back.</p>
			</form>
			<div className="ps-algo__result">
				<CipherWheel lit={lit} />
			</div>
		</AlgorithmPage>
	);
}
