import indexCss from './src/index.css?inline'
import css from './src/App.scss?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import Calculator from './src/Calculator'

const styles = [indexCss, css]

export default function CalculatorRoute() {
    useInjectedCss(styles)
    return <Calculator />
}
