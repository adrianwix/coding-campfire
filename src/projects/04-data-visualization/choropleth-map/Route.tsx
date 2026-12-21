import css from './src/main.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { mount } from './src/main';

const html = `<div id="main">
	<h1 id="title">United States Educational Attainment</h1>
	<div id="description">
		Percentage of adults age 25 and older with a bachelor's degree or higher (2010-2014)
	</div>
	<div id="chart"></div>
	<div id="source">
		Source:
		<a href="https://www.ers.usda.gov/data-products/county-level-data-sets/download-data.aspx">USDA Economic Research Service</a>
	</div>
</div>`;
const styles = [css];

export default function ChoroplethMap() {
	return <ChartHost html={html} styles={styles} mount={mount} />;
}
