import bootstrap from 'bootstrap/dist/css/bootstrap.min.css?inline';
import appCss from './src/client/app.css?inline';
import { useInjectedCss } from '../../../site/useInjectedCss';
import App from './src/client/App';

const font = '@import url("https://fonts.googleapis.com/css?family=Roboto:400,900");';
const styles = [font, bootstrap, appCss];

/** Mounted at `/video-audio-matcher/*`; the app declares its own nested routes. */
export default function VideoAudioMatcher() {
  useInjectedCss(styles);
  return <App />;
}
