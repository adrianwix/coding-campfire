import css from './src/main.css?inline';
import { ChartHost } from '../../../site/ChartHost';
import { mount } from './src/main';

const html = `<div id="main">
	<h1 id="title">Video Game Sales</h1>
	<div id="description">Data Top 100</div>
	<div id="chart"><svg></svg></div>
	<div id="legend"></div>
	<div id="source">
		Source:
		<a href="https://raw.githubusercontent.com/freeCodeCamp/testable-projects-fcc/a80ce8f9/src/data/tree_map/video-game-sales-data.json">No idea</a>
	</div>
</div>`;
const styles = [css];

export default function TreemapDiagram() {
	return <ChartHost html={html} styles={styles} mount={mount} />;
}
