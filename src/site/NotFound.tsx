import { Link, useT } from './i18n';
import { siteMessages } from './site.i18n';

export function NotFound() {
	const { t } = useT(siteMessages);
	return (
		<main style={{ padding: '2rem 1rem', font: '16px/1.5 system-ui, sans-serif' }}>
			<h1>{t('notFound.title')}</h1>
			<p>{t('notFound.text')}</p>
			<Link to="/">{t('notFound.home')}</Link>
		</main>
	);
}
