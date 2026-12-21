import { Link, useT } from '../../../../../../site/i18n';
import { messages } from '../i18n';
import { PATHS } from '../paths';

/** Any other path under `/video-audio-matcher/`. */
const NotFound = () => {
	const { t } = useT(messages);
	return (
	<div className="vm-page vm-page--lost">
		<section className="vm-logbook vm-lost" aria-labelledby="vm-lost-title">
			<h2 className="vm-logbook__stamp" id="vm-lost-title">
				{t('lost.title')}
			</h2>
			<p className="vm-logbook__text">{t('lost.text')}</p>
			<p className="vm-logbook__text">
				<Link to={PATHS.match}>{t('lost.link')}</Link>
			</p>
		</section>
	</div>
	);
};

export default NotFound;
