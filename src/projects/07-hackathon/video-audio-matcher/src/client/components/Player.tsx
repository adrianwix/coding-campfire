import { useEffect, useRef } from 'react';

interface PlayerProps {
  audio: string;
  video: string;
}

const Player = ({ audio, video }: PlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    const a = audioRef.current;
    if (!v || !a) return;
    let timeStateChanged = true;
    v.onplay = () => {
      void a.play();
      if (timeStateChanged) {
        a.currentTime = v.currentTime;
        timeStateChanged = false;
      }
    };
    v.onpause = () => {
      a.pause();
      timeStateChanged = true;
    };
  }, []);

  useEffect(() => {
    videoRef.current?.load();
    audioRef.current?.load();
  }, [audio, video]);

  return (
    <div>
      <video
        className="video rounded"
        id="video-element"
        ref={videoRef}
        controls
        muted
        controlsList="nodownload nofullscreen noremoteplayback"
      >
        <source src={video} type="video/mp4" />
      </video>
      <audio id="audio-element" ref={audioRef}>
        <source src={audio} type="audio/mpeg" />
      </audio>
    </div>
  );
};

export default Player;
