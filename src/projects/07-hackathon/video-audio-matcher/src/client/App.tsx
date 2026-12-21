import { Route, Routes } from 'react-router';
import { NavLink, useT } from '../../../../../site/i18n';
import { ResetData } from '../../../../../site/backend-page/BackendPage';
import { USE_NODE } from '../../../../../backend/client';
import Home from './containers/Home';
import Match from './containers/Match';
import CreateSongs from './containers/CreateSongs';
import NotFound from './containers/NotFound';
import { PATHS } from './paths';
import { messages } from './i18n';

const CARS = [
	{ to: PATHS.home, end: true, label: 'nav.welcome' },
	{ to: PATHS.match, end: false, label: 'nav.match' },
	{ to: PATHS.register, end: false, label: 'nav.register' },
] as const;

/** The three cars of the app as a row of carriage doors; the one you are in is pressed in. */
function Cars() {
	const { t } = useT(messages);
	return (
		<nav className="vm-cars" aria-label={t('nav.label')}>
			<ul className="vm-cars__list">
				{CARS.map(car => (
					<li key={car.label}>
						<NavLink className="vm-cars__link" to={car.to} end={car.end}>
							{t(car.label)}
						</NavLink>
					</li>
				))}
			</ul>
		</nav>
	);
}

/** Mounted at `/video-audio-matcher/*`, with its own nested routes. */
const App = () => {
	const { t } = useT(messages);
	return (
	<div className="vm">
		<Cars />
		<Routes>
			<Route index element={<Home />} />
			<Route path="match" element={<Match />} />
			<Route path="createsong" element={<CreateSongs />} />
			<Route path="*" element={<NotFound />} />
		</Routes>
		<footer className="ps-be-foot vm-foot">
			<p className="ps-be-foot__where">
				{USE_NODE ? t('foot.node') : t('foot.browser')} {t('foot.credit')}
			</p>
			<ResetData slug="video-audio-matcher" doneText={t('foot.reset')} />
		</footer>
	</div>
	);
};

export default App;
