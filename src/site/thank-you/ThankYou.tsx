import { useEffect, useRef, type ReactNode } from 'react';
import { useNavigationType } from 'react-router';
import { SceneryToggle } from '../art/SceneryToggle';
import { Sprite } from '../art/Sprite';
import { arrowOut } from '../art/ui';
import { useScenery } from '../art/useScenery';
import { useDocumentTitle } from '../useDocumentTitle';
import { ArrivalBand } from './ArrivalBand';
import { paintBlackout, paintCampfire, paintComputers, paintMoon, paintWorkYears } from './scenes';
import { Vignette } from './Vignette';
import { useT } from '../i18n';
import { thankYouMessages } from './i18n';
import '../styles/thank-you.css';

/** A link off the site: says so in words for screen readers and with a drawn arrow for everyone else. */
function External({ href, children }: { href: string; children: ReactNode }) {
	const { t } = useT(thankYouMessages);
	return (
		<a href={href} className="ps-note__out">
			{children}
			<span className="ps-visually-hidden"> {t('leaves')}</span>
			<Sprite art={arrowOut} scale={2} className="ps-note__out-icon" />
		</a>
	);
}

function Beat({ art, moving, children, className = '' }: { art: (ctx: CanvasRenderingContext2D, frame: number) => void; moving: boolean; children: ReactNode; className?: string }) {
	return (
		<div className={`ps-note__beat ${className}`}>
			<Vignette paint={art} moving={moving} className="ps-note__art" />
			<div className="ps-note__text">{children}</div>
		</div>
	);
}

/**
 * A personal thank-you to freeCodeCamp, told in five painted vignettes and one band where the train pulls
 * in. The words carry the whole story; every picture is decorative and the page reads the same without it.
 */
export default function ThankYou() {
	const { t, rich } = useT(thankYouMessages);
	useDocumentTitle(t('documentTitle'));
	const { moving, paused, reduced, togglePaused } = useScenery();
	const navType = useNavigationType();
	const title = useRef<HTMLHeadingElement>(null);

	// Arriving by a link: start at the top with focus on the title, as the project pages do.
	useEffect(() => {
		if (navType === 'POP') return;
		window.scrollTo(0, 0);
		title.current?.focus({ preventScroll: true });
		// Only on arrival.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<main className="ps-note">
			<article aria-labelledby="ps-note-title">
				<header className="ps-note__head">
					<h1 className="ps-note__title" id="ps-note-title" ref={title} tabIndex={-1}>
						{t('title')}
					</h1>
					<SceneryToggle paused={paused} reduced={reduced} onToggle={togglePaused} className="ps-note__toggle" />
				</header>

				<Beat art={paintBlackout} moving={moving}>
					<p>{rich('start', { link: c => <External href="https://www.freecodecamp.org/">{c}</External> })}</p>
				</Beat>

				<Beat art={paintWorkYears} moving={moving} className="ps-note__beat--flip">
					<p>{t('years')}</p>
				</Beat>

				<ArrivalBand reduced={reduced} />

				<Beat art={paintMoon} moving={moving}>
					<p>{t('moon')}</p>
				</Beat>

				<Beat art={paintComputers} moving={moving} className="ps-note__beat--flip">
					<p>{t('computers')}</p>
				</Beat>

				<Beat art={paintCampfire} moving={moving} className="ps-note__beat--end">
					<p className="ps-note__sign">{t('sign')}</p>
					<p className="ps-note__donate">
						{rich('donate', { link: c => <External href="https://www.freecodecamp.org/donate">{c}</External> })}
					</p>
				</Beat>
			</article>
		</main>
	);
}
