import { useT } from '../../../../../../site/i18n';
import { messages } from '../i18n';

/**
 * The six frames grabbed from the video, as a strip of film. They slide in one after another (60 ms
 * apart, stepped); with reduced motion they are simply there. The images live only in this tab's
 * memory, for as long as the result is on screen.
 */
export function FrameStrip({ frames, count = 6 }: { frames: string[]; count?: number }) {
	const { t } = useT(messages);
	return (
		<ol className="vm-strip" aria-label={frames.length ? t('strip.label', { count: frames.length }) : t('strip.empty')}>
			{Array.from({ length: count }, (_, i) => (
				<li key={i} className="vm-strip__cell" style={{ '--i': i } as React.CSSProperties}>
					{frames[i] ? <img className="vm-strip__frame" src={frames[i]} alt={t('strip.frame', { n: i + 1 })} /> : <span className="vm-strip__blank" aria-hidden="true" />}
				</li>
			))}
		</ol>
	);
}
