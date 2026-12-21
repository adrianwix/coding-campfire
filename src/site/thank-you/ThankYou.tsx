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
import '../styles/thank-you.css';

/** A link off the site: says so in words for screen readers and with a drawn arrow for everyone else. */
function External({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} className="ps-note__out">
			{children}
			<span className="ps-visually-hidden"> (leaves Coding Campfire)</span>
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
	useDocumentTitle('A thank-you to freeCodeCamp · Coding Campfire');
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
						A thank-you to freeCodeCamp
					</h1>
					<SceneryToggle paused={paused} reduced={reduced} onToggle={togglePaused} className="ps-note__toggle" />
				</header>

				<Beat art={paintBlackout} moving={moving}>
					<p>
						In 2018 I was 19 and wanted to learn how to build web applications. I lived in Venezuela, with power
						blackouts, unreliable water, painfully slow internet, and currency controls that made getting dollars nearly
						impossible. Paid courses were out of reach. <External href="https://www.freecodecamp.org/">freeCodeCamp</External>{' '}
						was free, and it changed my life.
					</p>
				</Beat>

				<Beat art={paintWorkYears} moving={moving} className="ps-note__beat--flip">
					<p>
						Years later, after working as a software engineer at startups and now moving into machine learning
						engineering, I finally built something I’d wanted to make for a while: a small homage to the projects I
						built back then while learning. Every project here is one I made for my freeCodeCamp certifications. They
						still work, with a new coat of paint.
					</p>
				</Beat>

				<ArrivalBand reduced={reduced} />

				<Beat art={paintMoon} moving={moving}>
					<p>
						If you’re young and thinking about engineering but scared by all the AI news, don’t let social media or the
						headlines decide for you. There are still thousands of things to build. We haven’t even settled the Moon yet.
					</p>
				</Beat>

				<Beat art={paintComputers} moving={moving} className="ps-note__beat--flip">
					<p>
						Before electronic computers, NASA employed people whose job title was “computer” to work out trajectories
						by hand. When the machines arrived, Dorothy Vaughan taught herself FORTRAN and taught her team to program
						them. Today a GPU does more of those calculations in a second than they could in a lifetime, and we never
						stopped needing mathematicians and engineers. We just started asking them bigger questions.
					</p>
				</Beat>

				<Beat art={paintCampfire} moving={moving} className="ps-note__beat--end">
					<p className="ps-note__sign">— Adrian</p>
					<p className="ps-note__donate">
						freeCodeCamp is a nonprofit, and if it helped you too,{' '}
						<External href="https://www.freecodecamp.org/donate">consider supporting it</External>.
					</p>
				</Beat>
			</article>
		</main>
	);
}
