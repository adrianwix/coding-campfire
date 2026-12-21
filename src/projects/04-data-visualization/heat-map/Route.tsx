import shared from '../../../site/data-view/data-view.css?inline';
import css from './src/heat-map.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { messages } from './i18n';
import { useT } from '../../../site/i18n';
import { mount } from './src/main';

const html = `<div id="chart" class="dv-chart"></div>`;
const styles = [shared, css];

export default function HeatMap() {
	const { t, format } = useT(messages);
	return (
		<DataViewFrame
			icon="heat-map"
			title={t('title')}
			description={t('description', { base: format.number(8.66) })}
			sources={[{ label: t('source'), href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json' }]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
