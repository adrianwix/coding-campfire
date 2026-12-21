import shared from '../../../site/data-view/data-view.css?inline';
import css from './src/heat-map.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { mount } from './src/main';

const html = `<div id="chart" class="dv-chart"></div>`;
const styles = [shared, css];

export default function HeatMap() {
	return (
		<DataViewFrame
			icon="heat-map"
			title="Monthly Global Land-Surface Temperature"
			description="1753–2015: every month on record, coloured by its difference from the 8.66 °C base temperature."
			sources={[{ label: 'freeCodeCamp dataset', href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json' }]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
