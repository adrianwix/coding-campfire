import css from '../../../site/data-view/data-view.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { DataViewFrame } from '../../../site/data-view/DataViewFrame';
import { mount } from './src/main';

const html = `<div id="chart" class="dv-chart"></div>`;
const styles = [css];

export default function BarChart() {
	return (
		<DataViewFrame
			icon="bar-chart"
			title="United States GDP"
			description="Gross domestic product by quarter, 1947–2015, in billions of US dollars at a seasonally adjusted annual rate."
			sources={[
				{ label: 'Federal Reserve Economic Data (FRED), series GDP', href: 'https://fred.stlouisfed.org/series/GDP' },
				{ label: 'freeCodeCamp dataset', href: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json' },
			]}
		>
			<ChartHost html={html} styles={styles} mount={mount} />
		</DataViewFrame>
	);
}
