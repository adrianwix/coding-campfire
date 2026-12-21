import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type ReactNode, type Ref } from 'react';
import { layoutScene, paintClouds, paintLand, paintSky } from '../../../../../../site/art/landscape';
import { Sprite } from '../../../../../../site/art/Sprite';
import { tigerSmall } from '../../../../../../site/art/tiger';

/** The view out of the window before a film is loaded: the branch line's own golden-hour country. */
function Countryside() {
	const ref = useRef<HTMLCanvasElement>(null);
	useLayoutEffect(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext('2d');
		if (!canvas || !ctx) return;
		const layout = layoutScene(canvas.width, canvas.height, 0, 0, 0);
		paintSky(ctx, layout, { sunX: 0.3 });
		paintClouds(ctx, canvas.width, canvas.height, 11);
		paintLand(ctx, layout, 19);
	}, []);
	return <canvas ref={ref} className="vm-window__view ps-pixelated" width={192} height={108} aria-hidden="true" />;
}

export type AudioState = 'stopped' | 'loading' | 'playing';

export interface WindowHandle {
	/** Stops the film and the song. */
	stop: () => void;
}

interface ObservationWindowProps {
	/** The film: a demo clip, a typed link or an object URL of a chosen file. */
	video?: string;
	/** Accessible name of the film, e.g. "Demo clip: Dunes". */
	videoLabel?: string;
	/** The song to play with it. */
	audio?: string;
	/** Start the film as soon as it is loaded (a clip was just chosen, and motion is welcome). */
	autoPlay?: boolean;
	/** Each new value starts the film and the song together, after the new song is in place. */
	playRequest?: number;
	/** Shown over the countryside before any film is loaded. */
	idle?: ReactNode;
	onAudioError?: () => void;
	/** The song: loading (asked to play, still buffering), playing, or stopped. */
	onAudioState?: (state: AudioState) => void;
	/** Sits on the sill at the bottom right (the tiger). */
	sill?: boolean;
	ref?: Ref<WindowHandle>;
}

/**
 * The observation car's big window: the video plays in it (muted; the soundtrack is the song), and the
 * song starts and stops with the film, so the music is always in step with the picture.
 */
export function ObservationWindow({ video, videoLabel, audio, autoPlay, playRequest = 0, idle, onAudioError, onAudioState, sill = true, ref }: ObservationWindowProps) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);

	useImperativeHandle(ref, () => ({
		stop: () => {
			videoRef.current?.pause();
			audioRef.current?.pause();
		},
	}));

	useEffect(() => {
		if (!playRequest) return;
		const v = videoRef.current;
		const a = audioRef.current;
		if (v) void v.play().catch(() => undefined);
		if (a?.getAttribute('src')) void a.play().catch(() => undefined);
	}, [playRequest]);

	// A new song starts from the top, and joins in if the film is already rolling.
	useEffect(() => {
		const a = audioRef.current;
		if (!a) return;
		a.currentTime = 0;
		const v = videoRef.current;
		if (audio && v && !v.paused) void a.play().catch(() => undefined);
	}, [audio]);

	return (
		<figure className="vm-window">
			<div className="vm-window__frame">
				<div className="vm-window__glass">
					{video ? (
						<video
							key={video}
							ref={videoRef}
							className="vm-window__video"
							id="video-element"
							src={video}
							aria-label={videoLabel}
							controls
							muted
							loop
							playsInline
							autoPlay={autoPlay}
							preload="metadata"
							controlsList="nodownload noremoteplayback"
							onPlay={() => {
								const a = audioRef.current;
								if (a?.getAttribute('src')) void a.play().catch(() => undefined);
							}}
							onPause={() => {
								audioRef.current?.pause();
							}}
						/>
					) : (
						<>
							<Countryside />
							{idle && <figcaption className="vm-window__idle">{idle}</figcaption>}
						</>
					)}
				</div>
				{sill && <Sprite art={tigerSmall} scale={3} className="vm-window__tiger" />}
			</div>
			<audio ref={audioRef} id="audio-element" src={audio || undefined} preload="none"
				loop
				onPlay={e => onAudioState?.(e.currentTarget.readyState >= 3 ? 'playing' : 'loading')}
				onWaiting={() => onAudioState?.('loading')}
				onPlaying={() => onAudioState?.('playing')}
				onPause={() => onAudioState?.('stopped')}
				onError={() => audio && onAudioError?.()}
			/>
		</figure>
	);
}
