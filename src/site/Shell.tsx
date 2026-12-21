import { useEffect, useLayoutEffect, useRef, ViewTransition } from 'react';
import { intentHandlers } from './prefetch';
import { Link, Outlet, useLocation } from 'react-router';
import { stopForPath, type Stop } from './catalog';
import { navDirection, pageKey } from './navDirection';
import { ProjectHead, ProjectStrip } from './ProjectNav';
import { countRoute, indexHref, writeIndexMemory } from './indexMemory';
import { SoundProvider, useSound } from './sound';
import { Sprite } from './art/Sprite';
import { campfire, speakerOff, speakerOn } from './art/ui';
import { useDocumentTitle } from './useDocumentTitle';
import { ThemeToggle } from './ThemeToggle';
import './styles/site.css';
import './styles/palette.css';
import './styles/chrome.css';
import './styles/art.css';
import './styles/transitions.css';

const repo = 'https://github.com/adrianwix/coding-campfire';

function SoundToggle() {
	const { enabled, toggle } = useSound();
	return (
		<button type="button" className="ps-sound" aria-pressed={enabled} onClick={toggle}>
			<Sprite art={enabled ? speakerOn : speakerOff} scale={2} className="ps-sound__icon" />
			<span className="ps-visually-hidden">Sound</span>
			<span aria-hidden="true" className="ps-sound__state">
				Sound {enabled ? 'on' : 'off'}
			</span>
		</button>
	);
}

function SiteHeader({ stop }: { stop?: Stop }) {
	const back = indexHref();
	return (
		<header className="ps-chrome ps-header">
			<div className="ps-header__inner">
				<Link to="/" className="ps-brand">
					<Sprite art={campfire} scale={2} className="ps-brand__mark" />
					<span className="ps-brand__name">Coding Campfire</span>
				</Link>
				<span className="ps-header__tag">A freeCodeCamp project collection</span>
				<nav aria-label="Site" className="ps-header__nav">
					<Link
						to={{ ...back, hash: '#projects' }}
						state={stop ? { focus: stop.project.slug } : undefined}
						className="ps-header__link"
					>
						Projects
					</Link>
					<ThemeToggle />
					<SoundToggle />
				</nav>
			</div>
		</header>
	);
}

function SiteFooter({ stop }: { stop?: Stop }) {
	return (
		<footer className="ps-chrome ps-footer">
			<div className="ps-footer__inner">
				<p>
					freeCodeCamp certification projects, 2018–2019, rebuilt in TypeScript.{' '}
					{stop ? (
						<a href={`${repo}/tree/main/${stop.project.dir}`}>Source for {stop.project.title}</a>
					) : (
						<a href={repo}>Source on GitHub</a>
					)}
				</p>
				<p className="ps-footer__note">
					<Link to="/thank-you" {...intentHandlers('thank-you')}>
						A thank-you to freeCodeCamp
					</Link>
				</p>
			</div>
		</footer>
	);
}

function ProjectTitle({ stop }: { stop: Stop }) {
	useDocumentTitle(`${stop.number} ${stop.project.title} · Coding Campfire`);
	return null;
}

export function Shell() {
	const { pathname } = useLocation();
	const stop = stopForPath(pathname);
	const page = pageKey(pathname);
	const lastPath = useRef(pathname);
	const lastPage = useRef(page);

	// Runs inside the view transition's update, before the new page is captured: the direction is set
	// for the transition's CSS, and a project page reached by navigation is captured at the top, with
	// focus on its title so screen readers announce it. A page loaded directly keeps the browser's
	// normal starting focus. (Index restores its own scroll position.)
	useLayoutEffect(() => {
		if (lastPath.current === pathname) return;
		lastPath.current = pathname;
		countRoute();
		if (lastPage.current !== page) {
			document.documentElement.dataset.nav = navDirection(lastPage.current, page);
			lastPage.current = page;
		}
		if (stop) {
			window.scrollTo(0, 0);
			document.getElementById('ps-project-title')?.focus({ preventScroll: true });
		}
	}, [pathname, page, stop]);

	useEffect(() => {
		if (stop) writeIndexMemory({ slug: stop.project.slug });
	}, [stop]);

	return (
		<SoundProvider>
			<div className="ps-app">
				<a className="ps-chrome ps-skip" href="#content">
					Skip to content
				</a>
				<SiteHeader stop={stop} />
				{stop && <ProjectStrip stop={stop} />}
				{stop && <ProjectTitle stop={stop} />}
				{/* One page per project (nested routes stay on it); entering and leaving one is the transition. */}
				<ViewTransition key={page} default="none" enter="ps-vt-page" exit="ps-vt-page">
					<div className="ps-page" id="content">
						{stop && <ProjectHead stop={stop} />}
						<div className="ps-stage" data-route={stop?.project.slug ?? 'index'}>
							<Outlet />
						</div>
					</div>
				</ViewTransition>
				<SiteFooter stop={stop} />
			</div>
		</SoundProvider>
	);
}
