import { NavLink, Route, Routes } from 'react-router';
import { ResetData } from '../../../../../site/backend-page/BackendPage';
import { USE_NODE } from '../../../../../backend/client';
import Home from './containers/Home';
import Match from './containers/Match';
import CreateSongs from './containers/CreateSongs';
import NotFound from './containers/NotFound';
import { PATHS } from './paths';

const CARS = [
	{ to: PATHS.home, end: true, label: 'Welcome' },
	{ to: PATHS.match, end: false, label: 'Match music' },
	{ to: PATHS.register, end: false, label: 'Register a song' },
];

/** The three cars of the app as a row of carriage doors; the one you are in is pressed in. */
function Cars() {
	return (
		<nav className="vm-cars" aria-label="Video–Audio Matcher">
			<ul className="vm-cars__list">
				{CARS.map(car => (
					<li key={car.label}>
						<NavLink className="vm-cars__link" to={car.to} end={car.end}>
							{car.label}
						</NavLink>
					</li>
				))}
			</ul>
		</nav>
	);
}

/** Mounted at `/video-audio-matcher/*`, with its own nested routes. */
const App = () => (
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
				{USE_NODE
					? 'This page is talking to the real Node server (VITE_BACKEND=node).'
					: 'Genres and songs come from a backend that runs in your browser, in a service worker; songs you register live in this browser only.'}{' '}
				A freeCodeCamp JAMstack Hackathon project (November 2018) by Julien Demarque, Ahmed Ihsan Tawfeeq and Adrian Wix.
			</p>
			<ResetData slug="video-audio-matcher" doneText="Data reset to the starting genres and songs." />
		</footer>
	</div>
);

export default App;
