import { useEffect, useLayoutEffect, useRef, ViewTransition } from 'react';
import { intentHandlers } from './prefetch';
import { Outlet, useLocation } from 'react-router';
import { stopForPath, type Stop } from './catalog';
import { navDirection, pageKey } from './navDirection';
import { ProjectHead, ProjectStrip } from './ProjectNav';
import { countRoute, indexHref, writeIndexMemory } from './indexMemory';
import { SoundProvider, useSound } from './sound';
import { Sprite } from './art/Sprite';
import { campfire, speakerOff, speakerOn } from './art/ui';
import { useDocumentTitle } from './useDocumentTitle';
import { Link, splitLocale, useT } from './i18n';
import { LanguageSwitcher } from './i18n/LanguageSwitcher';
import { applyHead, pageHead } from './i18n/head';
import { siteMessages } from './site.i18n';
import { ThemeToggle } from './ThemeToggle';
import './styles/site.css';
import './styles/palette.css';
import './styles/chrome.css';
import './styles/art.css';
import './styles/transitions.css';

const repo = 'https://github.com/adrianwix/coding-campfire';

function SoundToggle() {
	const { enabled, toggle } = useSound();
	const { t } = useT(siteMessages);
	return (
		<button type="button" className="ps-sound" aria-pressed={enabled} onClick={toggle}>
			<Sprite art={enabled ? speakerOn : speakerOff} scale={2} className="ps-sound__icon" />
			<span className="ps-visually-hidden">{t('header.sound')}</span>
			<span aria-hidden="true" className="ps-sound__state">
				{t(enabled ? 'header.soundOn' : 'header.soundOff')}
			</span>
		</button>
	);
}

function SiteHeader({ stop }: { stop?: Stop }) {
	const back = indexHref();
	const { t } = useT(siteMessages);
	return (
		<header className="ps-chrome ps-header">
			<div className="ps-header__inner">
				<Link to="/" className="ps-brand">
					<Sprite art={campfire} scale={2} className="ps-brand__mark" />
					<span className="ps-brand__name">Coding Campfire</span>
				</Link>
				<span className="ps-header__tag">{t('header.tag')}</span>
				<nav aria-label={t('header.nav')} className="ps-header__nav">
					<Link
						to={{ ...back, hash: '#projects' }}
						state={stop ? { focus: stop.project.slug } : undefined}
						className="ps-header__link"
					>
						{t('header.projects')}
					</Link>
					<LanguageSwitcher />
					<ThemeToggle />
					<SoundToggle />
				</nav>
			</div>
		</header>
	);
}

function SiteFooter({ stop }: { stop?: Stop }) {
	const { t, tree } = useT(siteMessages);
	return (
		<footer className="ps-chrome ps-footer">
			<div className="ps-footer__inner">
				<p>
					{t('footer.about')}{' '}
					{stop ? (
						<a href={`${repo}/tree/main/${stop.project.dir}`}>
							{t('footer.sourceFor', { title: tree.projects[stop.project.slug as ProjectSlug].title })}
						</a>
					) : (
						<a href={repo}>{t('footer.source')}</a>
					)}
				</p>
				<p className="ps-footer__note">
					<Link to="/thank-you" {...intentHandlers('thank-you')}>
						{t('footer.thanks')}
					</Link>
				</p>
			</div>
		</footer>
	);
}

type ProjectSlug = keyof typeof siteMessages.en.projects;

function ProjectTitle({ stop }: { stop: Stop }) {
	const { t, tree } = useT(siteMessages);
	useDocumentTitle(t('meta.projectTitle', { number: stop.number, title: tree.projects[stop.project.slug as ProjectSlug].title }));
	return null;
}

export function Shell() {
	// Pages are the same in every language: the locale prefix (/es, /de) is not part of the page.
	const { path: pathname } = splitLocale(useLocation().pathname);
	const { t, locale } = useT(siteMessages);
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

	// Description, canonical and hreflang alternates for this page and language (the build writes the
	// same into each page's HTML file; this keeps them right after in-app navigation).
	useEffect(() => {
		const slug = page === 'index' ? null : page;
		applyHead(pageHead(slug, locale, import.meta.env.BASE_URL, window.location.origin));
	}, [page, locale]);

	return (
		<SoundProvider>
			<div className="ps-app">
				<a className="ps-chrome ps-skip" href="#content">
					{t('header.skip')}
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
