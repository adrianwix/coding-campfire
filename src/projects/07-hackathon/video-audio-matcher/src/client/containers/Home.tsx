import { Link } from 'react-router';
import GenreToDescriptive from '../../shared/genre-to-descriptive';
import { ObservationWindow } from '../ui/ObservationWindow';
import { PATHS } from '../paths';

const TEAM = ['Julien Demarque', 'Ahmed Ihsan Tawfeeq', 'Adrian Wix'];

/** `/video-audio-matcher/`: what the app does, how the words pick a genre, and who built it. */
const Home = () => (
	<div className="vm-page vm-page--home">
		<section className="vm-intro" aria-labelledby="vm-intro-title">
			<div className="vm-intro__text">
				<h2 className="vm-intro__title" id="vm-intro-title">
					Music that fits your video
				</h2>
				<p className="vm-intro__lede">
					Pick a video. Claude looks at six frames from it and names what it sees, and those words choose a genre: dunes and desert lean
					oriental, coffee and busy streets lean jazz. The jukebox then plays songs of that genre in step with the picture.
				</p>
				<div className="vm-intro__actions">
					<Link className="vm-cta vm-cta--primary" to={PATHS.match}>
						Match music
					</Link>
					<Link className="vm-cta" to={PATHS.register}>
						Register a song
					</Link>
				</div>
			</div>
			<div className="vm-intro__window">
				<ObservationWindow idle="The view from the observation car" />
			</div>
		</section>

		<section className="vm-section" aria-labelledby="vm-genres-title">
			<h2 className="vm-section__title" id="vm-genres-title">
				How the words pick a genre
			</h2>
			<p className="vm-section__lede">
				Each genre has a list of words. The genre whose list holds the most of what Claude saw is the match. These are the team’s lists from 2018,
				unchanged.
			</p>
			<div className="vm-table-wrap">
				<table className="vm-table">
					<caption className="ps-visually-hidden">Genres and the words that point to them</caption>
					<thead>
						<tr>
							<th scope="col">Genre</th>
							<th scope="col">Words that point to it</th>
						</tr>
					</thead>
					<tbody>
						{GenreToDescriptive.map(g => (
							<tr key={g.name}>
								<th scope="row">{g.name}</th>
								<td>{(g.descriptive.match(/no person|\S+/g) ?? []).join(', ')}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>

		<section className="vm-section vm-crew" aria-labelledby="vm-crew-title">
			<h2 className="vm-section__title" id="vm-crew-title">
				The crew
			</h2>
			<div className="vm-crew__body">
				<p>
					Built in November 2018 for freeCodeCamp’s JAMstack Hackathon by team Haptreyscorwix, and winner of first place and the Clarifai sponsor
					prize:
				</p>
				<ul className="vm-crew__list">
					{TEAM.map(name => (
						<li key={name}>{name}</li>
					))}
				</ul>
				<p>
					In 2018 Clarifai tagged the frames and Hasura kept the songs. Both are gone from this version: Claude Haiku 5.5 now names what it sees, and
					the songs live in a small database in your browser.
				</p>
			</div>
		</section>
	</div>
);

export default Home;
