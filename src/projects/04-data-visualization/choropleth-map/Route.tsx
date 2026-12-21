import css from './src/choropleth.css?inline';
import { useInjectedCss } from '../../../site/useInjectedCss';
import ChoroplethMap from './src/ChoroplethMap';

const styles = [css];

export default function ChoroplethRoute() {
	useInjectedCss(styles);
	return <ChoroplethMap />;
}
