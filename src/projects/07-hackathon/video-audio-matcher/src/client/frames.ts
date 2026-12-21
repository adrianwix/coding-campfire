const FRAME_COUNT = 6;
const MAX_WIDTH = 768;

function once(target: HTMLVideoElement, event: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const onOk = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error('Could not load the video.'));
    };
    const cleanup = () => {
      target.removeEventListener(event, onOk);
      target.removeEventListener('error', onErr);
    };
    target.addEventListener(event, onOk);
    target.addEventListener('error', onErr);
  });
}

/**
 * Grab a handful of evenly spaced frames from a video (URL or object URL) as
 * base64 JPEG data URLs. Remote videos need CORS headers (crossOrigin=anonymous);
 * otherwise the canvas is tainted and we ask the user to upload the file instead.
 */
export async function grabFrames(src: string): Promise<string[]> {
  const video = document.createElement('video');
  video.crossOrigin = 'anonymous';
  video.muted = true;
  video.preload = 'auto';
  video.playsInline = true;
  const loaded = once(video, 'loadeddata');
  video.src = src;
  try {
    await loaded;
  } catch {
    throw new Error(
      'Could not load the video. Check the link, or upload the video file instead (many hosts block frame access).',
    );
  }
  const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  const scale = Math.min(1, MAX_WIDTH / (video.videoWidth || MAX_WIDTH));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round((video.videoWidth || MAX_WIDTH) * scale));
  canvas.height = Math.max(1, Math.round((video.videoHeight || MAX_WIDTH * 0.5625) * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');

  const frames: string[] = [];
  for (let i = 0; i < FRAME_COUNT; i++) {
    const t = duration ? ((i + 0.5) / FRAME_COUNT) * duration : 0;
    if (duration) {
      const seeked = once(video, 'seeked');
      video.currentTime = t;
      await seeked;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    try {
      frames.push(canvas.toDataURL('image/jpeg', 0.8));
    } catch {
      throw new Error(
        'The video host does not allow reading frames (CORS). Upload the video file from your computer instead.',
      );
    }
    if (!duration) break;
  }
  video.removeAttribute('src');
  video.load();
  return frames;
}
