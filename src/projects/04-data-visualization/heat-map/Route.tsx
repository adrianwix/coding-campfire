import css from './src/main.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { mount } from './src/main';

const html = `<div id="chart"></div>`;
const styles = [css];

export default function HeatMap() {
	return <ChartHost html={html} styles={styles} mount={mount} />;
}
