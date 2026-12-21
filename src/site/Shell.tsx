import { useEffect, useRef } from 'react';
import { canPrefetchIdle, intentHandlers, preloadProject, whenIdle } from './prefetch';
import { Link, Outlet, useLocation } from 'react-router';
import { nextStop, stopForPath, type Stop } from './catalog';
import { countRoute, indexHref, writeIndexMemory } from './indexMemory';
import { SoundProvider, useSound } from './sound';
import { Sprite } from './art/Sprite';
import { arrowRight, campfire, speakerOff, speakerOn } from './art/ui';
import { useDocumentTitle } from './useDocumentTitle';
import { ThemeToggle } from './ThemeToggle';
import './styles/site.css';
import './styles/palette.css';
import './styles/chrome.css';
import './styles/art.css';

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

function ProjectBar({ stop }: { stop: Stop }) {
	const next = nextStop(stop.project.slug);
	const back = indexHref();
	// The Next project link's page is the likeliest next stop: fetch its chunk when the browser is idle.
	useEffect(() => {
		if (!canPrefetchIdle()) return;
		return whenIdle(() => preloadProject(next.project.slug, { data: false }));
	}, [next.project.slug]);
	return (
		<div className="ps-chrome ps-projectbar">
			<div className="ps-projectbar__inner">
				<nav aria-label="Breadcrumb" className="ps-crumbs">
					<ol>
						<li>
							<Link to={{ ...back, hash: '#projects' }} state={{ focus: stop.project.slug }}>
								Projects
							</Link>
						</li>
						<li aria-current="page">
							<span className="ps-visually-hidden">Ticket </span>
							{stop.number}
						</li>
					</ol>
				</nav>
				<div className="ps-projectbar__row">
					<h1 className="ps-projectbar__title" id="ps-project-title" tabIndex={-1}>
						{stop.project.title}
					</h1>
					<Link className="ps-next" to={`/${next.project.slug}`} {...intentHandlers(next.project.slug)}>
						<span>
							Next project<span className="ps-visually-hidden">: {next.number} {next.project.title}</span>
						</span>
						<Sprite art={arrowRight} scale={2} className="ps-next__arrow" />
					</Link>
				</div>
			</div>
		</div>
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
	const lastPath = useRef(pathname);

	// Each project page reached by navigation starts at the top with focus on its title, so screen
	// readers announce it. A page loaded directly keeps the browser's normal starting focus.
	useEffect(() => {
		if (lastPath.current === pathname) return;
		lastPath.current = pathname;
		countRoute();
		if (stop) {
			window.scrollTo(0, 0);
			document.getElementById('ps-project-title')?.focus({ preventScroll: true });
		}
	}, [pathname, stop]);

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
				{stop && <ProjectBar stop={stop} />}
				{stop && <ProjectTitle stop={stop} />}
				<div className="ps-stage" id="content" data-route={stop?.project.slug ?? 'index'}>
					<Outlet />
				</div>
				<SiteFooter stop={stop} />
			</div>
		</SoundProvider>
	);
}
