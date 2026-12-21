import css from '../../../site/data-view/data-view.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { mount } from './src/main';

const html = `<div id="scatterplot" class="dv-chart"></div>`;
const styles = [css];

export default function ScatterplotGraph() {
	return (
		<DataViewFrame
			icon="scatterplot-graph"
			title="Doping in Professional Bicycle Racing"
			description="The 35 fastest climbs of Alpe d'Huez, by year and time, and which riders faced doping allegations."
			sources={[
				{ label: 'freeCodeCamp dataset (allegations link to Wikipedia)', href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json' },
			]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
