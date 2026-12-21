import { Sprite } from './Sprite';
import { pauseIcon, playIcon } from './ui';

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
	if (reduced) return null;
	return (
		<button type="button" className={`ps-scenery-toggle ${className}`} onClick={onToggle}>
			<Sprite art={paused ? playIcon : pauseIcon} scale={2} />
			<span>{paused ? 'Play scenery' : 'Pause scenery'}</span>
		</button>
	);
}
