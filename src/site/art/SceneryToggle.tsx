import { Sprite } from './Sprite';
import { pauseIcon, playIcon } from './ui';
import { useT } from '../i18n';
import { siteMessages } from '../site.i18n';

/** The pause control every looping piece of artwork carries. Hidden when motion is reduced. */
export function SceneryToggle({
	paused,
	reduced,
	onToggle,
	className = '',
}: {
	paused: boolean;
	reduced: boolean;
	onToggle: () => void;
	className?: string;
}) {
	const { t } = useT(siteMessages);
	if (reduced) return null;
	return (
		<button type="button" className={`ps-scenery-toggle ${className}`} onClick={onToggle}>
			<Sprite art={paused ? playIcon : pauseIcon} scale={2} />
			<span>{t(paused ? 'scene.play' : 'scene.pause')}</span>
		</button>
	);
}
