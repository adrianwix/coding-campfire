import { useEffect } from 'react';
import { Sprite } from './art/Sprite';
import { moonIcon, sunIcon } from './art/ui';
import { followSystem, setTheme, useTheme } from './theme';
import { useT } from './i18n';
import { siteMessages } from './site.i18n';

/**
 * The day/night switch beside Sound. Two states, starting from the system's scheme: one press always
 * does the visible thing, where a three-way cycle (system, dark, light) would sometimes change nothing on
 * screen. Choosing the system's own scheme again goes back to following the system.
 */
export function ThemeToggle() {
	const theme = useTheme();
	const night = theme === 'dark';
	const { t } = useT(siteMessages);
	useEffect(followSystem, []);
	return (
		<button type="button" className="ps-sound ps-theme" aria-pressed={night} onClick={() => setTheme(night ? 'light' : 'dark')}>
			<Sprite art={night ? moonIcon : sunIcon} scale={2} className="ps-sound__icon" />
			<span className="ps-visually-hidden">{t('header.theme')}</span>
			<span aria-hidden="true" className="ps-sound__state">
				{t(night ? 'header.night' : 'header.day')}
			</span>
		</button>
	);
}
