import css from './src/treemap.css?inline';
import { useInjectedCss } from '../../../site/useInjectedCss';
import TreemapDiagram from './src/TreemapDiagram';

const styles = [css];

export default function TreemapRoute() {
	useInjectedCss(styles);
	return <TreemapDiagram />;
}
