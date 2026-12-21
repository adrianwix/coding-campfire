import { Link, useT } from '../../../../../../site/i18n';
import { messages } from '../i18n';
import GenreToDescriptive from '../../shared/genre-to-descriptive';
import { ObservationWindow } from '../ui/ObservationWindow';
import { PATHS } from '../paths';

const TEAM = ['Julien Demarque', 'Ahmed Ihsan Tawfeeq', 'Adrian Wix'];

/** `/video-audio-matcher/`: what the app does, how the words pick a genre, and who built it. */
const Home = () => {
	const { t } = useT(messages);
	return (
	<div className="vm-page vm-page--home">
		<section className="vm-intro" aria-labelledby="vm-intro-title">
			<div className="vm-intro__text">
				<h2 className="vm-intro__title" id="vm-intro-title">
					{t('home.title')}
				</h2>
				<p className="vm-intro__lede">
					{t('home.lede')}
				</p>
				<div className="vm-intro__actions">
					<Link className="vm-cta vm-cta--primary" to={PATHS.match}>
						{t('home.match')}
					</Link>
					<Link className="vm-cta" to={PATHS.register}>
						{t('home.register')}
					</Link>
				</div>
			</div>
			<div className="vm-intro__window">
				<ObservationWindow idle={t('home.idle')} />
			</div>
		</section>

		<section className="vm-section" aria-labelledby="vm-genres-title">
			<h2 className="vm-section__title" id="vm-genres-title">
				{t('home.genresTitle')}
			</h2>
			<p className="vm-section__lede">
				{t('home.genresLede')}
			</p>
			<div className="vm-table-wrap">
				<table className="vm-table">
					<caption className="ps-visually-hidden">{t('home.caption')}</caption>
					<thead>
						<tr>
							<th scope="col">{t('home.colGenre')}</th>
							<th scope="col">{t('home.colWords')}</th>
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
				{t('home.crewTitle')}
			</h2>
			<div className="vm-crew__body">
				<p>
					{t('home.crewIntro')}
				</p>
				<ul className="vm-crew__list">
					{TEAM.map(name => (
						<li key={name}>{name}</li>
					))}
				</ul>
				<p>
					{t('home.crewNote')}
				</p>
			</div>
		</section>
	</div>
	);
};

export default Home;
