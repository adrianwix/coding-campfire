import css from '../../../site/data-view/data-view.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { useT } from '../../../site/i18n';
import { mount } from './src/main';
import { messages } from './i18n';

const html = `<div id="chart" class="dv-chart"></div>`;
const styles = [css];

export default function BarChart() {
	const { t } = useT(messages);
	return (
		<DataViewFrame
			icon="bar-chart"
			title={t('title')}
			description={t('description')}
			sources={[
				{ label: t('sources.fred'), href: 'https://fred.stlouisfed.org/series/GDP' },
				{ label: t('sources.fcc'), href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json' },
			]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
