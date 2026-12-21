import css from '../../../site/data-view/data-view.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { useT } from '../../../site/i18n';
import { messages } from './i18n';
import { mount } from './src/main';

const html = `<div id="scatterplot" class="dv-chart"></div>`;
const styles = [css];

export default function ScatterplotGraph() {
	const { t } = useT(messages);
	return (
		<DataViewFrame
			icon="scatterplot-graph"
			title={t('title')}
			description={t('description')}
			sources={[
				{ label: t('source'), href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json' },
			]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
