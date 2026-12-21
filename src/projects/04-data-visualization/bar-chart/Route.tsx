import normalize from 'normalize.css/normalize.css?inline';
import css from './src/main.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { mount } from './src/main';

const html = `<div class="container"><div id="chart"></div></div>`;
const styles = [normalize, css];

export default function BarChart() {
	return <ChartHost html={html} styles={styles} mount={mount} />;
}
