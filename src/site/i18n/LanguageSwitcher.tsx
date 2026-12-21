import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { Sprite } from '../art/Sprite';
import type { PixelArt } from '../art/palette';
import { siteMessages } from '../site.i18n';
import { useLocale, useT } from './context';
import { localeNames, locales, storeLocale, type Locale } from './locales';
import { localizePath } from './paths';
import './language.css';

const globe: PixelArt = {
	rows: [
		'...kkkkk...',
		'.kk..k..kk.',
		'.k..k.k..k.',
		'k...k.k...k',
		'kkkkkkkkkkk',
		'k...k.k...k',
		'kkkkkkkkkkk',
		'k...k.k...k',
		'.k..k.k..k.',
		'.kk..k..kk.',
		'...kkkkk...',
	],
};
const caret: PixelArt = { rows: ['kkkkk', '.kkk.', '..k..'] };

/**
 * The header's language switcher: a compact button with the current code (EN, ES, DE) that opens a
 * short list of links to this same page in each language, each named in its own language. A disclosure,
 * not a menu: the options are plain links, so they work with any assistive technology. Escape closes it
 * and returns focus to the button; arrow keys move between the options. A choice is remembered.
 */
export function LanguageSwitcher() {
	const locale = useLocale();
	const { t } = useT(siteMessages);
	const location = useLocation();
	const [open, setOpen] = useState(false);
	const root = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const listId = useId();

	// Close on a click outside, or when focus leaves the switcher.
	useEffect(() => {
		if (!open) return;
		const onPointer = (event: PointerEvent) => {
			if (!root.current?.contains(event.target as Node)) setOpen(false);
		};
		document.addEventListener('pointerdown', onPointer);
		return () => document.removeEventListener('pointerdown', onPointer);
	}, [open]);

	// Opening moves focus to the current language, so arrow keys work at once.
	useEffect(() => {
		if (open) root.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
	}, [open]);

	const options = () => [...(root.current?.querySelectorAll<HTMLElement>('.ps-lang__option') ?? [])];
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Escape' && open) {
			event.preventDefault();
			setOpen(false);
			button.current?.focus();
			return;
		}
		if (!open || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
		event.preventDefault();
		const list = options();
		const i = list.indexOf(document.activeElement as HTMLElement);
		const next =
			event.key === 'Home' ? 0
			: event.key === 'End' ? list.length - 1
			: event.key === 'ArrowDown' ? (i + 1) % list.length
			: (i - 1 + list.length) % list.length;
		list[next]?.focus();
	};

	const target = (to: Locale) => localizePath(location.pathname, to) + location.search + location.hash;

	return (
		<div
			className="ps-lang"
			ref={root}
			onKeyDown={onKeyDown}
			onBlur={event => {
				if (open && !root.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
			}}
		>
			<button
				ref={button}
				type="button"
				className="ps-lang__button"
				aria-expanded={open}
				aria-controls={listId}
				aria-label={t('language.button', { name: localeNames[locale] })}
				onClick={() => setOpen(o => !o)}
			>
				<Sprite art={globe} scale={2} className="ps-lang__globe" />
				<span className="ps-lang__code" aria-hidden="true">
					{locale.toUpperCase()}
				</span>
				<Sprite art={caret} scale={2} className="ps-lang__caret" />
			</button>
			<ul className="ps-lang__list" id={listId} hidden={!open} aria-label={t('language.label')}>
				{locales.map(l => (
					<li key={l}>
						<Link
							to={target(l)}
							className="ps-lang__option"
							lang={l}
							hrefLang={l}
							aria-current={l === locale ? 'true' : undefined}
							state={location.state}
							onClick={() => {
								storeLocale(l);
								setOpen(false);
								button.current?.focus();
							}}
						>
							<span className="ps-lang__option-code" aria-hidden="true">
								{l.toUpperCase()}
							</span>
							<span className="ps-lang__option-name">{localeNames[l]}</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
