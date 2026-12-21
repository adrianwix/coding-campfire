import { Link } from 'react-router';
import { PATHS } from '../paths';

/** Any other path under `/video-audio-matcher/`. */
const NotFound = () => (
	<div className="vm-page vm-page--lost">
		<section className="vm-logbook vm-lost" aria-labelledby="vm-lost-title">
			<h2 className="vm-logbook__stamp" id="vm-lost-title">
				No such carriage
			</h2>
			<p className="vm-logbook__text">This train has three cars: the welcome, the observation car and the ticket office. This address isn’t one of them.</p>
			<p className="vm-logbook__text">
				<Link to={PATHS.match}>Go to the observation car</Link>
			</p>
		</section>
	</div>
);

export default NotFound;
